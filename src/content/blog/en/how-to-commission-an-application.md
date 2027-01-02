This article is for business owners who want to commission their own application, for example to take job requests or bookings, and do not know how to start the conversation with a software contractor. It shows what to prepare beforehand, what to ask and how to compare two quotes. That makes it easier to get a quote that covers what the business really needs.

> **In short:** you do not need a specification before talking to a contractor. A description of one process, three jobs you have already done and a way to tell that the application works are enough. Compare quotes by what they cover, and ask what happens when something fails.

A conversation about an application often starts with a list of features: sign-in, dashboard, notifications, reports. Such a list is hard to price, because it does not say who will use it and why. Below I describe what you can prepare yourself in one afternoon.

## Start with the work that takes time

Pick one recurring task and work out how much time it takes. The figure does not have to be exact. It should show whether an application could pay off.

[[figure:cost-of-now]]

In this example there are 70 hours a month to win back. With a number like that it is easier to judge a quote and decide where to start. If the figure comes to an hour a month, look for another process or a ready-made program.

## Describe the process on one page

The contractor knows the technology but has yet to learn how you work. Five short answers help. In a service business they might look like this:

| Question | Example answer |
|---|---|
| What starts the work? | a customer calls or writes to say that the boiler has broken down |
| Who deals with it? | the office takes the request and a technician goes to the site |
| What has to be recorded? | the address, the boiler model, a photograph of the rating plate, the appointment date |
| What is the result? | a signed report and an invoice |
| Where does information get lost today? | photographs stay on the technician’s phone |

Add three real jobs: one ordinary, one difficult and one that went wrong. Remove personal data from them. The difficult job is especially valuable to a contractor, because it shows the exceptions.

## Decide what goes into the first version

The first version should handle one process from beginning to end. The rest is better added after a few weeks of use, when you know what is really missing.

| Feature | When |
|---|---|
| Taking a request and photographs of the repair | in the first version |
| The technician’s job list on a phone | in the first version |
| A report signed by the customer | in the first version |
| Automatic invoice | later, once reports are complete |
| Report for the owner | later, after a month of collecting data |
| A page where customers see their jobs | later, if customers ask for it |

[[figure:journey]]

## Write down how you will know it works

A requirement such as “it should be intuitive” is hard to check. An example with a specific person and result takes a minute to check. It is worth putting a few such sentences in the contract:

| Hard to check | Easy to check |
|---|---|
| the application is fast | the job list opens on a phone within two seconds |
| the data is secure | a former employee cannot open a job, even with a link to it |
| photographs are saved | after a loss of signal, a photograph is sent automatically once the network returns |
| requests do not get lost | every request has a number that the customer receives at once |

## Five questions worth asking a contractor

Anyone can show an application in which everything goes to plan. The difference is visible in the answers to questions about what happens when something goes wrong.

| Question | What the answer should contain |
|---|---|
| What happens when a notification of the same payment arrives twice? | the application recognises the repeat and records one payment |
| What does an employee see when an external program does not answer? | a message, while the data is saved and sent again |
| How do you check the application before delivering changes? | tests run with every change and a trial run on a copy of the data |
| How many people can use it at once? | a measurement, or a plan for taking one |
| What do I get if we stop working together? | the code, the data, login details and instructions for running it |

The first question looks like a detail, but such a fault means mistakes in your accounts.

[[figure:paid-twice]]

I described what this looks like from the inside in the article on [repeated payments](/blog/stripe-webhook-delivered-twice/). There is a [separate article](/blog/postgresql-write-conflicts-under-load/) on how many people can use an application at once. In a test with 300 simulated people, one message in four failed until I changed how the application wrote to the database.

## How to compare two quotes

Quotes often differ in scope, and a missing item is easy to overlook. Set both out under the same headings, and only then look at the price.

| What it covers | Quote A | Quote B |
|---|---|---|
| Screens and basic functions | yes | yes |
| Moving the current data | charged separately | yes, with a trial run on a copy |
| Handling errors and repeats | no information | described with examples |
| Tests | “at the end” | with every change |
| Training the team | no | one meeting and a guide |
| Fixes after launch | charged by the hour | within an agreed period and scope |

In this example quote A may be cheaper on paper. The missing work will have to be done anyway, only later and often in a hurry. Ask for the gaps in the quote to be filled before you compare the amounts.

## Whose name should the domain, server and code be in?

Settle this before the first payment, because it is harder to change later.

| Item | What to agree |
|---|---|
| Domain and email | in your company’s name |
| Server and database | in your company’s name, with access for the contractor |
| Payment provider account | in your company’s name |
| Application code | as agreed in the contract, with a copy in your company’s repository, where code is kept |
| Backups | in a place you can reach without the contractor |

## A plan for the first month

The work does not end at launch. Most comments come in when the application is used by people who took no part in the conversations.

[[figure:after-launch]]

After a month, go back to the figure from the beginning and check how long the same task takes now. It is then easier to decide whether to invest further, and in what.

## What to prepare for the first conversation

- one task and the time it takes today,
- answers to the five questions about the process,
- three jobs without personal data,
- the names of the programs you use now,
- two or three sentences on how you will know that the application works.

If something on this list is missing, you can still [write to me](/contact/). We will work out the remaining answers in the conversation. I describe the scope of such work on the page about [custom applications](/software/custom-software/).
