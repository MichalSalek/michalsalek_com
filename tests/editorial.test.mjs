import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {compileEditorial, compileWithPlan, compositionSignature, editorialPaths, editorialPlans} from '../src/content/editorial.mjs';
import {figureBySource, serviceFigureSource} from '../src/content/figure-sources.mjs';
import {figureProblems, renderFigure} from '../src/content/figures.mjs';
import {serviceFigures} from '../src/content/service-figures.mjs';
import {routes} from '../src/content/site.mjs';

const json = async path => JSON.parse(await readFile(path, 'utf8'));
const locales = ['pl', 'en'];
const sort = values => values.map(value => JSON.stringify(value)).sort();

async function sources(locale) {
    const articles = await json(`src/content/${locale}-articles.json`);
    return Object.fromEntries(Object.entries(articles)
        .filter(([key]) => key.startsWith('software/') || key.startsWith('sound/'))
        .map(([key, article]) => [`/${key}/`, article]));
}

function sourceStructure(sections) {
    return sections.map(section => ({paragraphs: section.paragraphs.length, items: (section.items ?? []).length, facts: (section.facts ?? []).length}));
}

test('editorial registry covers exactly the terminal service articles', async () => {
    const expected = Object.keys(await sources('en')).sort();
    assert(expected.length > 0);
    assert.deepEqual([...editorialPaths].sort(), expected);
    assert.equal(new Set(editorialPaths).size, expected.length);
    for (const path of editorialPaths) assert(routes.includes(path), path);
    assert.equal(compileEditorial({locale: 'en', path: '/', sections: []}), null);
    assert.equal(compileEditorial({locale: 'en', path: '/portfolio/b2b-service-platform/', sections: []}), null);
});

test('every localized plan preserves each source paragraph, item and fact exactly once', async () => {
    const all = await Promise.all(locales.map(sources));
    assert.deepEqual(Object.keys(all[0]).sort(), Object.keys(all[1]).sort());
    for (const path of editorialPaths) {
        assert.deepEqual(sourceStructure(all[0][path].sections), sourceStructure(all[1][path].sections), `${path} locale source structure`);
        for (const [index, locale] of locales.entries()) {
            const source = all[index][path];
            const compiled = compileEditorial({locale, path, sections: source.sections, intro: source.intro ?? []});
            assert(compiled, `${locale} ${path}`);
            assert.equal(compiled.chapters.length, editorialPlans[path].chapters.length);
            const actual = {
                paragraphs: compiled.chapters.flatMap(chapter => chapter.paragraphs.map(paragraph => paragraph.text)),
                items: compiled.chapters.flatMap(chapter => chapter.items),
                facts: compiled.chapters.flatMap(chapter => chapter.facts),
            };
            const expected = {
                paragraphs: source.sections.flatMap(section => section.paragraphs),
                items: source.sections.flatMap(section => section.items ?? []),
                facts: source.sections.flatMap(section => section.facts ?? []),
            };
            for (const key of Object.keys(expected)) assert.deepEqual(sort(actual[key]), sort(expected[key]), `${locale} ${path} ${key}`);
            assert.deepEqual(compiled.intro, source.intro ?? []);
        }
    }
});

test('compositions vary in structure, length and reference format', () => {
    const plans = Object.values(editorialPlans);
    const signatures = plans.map(compositionSignature);
    assert.equal(new Set(signatures).size, plans.length, 'each article has a distinct structural signature');
    const chapterCounts = new Set(plans.map(plan => plan.chapters.length));
    assert(chapterCounts.size > 1, 'chapter counts should vary');
    for (const [path, plan] of Object.entries(editorialPlans)) {
        assert(plan.chapters.length >= 2 && plan.chapters.length <= 5, `${path} chapter count`);
        assert(plan.chapters.some(chapter => chapter.exhibit) || serviceFigures[path]?.length > 0, `${path} needs an exhibit or a figure`);
    }
    assert(new Set(plans.map(plan => plan.reference)).size >= 3, 'reference formats should vary');
    assert(new Set(plans.map(plan => plan.opening)).size >= 3, 'opening compositions should vary');
});

test('every software page shows concrete examples at a real place in its text', async () => {
    assert.deepEqual(Object.keys(serviceFigures).sort(), editorialPaths.filter(path => path.startsWith('/software/')).sort());
    for (const [path, items] of Object.entries(serviceFigures)) {
        assert(items.length >= 2 && items.length <= 4, `${path}: two to four figures`);
        const own = Object.fromEntries(items.filter(item => item.figure).map(item => [item.id, item.figure]));
        const places = Object.keys(own).map(id => `[[figure:${id}]]`).join('\n');
        assert.deepEqual(figureProblems(own, {pl: places, en: places}), [], path);
        for (const item of items) {
            const chapter = editorialPlans[path].chapters.find(({id}) => id === item.chapter);
            const [source] = await Promise.all([sources('pl')]);
            const count = chapter?.take.reduce((sum, take) => sum + (take.paragraphs === 'all' ? source[path].sections[take.section].paragraphs.length : take.paragraphs?.length ?? 0), 0);
            assert(item.after >= 0 && item.after < count, `${path} ${item.id ?? item.source}: after paragraph ${item.after} of ${item.chapter}`);
            const figure = await figureBySource(serviceFigureSource(path, item));
            if (figure.type === 'table') for (const row of figure.rows) assert.equal(row.length, figure.columns.length, `${path} ${item.id}: complete rows`);
            for (const locale of locales) assert(renderFigure(locale, 'example', figure).includes('<figcaption>'), `${path} ${item.chapter}`);
        }
    }
    await assert.rejects(figureBySource('services/backend/unknown'), /Unknown figure/);
});

test('compiler rejects incomplete, repeated and invalid selections and untranslated content', () => {
    const section = {title: 'Source', paragraphs: ['One', 'Two'], items: [{title: 'Item', description: 'Description'}], facts: [{term: 'Fact', detail: 'Detail'}]};
    const input = {locale: 'en', path: '/test/', sections: [section]};
    const plan = {opening: 'essay', cover: 'opening', toc: 'none', reference: 'inline', chapters: [
        {id: 'first', title: {pl: 'Pierwszy', en: 'First'}, layout: 'prose', take: [{section: 0, paragraphs: [0], items: 'all'}]},
        {id: 'second', title: {pl: 'Drugi', en: 'Second'}, layout: 'reference', take: [{section: 0, paragraphs: [1], facts: 'all'}]},
    ]};
    assert.equal(compileWithPlan(plan, input).chapters.length, 2);
    const missing = structuredClone(plan);
    delete missing.chapters[1].take[0].facts;
    assert.throws(() => compileWithPlan(missing, input), /Missing editorial content/);
    const duplicate = structuredClone(plan);
    duplicate.chapters[1].take[0].paragraphs = [0, 1];
    assert.throws(() => compileWithPlan(duplicate, input), /Repeated editorial content/);
    const outOfRange = structuredClone(plan);
    outOfRange.chapters[1].take[0].paragraphs = [2];
    assert.throws(() => compileWithPlan(outOfRange, input), /Invalid editorial selection/);
    const untranslated = structuredClone(plan);
    untranslated.chapters[0].title.en = '';
    assert.throws(() => compileWithPlan(untranslated, input), /Missing editorial translation/);
});
