import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {blogPath, blogPosts, blogRoutes, findBlogPost, postsForProject, postsForService} from '../src/content/blog.mjs';
import {postProblems, textProblems} from '../src/content/blog-rules.mjs';
import {figureProblems, figureText, monthlyCost, renderFigure} from '../src/content/figures.mjs';
import {renderArticle} from '../src/content/markdown.mjs';
import {routes, site} from '../src/content/site.mjs';
import {contactTopics} from '../src/layers/application/contact-context.ts';

const read = (locale, slug) => readFile(`src/content/blog/${locale}/${slug}.md`, 'utf8');
const figuresOf = async slug => JSON.parse(await readFile(`src/content/blog/figures/${slug}.json`, 'utf8'));

test('every article has one record, both languages, figures and a registered address', async () => {
    assert(blogPosts.length > 0);
    assert.deepEqual(blogRoutes, ['/blog/', ...blogPosts.map(blogPath)]);
    for (const route of blogRoutes) assert.equal(routes.filter(item => item === route).length, 1, route);
    for (const locale of site.locales) assert.deepEqual((await readdir(`src/content/blog/${locale}`)).sort(), blogPosts.map(post => `${post.slug}.md`).sort(), locale);
    assert.deepEqual((await readdir('src/content/blog/figures')).sort(), blogPosts.map(post => `${post.slug}.json`).sort(), 'one set of figures for each article');
    assert.equal(blogPosts.filter(post => post.featured).length, 3, 'the homepage lists three articles');
    assert.equal(new Set(blogPosts.map(post => post.cover)).size, blogPosts.length, 'every article has its own picture');
});

test('published articles follow the rules of the blog', async () => {
    for (const post of blogPosts) {
        assert.equal(findBlogPost(blogPath(post)), post);
        assert.deepEqual(postProblems(post, Object.keys(contactTopics)), [], post.slug);
        const [pl, en] = await Promise.all(['pl', 'en'].map(locale => read(locale, post.slug)));
        assert.deepEqual(textProblems({pl, en}, await figuresOf(post.slug), post.preview), [], post.slug);
        for (const id of post.projects) assert(postsForProject(id).includes(post));
        for (const path of post.services) assert(postsForService(path).length <= 3);
    }
});

test('the rules name what an author got wrong', async () => {
    const [post] = blogPosts, topics = Object.keys(contactTopics);
    const broken = {...post, slug: 'A_b', updatedAt: '2020-01-01', cover: 'x', colour: 'x', featured: 'yes', contactTopic: 'x', projects: ['x'], services: ['/blog/'], preview: 1, pl: {title: '', description: 'x — y'}};
    assert.deepEqual(postProblems(broken, topics).map(problem => problem.split(':')[0]), ['slug', 'dates', 'unknown fields', 'featured', 'contactTopic', 'projects', 'services', 'preview', 'cover', 'pl title', 'pl description', 'pl']);
    assert.match(postProblems({...post, publishedAt: '2026-02-30', updatedAt: '2026-12-24'}, topics).join(), /^dates/, 'A date must exist in the calendar');
    const names = ['one', 'two', 'three', 'four', 'five'], table = '| a | b |\n|---|---|\n| c | d |';
    const figures = Object.fromEntries(names.map((name, index) => [name, index === 0 ? {type: 'screenshot', title: 'x', asset: 'x'} : {type: 'tokens', title: 'x', sentences: []}]));
    const text = `Wstęp.\n\n> Krótko.\n\n[[figure:one]]\n\n## A\n\n[[figure:two]]\n\n${table}\n\n## B\n\n[[figure:three]]\n\n${table}\n\n[[figure:four]]\n\n## C\n\n${table}\n\n[[figure:five]]\n\n[x](/contact/)`;
    assert.deepEqual(textProblems({pl: text, en: text}, figures, 'two'), []);
    assert.deepEqual(textProblems({pl: text.replace('Wstęp.\n\n', ''), en: `${text.replace('[x](/contact/)', 'y – z')}\n\n## D`}, figures), ['en: dash or middle dot', 'pl: start with a paragraph for a newcomer and then the short answer', 'both languages need the same number of sections', 'both languages need the same links']);
    const dry = `${text.replace(`${table}\n\n`, '')}\n\n${'słowo '.repeat(201)}`;
    assert.deepEqual(textProblems({pl: dry, en: text}, figures, 'one'), ['preview: one is not a drawn figure of the article', 'pl: at least eight figures and tables together', 'pl: 202 words without a figure, a table or code, from “[x](/contact/) słowo słowo słowo słowo słowo”', 'both languages need the same number of tables']);
    assert(textProblems({pl: text, en: text}, {...figures, one: {type: 'numbers', title: 'x', items: []}}).some(problem => problem.includes('Unknown figure type')), 'A strip of unrelated numbers is not available');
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
