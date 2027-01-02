# Project portfolio

`/portfolio/` presents Michał Sałek to recruiters, tech leads and business owners.
The list answers who he is, what he builds, when he is available and how to reach
him before the first project. Project pages explain one product each. Everything
is part of the static export; there is no CMS, database or runtime service.

## Sources

- `src/content/owner.mjs`: name, role, experience, stack, public profile links and
  availability. Availability is one value. Set it to `null` and the line disappears
  from both languages; no page, metadata or structured data repeats it.
- `src/content/portfolio.mjs`: the project catalogue, open-source libraries, labels
  and metadata helpers. Catalogue order is the display order.
- `src/content/portfolio/{pl,en}/<id>.json`: the page text of one project:
  `introduction`, optional `steps`, `responsibility`, `problem`, two or three `decisions` and `status`.
  A page needs `steps` (how the product is used) or `problem`; it may have both.
  The introduction has two paragraphs for a reader who knows nothing about the project:
  what it is, whom it serves and how it is used. It explains every special word, and it
  comes before the problem, his part and the technical decisions.

## Project record

| Field | Meaning |
|---|---|
| `kind` | `client` shows the NDA label and allows no links; `own` never shows NDA |
| `featured` | shown with a screenshot; the first four also appear on the homepage |
| `links` | public destinations: `app`, `demo` or `code` |
| `repository` | public repository and the full commit SHA that source links point to |
| `cover` | asset ID in `assets/library/catalog.json` |
| `film` | optional silent film with a localized title, shown in the Nailfolio player over the blurred screenshot and downloaded only after a click: `public/films/<name>-<locale>-<wide\|narrow>.mp4` with captions and labels in the page language inside the picture, 16:10 and 4:3; a changed film gets a new name |
| `services`, `contactTopic` | related service pages and the prefilled contact subject |
| `product`, `scope` | one or two sentences that first say what the product is, and one about his part, used on cards |

Components read these fields. They contain no conditions on a project ID.

## Adding a project

1. Add the catalogue record and both JSON files. The slug forms the URL. Published
   URLs do not change when a title does; add the old title to
   `contact-legacy-topics.mjs`, because earlier contact links carry it.
2. Add the desktop (16:10) and phone (4:3) screenshots to `assets/library/demos/`
   and register them with `kind: screenshot`, `localizedSources`, `mobileSources`
   and localized alternative text. The phone file is a separate crop with text that
   stays readable at 326px, not a scaled-down desktop view. Cut between elements, never
   through a line of text, and keep the view's own margins. When no screenshot can be published, use an
   illustration and leave the project out of the featured group.
3. When a decision is visible in public code, list its files in `code`. Update
   `repository.commit` together with those paths, so the links keep showing the
   code that the text describes.
4. Run `npm run check` and `npm run test:e2e`, review both languages on a phone and
   on a desktop, then publish through the normal release process.

## Content rules

- Every statement needs a source: the code, the product or the owner. Keep evidence
  notes outside this public repository.
- Client and product names, client metrics, team sizes, internal paths and personal
  data stay out of the text, metadata, file names, alternative text and commits.
- Say what he did and what others did. Describe current capabilities in the present
  tense and planned ones as plans.
- Model names, measurement dates, repeat counts, machine details and film lengths stay out of the page; the linked result files hold them. Do not
  give a score that is true only with such a footnote.
- Name the test in the sentence that gives its result. Do not add a sentence about what the
  result is not, or any other excuse nobody asked for: it plants a doubt the reader did not have.
- Screenshots use sample data only: no client logos, real people or addresses, no
  keys and no location data. Sample e-mail addresses use example domains.
- Decisions explain a problem and how it was solved. Skip lists of everything that
  was built.
- Both languages carry the same facts in the same structure.

## Discovery and verification

The list exports CollectionPage, ItemList and Person data. Project pages export
WebPage and Article data with the person as author and the company as publisher.
All pages have localized canonical, hreflang, breadcrumbs and share metadata.
Sitemap, Markdown and LLM discovery files derive from the exported HTML. A project page lists
the blog articles that name it in their `projects` field, see [BLOG.md](BLOG.md).

Unit tests cover the record contract, confidentiality rules, screenshots and
language parity. Browser tests cover the first phone screen, navigation, the
recruitment enquiry, JavaScript-free content, targets, narrow layouts and page
length on a phone. The export audit checks the published text, links, availability
and structured data, and the release verifier compares HTML and media with production.
