# Blog

`/blog/` explains problems solved in Michał Sałek's own projects: how something broke,
what was changed and how it was checked. Readers are business owners looking for a
contractor and developers or tech leads looking at his work. Articles are part of the
static export; there is no CMS, database or runtime service.

## Sources

- `src/content/blog/posts.json`: one record per article. The order is the display order,
  newest first.
- `src/content/blog/{en,pl}/<slug>.md`: the article text in both languages.
- `src/content/blog/figures/<slug>.json`: the illustrations of the article as data, shared by both languages.
- `src/content/figures.mjs`: draws the figures and writes their text version.
- `src/content/blog.mjs`: labels, addresses and lookups.
- `src/content/markdown.mjs`: turns Markdown into HTML during the build. The browser
  receives finished HTML and no Markdown code.

## Article record

| Field | Meaning |
|---|---|
| `slug` | English, shared by both languages: `/blog/<slug>/` and `/pl/blog/<slug>/`. It never changes after publication |
| `publishedAt`, `updatedAt` | dates shown on the page, in the feed, the sitemap and structured data. Change `updatedAt` only with the text |
| `cover` | asset ID in `assets/library/catalog.json`, used for the link preview |
| `contactTopic` | subject prefilled in the contact form below the article |
| `projects` | portfolio project IDs; the article and those projects link to each other |
| `pl`, `en` | title up to 70 characters, description of 80 to 170 characters shown under the title |

## Supported Markdown

Second and third level headings, paragraphs, lists, tables, fenced code, bold text and
links. Links are either `https` or internal paths without a language prefix, such as
`/portfolio/`; the renderer adds the prefix and refuses unknown paths. Raw HTML and
images are refused. A `text` code block wraps on phones, other code scrolls sideways.

A line with `[[figure:name]]` alone places an illustration. A blockquote at the start of the
article is the short answer.

Both languages have the same number of sections, the same links, the same code and the
same figures in the same order.
`text` blocks may be translated.

## Figures

A figure explains the paragraph next to it: a mechanism, an order of events, a comparison of
measured numbers or a choice. If the text is just as clear without it, leave it out.

| Type | Use it for |
|---|---|
| `bars` | comparing measured values, also before and after |
| `columns` | a value that grows step by step |
| `lanes` | what two sides do, in order of time |
| `tree` | questions that lead to a decision |
| `failures` | steps and what happens when the server dies at each of them |
| `timeline` | real events with their time |
| `pages` | what lies next to what in a database |
| `tokens` | a sentence cut into tokens |
| `screenshot` | a real screen from the asset library |
| `calculator` | the monthly cost of models with the reader's own numbers |

Every figure has a `title` and texts as `{pl, en}`. The labels are real text: they stay readable
at 320px, and the Markdown mirror gets them as a list or a table. Do not draw text in images.
Numbers in a figure follow the same source rules as numbers in the article.

## Length and depth

Write as much as the material carries, usually 1,000 to 1,600 words in Polish. Each article has:

- the short answer at the start, in two to four sentences,
- two to four figures,
- something the reader will not find elsewhere: how the thing was measured, a mistake found in
  tests, a number worked out from real data or a surprising result,
- a practical ending: a checklist or questions the reader can use in their own work.

Every section adds a fact, a measurement, an example or a decision. Cut a section that only
repeats, announces or summarises.

## Content rules

- Every statement needs a source: public code, a recorded measurement or official
  documentation. Link to the code at a fixed commit, so it keeps showing what the text says.
- Name the test in the sentence that gives its result. Do not add a sentence about what the
  result is not, or any other excuse nobody asked for: it plants a doubt the reader did not have.
- Prices of outside services carry the date they were read and a link to the price list.
- Client and employer names, internal paths and personal data stay out of the text.
- Explain a technical term when it first appears.
- The author is Michał Sałek and the text uses the first person.

## Adding an article

1. Add the record at the top of `posts.json`, both Markdown files and the file with figures.
2. Run `npm test` for the contract and `npm run check` for the complete export.
3. Read both languages on a phone and on a desktop, then publish through the normal
   release process.

## Discovery

The build adds articles to the sitemap with their update date, to `/blog/feed.xml` and
`/pl/blog/feed.xml`, to `llms.txt` and to the Markdown mirrors. Articles export
BlogPosting data with the person as author and the company as publisher.
