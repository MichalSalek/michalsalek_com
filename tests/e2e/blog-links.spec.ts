import {expect, test} from '@playwright/test';
import {blogMessages, blogPath, blogPosts, postsForService} from '../../src/content/blog.mjs';
import {localePath, routes, site} from '../../src/content/site.mjs';

for (const locale of site.locales) {
    const labels = blogMessages[locale];
    test(`${locale}: the homepage and offer pages lead to articles, and articles lead back to the offer`, async ({page}) => {
        await page.goto(localePath(locale, '/'));
        const showcase = page.getByRole('region', {name: labels.selected, exact: true});
        await expect(showcase.locator('h3 a')).toHaveText(blogPosts.filter(post => post.featured).map(post => post[locale].title));
        await showcase.getByRole('link', {name: labels.all}).click();
        await expect(page).toHaveURL(new RegExp(`${localePath(locale, '/blog/')}$`));
        for (const path of routes.filter(route => postsForService(route).length > 0)) {
            await page.goto(localePath(locale, path));
            const related = page.locator('[data-service-articles]');
            await expect(related.getByRole('heading')).toHaveText(labels.topic);
            await expect(related.locator('a')).toHaveCount(postsForService(path).length);
        }
        for (const post of blogPosts) {
            await page.goto(localePath(locale, blogPath(post)));
            for (const path of post.services) await expect(page.locator(`main footer a[href="${localePath(locale, path)}"]`)).toHaveCount(1);
        }
    });
}

test('figures borrowed from articles explain offer and project pages', async ({page}) => {
    const [closest] = postsForService('/software/backend/');
    await page.goto(localePath('pl', '/software/backend/'));
    await expect(page.locator(`[data-article-figure="${closest.slug}/${closest.preview}"] figure figcaption strong`)).toBeVisible();
    await page.goto(localePath('pl', '/portfolio/service-business-platform/'));
    await expect(page.locator('[data-article-figure] figure')).toHaveCount(2);
    await page.goto(localePath('pl', '/portfolio/ai-shopping-assistant/'));
    await expect(page.locator('[data-article-figure] figure')).toHaveCount(3);
});

test('on a phone a table with long cells becomes a list that names its columns', async ({page}) => {
    await page.setViewportSize({width: 390, height: 800});
    await page.goto(localePath('pl', '/blog/stripe-webhook-delivered-twice/'));
    for (const table of await page.locator('table[data-stacks]').all()) {
        const cell = table.locator('tbody tr').first().locator('td[data-column]').last();
        await expect(table.locator('tbody tr').first()).toHaveCSS('display', 'block');
        expect(await cell.evaluate(element => getComputedStyle(element, '::before').content)).toBe(`"${await cell.getAttribute('data-column')}"`);
    }
});
