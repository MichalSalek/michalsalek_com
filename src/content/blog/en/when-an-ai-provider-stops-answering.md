The first version of an AI feature usually looks like this: one model, one call, one key. It works until the provider answers with error 429, which means “limit exceeded”. Then the user sees an empty screen while the program keeps trying the same thing.

I ran into this while testing my own shop with an assistant. The provider allowed 200,000 tokens a day, and the counter stood at 199,453 when the next request asked for 2,390. The answer was: try again in 797 seconds. Retrying every second would not have helped at all.

## Different errors need different reactions

The most common mistake is to treat every error the same way. A wrong key will not fix itself after a minute, while a per-minute limit will. In [llm-models-chain](https://github.com/MichalSalek/llm-models-chain), a library I wrote for this purpose, the reaction depends on the kind of error:

| What happened | What the program does |
|---|---|
| No connection or a timeout | skips the provider for the rest of the run, asks the next one |
| Error 401 or 403, wrong key | skips the provider for the rest of the run, asks the next one |
| Per-minute limit | can wait the stated time and try again |
| Daily or unknown limit | skips the provider for the rest of the run, asks the next one |
| Server error, truncated or empty answer | asks the next one but does not write the provider off |
| Budget exceeded | stops and reports an error |

“For the rest of the run” matters when you process, say, a thousand documents. If the first provider is down and the program finds that out again for every document, waiting two minutes each time, you lose more than a day to waiting alone.

## The order of providers is a decision, not a detail

A list of providers looks like configuration, but it is a decision about quality and about data:

```ts
const chain = new LlmChain({
  providers: [
    { id: 'hosted', baseUrl: 'https://api.groq.com/openai/v1', model: 'openai/gpt-oss-120b', apiKey: process.env.GROQ_API_KEY },
    { id: 'local', baseUrl: 'http://127.0.0.1:8080/v1', model: 'your-local-model', tags: ['local'] },
  ],
  budgetUsd: 5,
});
```

A smaller model may give a worse answer, so a fallback is not always a good replacement. Sometimes it is better to show “try again later” than to return a weak answer. And if the documents contain personal data, a company you have no suitable agreement with cannot be the fallback. That is why the list can be narrowed for each task, for example to a model on your own server.

The result always says which provider answered. Without that information you will not notice that the fallback model has been handling everything for a week.

## The budget counts failed attempts too

An answer cut off halfway or an invalid JSON document is useless to the program, but the provider bills it all the same. If the cost counter covers only successful answers, it shows zero during a series of errors while the bill grows. Usage therefore has to be added before the program judges the answer.

Such a counter is an approximation. It checks spending before each request, so the last one can exceed the threshold, and several parallel requests can exceed it further. Set a hard limit at the provider as well. I describe how to estimate the amount itself in the article on [what an AI assistant costs to run](/blog/how-much-an-ai-assistant-costs-to-run/).

## What the user should see

Switching providers shortens interruptions but does not remove them. When all of them fail, the application has to behave predictably:

- say that there will be no answer now, and give the time if the provider stated it,
- keep what the user wrote,
- leave the parts that do not need a model working.

In the shop with an assistant this means that when the limit is used up, you can still browse the catalogue and use the cart, while the chat shows a countdown and keeps the conversation.

## When this is too much

If the AI feature is an extra that a few people use each day, one provider, a sensible timeout and a clear message are enough. A second provider means a second agreement, a second key and a second set of tests. Add it when an interruption has a real cost: when it stops a team’s work or customer service.
