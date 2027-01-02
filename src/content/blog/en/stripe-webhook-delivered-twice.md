Stripe is a service that takes card payments on behalf of shops and applications. When a customer pays, Stripe sends the application a notification, and the application responds, for example by activating the subscription that was paid for. Sometimes the same notification arrives twice. Developers who connect their application to Stripe will learn here how to make sure that the repeated notification changes nothing.

> **In short:** the same Stripe event can arrive twice, even at the same moment. Safe handling starts with marking the event in the database, in the same transaction as the change to the subscription. The email is saved next to it as a row to be sent, so it survives a server crash.

Stripe tells an application about a payment through a webhook, an HTTP request that describes an event. If Stripe gets no confirmation, it sends the event again, [for up to three days](https://docs.stripe.com/webhooks). That is sensible, because networks fail. It also means that sooner or later the application receives the same event twice and has to cope with it.

This is how I solved it in [Nailfolio](/portfolio/service-business-platform/): the subscription changes once, and the email about the payment is neither sent twice nor silently lost.

## Where a repeat comes from

The application may have handled the event, but the confirmation did not arrive: the connection dropped, a new version of the application was being deployed, or the answer came too late. From Stripe’s point of view nothing happened, so it tries again.

[[figure:causes]]

The second situation is easy to miss, yet the documentation says plainly that the order of events is not guaranteed. At sign-in, Nailfolio therefore compares the subscription status in the database with the one in Stripe and corrects any differences.

## Why checking for a known event is not enough

The first idea is a table with the IDs of handled events. An event arrives, the program checks the table, and if the ID is not there, it handles the event and adds the ID.

[[figure:race]]

A moment passes between the check and the insert. If a second, identical event arrives in that moment, it does not find the entry either and gets handled again. The check and the write have to be one operation.

## The first process to mark an event handles it

The event gets a row in the database saying that it has not been handled yet. Handling starts with an attempt to change that. This is a simplified extract from the [actual code](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/9b90e27560cc632db946ac5f047378594adc72f3/web-1/src/application/stripe/webhooks/stripe-webhook-claim.ts):

```ts
const claimed = await tx.stripeEvent.updateMany({
  where: { event_id: eventId, processed: false },
  data: { processed: true, processed_at: new Date() },
});
if (claimed.count === 0) throw new StripeEventAlreadyClaimedSignal();
```

The database changes the row only if it still has `processed: false`. The second process gets zero changed rows and backs out.

[[figure:claim]]

Marking the event and changing the subscription happen in one transaction. If something fails, both are undone: the event is unhandled again and can safely be processed again. If the mark were saved separately, an error would leave an event that is “handled” without any change to the subscription.

[[figure:together]]

### Requests to Stripe stay outside the transaction

Some events require asking Stripe for more, for example which plan a price belongs to. That request goes out before the transaction opens. Otherwise a slow answer from outside would hold a database connection and a row lock while other requests waited in line.

[[figure:lock-time]]

## How to respond to Stripe

The response decides whether the event comes back.

| What happened | Response | What next |
|---|---|---|
| The event was handled | 200 | nothing |
| The event was handled earlier, or another process is dealing with it now | 200 | Stripe stops sending it |
| An error during handling | 500 | the changes are undone and the event returns |

The second row hides a trap. When both deliveries arrive at exactly the same moment, the second one can be turned away earlier than in the diagram above, as soon as it tries to add the event row, because the ID is unique. It then gets 200 before the first process has finished. If the first one then ends in an error, Stripe already has one confirmation and may not send the event again. The application therefore has its own job, which looks for events left unhandled for several minutes and tries again.

### Stripe keeps trying after the application has given up

Stripe keeps trying even after the application has finished its own attempts. Successful handling therefore also removes the mark that asks a person to check the event. Without this, someone would be looking for a failure that is long gone.

[[figure:giving-up]]

## Where the email gets lost

After the payment there is still a message to send. Both obvious sequences fail when the program dies between the steps. A database and a mail server cannot share one transaction, but you can record in the database that the message needs to be sent.

[[figure:lost-mail]]

## The email to send, saved together with the change

The transaction that changes the subscription also creates a “to be sent” row. Either both are saved or neither is. This pattern is called a transactional outbox.

1. The transaction saves the change and a row with the email to send.
2. Right after it commits, the application tries to send the message.
3. If it dies before that, a background job finds the unsent row and finishes the work. With normal traffic it runs every minute.

The row also has its own key: the account, the kind of message and the specific occurrence, for example one attempt to collect payment for a given invoice. A second row with the same key is not saved.

[[figure:outbox-row]]

## Four moments when the server can die

The easiest way to check such a design is to ask at every step what happens if the power goes out right now.

[[figure:crash-map]]

The last two are the hardest. After a restart the program sees a row marked “being sent” and does not know whether the provider accepted the message. The outcome depends on what the provider can do:

| Mail provider | What can be done |
|---|---|
| Accepts an idempotency key, a fixed ID for each message sent | send again with the same key, and the provider recognises the repeat |
| Does not accept such a key | do not send again; mark the message for investigation |

In the second case you have to choose which is worse: no message or two identical ones. For payments I decided not to risk a second one and to report the case for checking instead.

### Where the limits come from

| Setting | Value | Reason |
|---|---|---|
| Number of attempts | 4 | after that a person takes over |
| Pauses between attempts | 5, 10 and 20 minutes | gives a brief provider outage time to pass |
| Retrying with the same key | up to 20 hours | the provider [remembers the key for 24 hours](https://resend.com/docs/dashboard/emails/idempotency-keys) |
| A message that was never sent | expires after 72 hours | after three days the news is out of date |

Twenty hours instead of twenty-four is a margin. The application counts from the moment the row was created, and the provider from the first request, which goes out a little later.

### A message that is no longer true

Retrying has one more effect. A subscriber could get a “payment failed” email despite having paid with another card a quarter of an hour earlier. Just before sending, the application therefore checks whether the content is still true. If the payment has gone through in the meantime, the message stays in the database with a note that it no longer applies.

[[figure:outdated]]

## Testing with a real database and a killed process

A mock database is not enough to test this code. [The test](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/9b90e27560cc632db946ac5f047378594adc72f3/web-1/tests/postgres/email-outbox.crash.test.ts) connects to a real PostgreSQL, starts a separate process and kills it with SIGKILL right after the write. The next sending run has to find the unsent row and send the message exactly once. A second test recreates the hardest case: the process dies after a test mail provider has accepted the message.

[[figure:kill-tests]]

SIGKILL matters here. Closing a program normally gives it time to clean up, while this signal gives none, just like a power cut.

## What to check in your own application

- Does the same event sent twice change the state only once?
- After an error, is the event processed again, or does it stay marked as done?
- What happens to the message if the server dies right after the payment is saved?
- Is a retried message still true?
- Who finds out about an event that could not be handled despite several attempts?

If one of these questions has no answer, settle it before payments become frequent. Similar rules apply to every [integration between systems](/software/integrations/), not only to payments.
