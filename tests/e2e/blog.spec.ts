import {expect, test} from '@playwright/test';
import {blogIndex, blogMessages, blogPath, blogPosts} from '../../src/content/blog.mjs';
import {owner} from '../../src/content/owner.mjs';
import {portfolioPath, portfolioProjects} from '../../src/content/portfolio.mjs';
import {localePath, site, type Locale} from '../../src/content/site.mjs';

test.beforeEach(async ({page}) => {
    await page.route('**/*', async route => {
        if (!['GET', 'HEAD'].includes(route.request().method())) return route.abort();
        if (/googletagmanager\.com|google-analytics\.com/.test(route.request().url())) return route.fulfill({status: 200, contentType: 'application/javascript', body: ''});
        return route.continue();
    });
});

for (const locale of site.locales) {
    const other: Locale = locale === 'pl' ? 'en' : 'pl';
    const labels = blogMessages[locale];

    test(`${locale}: a reader finds the blog, opens an article and moves on`, async ({page}, info) => {
        await page.goto(localePath(locale, '/'));
        const entrance = info.project.name === 'mobile' ? page.locator('footer') : page.locator('header');
        await entrance.getByRole('link', {name: 'Blog', exact: true}).click();
        await expect(page.getByRole('heading', {level: 1})).toHaveText(blogIndex[locale].title);
        const post = blogPosts[0];
        await page.locator('[data-article-list]').getByRole('link', {name: post[locale].title, exact: true}).click();
        await expect(page).toHaveURL(new RegExp(`${localePath(locale, blogPath(post))}$`));
        await expect(page.getByRole('heading', {level: 1})).toHaveText(post[locale].title);
        await expect(page.locator('main article header').getByRole('link', {name: owner.name, exact: true})).toHaveAttribute('href', localePath(locale, '/portfolio/'));
        const chapter = page.getByRole('navigation', {name: labels.contents, exact: true}).getByRole('link').last();
        const target = (await chapter.getAttribute('href'))!;
        await chapter.click();
        await expect(page.locator(target)).toBeInViewport();
        await page.locator('header .language-link').click();
        await expect(page.getByRole('heading', {level: 1})).toHaveText(post[other].title);
    });

    test(`${locale}: articles fit a narrow phone; wide code and tables scroll on their own`, async ({page}) => {
        await page.setViewportSize({width: 320, height: 800});
        for (const post of blogPosts) {
            await page.goto(localePath(locale, blogPath(post)));
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), post.slug).toBe(true);
            for (const area of await page.locator('[data-blog-article] :is(pre, .table-scroll)').all()) await expect(area).toHaveAttribute('tabindex', '0');
        }
    });

    test(`${locale}: articles and their projects link to each other`, async ({page}) => {
        for (const post of blogPosts) for (const id of post.projects) {
            const project = portfolioProjects.find(item => item.id === id)!;
            await page.goto(localePath(locale, blogPath(post)));
            await expect(page.locator(`main footer a[href="${localePath(locale, portfolioPath(project))}"]`)).toHaveCount(1);
            await page.goto(localePath(locale, portfolioPath(project)));
            await expect(page.locator(`main footer a[href="${localePath(locale, blogPath(post))}"]`)).toHaveText(post[locale].title);
        }
    });
}
