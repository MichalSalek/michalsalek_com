import type { Locale, PagePath } from './site.mjs';
export type PortfolioPath = `/portfolio/${string}/`;
export type ProjectKind = 'client' | 'own';
export type ProjectLink = {kind: 'app' | 'demo' | 'code'; href: string};
/** The localized values are titles shown on the cover. */
export type ProjectFilm = {name: string} & Record<Locale, string>;
export type ProjectSummary = {short: string; title: string; product: string; scope: string; description: string};
export type PortfolioProject = {
    id: string; slug: string; kind: ProjectKind; featured: boolean; contactTopic: string; cover: string;
    publishedAt: string; updatedAt: string; services: PagePath[]; technologies: string[];
    links: ProjectLink[]; repository?: {url: string; commit: string};
    /** Silent films in public/films named `<name>-<locale>-<wide|narrow>.mp4`; a changed film gets a new name. */
    film?: ProjectFilm;
} & Record<Locale, ProjectSummary>;
/** Localized project details stored in portfolio/<locale>/<id>.json; `code` lists repository paths. */
export type PortfolioContent = {
    /** Two paragraphs for a reader who has never heard of the project: what it is, whom it serves, how it is used. */
    introduction: string[];
    /** How people use the product, step by step; for products that are hard to picture. */
    steps?: string[];
    /** Left out when the introduction already explains it. */
    problem?: string;
    responsibility: string; status: string;
    /** `figure` borrows an illustration from an article: `<article>/<figure>`. */
    decisions: {title: string; text: string; figure?: string; code?: string[]}[];
};
export type OpenSourceProject = {name: string; href: string} & Record<Locale, string>;
export const portfolioProjects: PortfolioProject[];
export const openSourceProjects: OpenSourceProject[];
export const portfolioIndex: Record<Locale, {title: string; description: string}>;
export const portfolioMessages: Record<Locale, {
    title: string; featured: string; more: string; openSource: string; about: string; steps: string; role: string; kinds: Record<ProjectKind, string>;
    links: Record<ProjectLink['kind'] | 'details', string>; availability: string; scope: string; technologies: string; recruitment: string; recruiters: string; services: {question: string; link: string};
    problem: string; decisions: string; status: string; sources: string; next: string; all: string; selected: string; selectedIntro: string; related: string; film: string; filmError: string; filmRetry: string;
}>;
export function portfolioPath(project: Pick<PortfolioProject, 'slug'>): PortfolioPath;
export function filmPath(film: {name: string}, locale: Locale, shape: 'wide' | 'narrow'): string;
export function findPortfolioProject(path: string): PortfolioProject | undefined;
export function projectsForService(locale: Locale, path: PagePath): {path: PortfolioPath; title: string}[];
export function sourceLink(project: PortfolioProject, path: string): {label: string; href: string};
export const portfolioRoutes: ('/portfolio/' | PortfolioPath)[];
