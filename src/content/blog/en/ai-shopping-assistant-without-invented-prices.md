A language model can state a price that is not in the catalogue, and it will do so in the same confident tone as a real one. In casual conversation that hardly matters. In a shop, the customer sees 18 euros in the chat and 22 in the cart, and stops trusting both.

I built a [demo shop with a shopping assistant](https://ecommerce-agent.michalsalek.com/chat) that solves this by dividing the work, not by giving the model a stricter instruction. This article describes that division. The code is [public](https://github.com/MichalSalek/ecommerce-agent-ai).

## Why “do not make things up” is not enough

A model builds its answer from the most likely words. If a conversation mentions several products and several prices, it can attach the price of one to the name of another. It can also add up a total and get it wrong. Telling it to “only give real prices” reduces the number of such mistakes, but gives you no way to detect the remaining ones.

A shop needs a different guarantee: if a number reaches the screen, a program took it from the catalogue. That is possible when the model does not write numbers at all.

## What the model does and what the code does

| Task | Who does it |
|---|---|
| Understanding what the customer wants | model |
| Choosing a shop function: search, compare, show delivery rules | model |
| Checking the arguments of that function | code |
| Searching the catalogue | code |
| Wording the reply | model |
| Prices, totals, price differences, number of results | code |
| Deciding whether to add a product to the cart | code |

The model gets a list of shop functions and can ask for them to be called. Each has described arguments, and a Zod schema checks them before the function runs. If the model gives a negative price or a category that does not exist, the function does not run and the model gets one chance to correct itself.

## Placeholders instead of numbers

The most important part is simple. The model finishes its answer with text in which placeholders stand in for numbers:

```text
The dripper costs [[price:dripper]], which is [[difference:dripper]] less than the carafe.
```

The application replaces each placeholder with a value from the catalogue. Before it does, it checks that the product with this ID appeared in the search results of this conversation. This is a shortened piece of the [actual code](https://github.com/MichalSalek/ecommerce-agent-ai/blob/1a07b51af827c3f643f296209356388589b3ae67/src/application/chat/presentation-validation.ts):

```ts
text.replace(/\[\[(price|name):([^\]]+)\]\]/g, (_match, kind, id) => {
  if (!evidence.some(e => e.productIds.includes(id)))
    throw new Error("Unverified product reference.");
  const product = products.find(p => p.id === id)!;
  return kind === "price" ? `${product.price.toFixed(2)} EUR` : product.name;
});
```

If the model invents a product, the code does not find it in the results and rejects the answer. The customer sees neither the invented name nor the invented price. The cart total, the price difference and the number of products found work the same way: a program calculates them, in cents, not the model.

## Conditions first, similarity second

A customer writes: “something for my morning coffee, up to €40”. The sentence contains a need and a hard condition. Vector search handles the need well, because it compares the meaning of words. It does not understand the price condition: a product for €60 can still be “similar” to the request.

So the conditions go into the query as an ordinary filter, and only the products that pass it are ranked by similarity. A final step drops results that are too far from the best one. Without it the assistant always finds something, even when the shop has nothing suitable.

## The cart does not listen to the model

Fixed rules in code decide whether a message is an instruction to add something to the cart. If a customer asks “what if I took two?”, nothing is added, even if the model reads it as consent.

The second problem is repetition. A browser can resend a message after a dropped connection. Every addition requested in the chat therefore has an ID derived from the conversation and the message, saved together with the cart in one operation. When the same instruction comes back, the code recognises the ID and adds nothing.

## How to test it without paying for the model

Since the model only chooses functions and writes text, tests can replace it with prepared answers. A test supplies, for example, an answer with a product that does not exist and checks that the application rejects it. Such tests are fast, always give the same result and cost nothing.

They do not replace trials with a real model. They show that the code reacts well to mistakes, not how often the model makes them. The repository therefore contains both kinds, and I run the trials with a real model less often because they use up the provider’s limit.

## Where to start in your own shop

List the information in the assistant’s answers that could do harm if it were wrong: price, availability, delivery date, return conditions. For each item, decide which system it must come from. Only then choose a model.

The same rule works outside a shop. An assistant that reads invoices or contracts should also show amounts that a program read from an identified place, not amounts the model copied from memory. I describe such uses on the page about [AI in a business](/software/ai-automation/).
