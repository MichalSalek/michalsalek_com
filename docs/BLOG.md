# Blog

`/blog/` explains problems solved in Michał Sałek's own projects: how something broke,
what was changed and how it was checked. Readers are business owners looking for a
contractor and developers or tech leads looking at his work. Articles are part of the
static export; there is no CMS, database or runtime service.

## Sources

- `src/content/blog/posts.json`: one record per article. Newer articles come first; articles of
  the same day keep the order of the file, which is also the order of “next article”.
- `src/content/blog/{en,pl}/<slug>.md`: the article text in both languages.
- `src/content/blog/figures/<slug>.json`: the illustrations of the article as data, shared by both languages.
- `src/content/figures.mjs`: draws the figures and writes their text version.
- `src/content/blog-rules.mjs`: the rules below that a program can check. The unit tests apply them to every
  article, and tools that prepare articles call the same functions.
- `src/content/blog.mjs`: labels, addresses and lookups.
- `src/content/markdown.mjs`: turns Markdown into HTML during the build. The browser
  receives finished HTML and no Markdown code.

## Article record

| Field | Meaning |
|---|---|
| `slug` | English, shared by both languages: `/blog/<slug>/` and `/pl/blog/<slug>/`. It never changes after publication |
| `publishedAt`, `updatedAt` | dates shown on the page, in the feed, the sitemap and structured data. Change `updatedAt` only with the text |
| `featured` | also listed on the homepage; keep three, for business owners and for developers |
| `cover` | ID of a picture from `assets/library/catalog.json` that shows the subject, its own for every article: in lists, at the opening and in link previews. Never a statistic instead |
| `preview` | the figure that stands for the article on offer pages; a drawn one that is clear without the text |
| `contactTopic` | subject prefilled in the contact form below the article |
| `projects` | portfolio project IDs; the article and those projects link to each other |
| `services` | offer pages on the same subject; each lists up to three articles, the first page named is the closest one |
| `pl`, `en` | title up to 70 characters, description of 80 to 170 characters shown under the title |

## Supported Markdown

Second and third level headings, paragraphs, lists, tables, fenced code, bold text and
links. Links are either `https` or internal paths without a language prefix, such as
`/portfolio/`; the renderer adds the prefix and refuses unknown paths. Raw HTML and
images are refused. A `text` code block wraps on phones, other code scrolls sideways.

A line with `[[figure:name]]` alone places an illustration. Every article opens with a paragraph for a
reader who knows nothing about the topic: what it is, whom the article is for and what they will
get from it. A blockquote with the short answer follows.

Both languages have the same number of sections, the same links, the same code and the
same figures in the same order.
`text` blocks may be translated.

## Figures

The reader should always have something to look at: what exactly happens, how two options differ, how
much something takes. When a paragraph lists steps, compares things or quotes several numbers, turn it into a
figure or a table and delete the sentences it replaces. Do not add a figure that repeats the text.

Every article has:

- at least four figures, and at least eight figures and tables together,
- no more than 200 words in Polish or 250 in English without a figure, a table or code in between, counted after the opening paragraph, which stands under the picture.

| Type | Use it for |
|---|---|
| `sequences` | steps of one process, or two or three variants of it, with the step where it breaks |
| `bars` | comparing measured values, also before and after |
| `columns` | a value that grows step by step |
| `stack` | what a whole consists of |
| `intervals` | when things happen and how long they last, on one time axis |
| `lanes` | what two sides do, in order of time |
| `tree` | questions that lead to a decision |
| `failures` | steps and what happens when the server dies at each of them |
| `timeline` | real events with their time |
| `records` | one database row at consecutive moments, with the changed cells marked |
| `pages` | what lies next to what in a database |
| `dialog` | a quoted conversation |
| `table` | a comparison or a list of cases outside an article, where Markdown tables are not available |
| `tokens` | a sentence cut into tokens |
| `screenshot` | a real screen from the asset library |
| `calculator` | the monthly cost of models with the reader's own numbers |

Every figure has a `title` and texts as `{pl, en}`. The labels are real text: they stay readable
at 320px, and the Markdown mirror gets them as a list or a table. Do not draw text in images.
A step holds up to about eight words. On a phone a table whose cells hold whole sentences turns into a list.

A portfolio project can borrow a figure: `"figure": "<article>/<figure>"` in a decision of
`src/content/portfolio/<language>/<project>.json`, one for each project, so its page stays short on a phone. Offer pages show the `preview` of their closest article
and keep their own figures in `src/content/service-figures.mjs`, see below.
Numbers in a figure follow the same source rules as numbers in the article.

No strips, tiles or lists of large numbers that measure different things, and no “in numbers” section, in an
article, a list of articles or a link preview. A number stays in the sentence or chart that explains it, next to
values in the same unit.

## Figures on offer pages

`src/content/service-figures.mjs` holds two to four figures for every page under `/software/`: a filled-in example, a
comparison, a rule for unusual cases. Each names its chapter and the paragraph it follows. The rules are the same as in
articles, and three more apply:

- an example is labelled as an example and never suggests a real client,
- a figure replaces general description, so shorten the paragraph next to it,
- a figure borrowed from an article gives its `source` instead of data.

The build writes these figures into the Markdown mirrors as tables or lists.

## Length and depth

Write as much as the material carries, usually 1,000 to 1,600 words in Polish. Each article has:

- the short answer at the start, in two to four sentences,
- figures and tables, as described above,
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
