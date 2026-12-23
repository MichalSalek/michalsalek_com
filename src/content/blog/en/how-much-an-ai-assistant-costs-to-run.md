Before ordering an AI assistant, people usually ask about two amounts: what it costs to build and what it costs to run. The first depends on the scope and needs its own estimate. The second, as far as the model is concerned, you can work out yourself in a few minutes. Here is an example.

## What you pay the model provider for

Providers count tokens, which are pieces of text usually shorter than a word. You pay separately for input tokens (everything the application sends to the model) and output tokens (the answer). Output tokens cost several times more.

The input contains far more than the customer’s question: the instructions for the model, the description of available functions, the products or documents found, and the earlier part of the conversation. In my [demo shop with an assistant](/portfolio/ai-shopping-assistant/), one measured answer to a short message used 1,974 tokens in total, although the customer wrote a single sentence.

## The formula for a month

```text
cost = conversations × messages per conversation × model calls per message
       × (input tokens × input price + output tokens × output price) / 1,000,000
```

Calls per message are the easiest part to overlook. An assistant that uses shop functions often asks the model twice: first what to do, then how to describe the result. In my demo, one message can need up to four calls.

## Example: 1,000 conversations a month

I assume 6 customer messages per conversation, 2 model calls for each and 2,000 tokens per call, of which 1,700 are input and 300 are output. That gives 20.4 million input tokens and 3.6 million output tokens a month. These are assumptions for the example, so replace them with your own numbers.

| Model | Input price per 1M | Output price per 1M | Cost per month |
|---|---:|---:|---:|
| Claude Haiku 5.5 | $0.10 | $0.50 | $3.84 |
| gpt-6-luna | $0.10 | $0.50 | $3.84 |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $15.12 |
| Claude Sonnet 5.6 | $2.00 | $10.00 | $76.80 |
| Claude Opus 5.6 | $4.00 | $20.00 | $153.60 |
| gpt-6.3-astra | $8.00 | $40.00 | $307.20 |

I read these prices on 23 December 2026 in the price lists of [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing) and [Google](https://ai.google.dev/gemini-api/docs/pricing). They change often, so check them again before you decide.

The most expensive model in the table costs eighty times more than the cheapest. It is therefore worth starting with the question of which cheapest model can do the job, and testing it on real customer questions instead of general rankings.

## What raises the bill

- **Long conversations.** The model does not remember earlier messages, so the application sends them every time. The tenth message costs more than the first. Shortening the history to what is needed helps.
- **Too much retrieved data.** Twenty products in the prompt instead of five means several times more tokens, and the answer is rarely better.
- **Retries.** When an answer is unusable, the application asks again and the provider bills both attempts. I cover this in the article on [model provider outages](/blog/when-an-ai-provider-stops-answering/).
- **No limit.** Someone who is not a customer can use a public chat too. You need a message limit in the application and a spending limit at the provider.

Caching lowers the bill: the repeated beginning of a prompt can be charged at as little as a twentieth of the price, provided the application always sends it in exactly the same form.

## What this amount leaves out

At a thousand conversations a month, the model is often the smallest item. There is also the server and database, monitoring, fixes after changes in the shop, and the time of a person who reads some of the conversations and checks whether the answers are good. That last item is the one most often left out, and it decides whether the assistant helps customers.

## What to settle before you order

Ask the contractor for three things: the assumptions behind the usage estimate, the way real usage will be measured after launch, and what happens when the limit is exceeded. If the answer to the last question is “the assistant stops working”, settle what the customer will see at that point.

If you want to calculate this for your company, [write to me](/contact/). It is enough to describe what customers ask about and how many such questions there are in a month.
