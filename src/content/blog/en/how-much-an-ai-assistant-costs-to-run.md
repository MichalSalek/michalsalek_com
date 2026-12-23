Before commissioning an AI assistant, people usually ask about two amounts: what it costs to build and what it costs to run. The first depends on the scope and needs its own estimate. The second, as far as the AI model is concerned, you can work out yourself in a few minutes. Here is an example.

## What you pay the model provider for

Providers count tokens, which are pieces of text usually shorter than a word. You pay separately for input tokens (everything the application sends to the model) and output tokens (the answer). Output tokens cost several times more.

The input contains far more than the customer’s question: the instructions for the model, the description of the actions it can carry out, the products or documents found, and the earlier part of the conversation. In a test of my [demo shop with an assistant](/portfolio/ai-shopping-assistant/) with a real model, one call used 1,974 input and output tokens in total, not counting those from the provider’s cache, which I describe below.

## The monthly cost formula

```text
cost = conversations × messages per conversation × model calls per message
       × (input tokens × input price + output tokens × output price) / 1,000,000
```

A model call is one request sent to the model, and it is easy to overlook that a single customer message may need several. An assistant that uses shop functions often asks the model twice: first what to do, then how to describe the result. In my demo, one message can need up to four calls.

## Example: 1,000 conversations a month

I assume 6 customer messages per conversation, 2 model calls for each and an average of 2,000 tokens per call, of which 1,700 are input and 300 are output. That gives 20.4 million input tokens and 3.6 million output tokens a month. These are assumptions for the example, so replace them with your own numbers.

| Model | Input price per 1M | Output price per 1M | Cost per month |
|---|---:|---:|---:|
| Claude Haiku 5.5 | $0.10 | $0.50 | $3.84 |
| gpt-6-luna | $0.10 | $0.50 | $3.84 |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $15.12 |
| Claude Sonnet 5.6 | $2.00 | $10.00 | $76.80 |
| Claude Opus 5.6 | $4.00 | $20.00 | $153.60 |
| gpt-6.3-astra | $8.00 | $40.00 | $307.20 |

I took these prices from the price lists of [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing) and [Google](https://ai.google.dev/gemini-api/docs/pricing) on 23 December 2026. They change often, so check them again before you decide.

The most expensive model in the table costs eighty times more than the cheapest. It therefore makes sense to check which of the cheaper models can do the job, and to test that on real customer questions rather than rely on general rankings.

## What raises the bill

- **Long conversations.** The model does not remember earlier messages, so the application sends them every time. The tenth message costs more than the first. Shortening the history to what is needed helps.
- **Too much retrieved data.** Sending the model twenty products instead of five means four times more tokens for the product data alone, and the answer is not necessarily better.
- **Retries.** When an answer is unusable, the application asks again and the provider bills both attempts. I cover this in the article on [model provider outages](/blog/when-an-ai-provider-stops-answering/).
- **No limit.** People who are not customers can use a public chat too, and you pay for their messages. You need a message limit in the application and a spending limit with the provider.

Caching, where the provider stores text it has already processed, can lower the bill: the repeated beginning of a request can be charged at as little as a twentieth of the price. The application has to send it in exactly the same form every time, and often enough for the stored text not to expire, and storing it can cost extra. With a few dozen conversations a day the saving may be small.

## What this amount leaves out

At a thousand conversations a month, a cheaper model can be the smallest item. There is also the server and database, monitoring, fixes after changes in the shop, and the time of a person who reads some of the conversations and checks whether the answers are good. That last task is the one most often forgotten, and without it nobody knows whether the assistant helps customers.

## What to settle before you commission one

Ask the contractor about three things: the assumptions behind the usage estimate, the way real usage will be measured after launch, and what happens when the limit is exceeded. If the answer to the last question is “the assistant stops working”, settle what the customer will see at that point.

If you want to calculate this for your company, [write to me](/contact/). All I need is a description of what customers ask about and how many such questions you get in a month.
