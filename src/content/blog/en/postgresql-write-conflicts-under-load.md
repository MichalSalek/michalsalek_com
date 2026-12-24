> **In short:** in PostgreSQL, the Serializable isolation level watches whole index pages, so under load it aborted writes that had nothing to do with each other. Moving to Read Committed and locking two rows fixed it. The other bottleneck turned out to be the number of database connections, not the processor.

In [Nailfolio](/portfolio/service-business-platform/), my application for nail artists, clients send messages to the artists. In a load test, 300 simulated people opened the app within two seconds, and 24% of the messages they sent ended in an error, because the database reported a write conflict.

## How to measure database latency in production

A database on the same computer answers in a fraction of a millisecond. In such a test almost nothing waits in a queue and everything looks fine. In production the application server and the database run in different data centres, so every query has to travel there and back.

That journey can be measured from the outside, with ordinary HTTP requests. I sent 45 of them, one after another, and compared the same read with and without signing in. The median difference was 69.9 ms, and the signed-in read runs six more database queries. One query therefore costs about 12 ms, roughly 6 ms each way.

In the test, a proxy between the application and the database holds every chunk of data for 6 ms. It is [one short script](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/tests/load/latency-proxy.mjs). At a latency of 2 ms, the problem was almost invisible.

[[figure:conflicts]]

A transaction made of several 12 ms queries lasts tens of milliseconds, while with a local database it takes only a few. The longer it lasts, the more other transactions manage to write something that it has already read.

## Why independent conversations conflicted

Before saving a message, the application checks several things: whether the sender and the recipient are allowed to message each other, how many messages the sender has sent in the last hour, and whether this is a repeat after a double click. All of it ran in a transaction at the Serializable isolation level, the strictest one PostgreSQL has.

At this level the database remembers what a transaction has read. If a second transaction writes something that could change that read, one of them may be aborted. For a range read, such as “messages from the last hour”, PostgreSQL watches whole index pages, though, not single rows.

[[figure:index-page]]

Writes from completely different conversations landed on the same page, and the database aborted one of the transactions. Such a transaction ends with error code 40001. PostgreSQL [says so in its documentation](https://www.postgresql.org/docs/current/transaction-iso.html): an application that chooses Serializable must be ready to retry.

## Why retrying was not enough

The application retried an aborted transaction, up to five attempts in total. With 300 people at once, aborted transactions went back into the same crowd and collided with the next ones. Each attempt also repeated all the queries, so it held a database connection longer while others waited for one.

Retrying works well when a conflict is a rare case. If one message in four still fails after five attempts, the cause has to go.

## What I changed: locking two rows

Only two things are shared here: the sender, because the application counts their messages from the last hour, and the conversation, because its state can change. The transaction therefore locks two rows, always in the same order:

1. the sender’s row, so that their messages are saved one after another and the counter includes every previous one,
2. the conversation’s row, so that nobody changes its state halfway through sending.

```ts
await lockUserForOwnWrites(tx, currentUser.id);
const conversation = await lockConversation(tx, pairId);
```

I lowered the isolation level to the ordinary Read Committed. Different people writing in different conversations no longer block each other. Messages from one sender or in one conversation wait their turn instead of being aborted.

[[figure:same-conversation]]

The fixed order of locks reduces the risk of a deadlock, a situation in which two transactions wait for each other. [The code that sends messages](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/domain/messaging/operations/messaging-write.operations.ts) is public, together with the comment that explains this decision.

### A weaker lock that lets others through

The `lockUserForOwnWrites` function uses `SELECT ... FOR NO KEY UPDATE`, a weaker variant of the popular `FOR UPDATE`. The difference shows with foreign keys. When the application adds a notification for the same person, PostgreSQL checks that their row exists and takes the lightest of the locks on it. `FOR UPDATE` would block that check, while the weaker variant lets it through.

In Nailfolio the stronger lock would risk a deadlock: an artist’s message and a client’s appointment request could wait for each other. [The comment next to this function](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/application/db/lock-rows.ts) describes the whole case.

### A double click on “Send”

The same lock solves one more problem. Two quick clicks start two parallel requests. The second waits for the first, then sees an identical message from a moment ago and returns it instead of saving another. Only an identical message from the last five seconds counts as a repeat, so a deliberate second “ok” sent later gets through.

## How to know that no message was lost

A faster write that loses data would not be an improvement. After each test a separate script therefore compares the database with what the application confirmed to its users. The test fails when:

- the number of confirmed messages, client visits or profile views differs from the number of rows in the database,
- a counter stored on an account does not match the counted rows,
- the server log shows a deadlock, a write conflict or an exhausted connection pool.

## How many requests fit in the connection pool

The second problem was simpler. The server keeps a fixed number of database connections, and each request occupies one of them for as long as its queries take. You can work out the upper bound on paper:

```text
requests per second = connections / (queries per request × time of one query)
5 connections / (10 queries × 0.012 s) ≈ 42 requests per second
```

The measured figure was lower: the application started to exceed the time limit at 35 requests per second. The processor had nothing to do with it, so a stronger server would have changed nothing.

I reduced the number of queries needed to check who is signed in and doubled the pool to ten connections. With twenty connections the application withstood even more traffic, but I ran that test before changing the way messages are sent, and it showed write conflicts. Ten connections are enough for now.

### A trap: a transaction waits less than a query

When the pool was busy, an ordinary query waited for a free connection, while a transaction ended with error 500 after two seconds. That is how the default `maxWait` setting in Prisma works. As a result, reads went through, while writes that needed only a moment longer were rejected. Transactions and ordinary queries now wait equally long.

## The result

I set three limits: 95% of requests within one second, at most 1% of errors and at most 5% of the planned actions not carried out.

[[figure:results]]

Before the change the application stayed within the limits up to 33 requests per second and exceeded them at 35. After it, those figures were 68 and 74. One request now sends 8 queries to the database on average, down from about 10. [The description of the tests and a summary of the results](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/tests/load/README.md) are in the repository.

## What this means for other applications

- The strictest isolation level is paid for with aborted transactions. It suits operations that happen rarely and where a mistake is expensive. In Nailfolio I still use it where the application enforces a limit on how many clients one artist can have.
- For frequent writes it is better to lock exactly the rows that matter.
- Before you buy a bigger server, count connections and queries. They are often the limit.
- Recreate the database latency in the test. Without it, you are testing a different application from the one people use.
- Measure the same thing before and after a change, in the same environment. Without the first measurement you do not know whether the change helped.
