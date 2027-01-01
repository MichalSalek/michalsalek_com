import {articleSource, renderArticle} from './markdown.mjs';
import {figureProblems} from './figures.mjs';
import {portfolioProjects} from './portfolio.mjs';
import {routes, site} from './site.mjs';

/**
 * The rules of docs/BLOG.md that a program can check. The unit tests apply them to every published article,
 * and tools that prepare an article call the same functions, so there is no second list of rules to maintain.
 */
export const postFields = ['featured', 'contactTopic', 'projects', 'services', 'preview', 'highlight'];
const isDay = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const dashes = /[—–·]/;
const withoutCode = source => source.replace(/```[\s\S]*?```/g, '');
const codeOf = source => [...source.matchAll(/```(?!text)[a-z]+\n([\s\S]*?)```/g)].map(match => match[1]);
const linksOf = source => [...source.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]).sort();
const figuresOf = source => [...source.matchAll(/^\[\[figure:([a-z0-9-]+)\]\]$/gm)].map(match => match[1]);
// Longest run of words without a figure, a table or code in between. English needs more words for the same text.
const longestStretch = {pl: 200, en: 250};
const visualBlock = /^\[\[figure:.*$|(?:^\|.*\n?)+|^```[\s\S]*?^```$/gm;
const tablesOf = source => source.match(/^\|(?:\s*:?-+:?\s*\|)+$/gm) ?? [];
const same = (first, second) => JSON.stringify(first) === JSON.stringify(second);
const list = value => Array.isArray(value) && value.every(item => typeof item === 'string');

/** Problems in one record of posts.json. Contact topics come from the caller: they belong to another layer. */
export function postProblems(post, contactTopics) {
    const problems = [];
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug ?? '')) problems.push('slug: small letters, digits and single hyphens');
    if (!isDay(post.publishedAt) || !isDay(post.updatedAt) || post.updatedAt < post.publishedAt) problems.push('dates: YYYY-MM-DD, updated no earlier than published');
    const unknown = Object.keys(post).filter(key => !['slug', 'publishedAt', 'updatedAt', ...postFields, ...site.locales].includes(key));
    if (unknown.length) problems.push(`unknown fields: ${unknown.join(', ')}`);
    if (typeof post.featured !== 'boolean') problems.push('featured: true or false');
    if (!contactTopics.includes(post.contactTopic)) problems.push(`contactTopic: unknown topic ${post.contactTopic}`);
    if (!list(post.projects)) problems.push('projects: a list of project IDs');
    else for (const id of post.projects) if (!portfolioProjects.some(project => project.id === id)) problems.push(`projects: unknown project ${id}`);
    if (!list(post.services) || post.services.length === 0) problems.push('services: at least one offer page');
    else for (const path of post.services) if (!path.startsWith('/software/') || !routes.includes(path)) problems.push(`services: unknown offer page ${path}`);
    if (typeof post.preview !== 'string') problems.push('preview: the name of a figure');
    for (const locale of site.locales) {
        const {title = '', description = ''} = post[locale] ?? {}, {value = '', label = ''} = post.highlight?.[locale] ?? {};
        if (!title.trim() || title.length > 70) problems.push(`${locale} title: 1 to 70 characters, now ${title.length}`);
        if (description.length < 80 || description.length > 170) problems.push(`${locale} description: 80 to 170 characters, now ${description.length}`);
        if (!value.trim() || value.length > 8) problems.push(`${locale} highlight value: 1 to 8 characters, now ${value.length}`);
        if (!label.trim() || label.length > 90) problems.push(`${locale} highlight label: 1 to 90 characters, now ${label.length}`);
        if (dashes.test(`${title}${description}${value}${label}`)) problems.push(`${locale}: dash or middle dot in the record`);
    }
    return problems;
}

/** Problems in the texts and figures of one article; `preview` is the figure that its record names. */
export function textProblems(sources, figures, preview) {
    const problems = figureProblems(figures, sources), rendered = {};
    if (Object.keys(figures).length < 5) problems.push('figures: at least five');
    if (preview !== undefined && (!figures[preview] || ['screenshot', 'calculator', 'numbers'].includes(figures[preview].type))) problems.push(`preview: ${preview} is not a drawn figure of the article`);
    for (const locale of site.locales) {
        try { rendered[locale] = renderArticle(locale, sources[locale], figures); } catch (error) { problems.push(`${locale}: ${error.message}`); continue; }
        if (rendered[locale].headings.length < 3) problems.push(`${locale}: at least three sections`);
        if (dashes.test(withoutCode(sources[locale]))) problems.push(`${locale}: dash or middle dot`);
        if (!sources[locale].startsWith('> ')) problems.push(`${locale}: the short answer at the start is missing`);
        if (figures[figuresOf(sources[locale].split(/^## /m)[0])[0]]?.type !== 'numbers') problems.push(`${locale}: key numbers belong right after the short answer`);
        if (figuresOf(sources[locale]).length + tablesOf(sources[locale]).length < 8) problems.push(`${locale}: at least eight figures and tables together`);
        for (const text of sources[locale].split(visualBlock)) {
            const words = text.split(/\s+/).filter(Boolean);
            if (words.length > longestStretch[locale]) problems.push(`${locale}: ${words.length} words without a figure, a table or code, from “${words.slice(0, 6).join(' ')}”`);
        }
        if (/^\[\[figure:/m.test(articleSource(locale, sources[locale], site.origin, figures))) problems.push(`${locale}: a figure without a text version`);
    }
    const {pl, en} = sources;
    if (rendered.pl && rendered.en && rendered.pl.headings.length !== rendered.en.headings.length) problems.push('both languages need the same number of sections');
    if (!same(codeOf(pl), codeOf(en))) problems.push('both languages need the same code');
    if (!same(linksOf(pl), linksOf(en))) problems.push('both languages need the same links');
    if (tablesOf(pl).length !== tablesOf(en).length) problems.push('both languages need the same number of tables');
    if (!same(figuresOf(pl), figuresOf(en))) problems.push('both languages need the same figures in the same order');
    return problems;
}
