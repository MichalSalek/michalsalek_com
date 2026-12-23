import {blogIndex, findBlogPost} from './blog.mjs';
import {findPortfolioProject, portfolioIndex} from './portfolio.mjs';

export function getPageMetadata(locale, path, pages) {
    if (!['pl', 'en'].includes(locale)) throw new Error(`Unknown locale: ${locale}`);
    const value = ({'/portfolio/': portfolioIndex, '/blog/': blogIndex})[path]?.[locale] ?? findPortfolioProject(path)?.[locale] ?? findBlogPost(path)?.[locale] ?? pages[path];
    if (!value) throw new Error(`Missing page metadata: ${locale} ${path}`);
    return {title: value.title, description: value.description, ...(value.intro ? {intro: value.intro} : {})};
}
