import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {blogPath, blogPosts, blogRoutes, findBlogPost, postsForProject} from '../src/content/blog.mjs';
import {figureProblems, figureText, monthlyCost, renderFigure} from '../src/content/figures.mjs';
import {articleSource, renderArticle} from '../src/content/markdown.mjs';
import {portfolioProjects} from '../src/content/portfolio.mjs';
import {routes, site} from '../src/content/site.mjs';
import {isContactTopic} from '../src/layers/application/contact-context.ts';

const read = (locale, slug) => readFile(`src/content/blog/${locale}/${slug}.md`, 'utf8');
const figuresOf = async slug => JSON.parse(await readFile(`src/content/blog/figures/${slug}.json`, 'utf8'));
const day = /^\d{4}-\d{2}-\d{2}$/;

test('every article has one record, both languages and a registered address', async () => {
    assert(blogPosts.length > 0);
    assert.deepEqual(blogRoutes, ['/blog/', ...blogPosts.map(blogPath)]);
    for (const route of blogRoutes) assert.equal(routes.filter(item => item === route).length, 1, route);
    for (const locale of site.locales) assert.deepEqual((await readdir(`src/content/blog/${locale}`)).sort(), blogPosts.map(post => `${post.slug}.md`).sort(), locale);
    assert.deepEqual((await readdir('src/content/blog/figures')).sort(), blogPosts.map(post => `${post.slug}.json`).sort(), 'one set of figures for each article');
    const catalog = JSON.parse(await readFile('assets/library/catalog.json', 'utf8'));
    for (const post of blogPosts) {
        assert.match(post.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.equal(findBlogPost(blogPath(post)), post);
        assert(day.test(post.publishedAt) && day.test(post.updatedAt) && post.updatedAt >= post.publishedAt, `${post.slug}: dates`);
        assert(isContactTopic(post.contactTopic), `${post.slug}: ${post.contactTopic}`);
        assert(catalog.some(asset => asset.id === post.cover), `${post.slug}: cover`);
        for (const id of post.projects) assert(portfolioProjects.some(project => project.id === id), `${post.slug}: ${id}`);
        for (const locale of site.locales) {
            assert(post[locale].title.length <= 70, `${post.slug} ${locale}: title length`);
            assert(post[locale].description.length >= 80 && post[locale].description.length <= 170, `${post.slug} ${locale}: description length ${post[locale].description.length}`);
        }
    }
    for (const project of portfolioProjects) for (const post of postsForProject(project.id)) assert(post.projects.includes(project.id));
});

test('articles render with the same structure, code and links in both languages', async () => {
    for (const post of blogPosts) {
        const [pl, en] = await Promise.all(site.locales.map(locale => read(locale, post.slug)).reverse());
        const figures = await figuresOf(post.slug);
        const rendered = {pl: renderArticle('pl', pl, figures), en: renderArticle('en', en, figures)};
        assert.deepEqual(figureProblems(figures, {pl, en}), [], post.slug);
        assert(Object.keys(figures).length >= 2, `${post.slug}: at least two figures that explain something`);
        assert.equal(rendered.pl.headings.length, rendered.en.headings.length, `${post.slug}: sections`);
        assert(rendered.pl.headings.length >= 3, `${post.slug}: at least three sections`);
        const code = source => [...source.matchAll(/```(?!text)[a-z]+\n([\s\S]*?)```/g)].map(match => match[1]);
        assert.deepEqual(code(pl), code(en), `${post.slug}: the same code`);
        const links = source => [...source.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]).sort();
        assert.deepEqual(links(pl), links(en), `${post.slug}: the same links`);
        for (const [locale, source] of [['pl', pl], ['en', en]]) {
            assert.doesNotMatch(source.replace(/```[\s\S]*?```/g, ''), /[—–·]/, `${post.slug} ${locale}: dashes`);
            const mirror = articleSource(locale, source, site.origin, figures);
            assert(mirror.includes(site.origin) || !source.includes('](/'), `${post.slug} ${locale}: absolute links`);
            assert.doesNotMatch(mirror, /^\[\[figure:/m, `${post.slug} ${locale}: figures as text`);
        }
    }
});

test('the renderer localizes links, protects code and refuses unsafe or unsupported Markdown', () => {
    const {html, headings} = renderArticle('pl', '## Praca w domu\n\nTekst z [linkiem](/contact/).\n\n```ts\nif (a < b) return "i w";\n```\n');
    assert.deepEqual(headings, [{id: 'praca-w-domu', title: 'Praca w\u00a0domu'}]);
    assert(html.includes('href="/pl/contact/"') && html.includes('a &lt; b') && html.includes('&quot;i w&quot;'));
    for (const source of ['# Title', '<script>x</script>', '![a](/b.png)', '[a](http://insecure.example)', '[a](/missing/)', '## A\n\n## A']) assert.throws(() => renderArticle('pl', source), undefined, source);
});

test('figures keep their facts in text, scale values and refuse what an author got wrong', () => {
    const bars = {type: 'bars', title: {pl: 'Ruch', en: 'Traffic'}, groups: [{bars: [{label: {pl: 'Przed', en: 'Before'}, value: 20, text: '20%'}, {label: {pl: 'Po <b>', en: 'After'}, value: 5, text: '5%', tone: 'accent'}]}]};
    const html = renderFigure('pl', 'traffic', bars);
    assert(html.includes('width:100%') && html.includes('width:25%') && html.includes('Po &lt;b&gt;') && html.includes('data-tone="accent"'));
    assert.equal(figureText('en', bars), '**Traffic**\n\n- Before: 20%\n- After: 5%');
    assert.throws(() => renderFigure('pl', 'x', {type: 'chart', title: 'x'}), /Unknown figure type/);
    assert.throws(() => renderArticle('pl', '[[figure:missing]]'), /Unknown figure/);
    assert.deepEqual(figureProblems({traffic: {...bars, title: {pl: 'Ruch — test'}}}, {pl: '[[figure:traffic]]', en: ''}), ['traffic.title: missing en text', 'traffic.title: dash or middle dot', 'traffic: 0 places in the en text instead of one']);
});

test('the calculator uses the published formula and splits the article around itself', async () => {
    const figures = await figuresOf('how-much-an-ai-assistant-costs-to-run');
    const {defaults, models} = figures.calculator;
    assert.deepEqual(models.map(model => monthlyCost(defaults, model).toFixed(2)), ['3.84', '3.84', '15.12', '76.80', '153.60', '307.20']);
    const {blocks} = renderArticle('pl', 'Przed.\n\n[[figure:calculator]]\n\nPo.', figures);
    assert.deepEqual(blocks.map(block => Object.keys(block)[0]), ['html', 'calculator', 'html']);
    assert(figureText('pl', figures.calculator).includes('| Claude Opus 5.6 | 4,00 USD | 20,00 USD | 153,60 USD |'));
});
