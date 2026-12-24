import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { routes, standardRoutes, localePath, pageUrl, pageHref, site } from '../src/content/site.mjs';
import {getPageMetadata} from '../src/content/page-metadata.mjs';
import {changedPages, indexNowKey} from '../scripts/index-now.mjs';

test('language counterparts have distinct, stable URLs', () => {
    for (const path of routes) {
        assert.equal(pageUrl('en', path), `${site.origin}${path}`);
        assert.equal(localePath('pl', path), `/pl${path}`);
    }
    assert.throws(() => localePath('de', '/'));
    assert.throws(() => localePath('pl', '/unknown/'));
    assert.equal(pageHref('pl', '/contact?about=Backend%20%26%20AI#form'), '/pl/contact/?about=Backend%20%26%20AI#form');
    assert.equal(pageHref('en', '/software/'), '/');
});

test('every locale covers the same pages and interface messages', async () => {
    const en = JSON.parse(await readFile('src/content/en.json', 'utf8'));
    const pl = JSON.parse(await readFile('src/content/pl.json', 'utf8'));
    assert.deepEqual(Object.keys(en.pages), standardRoutes);
    assert.deepEqual(Object.keys(pl.pages), standardRoutes);
    assert.deepEqual(Object.keys(en.ui).sort(), Object.keys(pl.ui).sort());
    for (const path of routes) {
        assert.notEqual(getPageMetadata('en', path, en.pages).title, getPageMetadata('pl', path, pl.pages).title);
        assert.notEqual(getPageMetadata('en', path, en.pages).description, getPageMetadata('pl', path, pl.pages).description);
    }
    for (const locale of site.locales) {
        const articles = JSON.parse(await readFile(`src/content/${locale}-articles.json`, 'utf8'));
        assert.deepEqual(Object.keys(articles).sort(), standardRoutes.filter(path => path === '/' || path.startsWith('/software/') || /^\/sound\/.+\/$/.test(path)).map(path => path.slice(1,-1)).sort());
        for (const [path, article] of Object.entries(articles)) {
            assert(article.sections.length > 0, `${locale} ${path}: authored source sections`);
            for (const section of article.sections) assert(section.title && section.subtitle && section.paragraphs.length);
        }
    }
});

test('search engines hear only about new pages and pages with another text', async () => {
    const page = (path, text) => `# Title\n\nHTML: https://example.com${path}\n\n${text}`;
    const before = {'a.md': page('/a/', 'one'), 'b.md': page('/b/', 'same'), 'gone.md': page('/gone/', 'x')};
    assert.deepEqual(changedPages(before, {'a.md': page('/a/', 'two'), 'b.md': page('/b/', 'same'), 'new.md': page('/new/', 'x')}), ['https://example.com/a/', 'https://example.com/new/']);
    assert.deepEqual(changedPages(before, before), []);
    assert.throws(() => changedPages({}, {'c.md': 'no address'}), /No page address/);
    assert.equal(await readFile(`public/${indexNowKey}.txt`, 'utf8'), indexNowKey);
});
