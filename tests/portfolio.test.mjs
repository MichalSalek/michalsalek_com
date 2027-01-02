import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import sharp from 'sharp';
import { owner, availability } from '../src/content/owner.mjs';
import { portfolioProjects, openSourceProjects, portfolioMessages, filmPath, sourceLink, portfolioIndex, portfolioPath, portfolioRoutes, findPortfolioProject, projectsForService } from '../src/content/portfolio.mjs';
import { getPageMetadata } from '../src/content/page-metadata.mjs';
import { keepShortWords, keepShortWordsIn } from '../src/content/typography.mjs';
import { routes, site, standardRoutes } from '../src/content/site.mjs';

const nonempty = (value, label) => assert.equal(typeof value === 'string' && value.trim().length > 0, true, label);
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

test('service proof links reuse project associations and localized titles', () => {
    for (const locale of site.locales) for (const path of standardRoutes) {
        const examples = projectsForService(locale, path);
        const matching = portfolioProjects.filter(project => project.services.includes(path));
        assert.equal(examples.length, Math.min(2, matching.length));
        assert.equal(new Set(examples.map(example => example.path)).size, examples.length);
        for (const example of examples) {
            const project = findPortfolioProject(example.path);
            assert(project.services.includes(path));
            assert.equal(example.title, project[locale].title);
        }
    }
    assert.deepEqual(projectsForService('pl', '/contact/'), []);
});

test('portfolio catalogue has unique identities, localized summaries and registered routes', () => {
    assert(portfolioProjects.length > 0);
    for (const key of ['id', 'slug']) {
        const values = portfolioProjects.map(project => project[key]);
        assert.equal(new Set(values).size, values.length, `duplicate ${key}`);
        for (const value of values) assert.match(value, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
    assert.deepEqual(portfolioRoutes, ['/portfolio/', ...portfolioProjects.map(portfolioPath)]);
    for (const route of portfolioRoutes) assert.equal(routes.filter(item => item === route).length, 1, route);
    for (const project of portfolioProjects) {
        assert.equal(findPortfolioProject(portfolioPath(project)), project);
        assert(validDate(project.publishedAt), `${project.id}: published date`);
        assert(validDate(project.updatedAt), `${project.id}: updated date`);
        assert(project.updatedAt >= project.publishedAt, `${project.id}: update precedes publication`);
        assert(project.services.length > 0);
        assert(project.technologies.length > 0 && project.technologies.length <= 9, `${project.id}: short technology list`);
        assert.equal(new Set(project.technologies).size, project.technologies.length, `${project.id}: duplicate technology`);
        project.technologies.forEach(value => nonempty(value, `${project.id}: technology`));
        for (const service of project.services) assert(standardRoutes.includes(service), `${project.id}: ${service}`);
        for (const locale of site.locales) for (const field of ['title', 'short', 'product', 'scope', 'description']) {
            nonempty(project[locale][field], `${project.id} ${locale} ${field}`);
        }
    }
    assert.equal(findPortfolioProject('/portfolio/nonexistent/'), undefined);
});

test('metadata resolver covers portfolio and regular pages and rejects unknown input', async () => {
    for (const locale of site.locales) {
        const {pages} = JSON.parse(await readFile(`src/content/${locale}.json`, 'utf8'));
        assert.deepEqual(getPageMetadata(locale, '/portfolio/', pages), portfolioIndex[locale]);
        for (const project of portfolioProjects) {
            assert.deepEqual(getPageMetadata(locale, portfolioPath(project), pages), {
                title: project[locale].title, description: project[locale].description,
            });
        }
        for (const path of standardRoutes) {
            const {title, description, intro} = pages[path];
            assert.deepEqual(getPageMetadata(locale, path, pages), {title, description, ...(intro ? {intro} : {})});
        }
        assert.throws(() => getPageMetadata(locale, '/portfolio/nonexistent/', pages), /Missing page metadata/);
    }
    assert.throws(() => getPageMetadata('de', '/portfolio/', {}), /Unknown locale/);
});

test('project films exist in both languages and shapes and stay small', async () => {
    for (const project of portfolioProjects) if (project.film) for (const locale of site.locales) for (const shape of ['wide', 'narrow']) {
        const {size} = await stat(`public${filmPath(project.film, locale, shape)}`);
        assert(size > 50_000 && size < 800_000, `${project.id} ${locale} ${shape}: ${size} bytes`);
    }
});

test('project kind decides confidentiality and public links', () => {
    for (const project of portfolioProjects) {
        assert(['own', 'client'].includes(project.kind), `${project.id}: kind`);
        // DECISION: NDA belongs to client work; a client project never links to its product or code.
        if (project.kind === 'client') assert.deepEqual(project.links, [], `${project.id}: client links`);
        assert.equal(Boolean(project.repository), project.links.some(link => link.kind === 'code'), `${project.id}: code link and pinned repository`);
        for (const link of project.links) {
            assert(['app', 'demo', 'code'].includes(link.kind), `${project.id}: ${link.kind}`);
            assert.equal(new URL(link.href).protocol, 'https:');
        }
    }
    for (const locale of site.locales) {
        assert.match(portfolioMessages[locale].kinds.client, /NDA/);
        assert.doesNotMatch(portfolioMessages[locale].kinds.own, /NDA/);
    }
    for (const project of openSourceProjects) assert(project.href.startsWith(`${owner.links.github}/`), project.name);
});

test('three to five featured projects lead the catalogue', () => {
    const featured = portfolioProjects.filter(project => project.featured);
    assert(featured.length >= 3 && featured.length <= 5);
    assert.deepEqual(portfolioProjects.slice(0, featured.length), featured);
});

test('featured projects show screenshots, each with a phone version in the reserved proportions', async () => {
    const catalog = JSON.parse(await readFile('assets/library/catalog.json', 'utf8'));
    for (const project of portfolioProjects) {
        const cover = catalog.find(asset => asset.id === project.cover);
        assert(cover, `${project.id}: cover`);
        if (project.featured) assert.equal(cover.kind, 'screenshot', `${project.id}: screenshot`);
        if (cover.kind !== 'screenshot') continue;
        for (const locale of site.locales) for (const [file, ratio] of [[cover.localizedSources?.[locale] ?? cover.source, 16 / 10], [cover.mobileSources[locale], 4 / 3]]) {
            const {width, height} = await sharp(`assets/library/${file}`).metadata();
            assert(Math.abs(width / height - ratio) < 0.01, `${file}: the page reserves ${ratio.toFixed(2)}, the file has ${(width / height).toFixed(2)}`);
        }
    }
});

test('owner profile keeps equal facts in both languages and one availability switch', () => {
    assert.deepEqual(Object.keys(owner.pl), Object.keys(owner.en));
    for (const locale of site.locales) for (const [field, value] of Object.entries(owner[locale])) nonempty(value, `${locale} ${field}`);
    if (availability) for (const locale of site.locales) nonempty(availability[locale], `${locale} availability`);
    for (const locale of site.locales) {
        assert.match(owner[locale].experience, /^8 /);
        for (const technology of owner.stack) assert(owner[locale].homepage.includes(technology), `${locale} homepage: ${technology}`);
    }
});

test('all project pages have complete content and corresponding locale structure', async () => {
    const expectedFiles = portfolioProjects.map(project => `${project.id}.json`).sort();
    for (const locale of site.locales) {
        const files = (await readdir(`src/content/portfolio/${locale}`)).filter(name => name.endsWith('.json')).sort();
        assert.deepEqual(files, expectedFiles, `${locale}: content files`);
    }
    for (const project of portfolioProjects) {
        const structures = [];
        for (const locale of site.locales) {
            const data = JSON.parse(await readFile(`src/content/portfolio/${locale}/${project.id}.json`, 'utf8'));
            const label = `${project.id} ${locale}`;
            assert.deepEqual(Object.keys(data), ['introduction', ...(data.steps ? ['steps'] : []), 'responsibility', ...(data.problem ? ['problem'] : []), 'decisions', 'status'], label);
            assert(data.steps || data.problem, `${label}: the page shows how it is used or what problem it solves`);
            for (const step of data.steps ?? []) nonempty(step, `${label} step`);
            assert.equal(data.introduction.length, 2, `${label}: two introductory paragraphs`);
            for (const paragraph of data.introduction) nonempty(paragraph, `${label} introduction`);
            for (const field of ['responsibility', 'status']) nonempty(data[field], `${label} ${field}`);
            assert(data.decisions.length >= 2 && data.decisions.length <= 3, `${label}: two or three decisions`);
            for (const decision of data.decisions) {
                nonempty(decision.title, `${label} decision title`);
                nonempty(decision.text, `${label} decision text`);
                for (const file of decision.code ?? []) {
                    assert(project.repository, `${label}: code without a public repository`);
                    assert(sourceLink(project, file).href.startsWith(`${project.repository.url}/blob/${project.repository.commit}/`), `${label}: ${file}`);
                }
            }
            structures.push([data.steps?.length ?? 0, Boolean(data.problem), ...data.decisions.map(decision => decision.code ?? [])]);
        }
        assert.deepEqual(structures[0], structures[1], `${project.id}: locale structure differs`);
        if (project.repository) {
            assert.match(project.repository.commit, /^[0-9a-f]{40}$/);
            assert(structures[0].some(files => files.length > 0), `${project.id}: decisions point to code`);
        }
    }
});

test('Polish one-letter words stay with the next word', () => {
    assert.equal(keepShortWords('pl', 'Praca w domu i w biurze (z psem)'), 'Praca w\u00a0domu i\u00a0w\u00a0biurze (z\u00a0psem)');
    assert.equal(keepShortWords('pl', '1 000 000 tokenów, 29 400 i 2026 1234'), '1\u00a0000\u00a0000 tokenów, 29\u00a0400 i\u00a02026 1234');
    assert.equal(keepShortWords('en', 'I work in a studio'), 'I work in a studio');
    assert.equal(keepShortWords('en', '12 ms, 24 December 2026, 5 months and 3 maybe'), '12\u00a0ms, 24\u00a0December 2026, 5 months and 3 maybe');
    assert.equal(keepShortWords('pl', 'do 40 euro, 2 sztuki, 3 dniówki'), 'do 40\u00a0euro, 2\u00a0sztuki, 3 dniówki');
    assert.deepEqual(keepShortWordsIn('pl', {title: 'Praca w domu', items: [{text: 'i w biurze', media: {alt: 'Praca w domu'}}], count: 2, note: null}),
        {title: 'Praca w\u00a0domu', items: [{text: 'i\u00a0w\u00a0biurze', media: {alt: 'Praca w domu'}}], count: 2, note: null});
});
