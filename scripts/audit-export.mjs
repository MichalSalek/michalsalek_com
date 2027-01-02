import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { routes, site, localePath, pageUrl } from '../src/content/site.mjs';
import { createHash } from 'node:crypto';
import { heroMedia } from '../src/content/media-plan.mjs';
import sharp from 'sharp';
import {findPortfolioProject, portfolioMessages, portfolioProjects, portfolioPath, sourceLink} from '../src/content/portfolio.mjs';
import {blogPath, blogPosts, findBlogPost} from '../src/content/blog.mjs';
import {articleSource} from '../src/content/markdown.mjs';
import {availability, owner} from '../src/content/owner.mjs';
import {editorialPlans} from '../src/content/editorial.mjs';
import {explanationPlans, overviewExplanationPlans} from '../src/content/explanation-plans.mjs';
import {figureBySource, serviceFigureSource} from '../src/content/figure-sources.mjs';
import {figureText} from '../src/content/figures.mjs';
import {serviceFigures} from '../src/content/service-figures.mjs';

const visible = value => value.replace(/\[([^\]]+)\]\((?:https:\/\/|\/)[^)]+\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\s+/g, ' ').trim();

const parse = html => {
    const {document} = new JSDOM(html).window;
    return {document, all: selector => [...document.querySelectorAll(selector)], attr: (selector, name) => document.querySelector(selector)?.getAttribute(name)};
};

const sitemap = await readFile('out/sitemap.xml', 'utf8');
const titles = new Set();
const descriptions = new Set();
let pages = 0;
for (const locale of site.locales) {
    for (const path of routes) {
        const relative = localePath(locale, path);
        const html = await readFile(`out${relative}index.html`, 'utf8');
        const {document, all, attr} = parse(html);
        const label = `${locale} ${path}`;
        const expectedForms = path === '/sitemap/' ? 0 : 1;
        assert.equal(all('main form.contact-form').length, expectedForms, `${label}: exactly one contextual contact form on each offer/contact page`);
        assert.equal(all('footer form').length, 0, `${label}: no form inside the global footer`);
        if (expectedForms) {
            assert.equal(all('main form.contact-form-compact').length, path === '/contact/' ? 0 : 1, `${label}: appropriate contact variant`);
            assert.equal(all('#project-contact').length, 1, `${label}: stable contact heading`);
        }
        assert.equal(all('.site-shell > footer section').length, 4, `${label}: four footer navigation groups`);
        assert.equal(all('.site-shell > footer a[href^="mailto:"]').length, 1, `${label}: direct footer contact`);
        assert.equal(attr('html', 'lang'), locale, `${label}: html lang`);
        assert.equal(all('h1').length, 1, `${label}: one h1`);
        assert.equal(all('head title').length, 1, `${label}: one title`);
        const title = document.title;
        assert(!titles.has(title), `${label}: duplicate title`); titles.add(title);
        const description = attr('meta[name="description"]', 'content');
        assert(description?.length >= 60, `${label}: description`);
        assert(!descriptions.has(description), `${label}: duplicate description`); descriptions.add(description);
        assert.equal(attr('link[rel="canonical"]', 'href'), pageUrl(locale, path), `${label}: canonical`);
        assert.equal(all('meta[name="robots"][content*="noindex"]').length, 0, `${label}: accidental noindex`);
        for (const language of site.locales) {
            assert.equal(attr(`link[hreflang="${language}"]`, 'href'), pageUrl(language, path), `${label}: hreflang ${language}`);
        }
        assert.equal(attr('link[hreflang="x-default"]', 'href'), pageUrl(site.defaultLocale, path));
        const json = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
        assert(json['@graph'].some(node => node.inLanguage === locale && node.url === pageUrl(locale, path)), `${label}: structured data`);
        assert(sitemap.includes(`<loc>${pageUrl(locale, path)}</loc>`), `${label}: sitemap`);
        for (const element of all('script, style')) element.remove();
        const main = document.querySelector('main');
        assert(main.textContent.trim().length > 70, `${label}: content must exist without JavaScript`);
        for (const element of all('a[href^="/"]')) {
            const href = element.getAttribute('href').split(/[?#]/)[0];
            if (href) await access(`out${href.endsWith('/') ? `${href}index.html` : href}`);
        }
        for (const element of all('img')) {
            assert(element.getAttribute('alt')?.trim(), `${label}: image alt`);
            const src = element.getAttribute('src');
            if (src.startsWith('/')) await access(`out${src}`);
            assert(element.getAttribute('width') || element.getAttribute('style')?.includes('position:absolute'), `${label}: reserved image geometry`);
        }
        for (const element of all('picture source')) {
            const source = element.getAttribute('srcset');
            assert(source?.startsWith('/service-visuals/'), `${label}: static responsive artwork`);
            await access(`out${source}`);
        }
        if (heroMedia[path]) {
            const covers = all('[data-editorial-cover]');
            assert.equal(covers.length, 1, `${label}: one opening image`);
            assert.equal(covers[0].dataset.asset, heroMedia[path], `${label}: contextual opening image`);
            assert.equal(all(`[data-asset="${heroMedia[path]}"]`).length, 1, `${label}: opening image must not repeat in the article`);
            const image = attr('meta[property="og:image"]', 'content');
            assert(image?.startsWith(`${site.origin}/service-visuals/`), `${label}: service-specific social image`);
            const info = await sharp(`out${new URL(image).pathname}`).metadata();
            assert.equal(info.width, 1200); assert.equal(info.height, 630);
            assert(attr('meta[property="og:image:alt"]', 'content')?.trim(), `${label}: social image description`);
        }
        const md = relative === '/' ? '/index.md' : `${relative.slice(0, -1)}.md`;
        const mirror = await readFile(`out${md}`, 'utf8');
        assert(!mirror.includes('email-hint') && !mirror.includes('contact-feedback'), `${label}: form internals excluded from text mirrors`);
        for (const anchor of all('main a[href]')) {
            if (anchor.closest('[data-text-export="exclude"], .contact-invitation p')) continue;
            const href = anchor.getAttribute('href');
            if (/^(\/|#|https?:|mailto:|tel:)/.test(href) && anchor.textContent.trim()) {
                assert(mirror.includes(`<${new URL(href, pageUrl(locale, path)).href}>`), `${label}: published link destination in Markdown`);
            }
        }
        assert(visible(mirror).includes(visible(document.querySelector('h1').textContent)), `${label}: Markdown mirror`);
        for (const item of all('.enquiry-answers dt, .enquiry-answers dd')) assert(visible(mirror).includes(visible(item.textContent)), `${label}: enquiry answers in the Markdown mirror`);
        for (const image of all('main figure[data-asset-kind="screenshot"] img')) assert(mirror.includes(`![${image.alt}](<`), `${label}: screenshot description in the Markdown mirror`);
        const project = findPortfolioProject(path);
        const plan = editorialPlans[path];
        const diagrams = explanationPlans[path] ?? overviewExplanationPlans[path] ?? [];
        assert.equal(all('[data-context-diagram]').length, diagrams.length, `${label}: complete diagram placement`);
        const examples = serviceFigures[path] ?? [];
        if (plan) assert(diagrams.length + examples.length > 0, `${label}: an article needs a contextual diagram`);
        for (const item of examples) {
            const source = serviceFigureSource(path, item), scope = document.querySelector(`[data-editorial-chapter="${item.chapter}"]`);
            assert.equal(scope.querySelectorAll(`[data-article-figure="${source}"] figure`).length, 1, `${label}: figure ${source} in its chapter`);
            assert(mirror.includes(figureText(locale, await figureBySource(source))), `${label}: figure ${source} in Markdown`);
        }
        for (const diagram of diagrams) {
            const scope = diagram.chapter === 'overview' ? main : document.querySelector(`[data-editorial-chapter="${diagram.chapter}"]`);
            const matching = [...scope.querySelectorAll('[data-context-diagram]')].filter(element => visible(element.querySelector('figcaption :is(h2, h3)').textContent) === diagram.title[locale]);
            assert.equal(matching.length, 1, `${label}: diagram at its intended chapter`);
            const [rendered] = matching;
            assert.equal(rendered.querySelectorAll(':scope > ol').length, diagram.layout === 'flow' ? 1 : 0, `${label}: sequence semantics`);
            assert.equal(rendered.querySelectorAll('a, button, input').length, 0, `${label}: explanation cannot resemble an action`);
            for (const text of [diagram.title[locale], diagram.caption[locale], ...diagram.steps.flatMap(step => [step.title[locale], step.detail[locale]]), ...(diagram.exception ? [diagram.exception.title[locale], diagram.exception.detail[locale]] : [])]) {
                assert(visible(rendered.textContent).includes(visible(text)), `${label}: complete diagram description in HTML`);
                assert(visible(mirror).includes(visible(text)), `${label}: complete diagram description in Markdown`);
            }
        }
        if (plan) {
            const content = JSON.parse(await readFile(`src/content/${locale}-articles.json`, 'utf8'))[path.slice(1, -1)];
            const mainText = visible(main.textContent);
            const markdownText = visible(mirror);
            assert.equal(attr('article[data-editorial-opening]', 'data-editorial-opening'), plan.opening, `${label}: individual opening`);
            assert.deepEqual(all('[data-editorial-chapter]').map(element => element.dataset.editorialChapter), plan.chapters.map(chapter => chapter.id), `${label}: individual outline`);
            assert.equal(all('[data-editorial-exhibit]').length, plan.chapters.filter(chapter => chapter.exhibit).length, `${label}: topical explainers`);
            const texts = [...(content.intro ?? []), ...content.sections.flatMap(section => [...section.paragraphs, ...(section.items ?? []).flatMap(item => [item.title, item.description]), ...(section.facts ?? []).flatMap(item => [item.term, item.detail])])];
            for (const text of texts) {
                assert(mainText.includes(visible(text)), `${label}: source text in HTML: ${text.slice(0, 55)}`);
                assert(markdownText.includes(visible(text)), `${label}: source text in Markdown: ${text.slice(0, 55)}`);
            }
            for (const chapter of plan.chapters) if (chapter.exhibit) assert(markdownText.includes(visible(chapter.exhibit.caption[locale])), `${label}: explanatory caption in Markdown`);
            for (const anchor of all('main a[href^="#"]')) assert.equal(all(`[id="${anchor.getAttribute('href').slice(1)}"]`).length, 1, `${label}: working chapter anchor`);
        }
        const links = all('main a[href]').map(anchor => anchor.getAttribute('href'));
        if (project) {
            const content = JSON.parse(await readFile(`src/content/portfolio/${locale}/${project.id}.json`, 'utf8'));
            const labels = portfolioMessages[locale];
            const article = json['@graph'].find(node => node['@type'] === 'Article');
            assert.equal(article?.headline, project[locale].title, `${label}: project article schema`);
            assert.equal(article?.dateModified, project.updatedAt, `${label}: editorial update date`);
            assert.equal(attr('meta[property="og:type"]', 'content'), 'article', `${label}: article preview`);
            for (const id of ['about', ...(content.steps ? ['usage'] : []), ...(content.problem ? ['context'] : []), 'role', 'engineering', 'delivery']) assert.equal(all(`main [id="${id}"]`).length, 1, `${label}: preserved section anchor ${id}`);
            const text = [labels.kinds[project.kind], project[locale].product, ...content.introduction, ...(content.steps ?? []), content.responsibility, ...(content.problem ? [content.problem] : []), content.status, ...content.decisions.flatMap(decision => [decision.title, decision.text])];
            for (const value of text) {
                assert(visible(main.textContent).includes(visible(value)), `${label}: project text in HTML: ${value.slice(0, 55)}`);
                assert(visible(mirror).includes(visible(value)), `${label}: project text in Markdown: ${value.slice(0, 55)}`);
            }
            const published = [...project.links.map(link => link.href), ...content.decisions.flatMap(decision => (decision.code ?? []).map(file => sourceLink(project, file).href))];
            for (const href of published) assert.equal(links.filter(link => link === href).length, 1, `${label}: published project link ${href}`);
        }
        const post = findBlogPost(path);
        if (post) {
            const source = await readFile(`src/content/blog/${locale}/${post.slug}.md`, 'utf8');
            const posting = json['@graph'].find(node => node['@type'] === 'BlogPosting');
            assert.equal(posting?.headline, post[locale].title, `${label}: article schema`);
            assert.deepEqual([posting.datePublished, posting.dateModified], [post.publishedAt, post.updatedAt], `${label}: article dates`);
            assert(attr('meta[property="og:image"]', 'content').startsWith(`${site.origin}/service-visuals/`), `${label}: article preview image`);
            const figures = JSON.parse(await readFile(`src/content/blog/figures/${post.slug}.json`, 'utf8'));
            assert(mirror.includes(articleSource(locale, source, site.origin, figures)), `${label}: complete article in Markdown`);
            assert.equal(all('[data-blog-article] figure').length, Object.keys(figures).length, `${label}: every figure on the page`);
            for (const image of all('[data-blog-article] figure img')) assert(image.getAttribute('src').startsWith('/service-visuals/') && image.alt.trim(), `${label}: published screen with a description`);
            const titles = [...source.matchAll(/^## (.+)$/gm)].map(match => match[1].trim());
            assert.deepEqual(all('[data-blog-article] h2').map(heading => visible(heading.textContent)), titles.map(visible), `${label}: article sections`);
            assert.equal(all('[data-blog-article] nav a').length, titles.length, `${label}: article contents`);
        }
        if (path === '/blog/') assert.deepEqual(all('[data-article-list] h2 a').map(link => link.getAttribute('href')), blogPosts.map(item => localePath(locale, blogPath(item))), `${label}: every article listed`);
        if (path.startsWith('/blog/')) assert.equal(attr('link[type="application/rss+xml"]', 'href'), `${pageUrl(locale, '/blog/')}feed.xml`, `${label}: feed link`);
        for (const anchor of all('main a[href^="#"]')) assert.equal(all(`[id="${anchor.getAttribute('href').slice(1)}"]`).length, 1, `${label}: working page anchor`);
        const updated = (project ?? post)?.updatedAt;
        const entry = sitemap.split('\n').find(line => line.startsWith(`<url><loc>${pageUrl(locale, path)}</loc>`));
        if (updated) assert(entry.includes(`<lastmod>${updated}</lastmod>`), `${label}: update date in the sitemap`);
        {
            const person = json['@graph'].find(node => node['@type'] === 'Person');
            assert.deepEqual(person?.sameAs, Object.values(owner.links), `${label}: author profiles`);
        }
        if (path === '/portfolio/') {
            const list = json['@graph'].find(node => node['@type'] === 'ItemList');
            assert.equal(list?.numberOfItems, portfolioProjects.length, `${label}: portfolio schema count`);
            assert.deepEqual(list.itemListElement.map(item => item.url), portfolioProjects.map(item => pageUrl(locale, portfolioPath(item))), `${label}: portfolio schema URLs`);
            for (const item of portfolioProjects) assert.equal(all(`main article a[href="${localePath(locale, portfolioPath(item))}"]`).length, 1, `${label}: one project description link`);
            for (const href of Object.values(owner.links)) assert(links.includes(href), `${label}: public profile ${href}`);
        }
        // Availability is announced once, in the portfolio introduction. Switched off, not even its label remains.
        const announcement = `${portfolioMessages[locale].availability}: ${availability?.[locale] ?? ''}`;
        assert.equal(visible(main.textContent).split(announcement).length - 1, path === '/portfolio/' && availability ? 1 : 0, `${label}: availability in one place`);
        if (availability) assert.equal(html.replaceAll('\u00a0', ' ').split(availability[locale]).length - 1, path === '/portfolio/' ? 1 : 0, `${label}: availability stays out of metadata`);
        pages++;
    }
}
assert.equal((sitemap.match(/<loc>/g) ?? []).length, pages, 'Sitemap must contain only current routes');
const notFound = parse(await readFile('out/404.html', 'utf8'));
assert(notFound.attr('meta[name="robots"]', 'content')?.includes('noindex'), '404 noindex');
for (const asset of ['robots.txt', 'llms.txt', 'llms-full.txt', 'og-image.png', '.htaccess', 'release.json']) await access(`out/${asset}`);
const robots = await readFile('out/robots.txt', 'utf8');
assert(robots.includes('Allow: /\n'), 'Crawler access');
assert.deepEqual(robots.match(/^Disallow: .*$/gm), site.locales.map(locale => `Disallow: ${localePath(locale, '/contact/')}?`), 'Only copies of the contact form are closed to crawlers');
for (const locale of site.locales) {
    const {document: feed} = new JSDOM(await readFile(`out${localePath(locale, '/blog/')}feed.xml`, 'utf8'), {contentType: 'application/xml'}).window;
    assert.deepEqual([...feed.querySelectorAll('item > link')].map(link => link.textContent), blogPosts.map(post => pageUrl(locale, blogPath(post))), `${locale}: feed entries`);
}
const release = JSON.parse(await readFile('out/release.json', 'utf8'));
for (const [path, hash] of Object.entries(release.assets)) {
    const source = await readFile(`out${path}`);
    assert.equal(createHash('sha256').update(source).digest('hex'), hash, `${path}: release artwork hash`);
    if (!path.startsWith('/service-visuals/')) continue;
    assert.equal(path.match(/\.([a-f0-9]{12})\.(svg|webp|jpg)$/)?.[1], hash.slice(0, 12), `${path}: immutable media URL`);
    if (!path.endsWith('.svg')) continue;
    const {document} = new JSDOM(source.toString('utf8'), {contentType: 'image/svg+xml'}).window;
    assert.equal(document.querySelectorAll('script, image, foreignObject').length, 0, `${path}: self-contained vector artwork`);
    assert.equal(document.querySelectorAll('text, clipPath').length, 0, `${path}: simple artwork without UI labels or diagonal backdrops`);
}
console.log(`Export audit passed: ${pages} localized HTML pages, links, images, metadata, sitemap, JSON-LD and Markdown.`);
