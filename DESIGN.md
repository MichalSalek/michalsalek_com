# Design constraints

## Current visual direction

The site uses neutral light surfaces, dark typography and a restrained brick-red
action accent, including the header contact control. Selected projects precede the
service grid. The delivery process uses a simple horizontal timeline that becomes
vertical on mobile, without arrows. The original visual treatment described below
is historical wherever it conflicts with this direction. Content, locale,
accessibility and interaction constraints still apply.

The homepage presents the company and names Michał Sałek as the developer behind
it, with a GitHub link and a contact form prefilled for recruitment. The portfolio
is his professional profile: role, experience, stack, availability and contact
come before the first project.

## Portfolio layout

- On the homepage the company offer and its two actions stay together; the person
  is introduced beside them, with GitHub and a contact link for recruiters.
- The list opens with the person. On a 390x664 phone the name, role, stack,
  experience, availability and the three contact actions fit on the first screen.
- A featured project is a row: a large bare screenshot (7 of 12 columns) beside
  the title, project kind, product, scope, technologies and links. On phones the
  title comes first, then the phone crop of the screenshot, then the copy.
- Screenshots stand alone with a hairline border. No device frames, captions,
  tinted boxes, badges or enlarge links around them. A project without a
  screenshot that may be published uses its illustration on `--site-tint`.
- Business visitors get one quiet line under the contact actions, leading to the
  company's services. It never competes with the recruitment button.
- The remaining projects and open-source libraries are plain table-like rows.
- Technologies are a comma-separated line, never chips, because they are not filters.
- The project kind sits under the title in muted text: client work under NDA, or
  an own project. It is never a label above the title.
- A project page keeps title, product, scope and links in a sticky side column,
  with the screenshot, problem, technical decisions and current state beside it.
  Below 900px it is one column and the screenshot follows the title directly.
- Decisions may link to source files; file names use the monospace stack.
- The arrow marks a step within this site. GitHub and LinkedIn buttons have none.

## Style policy

- Use `--site-surface` for reading text, `--site-tint` for media and secondary
  panels, and `--site-ink`, `--site-text` and `--site-muted` for foregrounds.
  Use `--site-accent` for primary actions and keyboard focus.
- Shared content spans 1152px within the 1200px inner container. Its gutters
  are 24px on desktop and 16px below 600px. The header and footer use their own 1536px
  maximum. The homepage and portfolio introductions use the 7/5 columns
  of the project rows from 900px.
- Use square corners and the shared 8, 16, 24, 32, 48 and 64px spacing scale.
  Interactive controls reserve at least 44px where they stand alone.
- The project description link stretches over its card. Links to the running
  application and its code stay above that layer as separate targets. Links are
  never nested.

## Previous visual reference

The original design at commit `b5ed0e1` is history; colours and surfaces follow the
current visual direction above. Kept from it: square geometry, spacing, subtle photo
credits, the bordered Read More control with arrow, article link panels and the
two-column contact form. Do not start another visual system during content or tooling changes.

The October 2026 refresh adds static English/Polish routes, accessible navigation
and reliable contact handling.

- Preserve the delayed three-pulse subject highlight after a service CTA, the
  page transition and the contact acknowledgement flow. Start the cue only
  when its input is fully visible; use a static cue with reduced motion.
- Keep the introduction structured with a clear heading, readable emphasis and
  deliberate desktop/mobile composition. Two bare paragraphs are insufficient.
- Keep six main software cards, followed by a separate row with full-stack
  engineering and sound services, in that order. Preserve the original cards.
  The final row starts in the same first and second columns as the rows above;
  retain empty grid columns instead of centering its two cards as a separate group.
- Service illustrations are sparse and context-specific on a light neutral
  background. No large indigo fields, diagonal backdrop divisions, gradients,
  blurred effects or clay-like rendering. The former C + E treatment was rejected
  after publication: its backdrop was too strong and its interface examples
  looked interactive. Use the approved mix of contextual photographs and indigo
  illustrations. Media must explain the adjacent paragraph; avoid filler and
  unrelated visual metaphors. Keep the distinct waveform on the final sound card.
- Alternate photographs and illustrations across the first six cards. Keep
  full-stack and sound artwork unchanged. Fit complete illustrations into their
  card frame, including the exported derivative; crop only photographs.
- Every article has its own contextual cover, placed in the opening or beside
  the passage it explains. Do not repeat that cover within the article. Reuse
  smaller explainers only where their meaning matches the paragraph. Keep all
  illustration edges visible.
- Terminal articles use individual editorial plans with two to five chapters,
  distinct openings, contextual exhibits and varied reference formats. Shared
  primitives preserve the brand, not a fixed sequence of three equal text bands.
  Body text stays on white. Headings make sense independently. First-paragraph
  indentation is optional within the new compositions and must not impair rhythm.
- No card movement on hover. Preserve the original contrast/saturation effect.
- Photo credits stay at the top right, 6px, without a background panel.
- Breadcrumbs retain Sitemap, Home, the category and the current page. Keep the
  original 12.8px uppercase type (Roboto/Helvetica/Arial fallback), dark neutral
  text, slash separators and bold unlinked current item. Breadcrumbs must not
  inherit the brown body text or the page typography font stack.
  Link targets reserve at least 24px of height so wrapped rows remain separable.
- Keep real links and buttons, with no nested interactive elements.
- Primary links to contact, portfolio and case studies use `ActionLinkAtom`:
  the same outlined treatment and a right arrow. The first action of the homepage
  and of the portfolio is filled with the accent. Plain in-text references retain
  their reading style. Indigo panels own their foreground explicitly; article
  typography must not override text inside these reused surfaces.
- Main navigation sits in a centered XL container (1536px maximum), including
  on ultrawide displays. Keep the current 320px control layout.
- Keep meaningful text and language links in the initial static HTML.
- Keep starting, scoping and pricing answers visible as plain text. No invented
  client results, prices or deadlines. Service-specific link previews use existing
  source artwork, with translated titles, descriptions and alternative text.
- Reserve image geometry. Prioritize only the first visible card or article hero.
- Source media and reusable reserves live in `assets/library/`. Select them in
  `src/content/media-plan.mjs`; `npm run generate:visuals` exports only selected
  assets, with localized alt text and content-hashed responsive image variants.
  Small inline explainers are SVGs. Avoid blurred placeholders and raster upscaling.
  Exclude photographs showing hands, including the former frontend, wireframe,
  drummer and mixing photographs. The old backend workspace remains a specifically
  approved reserve.
- The full-stack page uses a concise technical reference format: technologies,
  architecture and delivery practices, without a personal biography, marketing
  claims or code dumps. Stack tables become labelled rows on small screens.
- Keep the existing system font fallback; do not load additional fonts.
- Fit header controls and content at 320px without horizontal scrolling.
- Preserve the software-first homepage and separate `/sound/` services.
- Lists of articles are led by pictures: the newest article is a large picture beside its title, the others stand
  in rows of three, and on a phone every picture sits above its title. The same picture opens the article and its
  link preview. Never a large statistic per article: a count, a multiple and a percentage side by side compare nothing.
- A project film plays inside its featured card on the homepage and in the portfolio, not only on the project page.
- Figures in blog articles are drawn from data with HTML and CSS, in site colours: the accent
  marks the value or moment the text talks about, the rest stays neutral. Labels are text,
  readable at 320px. Types and rules: [docs/BLOG.md](docs/BLOG.md).
- The header and footer link to the portfolio and the blog, the homepage to the
  portfolio. On phones the blog link stays in the footer. Preserve the
  approved service grid and contact interactions. At mobile widths, the contact
  icon retains its accessible name while the text label is hidden to fit the header.
- In-page anchors scroll smoothly. The HTML document declares
  `data-scroll-behavior="smooth"` so Next.js restores position immediately on
  route changes, keeping contact-field attention independent of scroll animation.
- Related-service and contact groups start after a deliberate section gap.
  Verify their whole visible text and CTA states on every affected route and locale,
  using readable lower-section captures and measured composed contrast.
- Verify desktop, mobile, hover, contact and article layouts against the previous
  release after changing shared components. Content improvements are not approval
  to redesign established components.
- The delivery process is a semantic, open list within the existing homepage
  introduction: horizontal on desktop and vertical on mobile, without numbered
  tiles or connecting arrows. Keep the approved service-card arrangement.
- Each offer page has one compact contact section before the footer, with an
  invitation beside a form at 900px and above. Fields are at most 680px wide,
  email precedes subject, and the message grows from six rows. The contact page
  retains its full two-column form and twelve-row message. Feedback sits below
  the message in both forms. After an unconfirmed submission the button returns
  to editing. After acceptance it clears the form. Contact links scroll to the
  section heading.
- The dark footer has four navigation groups and explicit light text, with
  four/two/one columns at 900/600px. Its content is at most 1536px wide. Preserve
  readable 44px links and visible hover/focus states.
- Application views come from the running product or its real components with
  sample data. Each has a separate phone crop that stays readable at 326px.
- Large article visuals explain the adjacent subject. Use authored, localized
  diagrams for events, conditions, data relationships and responsibilities;
  select them in `src/content/explanation-plans.mjs`. Connectors represent actual
  sequences only. Parallel responsibilities and comparisons have no sequence
  arrows. Diagram labels remain ordinary static HTML, including on mobile and
  without JavaScript. The reusable indigo drawings are a shared visual vocabulary,
  not application controls or screenshots.
- Unlabelled supporting illustrations are at most 480px wide and 300px high;
  inline accents are at most 160px wide. Generic interface artwork does not take
  the place of a contextual explanation. Preserve full-stack and sound card art.
