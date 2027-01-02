PostgreSQL is a popular database, a program in which an application keeps things such as user accounts and messages. To keep the data consistent, the database may reject some writes and report an error when many people save something at the same time. Such errors appeared in my own application, so I describe how I found and removed their cause. The description should help developers who have a similar problem.

> **In short:** in PostgreSQL, the Serializable isolation level watches whole index pages, so under load it aborted writes that had nothing to do with each other. Moving to Read Committed and locking two rows fixed it. The other bottleneck turned out to be the number of database connections, not the processor.

In [Nailfolio](/portfolio/service-business-platform/), my application for nail artists, clients send messages to the artists. In a load test, 300 simulated people opened the app within two seconds, and 24% of the messages they sent ended in an error, because the database reported a write conflict.

## How to measure database latency in production

A database on the same computer answers in a fraction of a millisecond. In such a test almost nothing waits in a queue and everything looks fine. In production the application server and the database run in different data centres, so every query has to travel there and back.

That journey can be measured from the outside, with ordinary HTTP requests. I sent 45 of them, one after another, and compared the same read with and without signing in. The median difference was 69.9 ms, and the signed-in read runs six more database queries. One query therefore costs about 12 ms, roughly 6 ms each way.

In the test, a proxy between the application and the database adds the same delay. It is [one short script](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/9b90e27560cc632db946ac5f047378594adc72f3/tests/load/latency-proxy.mjs).

[[figure:test-path]]

Without this measurement I would have considered the problem solved. In the first test I set a lower latency, about 4 ms per query, and one message in four failed. I raised the number of attempts from two to five and 2% were left. At the latency measured in production, the errors came back.

[[figure:conflicts]]

A slower database makes every transaction longer. The longer a transaction lasts, the more others manage to write something that it has already read.

[[figure:overlap]]

## Why independent conversations conflicted

Before saving a message, the application checks several things: whether the sender and the recipient are allowed to message each other, how many messages the sender has sent in the last hour, and whether this is a repeat after a double click. All of it ran in a transaction at the Serializable isolation level, the strictest one PostgreSQL has.

At this level the database remembers what a transaction has read. If a second transaction writes something that could change that read, one of them may be aborted. For a range read, such as “messages from the last hour”, PostgreSQL watches whole index pages, though, not single rows.

[[figure:index-page]]

Writes from completely different conversations landed on the same page, and the database aborted one of the transactions. Such a transaction ends with error code 40001. PostgreSQL [says so in its documentation](https://www.postgresql.org/docs/current/transaction-iso.html): an application that chooses Serializable must be ready to retry.

## Why retrying was not enough

The application retried an aborted transaction, up to five attempts in total. With 300 people at once, aborted transactions went back into the same crowd and collided with the next ones. Each attempt also repeated all the queries, so one message held a database connection longer while others waited for one.

[[figure:attempts]]

Retrying works well when conflicts are rare. If one message in four still fails after five attempts, the cause has to go.

## What I changed: locking two rows

Only two things are shared here: the sender, because the application counts their messages from the last hour, and the conversation, because its state can change. The transaction therefore locks two rows, always in the same order:

1. the sender’s row, so that their messages are saved one after another and the counter includes every previous one,
2. the conversation’s row, so that nobody changes its state halfway through sending.

```ts
await lockUserForOwnWrites(tx, currentUser.id);
const conversation = await lockConversation(tx, pairId);
```

I lowered the isolation level to the ordinary Read Committed.

| | Before the change | After the change |
|---|---|---|
| Isolation level | Serializable | Read Committed |
| What is watched or locked | whole index pages the transaction has read | the sender’s row and the conversation’s row |
| Messages in different conversations, from different people | could abort each other | do not affect each other |
| Two messages in one conversation | one could be aborted and retried | the second waits until the first is saved |

[[figure:same-conversation]]

The fixed order of locks reduces the risk of a deadlock, a situation in which two transactions wait for each other. [The code that sends messages](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/9b90e27560cc632db946ac5f047378594adc72f3/web-1/src/domain/messaging/operations/messaging-write.operations.ts) is public, together with the comment that explains this decision.

### A weaker lock that lets others through

The `lockUserForOwnWrites` function uses `SELECT ... FOR NO KEY UPDATE`, a weaker variant of the popular `FOR UPDATE`. The difference shows with foreign keys. When the application adds a notification for the same person, PostgreSQL checks that their row exists and takes the lightest of the locks on it. `FOR UPDATE` would block that check, while the weaker variant lets it through.

| Lock on the person’s row | Another message from the same person | A notification for that person |
|---|---|---|
| `FOR UPDATE` | waits | waits |
| `FOR NO KEY UPDATE` | waits | gets through |

In Nailfolio the stronger lock would risk a deadlock: an artist’s message and a client’s appointment request could wait for each other. [The comment next to this function](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/9b90e27560cc632db946ac5f047378594adc72f3/web-1/src/application/db/lock-rows.ts) describes the whole case.

### A double click on “Send”

The same lock solves one more problem. Two quick clicks start two parallel requests. The second waits for the first, then sees an identical message from a moment ago and returns it instead of saving another. Only an identical message from the last five seconds counts as a repeat, so a deliberate second “ok” sent later gets through.

## How to know that no message was lost

A faster write that loses data would not be an improvement. After each test a separate script therefore compares the database with what the application confirmed to its users. A single mismatch is enough to fail the test.

| What the script checks | When the test passes |
|---|---|
| Confirmed messages, client visits and profile views | their number matches the rows in the database |
| Counters stored on an account | they match the counted rows |
| Server responses | there are no 5xx errors and no unexpected 4xx ones |
| Server log | there are no deadlocks, write conflicts or exhausted connection pools |

## How many requests fit in the connection pool

The second problem was simpler. The server keeps a fixed number of database connections, and each request occupies one of them for as long as its queries take. You can work out the upper bound on paper:

```text
requests per second = connections / (queries per request × time of one query)
5 connections / (10 queries × 0.012 s) ≈ 42 requests per second
```

The measured figure was lower: the application started to exceed the time limit at 35 requests per second. The limit was the connection pool, so a faster processor alone would have changed little.

I reduced the number of queries needed to check who is signed in and doubled the pool to ten connections.

[[figure:pool]]

With twenty connections the application withstood 128 requests per second, but I ran that test before changing the way messages are sent, and it showed write conflicts. Ten connections are enough for now.

### A trap: a transaction waits less than a query

When the pool was busy, an ordinary query waited for a free connection, while a transaction ended with error 500 after two seconds. That is how the default `maxWait` setting in Prisma works. As a result, reads went through, while writes that needed only a moment longer were rejected. Transactions and ordinary queries now wait equally long.

## The result

I set three limits: 95% of requests within one second, at most 1% of errors and at most 5% of the planned actions not carried out.

[[figure:results]]

| Measured with rising traffic | Before the change | After the change |
|---|---:|---:|
| Time for 95% of requests at the highest traffic within the limits | 483 ms | 290 ms |
| Traffic at which the limits are exceeded | 35 requests/s | 74 requests/s |
| Time for 95% of requests at that traffic | 5.3 s | 1.8 s |
| Database queries per request | about 10 | 8 |

[The description of the tests and a summary of the results](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/9b90e27560cc632db946ac5f047378594adc72f3/tests/load/README.md) are in the repository.

## What this means for other applications

Nailfolio still uses both methods, each in a different place.

| | Row locks | Serializable with retries |
|---|---|---|
| How often the application writes | often | rarely |
| What the rule applies to | known rows | the number of rows that may yet appear |
| Example from Nailfolio | sending a message | the client limit per artist |
| Drawback | the second write waits | aborted transactions have to be retried |

Three things help with every problem of this kind:

- Before you buy a bigger server, count connections and queries. They are often the limit.
- Recreate the database latency in the test. Without it, you are testing a different application from the one people use.
- Measure the same thing before and after a change, in the same environment. Without the first measurement you do not know whether the change helped.
