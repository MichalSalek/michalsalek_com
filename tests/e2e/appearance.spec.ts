import {expect, test, type Page} from '@playwright/test';
import {editorialPaths} from '../../src/content/editorial.mjs';
import {localePath, primaryServices, relatedServices, routes, site} from '../../src/content/site.mjs';
import {projectsForService} from '../../src/content/portfolio.mjs';
import {topicForPage, contactTopics} from '../../src/layers/application/contact-context';
import en from '../../src/content/en.json' with {type: 'json'};
import pl from '../../src/content/pl.json' with {type: 'json'};

const servicePaths = editorialPaths;

// Normalize real CSS paints through canvas, then compose both pixels through
// every ancestor and group opacity. Batch the DOM read to cover all page text.
async function checkContrast(page: Page, selector: string, context: string) {
    const results = await page.locator(selector).evaluateAll(elements => {
        type Color = [number, number, number, number];
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
        const paint = canvas.getContext('2d', {willReadFrequently: true})!;
        const cache = new Map<string, Color>();
        const parse = (value: string): Color => {
            const cached = cache.get(value); if (cached) return [...cached];
            paint.clearRect(0, 0, 1, 1); paint.fillStyle = value; paint.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
            const color: Color = [r, g, b, a / 255]; cache.set(value, color); return [...color];
        };
        const over = (top: Color, bottom: Color): Color => {
            const a = top[3] + bottom[3] * (1 - top[3]);
            if (a === 0) return [0, 0, 0, 0];
            return [0, 1, 2].map(i => (top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a).concat(a) as Color;
        };
        const luminance = (color: Color) => color.slice(0, 3).map(channel => {
            const c = channel / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        }).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
        return elements.flatMap(element => {
            const text = [...element.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join('').trim();
            const style = getComputedStyle(element);
            if (!text || !element.getClientRects().length || style.visibility === 'hidden') return [];
            let foreground: Color = parse(style.color);
            let background: Color = [0, 0, 0, 0];
            for (let node: Element | null = element; node; node = node.parentElement) {
                const current = getComputedStyle(node);
                const bg = parse(current.backgroundColor);
                foreground = over(foreground, bg); background = over(background, bg);
                const opacity = Number(current.opacity); foreground[3] *= opacity; background[3] *= opacity;
            }
            foreground = over(foreground, [255, 255, 255, 1]); background = over(background, [255, 255, 255, 1]);
            const light = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
            const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.6667 && Number(style.fontWeight) >= 700);
            return [{ratio: (light[0] + 0.05) / (light[1] + 0.05), minimum: large ? 3 : 4.5, text, foreground, background}];
        });
    });
    for (const result of results) expect(result.ratio, `${context}: “${result.text}” foreground ${result.foreground} background ${result.background}`).toBeGreaterThanOrEqual(result.minimum);
}

const textTargets = [
    '.related-services h3', '.contact-cta h1', '.contact-cta h2', '.contact-invitation p', '.contact-cta label', '.site-shell > footer *',
    '.related-services [data-info-panel] :is(h1,h2,h3,h4,h5,h6,a)',
    '.contact-cta [data-info-panel] :is(h1,h2,h3,h4,h5,h6,a)',
    '.related-services [data-info-panel] a *', '.contact-cta [data-info-panel] a *',
    'a.action-link', 'a.action-link *',
    '[data-context-diagram] *', '[data-editorial-exhibit] *',
].join(', ');

for (const locale of site.locales) {
    for (const variant of ['full', 'compact']) test(`${locale} ${variant}: contact failure and acceptance feedback have readable contrast`, async ({page}) => {
        let attempts = 0;
        await page.route('**/*', async route => {
            const method = route.request().method();
            if (method === 'POST' || method === 'OPTIONS') await route.fulfill({status: method === 'POST' ? (++attempts === 1 ? 502 : 204) : 204, headers: {'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type'}});
            else await route.continue();
        });
        await page.goto(localePath(locale, variant === 'full' ? '/contact/' : '/software/automation/'));
        const send = page.getByRole('button', {name: locale === 'pl' ? 'Wyślij wiadomość' : 'Send message', exact: true});
        test.skip(await send.count() === 0, 'Requires the endpoint-configured build');
        await page.locator('[name="email"]').fill('preview@example.com');
        await page.locator('[name="subject"]').fill('Feedback check');
        await page.locator('[name="message"]').fill('This request is intercepted locally.');
        const messages = locale === 'pl' ? pl.ui : en.ui;
        for (const state of ['failed', 'sent']) {
            await send.focus();
            await page.keyboard.press('Enter');
            const message = page.locator('[name="message"]');
            const feedback = page.locator(`[role="status"].${state}`);
            const acknowledge = page.getByRole('button', {name: state === 'failed' ? messages.editDraft : messages.clearForm, exact: true});
            await expect(feedback).toBeVisible();
            await expect(acknowledge).toBeFocused();
            await expect(message).toHaveValue('This request is intercepted locally.');
            await expect(message).toHaveJSProperty('readOnly', true);
            await checkContrast(page, '[role="status"]', `${locale} feedback ${state}`);
            const gap = await feedback.evaluate(element => {
                const message = element.parentElement!.querySelector('textarea[name="message"]')!;
                return element.getBoundingClientRect().top - message.getBoundingClientRect().bottom;
            });
            expect(gap).toBeGreaterThanOrEqual(0);
            await page.keyboard.press('Enter');
        }
        expect(attempts).toBe(2);
    });
    test(`${locale}: services lead to relevant case studies and contextual enquiries`, async ({page}) => {
        for (const path of primaryServices) {
            await page.goto(localePath(locale, path));
            const examples = projectsForService(locale, path);
            const section = page.locator('[data-project-examples]');
            await expect(section.locator('a')).toHaveCount(examples.length);
            const project = examples[0];
            await section.locator(`a[href="${localePath(locale, project.path)}"]`).click();
            await expect(page.locator('h1')).toHaveText(project.title);
            await expect(page.locator('[name="subject"]')).toHaveValue(contactTopics[topicForPage(project.path)][locale]);
        }
    });
    test(`${locale}: service card headings retain readable contrast`, async ({page}) => {
        for (const path of servicePaths.filter(path => Object.hasOwn(relatedServices, path))) {
            await page.goto(localePath(locale, path));
            await expect(page.locator('.related-services h3'), `${path} related headings`).toHaveCount(2);
            const headings = await page.locator('.related-services h3').allTextContents();
            for (const [index, heading] of headings.entries()) await expect(page.locator('.related-services a.link-button').nth(index)).toHaveAccessibleName(new RegExp(heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
            await checkContrast(page, '.related-services h3', `${locale} ${path}`);
        }
    });

    test(`${locale}: info panels and action links have readable text on every page`, async ({page}) => {
        test.setTimeout(120_000);
        for (const path of routes) {
            await page.goto(localePath(locale, path));
            const panels = page.locator('.related-services [data-info-panel], .contact-cta [data-info-panel]');
            expect(await panels.count(), `${path}: related panels`).toBe(servicePaths.includes(path) ? 2 : 0);
            await expect(page.locator('.contact-cta')).toHaveCount(path === '/sitemap/' ? 0 : 1);
            if (Object.hasOwn(relatedServices, path)) expect(await page.locator('.related-services [data-info-panel] h3').count(), `${path}: related panel headings`).toBeGreaterThanOrEqual(2);
            const actions = page.locator('a.action-link');
            for (let i = 0; i < await actions.count(); i++) {
                const action = actions.nth(i);
                // The arrow marks a step within this site; links to outside profiles stay without it.
                const external = ((await action.getAttribute('href')) ?? '').startsWith('https://');
                if (external) expect(path).toBe('/portfolio/');
                else await expect(action).toHaveAttribute('href', /^(\/(?!\/)|mailto:|#project-contact$)/);
                await expect(action.locator('[data-link-arrow][aria-hidden="true"]')).toHaveCount(external ? 0 : 1);
                expect((await action.boundingBox())!.height, `${locale} ${path} action target height`).toBeGreaterThanOrEqual(44);
            }
            await checkContrast(page, textTargets, `${locale} ${path}`);
        }
    });

    test(`${locale}: representative actions and card links remain readable on hover and focus`, async ({page}, testInfo) => {
        test.skip(testInfo.project.name !== 'desktop', 'Hover and keyboard focus are exercised in the desktop browser.');
        await page.goto(localePath(locale, '/software/automation/'));
        for (const selector of ['header a.action-link', '.related-services [data-info-panel] a', '.site-shell > footer a[href^="mailto:"]']) {
            const link = page.locator(selector).first();
            await expect(link).toBeVisible();
            await link.hover();
            await page.waitForTimeout(200);
            await checkContrast(page, selector + ', ' + selector + ' *', `${locale} ${selector} hover`);
            await link.focus();
            await page.mouse.move(0, 0);
            await page.waitForTimeout(200);
            await expect(link).toBeFocused();
            await checkContrast(page, selector + ', ' + selector + ' *', `${locale} ${selector} focus`);
        }
    });

    test(`${locale}: primary actions share the same presentation`, async ({page}) => {
        const styles = async (selector: string) => {
            const link = page.locator(selector);
            await expect(link).toHaveCount(1);
            return link.evaluate(element => {
                const s = getComputedStyle(element);
                const arrow = element.querySelector('[data-link-arrow]');
                if (!arrow) throw new Error('Primary action is missing its arrow');
                const a = getComputedStyle(arrow);
                return {border: s.border, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight, padding: s.padding, textTransform: s.textTransform, arrow: {fontSize: a.fontSize, fontWeight: a.fontWeight, lineHeight: a.lineHeight}};
            });
        };
        await page.goto(localePath(locale, '/'));
        const intro = await styles('.home-intro a.action-link');
        expect(await styles('section[aria-labelledby="portfolio-showcase-title"] > a.action-link')).toEqual(intro);
        await page.goto(localePath(locale, '/software/automation/'));
        expect(await styles('article > header a.action-link')).toEqual(intro);
        await page.goto(localePath(locale, '/portfolio/'));
        const recruitment = await styles('.owner-actions a.action-link-primary');
        expect({...recruitment, border: intro.border}).toEqual(intro);
    });

    test(`${locale}: navigation fits at 4K and 320px`, async ({page}, testInfo) => {
        test.skip(testInfo.project.name !== 'desktop', 'Viewport sizes are set explicitly.');
        for (const width of [3840, 900, 600, 390, 320]) {
            await page.setViewportSize({width, height: 900});
            await page.goto(localePath(locale, '/'));
            await page.evaluate(() => document.fonts.ready);
            const nav = page.locator('header nav[aria-label]').first();
            const box = await nav.boundingBox();
            expect(box).not.toBeNull();
            expect(box!.width).toBeLessThanOrEqual(1536 + 1);
            expect(Math.abs((box!.x + box!.width / 2) - width / 2)).toBeLessThanOrEqual(1);
            const links = nav.locator('a:visible');
            const boxes = await Promise.all((await links.all()).map(link => link.boundingBox()));
            expect(boxes.length).toBeGreaterThanOrEqual(4);
            for (const [i, current] of boxes.entries()) {
                expect(current).not.toBeNull();
                expect(current!.x).toBeGreaterThanOrEqual(box!.x - 1);
                expect(current!.x + current!.width).toBeLessThanOrEqual(box!.x + box!.width + 1);
                if (i > 0) expect(current!.x).toBeGreaterThanOrEqual(boxes[i - 1]!.x + boxes[i - 1]!.width - 1);
            }
            const footer = page.locator('[data-footer-content]');
            const footerBox = (await footer.boundingBox())!;
            expect(footerBox.width).toBeLessThanOrEqual(1536);
            expect(Math.abs(footerBox.x + footerBox.width / 2 - width / 2)).toBeLessThanOrEqual(1);
            const columns = await footer.locator('nav').first().evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
            expect(columns).toBe(width >= 900 ? 4 : width >= 600 ? 2 : 1);
            for (const link of await footer.locator('a').all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        }
    });
}
