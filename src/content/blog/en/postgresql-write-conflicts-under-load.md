In [Nailfolio](/portfolio/service-business-platform/), my application for nail artists, clients send messages to the artists. In a load test, 300 simulated people opened the app within two seconds, and 24% of the messages they sent ended in an error.

This article describes where that came from, what I changed and what the measurements showed before and after. The numbers come from tests in a separate environment, not from the traffic of real users.

## The test needs production latency

A database on the same computer answers in a fraction of a millisecond. In such a test almost nothing waits in a queue and everything looks fine.

In production the application server and the database run in different data centres. I measured that one query takes about 12 ms there as a round trip. In the test I therefore placed a proxy between the application and the database that delays traffic by 6 ms in each direction. The difference was large: with a latency of 2 ms, conflicts affected 2% of messages, and with production-like latency 24%.

## Why independent conversations conflicted

Before saving a message, the application checks several things: whether these two people are allowed to message each other, how many messages the sender has sent in the last hour, and whether this is a repeat after a double click. All of it ran in a transaction at the Serializable isolation level, the strictest one PostgreSQL has.

At this level the database remembers what a transaction has read. If a second transaction writes something that could change that read, one of them may be aborted. The catch is that for a range read, such as “messages from the last hour”, PostgreSQL watches whole index pages, not single rows. Writes from completely different conversations touched the same index page, and the database aborted one of the transactions.

The application retried an aborted transaction, up to five attempts in total. With 300 people at once, that was not enough.

## What I changed: locking what is really shared

Only two things are shared here: the sender, because the application counts their messages from the last hour, and the conversation, because its state can change. The transaction therefore locks two rows, always in the same order:

1. the sender’s row, so that their messages are saved one after another and the counter includes every previous one,
2. the conversation’s row, so that nobody changes its state halfway through sending.

I lowered the isolation level to the ordinary Read Committed. Different people writing in different conversations no longer block each other. Messages from one sender or in one conversation wait their turn instead of being aborted. The fixed order of locks reduces the risk of a deadlock, a situation in which two transactions wait for each other.

[The code that sends messages](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/domain/messaging/operations/messaging-write.operations.ts) is public, together with the comment that explains this decision.

## How many requests fit in the connection pool

The second problem was simpler. The server keeps a fixed number of database connections, and each request occupies one of them for as long as its queries take. You can work out the upper bound on paper:

```text
requests per second = connections / (queries per request × time of one query)
5 connections / (10 queries × 0.012 s) ≈ 42 requests per second
```

The measured figure was lower: the application started to exceed the time limit at 35 requests per second. The processor had nothing to do with it, so a stronger server would have changed nothing.

I reduced the number of queries needed to check who is signed in and doubled the pool to ten connections. A pool of twenty withstood even more traffic in the measurement, but the same measurement, still made with the old way of sending messages, showed write conflicts. Ten connections are enough for now, so I stayed there. I recorded in the code that the measurement has to be repeated before the next change.

## The result

The limits were a response time within one second for 95% of requests, at most 1% of errors and at most 5% of the planned actions not carried out.

| Measurement | Before | After |
|---|---|---|
| Messages with a write conflict, 300 simulated people in 2 s | 24% | 0 |
| Highest traffic within the limits | 33 requests/s | 68 requests/s |
| Traffic at which the limits were exceeded | 35 requests/s | 74 requests/s |
| Database queries in one request | about 10 | 8 |

After each test a script compared the counters with the actual rows in the database. A faster write that loses messages would not be an improvement. [The description of the tests and a summary of the results](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/tests/load/README.md) are in the repository.

## What this means for other applications

- The strictest isolation level is paid for with aborted transactions. It suits operations that happen rarely and where a mistake is expensive. In Nailfolio I still use it where the application enforces how many clients one artist can have.
- For frequent writes it is better to lock exactly the rows that matter.
- Before you buy a bigger server, count connections and queries. They are often the limit.
- Measure the same thing before and after a change, in the same environment. Without the first measurement you do not know whether the change helped.
