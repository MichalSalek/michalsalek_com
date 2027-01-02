import {routes, relatedServices, type Locale, type PagePath} from './site.mjs';
import type { Messages } from '@/src/i18n/context';
import { readFile } from 'node:fs/promises';
import type { VisualAsset } from './visuals.mjs';
import {portfolioProjects, portfolioPath, findPortfolioProject, sourceLink, type PortfolioContent, type PortfolioProject, type ProjectKind, type ProjectLink} from './portfolio.mjs';
import {blogPath, blogPosts, findBlogPost, postsForProject, postsForService} from './blog.mjs';
import {figureBySource, serviceFigureSource} from './figure-sources.mjs';
import {renderFigure, type FigureMedia, type Figures} from './figures.mjs';
import {serviceFigures} from './service-figures.mjs';
import {renderArticle, type ArticleBlock} from './markdown.mjs';
import {getPageMetadata} from './page-metadata.mjs';
import {keepShortWords, keepShortWordsIn} from './typography.mjs';
import {compileEditorial, type EditorialDocument} from './editorial.mjs';

export type ArticleMedia = {section: number; after: number; variant: 'wide' | 'inline'; asset: VisualAsset};
export type Section = {title: string; subtitle: string; paragraphs: string[]; facts?: {term: string; detail: string}[]; media?: ArticleMedia[]};
export type ServiceCard = {path: PagePath; title: string; paragraphs: string[]; artwork: VisualAsset | null};
export type PortfolioCard = {id: string; path: PagePath; kind: ProjectKind; featured: boolean; title: string; product: string; scope: string; technologies: string[]; links: ProjectLink[]; artwork: VisualAsset; film: PortfolioProject['film'] | null};
export type ProjectPage = Omit<PortfolioContent, 'decisions' | 'steps' | 'problem'> & {
    steps: string[] | null; problem: string | null;
    id: string; kind: ProjectKind; product: string; technologies: string[]; links: ProjectLink[]; artwork: VisualAsset; film: PortfolioProject['film'] | null;
    decisions: {title: string; text: string; figure: SharedFigure | null; code: {label: string; href: string}[]}[];
    related: {path: PagePath; title: string}[];
    next: {path: PagePath; title: string};
    articles: {path: PagePath; title: string}[];
};
/** A figure outside an article; its source lets the Markdown mirror find the data. */
export type SharedFigure = {source: string; html: string};
export type ChapterFigure = SharedFigure & {chapter: string; after: number};
export type BlogEntry = {path: PagePath; title: string; description: string; publishedAt: string; cover: VisualAsset};
export type BlogArticle = BlogEntry & {
    slug: string; updatedAt: string; blocks: ArticleBlock[]; minutes: number; headings: {id: string; title: string}[];
    projects: {path: PagePath; title: string}[]; services: {path: PagePath; title: string}[]; next: {path: PagePath; title: string} | null;
};
export type SitePageProps = {
    locale: Locale;
    path: PagePath;
    title: string;
    description: string;
    intro?: string[];
    messages: Messages;
    cards: ServiceCard[];
    artwork: VisualAsset | null;
    shareImage: VisualAsset | null;
    sections: Section[];
    navigation: {path: PagePath; title: string}[];
    portfolioCards: PortfolioCard[];
    project: ProjectPage | null;
    blogEntries: BlogEntry[];
    article: BlogArticle | null;
    /** The figure that introduces the articles listed on an offer page. */
    evidence: SharedFigure | null;
    chapterFigures: ChapterFigure[];
    editorial: EditorialDocument | null;
};

export async function loadPage(locale: Locale, path: PagePath): Promise<SitePageProps> {
    const dictionary = locale === 'pl' ? (await import('./pl.json')).default : (await import('./en.json')).default;
    const articles = locale === 'pl' ? (await import('./pl-articles.json')).default : (await import('./en-articles.json')).default;
    const serviceArticle = articles[path.slice(1, -1) as keyof typeof articles];
    const cards = path === '/' ? dictionary.cards.software : path === '/sound/' ? dictionary.cards.sound : [];
    const manifest = JSON.parse(await readFile('public/service-visuals/manifest.json', 'utf8')) as Record<Locale, Partial<Record<PagePath, {card: VisualAsset | null; hero: VisualAsset | null; share?: VisualAsset | null; article?: ArticleMedia[]; figures?: Record<string, FigureMedia>}>>>;
    const artwork = manifest[locale][path]?.hero ?? null;
    const portfolioArtwork = (item: PortfolioProject) => {
        const media = manifest[locale][portfolioPath(item)]?.hero;
        if (!media) throw new Error(`Missing portfolio artwork: ${item.id}`);
        return media;
    };
    const tidy = (text: string) => keepShortWords(locale, text);
    // The homepage introduces the first featured projects; the list shows all of them.
    const listed = path === '/portfolio/' ? portfolioProjects : path === '/' ? portfolioProjects.filter(item => item.featured).slice(0, 4) : [];
    const portfolioCards = listed.map(item => {
        const {title, product, scope} = item[locale];
        return {id: item.id, path: portfolioPath(item), kind: item.kind, featured: item.featured, title: tidy(title), product: tidy(product), scope: tidy(scope), technologies: item.technologies, links: item.links, artwork: portfolioArtwork(item), film: item.film ?? null};
    });
    const metadata = getPageMetadata(locale, path, dictionary.pages);
    const pageLink = (route: PagePath) => ({path: route, title: getPageMetadata(locale, route, dictionary.pages).title});
    const articleFigures = async (slug: string) => JSON.parse(await readFile(`src/content/blog/figures/${slug}.json`, 'utf8')) as Figures;
    const sharedFigure = async (source: string): Promise<SharedFigure> => ({source, html: renderFigure(locale, source.split('/').at(-1)!, await figureBySource(source))});
    const catalogueEntry = findPortfolioProject(path);
    let project: ProjectPage | null = null;
    if (catalogueEntry) {
        const content = JSON.parse(await readFile(`src/content/portfolio/${locale}/${catalogueEntry.id}.json`, 'utf8')) as PortfolioContent;
        const following = portfolioProjects[(portfolioProjects.indexOf(catalogueEntry) + 1) % portfolioProjects.length];
        project = {
            id: catalogueEntry.id, kind: catalogueEntry.kind, product: tidy(catalogueEntry[locale].product),
            introduction: content.introduction.map(tidy), steps: content.steps?.map(tidy) ?? null, responsibility: tidy(content.responsibility), problem: content.problem ? tidy(content.problem) : null, status: tidy(content.status),
            technologies: catalogueEntry.technologies, links: catalogueEntry.links, artwork: portfolioArtwork(catalogueEntry), film: catalogueEntry.film ?? null,
            decisions: await Promise.all(content.decisions.map(async ({title, text, figure, code = []}) => ({title: tidy(title), text: tidy(text), figure: figure ? await sharedFigure(figure) : null, code: code.map(file => sourceLink(catalogueEntry, file))}))),
            related: catalogueEntry.services.map(pageLink), next: {path: portfolioPath(following), title: tidy(following[locale].title)},
            articles: postsForProject(catalogueEntry.id).map(post => ({path: blogPath(post), title: tidy(post[locale].title)})),
        };
    }
    const blogCover = (post: (typeof blogPosts)[number]): VisualAsset => {
        const cover = manifest[locale][blogPath(post)]?.hero;
        if (!cover) throw new Error(`Missing article cover: ${locale} ${post.slug}`);
        return cover;
    };
    const entry = (post: (typeof blogPosts)[number]): BlogEntry => ({path: blogPath(post), title: tidy(post[locale].title), description: tidy(post[locale].description), publishedAt: post.publishedAt, cover: blogCover(post)});
    const post = findBlogPost(path);
    let article: BlogArticle | null = null;
    if (post) {
        const figures = await articleFigures(post.slug);
        const {blocks, headings, words} = renderArticle(locale, await readFile(`src/content/blog/${locale}/${post.slug}.md`, 'utf8'), figures, manifest[locale][path]?.figures);
        const following = blogPosts[(blogPosts.indexOf(post) + 1) % blogPosts.length];
        article = {
            ...entry(post), slug: post.slug, updatedAt: post.updatedAt, blocks, headings, minutes: Math.max(1, Math.round(words / 200)),
            projects: post.projects.map(id => pageLink(portfolioPath(portfolioProjects.find(item => item.id === id)!))),
            services: post.services.map(pageLink),
            next: following === post ? null : {path: blogPath(following), title: tidy(following[locale].title)},
        };
    }
    const sections = (serviceArticle?.sections ?? []).map((section, index) => ({...section, media: (manifest[locale][path]?.article ?? []).filter(item => item.section === index)}));
    const related = (relatedServices[path] ?? routes.filter(route => route.startsWith(path.startsWith('/sound/') ? '/sound/' : '/software/') && route !== path).slice(0, 2)).map(pageLink);
    const editorial = keepShortWordsIn(locale, compileEditorial({locale, path, sections, intro: metadata.intro ?? [], related}));
    if (!editorial && (path.startsWith('/software/') || /^\/sound\/.+\/$/.test(path))) throw new Error(`Missing individual editorial composition: ${path}`);
    const [closest] = postsForService(path);
    const {intro: pageIntro, ...pageMetadata} = metadata;
    return {
        locale, path, ...pageMetadata, ...(!editorial && pageIntro ? {intro: keepShortWordsIn(locale, pageIntro)} : {}), messages: keepShortWordsIn(locale, dictionary.ui),
        cards: cards.map(card => {
            const artwork = manifest[locale][card.path as PagePath]?.card ?? null;
            if (path === '/' && !artwork) throw new Error(`Missing card artwork: ${locale} ${card.path}`);
            return {...keepShortWordsIn(locale, card), path: card.path as PagePath, artwork};
        }), artwork, shareImage: manifest[locale][path]?.share ?? null, sections: editorial ? [] : keepShortWordsIn(locale, sections),
        navigation: routes.map(pageLink),
        portfolioCards,
        project,
        blogEntries: path === '/blog/' ? blogPosts.map(entry) : path === '/' ? blogPosts.filter(item => item.featured).map(entry) : [],
        article,
        chapterFigures: await Promise.all((serviceFigures[path] ?? []).map(async item => ({chapter: item.chapter, after: item.after, ...await sharedFigure(serviceFigureSource(path, item))}))),
        evidence: closest ? await sharedFigure(`${closest.slug}/${closest.preview}`) : null,
        editorial,
    };
}
