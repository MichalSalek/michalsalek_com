import {expect, test} from '@playwright/test';
import {availability, owner} from '../../src/content/owner.mjs';
import {portfolioMessages} from '../../src/content/portfolio.mjs';
import {localePath, servicesAnchor, site} from '../../src/content/site.mjs';
import {contactTopics} from '../../src/layers/application/contact-context';

test.beforeEach(async ({page}) => {
    await page.route('**/*', async route => {
        const request = route.request();
        if (!['GET', 'HEAD'].includes(request.method())) return route.abort();
        if (/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/.test(request.url())) return route.fulfill({status: 200, contentType: 'application/javascript', body: ''});
        return route.continue();
    });
});

for (const locale of site.locales) {
    const labels = portfolioMessages[locale];

    test(`${locale}: the first phone screen answers who, what, when and how to reach`, async ({page}) => {
        await page.setViewportSize({width: 390, height: 664});
        await page.goto(localePath(locale, '/portfolio/'));
        await page.evaluate(() => document.fonts.ready);
        const introduction = page.locator('.owner-introduction');
        const facts = [
            introduction.getByRole('heading', {level: 1, name: owner.name}), introduction.getByText(owner[locale].role, {exact: true}),
            introduction.getByText(owner.stack.join(', '), {exact: true}), introduction.getByText(owner[locale].experience),
            introduction.getByRole('link', {name: labels.recruitment, exact: true}),
            introduction.getByRole('link', {name: 'GitHub', exact: true}), introduction.getByRole('link', {name: 'LinkedIn', exact: true}),
            ...(availability ? [introduction.getByText(availability[locale])] : []),
        ];
        for (const fact of facts) await expect(fact).toBeInViewport({ratio: 1});
        await expect(introduction.getByRole('link', {name: 'GitHub', exact: true})).toHaveAttribute('href', owner.links.github);
        await expect(introduction.getByRole('link', {name: 'LinkedIn', exact: true})).toHaveAttribute('href', owner.links.linkedin);
        // Business visitors keep a way back to the company offer.
        await expect(introduction.getByRole('link', {name: labels.services.link, exact: true})).toHaveAttribute('href', `${localePath(locale, '/')}#${servicesAnchor}`);
        await introduction.getByRole('link', {name: labels.recruitment, exact: true}).click();
        await expect(page.locator('[name="subject"]')).toHaveValue(contactTopics.recruitment[locale]);
        await expect(page).toHaveURL(url => url.pathname === localePath(locale, '/contact/') && url.searchParams.get('from') === localePath(locale, '/portfolio/'));
        await expect(page.locator('.contact-invitation')).toContainText(locale === 'pl' ? 'rekrutacji' : 'hiring');
    });

    test(`${locale}: the homepage stays a company page and names the developer behind it`, async ({page}) => {
        await page.goto(localePath(locale, '/'));
        const home = page.locator('main');
        const profile = home.locator('.owner-profile');
        await expect(profile).toContainText(owner.name);
        await expect(profile).toContainText(owner[locale].role);
        await expect(profile).toContainText(owner[locale].experience);
        await expect(profile.getByRole('link', {name: 'GitHub', exact: true})).toHaveAttribute('href', owner.links.github);
        await expect(profile.getByRole('link', {name: labels.recruiters, exact: true})).toHaveAttribute('href', new RegExp(`^${localePath(locale, '/contact/')}\\?topic=recruitment`));
        // DECISION: Availability for employment is stated in the portfolio only.
        if (availability) await expect(home).not.toContainText(availability[locale]);
        const contact = home.locator('.home-intro').getByRole('link', {name: locale === 'pl' ? 'Porozmawiajmy o współpracy' : 'Discuss working together'});
        await expect(contact).toHaveAttribute('href', '#project-contact');
        await home.locator(`.home-intro a[href="#${servicesAnchor}"]`).click();
        await expect(page.locator(`#${servicesAnchor}`)).toBeInViewport();
        await page.goto(localePath(locale, '/software/fullstack/'));
        await page.locator(`.breadcrumbs a[href="${localePath(locale, '/')}#${servicesAnchor}"]`).click();
        await expect(page.locator(`#${servicesAnchor}`)).toBeInViewport();
    });
}
