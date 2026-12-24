> **In short:** at 1,000 conversations a month, the model alone costs from a few dollars to a few hundred, depending on which one you choose. Long conversations and several model requests per customer message raise the bill fastest. Below you will find the formula and a calculator for your own numbers.

Before commissioning an AI assistant, people usually ask about two amounts: what it costs to build and what it costs to run. The first depends on the scope and needs its own estimate. The second, as far as the AI model is concerned, you can work out yourself in a few minutes.

## What you pay the model provider for

Providers count tokens, which are pieces of text usually shorter than a word. You pay separately for input tokens (everything the application sends to the model) and output tokens (the answer). Output tokens cost several times more.

The input contains far more than the customer’s question: the instructions for the model, the description of the actions it can carry out, the products or documents found, and the earlier part of the conversation. In a test of the assistant in my [demo shop](/portfolio/ai-shopping-assistant/), using a real model, one request to the model used 1,974 input and output tokens charged at the full price. The repeated part of a request can be cheaper, as I describe below.

### Some languages cost more

[[figure:tokens]]

Polish words break into pieces more often, because the list of such pieces was built mostly from English texts and Polish changes the endings of most words. I counted longer texts too. Three articles on this blog have fewer words in Polish than in English, yet they take between 32 and 45% more tokens.

The conclusion is practical. The fixed instructions for the model, which the customer never sees, can be written in English while the answers stay in the customer’s language. Every provider splits text in its own way, so check the exact difference with the one you choose.

## The monthly cost formula

```text
cost = conversations × messages per conversation × model calls per message
       × (input tokens × input price + output tokens × output price) / 1,000,000
```

A model call is one request sent to the model. It is easy to overlook that a single customer message may need several. An assistant that uses shop functions often asks the model twice: first what to do, then how to describe the result. In my demo, one message can need up to four calls.

## The calculator

To start with, I entered 1,000 conversations with 6 customer messages each, 2 calls per message and an average of 2,000 tokens per call, of which 300 are output. That is 20.4 million input tokens and 3.6 million output tokens a month.

[[figure:calculator]]

The prices come from the price lists of [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing) and [Google](https://ai.google.dev/gemini-api/docs/pricing). They change often, so check them again before you decide.

Per conversation, the cheapest model on this list costs about 0.4 cents, Claude Sonnet 5.6 just under 8 cents, and the most expensive one about 31 cents. The dearest costs eighty times as much as the cheapest. It therefore makes sense to check which of the cheaper models can do the job, and to test that on real customer questions rather than rely on general rankings.

## Why a long conversation costs more than it seems

The model does not remember earlier messages. The application therefore sends it the whole conversation again with every message.

[[figure:growing-conversation]]

In this example, with one call per message, a conversation with 6 messages uses 10,200 input tokens in total, and one with 12 messages uses 29,400. It is twice as long and almost three times as expensive on the input side.

It helps to send only the latest part of the conversation together with a short record of what was agreed, such as the budget and the chosen products. My demo passes at most twelve recent messages to the model and keeps the list of products shown in the program.

## What else raises the bill

- **Too much retrieved data.** Sending the model twenty products instead of five means four times more tokens for the product data alone, and the answer is not necessarily better.
- **Retries.** When an answer is unusable, the application asks again and the provider bills both attempts. I cover this in the article on [model provider outages](/blog/when-an-ai-provider-stops-answering/).
- **No limit.** People who are not customers can use a public chat too, and you pay for their messages. If a script sends 10,000 messages, then with the assumptions from the calculator and Claude Sonnet 5.6 you pay 128 dollars for them.

Caching, where the provider stores text it has already processed, can lower the bill: the repeated beginning of a request can be charged at as little as a twentieth of the price. The application has to send that beginning in exactly the same form every time, and often enough for the stored text not to expire. Storing it can also cost extra. With a few dozen conversations a day the saving may be small.

## The limits I set in my demo

| Limit | Value |
|---|---|
| Customer messages in one conversation | 20 |
| Length of the whole conversation | 24,000 characters |
| Model calls per message | 4 |
| Length of a model answer | 1,024 tokens, or 384 when it only adds short advice |

Then there is the simplest saving: part of the work needs no model. When a customer clicks a ready-made question, such as “show garden furniture up to €150”, the program searches the catalogue straight away. Such a search costs nothing and does not depend on the provider’s limit.

## How to measure your own usage

The provider reports usage with every answer, so after launch it is enough to save it together with the conversation number:

```ts
const { usage } = await response.json();
saveUsage({ conversationId, model, input: usage.prompt_tokens, output: usage.completion_tokens });
```

After a week you can see the average cost of a conversation and the most expensive ones. Those are the ones to read first, because they show what to improve.

## What this amount leaves out

At a thousand conversations a month, a cheaper model can be the smallest item on the bill. There is also the server and database, monitoring, fixes after changes in the shop, and the time of a person who reads some of the conversations and checks whether the answers are good. That last task is the one most often forgotten, and without it nobody knows whether the assistant helps customers.

## What to settle before you commission one

Ask the contractor four things:

- what assumptions the usage estimate is based on,
- how you will measure the real cost of one conversation after launch,
- which tasks the assistant will do without asking the model,
- what the customer will see when the limit runs out.

If you want to calculate this for your company, [write to me](/contact/). All I need is a description of what customers ask about and how many such questions you get in a month.
