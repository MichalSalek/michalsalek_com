A language model can state a price that is not in the catalogue, and it will do so in the same confident tone as a real one. In casual conversation that hardly matters. In a shop, the customer sees 18 euros in the chat and 22 in the cart, and does not know which amount to believe.

I built a [demo shop with a shopping assistant](https://ecommerce-agent.michalsalek.com/chat) that solves this by dividing the work, not by giving the model a stricter instruction. This article describes that division. The code is [public](https://github.com/MichalSalek/ecommerce-agent-ai).

## Why “do not make things up” is not enough

A model builds its answer from the most likely words. If a conversation mentions several products and several prices, it can attach the price of one to the name of another. It can also add up a total and get it wrong. Telling it to “only give real prices” reduces the number of such mistakes, but gives you no way to detect the remaining ones.

A shop has a different goal: the numbers a customer sees should be filled in by a program from the catalogue. The easiest way to get close to that is for the model not to write numbers at all.

## What the model does and what the code does

| Task | Who does it |
|---|---|
| Understanding what the customer wants | model |
| Choosing a shop function: search, compare, show delivery rules | model |
| Checking the arguments of that function | code |
| Searching the catalogue | code |
| Describing the products found, the comparison and the delivery rules | code |
| Short advice and answers to other questions | model |
| Prices, totals, price differences, number of results | code |
| Deciding whether to add a product to the cart | code |

The model gets a list of shop functions and can ask for them to be called. Each comes with a description of its arguments, meaning the details it needs, such as a category and a maximum price. Before the function runs, the code checks them: their form with Zod, a ready-made data checking tool, and names against the catalogue. If the model gives a negative price or a category that does not exist, the function does not run and the model gets one chance to correct itself.

## Placeholders instead of numbers

After a search or a comparison, the code writes the main answer, so the model does not retype the prices in it. When the model words the answer, it is told to write placeholders where the numbers should go:

```text
The carafe costs [[price:carafe]], [[difference:carafe]] more than the dripper.
```

The application replaces each placeholder with a value from the catalogue. Before it does, it checks that the product with this ID is in the data the answer cites, for example in the search results or in the cart. This is a shortened extract from the [actual code](https://github.com/MichalSalek/ecommerce-agent-ai/blob/1a07b51af827c3f643f296209356388589b3ae67/src/application/chat/presentation-validation.ts):

```ts
text.replace(/\[\[(price|name):([^\]]+)\]\]/g, (_match, kind, id) => {
  if (!evidence.some(e => e.productIds.includes(id)))
    throw new Error("Unverified product reference.");
  const product = products.find(p => p.id === id)!;
  return kind === "price" ? `${product.price.toFixed(2)} EUR` : product.name;
});
```

If the model uses a placeholder for a product that is not in this data, the application rejects the answer. The cart total, the price difference and the number of products found work the same way: a program calculates them, not the model.

The model may still write an amount in digits despite the instruction. The application looks for such amounts in the text too and rejects those it cannot confirm, but I treat this only as an additional safeguard. Such a check does not recognise every way of writing an amount, and it does not always notice that a real amount has been attached to the wrong product. Placeholders are more reliable, and the most reliable answers are those written entirely by the code.

## Conditions first, similarity second

A customer writes: “something for my morning coffee, up to €40”. The sentence contains a need and a hard condition. Vector search, a method that compares meanings rather than exact words, handles the need well. It does not understand the price condition: a product for €60 can still be “similar” to the request.

So the conditions go into the query as an ordinary filter, and only the products that pass it are ranked by similarity. A final step drops results that are clearly weaker than the best one and those less similar to the question than a fixed minimum. Without that minimum, the search would return something whenever any product met the conditions, even if it did not fit the question at all.

## The code decides about the cart

Fixed rules in code decide whether a message is an instruction to add something to the cart. If a customer asks “what if I took two?”, nothing is added, even if the model reads it as consent.

The second problem is repetition. A browser can resend a message after a dropped connection. Every addition requested in the chat therefore gets an ID derived from the conversation and the message, and this ID is saved in the same operation as the change to the cart. When the same instruction comes back, the code recognises the ID and adds nothing.

## How to test it without paying for the model

Since the model only chooses functions and writes text, tests can replace it with prepared answers. A test supplies, for example, an answer with a product that does not exist and checks that the application rejects it. Such tests are fast, always give the same result and cost nothing.

They do not replace trials with a real model. They show that the code reacts well to mistakes, not how often the model makes them. The repository therefore contains both kinds, and I run the trials with a real model less often because they use up the usage allowance set by the company that provides the model.

## Where to start in your own shop

List the information in the assistant’s answers that could do harm if it were wrong: price, availability, delivery date, returns policy. For each item, decide which system it must come from. Only then choose a model.

The same rule works outside a shop. An assistant that reads invoices or contracts should also show amounts that a program read from a specific place in the document, not amounts retyped by the model. I describe such uses on the page about [AI in business](/software/ai-automation/).
