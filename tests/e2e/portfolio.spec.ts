import {expect, test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {availability, owner} from '../../src/content/owner.mjs';
import {openSourceProjects, portfolioMessages, portfolioPath, portfolioProjects, sourceLink} from '../../src/content/portfolio.mjs';
import {localePath, site, type Locale} from '../../src/content/site.mjs';
import {contactTopics} from '../../src/layers/application/contact-context';

// Keep browser tests isolated from the real contact service, analytics and the linked products.
test.beforeEach(async ({page}) => {
    await page.route('**/*', async route => {
        const request = route.request();
        if (request.method() === 'OPTIONS' || request.method() === 'POST') return route.fulfill({status: 204, headers: {'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type'}});
        if (/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/.test(request.url())) return route.fulfill({status: 200, contentType: 'application/javascript', body: ''});
        return route.continue();
    });
});

const switchLabel: Record<Locale, string> = {
    en: 'PL: Zmień język na polski',
    pl: 'EN: Switch language to English',
};
const contentOf = (locale: Locale, id: string) => JSON.parse(readFileSync(`src/content/portfolio/${locale}/${id}.json`, 'utf8')) as {introduction: string[]; responsibility: string; steps?: string[]; problem?: string; decisions: {title: string; text: string; code?: string[]}[]; status: string};

for (const locale of site.locales) {
    const other: Locale = locale === 'en' ? 'pl' : 'en';
    const labels = portfolioMessages[locale];

    test(`${locale}: list shows every project with its kind, technologies and links`, async ({page}) => {
        await page.goto(localePath(locale, '/portfolio/'));
        for (const project of portfolioProjects) {
            const entry = page.locator(`article[id="${project.id}"]`);
            await expect(entry.getByRole('heading', {name: project[locale].title, exact: true})).toBeVisible();
            await expect(entry.getByText(labels.kinds[project.kind], {exact: true})).toBeVisible();
            await expect(entry).toContainText(project[locale].product);
            for (const technology of project.technologies) await expect(entry.locator('[data-technologies]')).toContainText(technology);
            await expect(entry.locator('figure')).toHaveCount(project.featured ? 1 : 0);
            const expected = [localePath(locale, portfolioPath(project)), ...(project.featured ? project.links.map(link => link.href) : [])];
            expect(await entry.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(expected);
            if (project.kind === 'own') await expect(entry).not.toContainText('NDA');
        }
        for (const project of openSourceProjects) await expect(page.getByRole('link', {name: project.name, exact: true})).toHaveAttribute('href', project.href);
    });

    for (const project of portfolioProjects) test(`${locale} ${project.id}: opens from the list, switches language and leads to the next project`, async ({page}) => {
        const path = portfolioPath(project);
        const content = contentOf(locale, project.id);
        await page.goto(localePath(locale, '/portfolio/'));
        await page.locator(`article[id="${project.id}"] a[href="${localePath(locale, path)}"]`).click();
        await expect(page).toHaveURL(new RegExp(`${localePath(locale, path)}$`));
        await expect(page.getByRole('heading', {level: 1})).toHaveText(project[locale].title);

        const article = page.locator('main article[data-project]');
        await expect(article.getByText(labels.kinds[project.kind], {exact: true})).toBeVisible();
        await expect(article.locator('section[aria-labelledby="role"]')).toContainText(content.responsibility);
        for (const [id, name] of [['about', labels.about], ...(content.steps ? [['usage', labels.steps]] : []), ...(content.problem ? [['context', labels.problem]] : []), ['role', labels.role], ['engineering', labels.decisions], ['delivery', labels.status]]) await expect(article.locator(`h2[id="${id}"]`)).toHaveText(name);
        for (const link of project.links) await expect(article.getByRole('link', {name: new RegExp(`^${labels.links[link.kind]}`)})).toHaveAttribute('href', link.href);
        const code = content.decisions.flatMap(decision => (decision.code ?? []).map(file => sourceLink(project, file)));
        for (const file of code) await expect(article.getByRole('link', {name: file.label, exact: true})).toHaveAttribute('href', file.href);
        if (project.kind === 'client') await expect(article.locator('a')).toHaveCount(0);

        await page.getByRole('link', {name: switchLabel[locale]}).click();
        await expect(page).toHaveURL(new RegExp(`${localePath(other, path)}$`));
        await expect(page.getByRole('heading', {level: 1})).toHaveText(project[other].title);
        await page.getByRole('link', {name: switchLabel[other]}).click();
        await expect(page.getByRole('heading', {level: 1})).toHaveText(project[locale].title);

        const next = portfolioProjects[(portfolioProjects.indexOf(project) + 1) % portfolioProjects.length];
        await expect(page.getByRole('link', {name: labels.all, exact: true}).first()).toHaveAttribute('href', localePath(locale, '/portfolio/'));
        await page.getByRole('navigation', {name: labels.title, exact: true}).getByRole('link', {name: next[locale].title, exact: true}).click();
        await expect(page.getByRole('heading', {level: 1})).toHaveText(next[locale].title);
    });

    test(`${locale}: recruitment link opens the contact form with its topic`, async ({page}) => {
        for (const path of ['/portfolio/', portfolioPath(portfolioProjects[0])]) {
            await page.goto(localePath(locale, path));
            await page.locator('main').getByRole('link', {name: labels.recruitment, exact: true}).click();
            await expect(page).toHaveURL(url => url.pathname === localePath(locale, '/contact/') && url.searchParams.get('from') === localePath(locale, path));
            await expect(page.locator('[name="subject"]')).toHaveValue(contactTopics.recruitment[locale]);
        }
    });

    test(`${locale}: profile, screenshots and project text remain available without JavaScript`, async ({browser, baseURL}) => {
        const context = await browser.newContext({baseURL, javaScriptEnabled: false});
        try {
            const page = await context.newPage();
            await page.goto(localePath(locale, '/portfolio/'));
            await expect(page.getByRole('heading', {level: 1})).toHaveText(owner.name);
            if (availability) await expect(page.locator('main')).toContainText(availability[locale]);
            for (const project of portfolioProjects) {
                const content = contentOf(locale, project.id);
                await page.goto(localePath(locale, portfolioPath(project)));
                await expect(page.getByRole('heading', {level: 1})).toHaveText(project[locale].title);
                await expect(page.locator('main article figure img')).toBeVisible();
                for (const text of [...content.introduction, ...(content.steps ?? []), ...(content.problem ? [content.problem] : []), content.status, ...content.decisions.map(decision => decision.text)]) await expect(page.locator('main')).toContainText(text);
                await expect(page.getByRole('link', {name: switchLabel[locale]})).toHaveAttribute('href', localePath(other, portfolioPath(project)));
            }
        } finally {
            await context.close();
        }
    });

    test(`${locale}: unknown portfolio project returns 404`, async ({request}) => {
        const response = await request.get(`${locale === 'pl' ? '/pl' : ''}/portfolio/unknown-project-for-test/`);
        expect(response.status()).toBe(404);
        const html = await response.text();
        expect(html).toContain(`href="${site.origin}/"`);
        expect(html).toContain(`href="${site.origin}/pl/"`);
    });
}
