Stripe tells an application about a payment by sending it an event, known as a webhook. If it gets no confirmation, it sends the event again, [for up to three days](https://docs.stripe.com/webhooks). That is sensible, because networks fail. It also means that sooner or later the application receives the same event twice and has to cope with it.

This is how I solved it in [Nailfolio](/portfolio/service-business-platform/): the subscription changes once, and the email about the payment neither gets lost nor goes out twice.

## Why checking for a known event is not enough

The first idea is a table with the IDs of handled events. An event arrives, the program checks the table, and if the ID is not there, it handles the event and adds the ID.

A moment passes between the check and the insert, though. If a second, identical event arrives in that moment, it does not find the entry either and gets handled again. The check and the write have to be one operation.

## The first to mark an event owns it

The event gets a row in the database saying that it has not been handled yet. Handling starts with an attempt to change that. This is a simplified piece of the [actual code](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/application/stripe/webhooks/stripe-webhook-claim.ts):

```ts
const claimed = await tx.stripeEvent.updateMany({
  where: { event_id: eventId, processed: false },
  data: { processed: true, processed_at: new Date() },
});
if (claimed.count === 0) throw new StripeEventAlreadyClaimedSignal();
```

The database changes the row only if it still has `processed: false`. The second process gets zero changed rows and backs out, and Stripe receives an ordinary confirmation, so it stops retrying.

Claiming the event and changing the subscription happen in one transaction. If something fails, both are undone: the event is unhandled again and can safely be repeated. If the mark were saved separately, an error would leave an event that is “handled” without any change to the subscription.

## Where the email gets lost

After the payment there is still a message to send. Both obvious orders are wrong:

- Email before the database write: the write fails, and the client has received confirmation of something that did not happen.
- Email after the write: the program dies in between, the payment is saved, and the message never goes out.

A database and a mail server cannot share one transaction. What you can do is save in the database the intention to send the message.

## The intention saved together with the change

The transaction that changes the subscription also creates a “to be sent” row. Either both are saved or neither is. This pattern is called a transactional outbox.

1. The transaction saves the change and the intention to send an email.
2. Right after it commits, the application tries to send the message.
3. If it dies before that, a job that runs every minute finds the unsent row and finishes the work.

The row also has its own key: the account, the kind of message and the specific occurrence, for example one attempt to collect a given invoice. A second identical intention is not saved.

## The hardest moment: sent or not

One case remains. The mail provider accepted the message, and the program died before it could record that. After a restart it sees a row “being sent” and does not know what happened.

| Mail provider | What can be done |
|---|---|
| Accepts an idempotency key | send again with the same key, and the provider recognises the repeat |
| Does not accept such a key | do not send again, mark the message for investigation |

In the second case you have to choose which is worse: no message or two identical ones. For payments I decided not to risk a second one and to report the case for checking instead. A key does not work forever either, because the provider remembers it for a limited time, so retries have a deadline.

## A check that has to be real

This code cannot be tested honestly against a pretend database. [The test](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/tests/postgres/email-outbox.crash.test.ts) starts a real PostgreSQL and a separate process, then kills it with SIGKILL right after the write. The next process has to find the intention and send the message exactly once. A second test kills the process after the provider has accepted the message.

## A checklist for your own shop

- Does the same event sent twice change the state only once?
- After an error, does the event return for handling, or does it stay marked as done?
- What happens to the message if the server dies right after the payment is saved?
- Who finds out about an event that could not be handled despite several attempts?

If one of these questions has no answer, settle it before your first big sale. Similar rules apply to every [integration between systems](/software/integrations/), not only to payments.
