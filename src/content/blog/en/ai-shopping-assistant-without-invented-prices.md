> **In short:** the language model should understand the customer, and a program should supply the numbers. In my demo, the shop’s code fills in prices, totals and the contents of the cart, and it checks whatever the model writes before showing it.

A language model can state a price that is not in the catalogue, and it will do so in the same confident tone as a real one. In casual conversation that hardly matters. In a shop, the customer sees 18 euros in the chat and 22 in the cart, and does not know which amount to believe.

I built a [demo shop with a shopping assistant](https://ecommerce-agent.michalsalek.com/chat) that solves this by dividing the work, not by giving the model a stricter instruction. This article describes that division. The code is [public](https://github.com/MichalSalek/ecommerce-agent-ai).

## Why “do not make things up” is not enough

A model builds its answer from the most likely words. If a conversation mentions several products and several prices, it can attach the price of one to the name of another. It can also add up a total and get it wrong. Telling it to “only give real prices” reduces the number of such mistakes, but gives you no way to detect the remaining ones.

In a shop, every number a customer sees should be filled in by a program from the catalogue. The easiest way to achieve that is for the model not to write numbers at all.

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

The model gets a list of shop functions and can ask for them to be run. Each comes with a description of its arguments, meaning the details it needs, such as a category and a maximum price. Before the function runs, the code checks them: Zod, a ready-made data-checking tool, checks their form, and names are checked against the catalogue. If the model gives a negative price or a category that does not exist, the function does not run and the model gets one chance to correct itself.

## One question step by step

[[figure:one-question]]

The model’s advice has at most 400 characters. After a search, the model is asked to use one or two sentences from the catalogue in it, and the code replaces any product description that does not match the catalogue. If the advice fails the check, the customer still sees the results, because they do not depend on it.

[[figure:chat]]

## Placeholders instead of numbers

After a search or a comparison, the code writes the main answer, so the model does not retype the prices in it. When the model writes text itself, it is told to write placeholders where the numbers should go:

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

The model may still write an amount in digits despite the instruction. The application looks for such amounts in the text too and rejects the answer if it cannot confirm one of them. This is an additional safeguard, because the same amount can be written in many ways and it is easy to miss one. Placeholders are more reliable, and the most reliable answers are those written entirely by the code.

## Conditions first, similarity second

The sentence “something for my morning coffee, up to €40” contains a need and a hard condition. Vector search, a method that compares meanings rather than exact words, handles the need well. It does not understand the price condition: a product for €60 can still be “similar” to the request.

So the conditions go into the query as an ordinary filter, and only the products that pass it are ranked by similarity. A final step drops results that are clearly weaker than the best one and those less similar to the question than a fixed minimum.

### The toothbrush cup

Similarity of meaning can be surprising. I measured it for the demo catalogue and a question about morning coffee:

[[figure:similarity]]

To a search that compares meanings, a toothbrush cup is exactly as close to coffee as ceramic mugs are, because it is a cup too. A person would never confuse them. The code therefore has a list of the kinds of product that belong to the “coffee” group. When the model marks a search as “coffee”, only products on that list pass.

A second example from the same measurement: for “a winter coat”, a shop that sells no clothes returns just one result above the minimum: a wool throw.

## The code decides what goes into the cart

Fixed rules in code decide whether a message is an instruction to add something to the cart. If a customer asks “what if I took two?”, nothing is added, even if the model reads it as consent. An instruction in quotation marks or a request for a product from another shop adds nothing either.

The second problem is repetition. A browser can resend a message after a dropped connection. Every instruction to add something therefore gets its own number, derived from the conversation and the message, and the number is saved together with the cart. When the same instruction comes back, the code recognises the number and adds nothing.

## Three mistakes found in conversations with a real model

**The lost list.** A customer asked for something for coffee, looked at the details of the first product and then wrote “compare those five”. The application no longer passed the earlier list to the model, so the model searched for it again until it used up its limit of calls. Now the program, not the model, remembers the group shown last.

**The swapped product.** When comparing mugs and a carafe, the model put a travel mug in place of one of the two products. The check caught it, but the customer got no comparison. Today the program recognises catalogue names in the customer’s message itself and does not ask the model about them.

**An advantage that is not in the description.** The model wrote that the slats of a garden chair ensure good ventilation. The catalogue only says that the seat and back are slatted. Now, when describing a single product, the model chooses from statements based on the catalogue.

The common lesson: each time, what helped was moving another piece of work from the model to the code, not a longer instruction.

## An assistant that can say “I don’t know”

Asked whether boiling water can go into a glass carafe, an assistant could easily answer “yes, it is glass”. The catalogue, however, says nothing about temperature. The assistant therefore answers that, based on the description, it cannot confirm what temperature the carafe withstands. For the customer that is better than a firm answer that is only a guess.

## How to test it without paying for the model

Since the model only chooses functions and writes text, tests can replace it with prepared answers. A test supplies, for example, an answer with a product that does not exist and checks that the application rejects it. Such tests are fast, always give the same result and cost nothing.

Trials with a real model answer a different question: how often the model makes mistakes. They revealed the three mistakes described above, and each of them now has its own test with prepared answers.

## Where to start in your own shop

1. List the information that could do harm if it were wrong: price, availability, delivery date, returns policy.
2. For each item, decide which system it must come from.
3. Settle what the assistant says when that information is missing.
4. Only then choose a model.

The same rule works outside a shop. An assistant that reads invoices or contracts should also show amounts that a program read from a specific place in the document, not amounts retyped by the model. I describe such uses on the page about [AI in business](/software/ai-automation/), and what it costs to run an assistant in a [separate article](/blog/how-much-an-ai-assistant-costs-to-run/).
