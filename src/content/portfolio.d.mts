import type { Locale, PagePath } from './site.mjs';
export type PortfolioPath = `/portfolio/${string}/`;
export type ProjectKind = 'client' | 'own';
export type ProjectLink = {kind: 'app' | 'demo' | 'code'; href: string};
export type ProjectSummary = {short: string; title: string; product: string; scope: string; description: string};
export type PortfolioProject = {
    id: string; slug: string; kind: ProjectKind; featured: boolean; contactTopic: string; cover: string;
    publishedAt: string; updatedAt: string; services: PagePath[]; technologies: string[];
    links: ProjectLink[]; repository?: {url: string; commit: string};
} & Record<Locale, ProjectSummary>;
/** Localized project details stored in portfolio/<locale>/<id>.json; `code` lists repository paths. */
export type PortfolioContent = {
    responsibility: string; problem: string; status: string;
    decisions: {title: string; text: string; code?: string[]}[];
};
export type OpenSourceProject = {name: string; href: string} & Record<Locale, string>;
export const portfolioProjects: PortfolioProject[];
export const openSourceProjects: OpenSourceProject[];
export const portfolioIndex: Record<Locale, {title: string; description: string}>;
export const portfolioMessages: Record<Locale, {
    title: string; featured: string; more: string; openSource: string; kinds: Record<ProjectKind, string>;
    links: Record<ProjectLink['kind'] | 'details', string>; availability: string; scope: string; technologies: string; recruitment: string; recruiters: string; services: {question: string; link: string};
    problem: string; decisions: string; status: string; sources: string; next: string; all: string; selected: string; selectedIntro: string; related: string;
}>;
export function portfolioPath(project: Pick<PortfolioProject, 'slug'>): PortfolioPath;
export function findPortfolioProject(path: string): PortfolioProject | undefined;
export function projectsForService(locale: Locale, path: PagePath): {path: PortfolioPath; title: string}[];
export function sourceLink(project: PortfolioProject, path: string): {label: string; href: string};
export const portfolioRoutes: ('/portfolio/' | PortfolioPath)[];
export function getPageMetadata(locale: Locale, path: PagePath, pages: Record<string, {title: string; description: string; intro?: string[]}>): {title: string; description: string; intro?: string[]};
