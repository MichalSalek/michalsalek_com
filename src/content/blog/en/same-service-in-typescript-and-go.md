Large applications are often made up of several smaller programs, called services, and each of them can be written in a different programming language. In this article I compare two versions of the same service, one in TypeScript and one in Go. It is meant for developers and team leads who are wondering whether part of a system written in TypeScript is worth rewriting in Go.

> **In short:** the same inventory service handles more than three and a half times as many orders a second in Go as in TypeScript, with a fifth of the memory. As long as both keep up, a shopper will not notice the difference. The biggest part of the work was finding out what the original guaranteed although nobody had written it down.

“A programming language is an implementation detail” is easy to say. I tested that claim on a service from an online shop that decides whether there is enough stock for an order. There are two versions, one in TypeScript and one in Go, and one replaced the other while orders kept coming. The rest of the system was meant to work as if nothing had changed.

[[figure:swap]]

Both versions are public, and the tests that compare them are in a [separate repository](https://github.com/MichalSalek/one-service-many-languages).

## What the same work costs

The TypeScript version uses Node.js 24, NestJS and Prisma. The Go version does without a framework or an ORM, a layer that turns objects into database queries. So this compares two typical sets of tools. Each service had one CPU.

[[figure:results]]

Here is how the two versions perform below the CPU limit, at 200 orders and 1,000 stock reads a second, and at start-up:

| Measurement | TypeScript | Go |
|---|---:|---:|
| Half of the answers faster than | 17 ms | 4 ms |
| 99% of the answers faster than | 31 ms | 11 ms |
| Half of stock level reads faster than | 0.9 ms | 0.8 ms |
| Memory when idle | 82 MiB | 6 MiB |
| From start-up to first answer | 1,614 ms | 342 ms |
| Image size | 373 MB | 30 MB |

## When the difference turns into money

A shopper cannot tell 17 ms from 4 ms. The difference matters when a service reaches its CPU limit, because it then decides how many instances you pay for. If instances share the traffic equally, the one-CPU measurement gives this estimate:

| Peak traffic | TypeScript instances | Go instances |
|---|---:|---:|
| 100 orders a second | 1 | 1 |
| 1,000 orders a second | 3 | 1 |
| 2,000 orders a second | 5 | 2 |

A hundred orders a second for a whole day is more than eight million orders. Most shops will never see such traffic, so what matters more is which tools their team works faster and more reliably with.

## The faster service that was slower to answer

The first measurement surprised me. At 200 orders a second, the Go version’s median response time was over 50 ms, three times that of the TypeScript version.

Both versions store an event in a table together with the change to the stock and send it from there. Both used to check that table every 100 ms.

[[figure:empty-table]]

Changing the language alone would not have fixed this, because the delay came from the design of the service. Now each service checks the table as soon as it has saved an event. The [TypeScript version](https://github.com/MichalSalek/ecommerce-order-platform/commit/d253966) and the [Go version](https://github.com/MichalSalek/inventory-service-go/commit/6ea9fe5) got the same fix.

[[figure:relay]]

The faster answer costs more CPU time. The Go version used to send about twenty events at once and now sends them in smaller groups. Under full load the events gather into larger groups anyway, so in the Go version the cost of an order hardly changed.

## What breaks in a rewrite

Translating the code was the smaller part of the work. It took longer to establish which behaviour of the original the rest of the system relied on, although nobody had described it. Each of these differences is easy to miss in a code review:

| Difference | Effect |
|---|---|
| Go’s older `encoding/json` package ignores the case of field names, but JavaScript does not | one service accepts a message that the other rejects |
| JavaScript treats `1.0` and `1e3` as whole numbers, but a Go integer field rejects them | valid orders are set aside as malformed |
| Go’s parser accepts a UUID in braces or without hyphens, but Zod does not | answers contain IDs that other services reject |
| Kafka clients divide partitions, the parts of a queue, differently by default | the new instance cannot join the old instances’ group |
| `localeCompare` and a byte-by-byte comparison sort `a_b` and `a-b` differently | two instances lock the same products in opposite order |

### A fault already in the original

The last difference turned out to be a fault in the TypeScript version. The `localeCompare` function orders product codes by the language settings of the process, so the order was not the same everywhere. When two instances sold the same products, they locked them in different orders and waited for each other, which is a deadlock.

[[figure:deadlocks]]

[The fix](https://github.com/MichalSalek/ecommerce-order-platform/commit/989f5a3) also shortened the test itself, from as long as a minute to a few seconds. In a live shop, such a fault could go unnoticed for a long time, because failed operations are retried.

## How to check that two versions do the same thing

Each version can work correctly on its own and still fail to work with the other. The tests therefore have four levels, and none of them looks at the code:

| Level | What it involves |
|---|---|
| [A language-independent description](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/spec/behaviour.md) | plain sentences about what the service does |
| [One test suite](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/conformance/service.test.ts) | every rule for a single instance, checked over HTTP, Kafka and SQL |
| [Damaged messages](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/conformance/agreement.test.ts) | both versions judge 4,000 messages, most of them damaged, the same way |
| [Both at once](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/conformance/mixed.test.ts) | 300 units and 600 buyers, then a swap while orders keep coming |

Randomly damaged messages helped me find two faults that were not on my list of cases. When a field appeared twice, the Go version checked the first value although the last one counts. It also measured text length in different units from the original. After the fixes both versions judged all 16,000 messages from four runs the same way.

## The swap during a sale

Finally I ran the whole platform on Kubernetes and swapped the versions of the service while orders were being placed, first in one direction and then in the other.

[[figure:cluster]]

The stock went down by exactly as many units as were sold ([raw result](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/results/2026-12-23-cluster.json)). A gradual rewrite in a company works in a similar way: for a while both versions run side by side.

## What changes with the language

| | TypeScript | Go |
|---|---|---|
| A pause after an error in handling a message | the partition has to be paused and resumed later | each partition waits by itself |
| Checking data | a few lines in Zod, and the type follows | the type and the rules are written separately |
| Dependencies | Node.js and about 170 packages | one 25 MB file with 39 modules inside |
| Ready-made tools | Swagger, SQL queries visible in request traces, database schema management | fewer of these |

The design stayed the same: one transaction per order, remembering the messages already handled, and an event saved together with the change. I describe all three using payments as the example in the article on [Stripe webhooks](/blog/stripe-webhook-delivered-twice/).

## Before you rewrite a service

- Find out where the bottleneck is. If the service waits for the database, a new language changes little, as the [PostgreSQL conflict test](/blog/postgresql-write-conflicts-under-load/) shows too.
- Write the behaviour down in plain sentences, including invalid data and the order of events.
- Prepare one test suite that does not depend on the code, and run it on the original first.
- Check both versions on a shared database and on the same queue, because that is how they will run during the transition.
- Plan the way back and rehearse it before you need it.
