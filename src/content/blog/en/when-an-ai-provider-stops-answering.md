Applications with AI features, such as a customer chat, usually do not have their own language model, the program that writes the answers. They send questions to a company that provides one and wait for the answer. For people who build or commission such applications, I describe what should happen when no answer comes.

> **In short:** sooner or later a model provider refuses to answer, most often because a usage limit has run out. The rest of the application should keep working, and the customer should know when to try again. A second provider helps, but only if its model really copes with the same task.

The first version of an AI feature usually looks like this: one model, one request and one access key for the provider’s service. It works until the provider refuses to answer, for example because a limit has been used up. Then the user sees an empty screen while the program keeps trying the same thing.

## What a used-up limit looks like

I hit such a limit while testing the assistant in my [demo shop](/portfolio/ai-shopping-assistant/). The provider counts tokens, which are pieces of text usually shorter than a word.

[[figure:daily-limit]]

Retrying every second would have achieved nothing, and the provider itself said how long to wait.

### Where the 797 seconds come from

These two refusals reveal how such a limit works. The first request was 1,843 tokens over the limit, the second 1,215. Divided by the waiting time, both give the same result: about 2.3 tokens per second. That is exactly 200,000 tokens spread evenly over a whole day.

So the limit does not renew at midnight. It comes back gradually, about 139 tokens a minute.

[[figure:waiting]]

A “try again in a moment” message would be untrue in this situation.

## What the customer should see

When the model does not answer, the rest of the application can still work. It is worth planning this before the first outage:

- say that there will be no answer now, and say when to try again if the provider stated it,
- keep what the customer wrote,
- leave the features that work without a model switched on.

This is how it looks in the demo shop:

| Feature | What happens to it when the limit is used up |
|---|---|
| Browsing the catalogue | works |
| Cart | works |
| Ready-made questions in the chat, for example about garden furniture | work, because the program does the search |
| A question in the customer’s own words | gets no answer for now, and the chat shows a countdown |
| The conversation so far | stays on the screen |

The countdown also survives a page refresh, and the retry button stays disabled until it ends. Search results that the shop has already found stay on the screen, even if no limit was left for the model’s advice.

## When one provider is enough

If the AI feature is an extra that a few people use each day, one provider, a sensible time limit for the answer and a clear message are enough.

| | One provider | Two providers |
|---|---|---|
| Agreements and access keys | one set | two sets |
| Conversations to test | on one model | the same ones on both models |
| What the customer sees during an outage | a message and the waiting time | an answer from the second model |
| When it pays off | when AI is an extra | when an interruption stops a team’s work or customer service |

### The backup model that swapped the roles

My demo once had a smaller backup model. Technically everything worked: when the main one refused in the middle of a conversation, the backup took over and added the product to the cart exactly once.

Then, in an ordinary conversation in Polish, both models got the same question a few seconds apart.

[[figure:swapped-roles]]

Neither answered well, but only the backup confused who was the customer and who was the shop.

Since then the demo has had one model, and when the limit is used up, it shows a countdown. A backup model has to be tested on the same conversations as the main one. The fact that it answers does not mean that it can stand in.

## Different errors need different reactions

From here on, the article is mainly for developers.

The most common mistake is to treat every error the same way. A wrong key will still be wrong a minute later, while a per-minute limit renews itself. In [llm-models-chain](https://github.com/MichalSalek/llm-models-chain), a library I wrote for processing larger batches of requests, the reaction depends on the kind of error. A batch is a group of requests processed together, for example a thousand documents.

[[figure:decision]]

A provider that is down drops off the list for the rest of the batch, because checking it again for every document would take a very long time.

[[figure:dead-provider]]

### One error code, two meanings

A per-minute limit and a daily limit come back with the same code, 429. Only the text of the message tells them apart: it says “per minute” or “per day”, sometimes just an abbreviation, TPM (tokens per minute) or TPD (tokens per day). The library looks for these words:

```ts
const kind = /per[ _-]?minute|\b(?:tpm|rpm|itpm|otpm)\b/i.test(text) ? 'minute'
  : /per[ _-]?day|\b(?:tpd|rpd)\b/i.test(text) ? 'daily' : 'unknown';
```

If it finds none, it assumes the worse case and does not wait. Waiting a minute for a limit that takes a day to renew would be a waste of time.

[[figure:same-code]]

## The order of providers, the budget and personal data

The order is set in the configuration. In this example the program first asks a model at an external provider and, if that fails, a model on your own server. The budget is 5 dollars and covers only providers that have a price set; the prices in the example are placeholders. The last option switches on retries after a per-minute limit.

```ts
const chain = new LlmChain({
  providers: [
    {
      id: 'hosted',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'openai/gpt-oss-120b',
      apiKey: process.env.GROQ_API_KEY,
      price: { input: 1, output: 2 }, // USD per million tokens, replace with the current price list
    },
    { id: 'local', baseUrl: 'http://127.0.0.1:8080/v1', model: 'your-local-model', tags: ['local'] },
  ],
  budgetUsd: 5,
  rateLimitRetry: { maxRetries: 1, maxWaitMs: 65_000 },
});
```

[[figure:fallback]]

If the documents contain personal data, a company you have no suitable agreement with cannot be the backup provider. That is why the list can be narrowed for each task, for example to a model on your own server.

With every result, the library reports which provider answered. Without that information it is easy to miss that the backup model has been handling everything for a week.

## Failed attempts count towards the budget too

An answer cut off halfway or written in the wrong format is useless to the program, but the provider bills it all the same. If the cost counter covers only successful answers, it shows zero during a series of errors while the bill grows. Usage therefore has to be added to the counter before the program judges the answer.

Such a counter is an approximation. It sees only the attempts for which the provider reported usage. The program checks spending before each request, so the last request can take it over the threshold, and several parallel requests can take it further. Set a hard limit with the provider as well.

### Tokens counted twice

The first version of my library made a counting mistake of its own. Some providers report the total number of tokens and the number of output tokens, but not the number of input tokens. The program took the total as input and then added the output as well.

[[figure:counted-twice]]

The fix is a single subtraction, but without a test for such a provider the budget would run out too early and nobody would know why.

I describe how to estimate what the model will cost in the article on [what an AI assistant costs to run](/blog/how-much-an-ai-assistant-costs-to-run/).

## What to check in your own application

- What would the customer see if the provider refused right now?
- Does the program tell a limit that passes in a minute from one that takes much longer?
- Which features work without the model?
- Has the backup model been through the same conversations as the main one?
- Can you see which model has been answering this week?
