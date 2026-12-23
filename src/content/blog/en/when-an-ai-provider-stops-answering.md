The first version of an AI feature usually looks like this: one model, one request and one access key for the provider’s service. It works until the provider refuses to answer, for example because a limit has been used up. Then the user sees an empty screen while the program keeps trying the same thing.

I hit such a limit while testing the assistant in my [demo shop](/portfolio/ai-shopping-assistant/). The provider allowed 200,000 tokens a day (a token is a piece of text, usually shorter than a word). The counter stood at 199,453 when the next request needed 2,390 tokens. The answer was: try again in 797 seconds. Retrying every second would have achieved nothing.

## What the customer should see

When the model does not answer, the rest of the application can still work. It is worth planning this before the first outage:

- say that there will be no answer now, and say when to try again if the provider stated it,
- keep what the customer wrote,
- leave the features that work without a model switched on.

In the demo shop, when the limit is used up, you can still browse the catalogue and use the cart, while the chat shows a countdown and keeps the conversation.

## When one provider is enough

If the AI feature is an extra that a few people use each day, one provider, a sensible time limit for the answer and a clear message are enough. A second provider means a second agreement, a second key and a second set of tests.

Add it when an interruption has a real cost because it stops a team’s work or customer service. The rest of this article describes how to build such a setup and is mainly for developers.

## Different errors need different reactions

The most common mistake is to treat every error the same way. A wrong key will still be wrong a minute later, while a per-minute limit renews itself. In [llm-models-chain](https://github.com/MichalSalek/llm-models-chain), a library I wrote for this purpose, the reaction depends on the kind of error:

| What happened | What the program does |
|---|---|
| No connection or a timeout | skips the provider for the rest of the batch, asks the next one |
| Error 401 or 403, wrong key | skips the provider for the rest of the batch, asks the next one |
| Per-minute limit | with retries switched on, waits and asks again, within a total waiting limit for the batch |
| Daily or unknown limit | skips the provider for the rest of the batch, asks the next one |
| Server error, truncated or empty answer | asks the next one but does not write the provider off |
| Budget exceeded | stops and reports an error |

A batch is a group of requests processed together, for example a thousand documents. If the first provider is down and the program finds that out again for every document, waiting two minutes each time, the waiting alone takes more than a day.

## The order of providers affects answer quality and data protection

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

A smaller model may give a worse answer, so the backup is not always a good replacement. Sometimes it is better to show “try again later” than to return a weak answer. And if the documents contain personal data, a company you have no suitable agreement with cannot be the backup provider. That is why the list can be narrowed for each task, for example to a model on your own server.

With every result, the library reports which provider answered. Without that information it is easy to miss that the backup model has been handling everything for a week.

## Failed attempts count towards the budget too

An answer cut off halfway or written in the wrong format is useless to the program, but the provider bills it all the same. If the cost counter covers only successful answers, it shows zero during a series of errors while the bill grows. Usage therefore has to be added to the counter before the program judges the answer.

Such a counter is an approximation. It sees only the attempts for which the provider reported usage. The program checks spending before each request, so the last request can take it over the threshold, and several parallel requests can take it further. Set a hard limit with the provider as well. I describe how to estimate the amount itself in the article on [what an AI assistant costs to run](/blog/how-much-an-ai-assistant-costs-to-run/).
