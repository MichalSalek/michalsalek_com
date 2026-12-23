In [Nailfolio](/portfolio/service-business-platform/), my application for nail artists, clients send messages to the artists. Day to day this worked without trouble. The first test in which 300 people opened the app within two seconds showed something else: 24% of the messages being sent ended in an error.

This article describes where that came from, what I changed and what the measurements showed. The numbers come from tests in a separate environment, not from the traffic of real users.

## The test needs the latency of production

A database on the same computer answers in a fraction of a millisecond. In such a test almost nothing waits in a queue and everything looks fine.

In production the application server and the database run in different data centres. I measured that one query takes about 12 ms there, counting the way there and back. In the test I therefore placed a proxy between the application and the database that delays traffic by 6 ms in each direction. Only then did production problems appear in the test.

## Why unrelated conversations conflicted

Before saving a message, the application checks several things: whether this pair may write to each other, how many messages the sender has sent in the last hour, and whether this is a repeat after a double click. All of it ran in a transaction at the Serializable isolation level, the strictest one PostgreSQL has.

At this level the database remembers what a transaction has read. If a second transaction writes something that could change that read, one of them is aborted. The catch is that for a range read, such as “messages from the last hour”, PostgreSQL watches whole index pages, not single rows. Two people writing in completely different conversations landed on the same page and aborted each other.

The application retried an aborted transaction, up to five attempts in total. With 300 people at once, that was not enough.

## What I changed: locking what is really shared

Only two things are shared here: the sender, because their messages are counted, and the conversation, because its state can change. The transaction therefore locks two rows, always in the same order:

1. the sender’s row, so that their messages are sent one after another and the counter sees the previous one,
2. the conversation’s row, so that nobody changes its state halfway through sending.

The isolation level went down to the ordinary Read Committed. People in different conversations no longer have anything to block each other on, and those in the same conversation wait for each other instead of aborting. The fixed order of locks reduces the risk of a deadlock, a situation in which two transactions wait for each other.

[The code that sends messages](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/domain/messaging/operations/messaging-write.operations.ts) is public, together with the comment that explains this decision.

## How many requests fit in the connection pool

The second limit was simpler. The server keeps a fixed number of database connections, and each request occupies one of them for the time of its queries. You can work out the upper bound on paper:

```text
requests per second = connections / (queries per request × time of one query)
5 connections / (10 queries × 0.012 s) ≈ 42 requests per second
```

The measurement gave less, because requests do not arrive evenly: the application started to exceed the time limit at 35 requests per second. The processor had nothing to do with it, so a stronger server would have changed nothing.

I reduced the number of queries needed to check who is signed in and doubled the pool to ten connections. A pool of twenty measured higher still, but I did not take it just in case: the database limits the total number of connections, and during a deployment two copies of the server run for a moment.

## The result

| Measurement | Before | After |
|---|---|---|
| Messages with a write conflict, 300 people in 2 s | 24% | 0 |
| Last traffic level within the limits | 33 requests/s | 68 requests/s |
| Level at which the limits were exceeded | 35 requests/s | 74 requests/s |
| Database queries in one request | about 10 | 8 |

After each test a script compared the counters with the actual rows in the database. A faster write that loses messages would not be an improvement. [The description of the tests and the full results](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/tests/load/README.md) are in the repository.

## What this means for other applications

- The strictest isolation level is not free. It suits places where decisions are few and a mistake is expensive. In Nailfolio it still protects an artist’s client limit.
- For frequent writes it is better to lock exactly the rows that matter.
- Before you buy a bigger server, count connections and queries. They are often the limit.
- Measure the same thing before and after a change, in the same environment. Without the first measurement you do not know whether the change helped.
