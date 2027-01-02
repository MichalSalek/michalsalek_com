import {expect, test, type Page} from '@playwright/test';
import {filmPath, portfolioPath, portfolioProjects} from '../../src/content/portfolio.mjs';
import {localePath, site} from '../../src/content/site.mjs';

const featured = portfolioProjects.filter(project => project.featured);

async function open(page: Page, path: string, width: number, height: number) {
    await page.setViewportSize({width, height});
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${path} at ${width}px`).toBe(true);
}

/** The picture source that the browser really loaded, not only the declared one. */
async function loadedSource(page: Page, selector: string) {
    const image = page.locator(selector);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    return image.evaluate((img: HTMLImageElement) => img.currentSrc);
}

for (const locale of site.locales) {
    test(`${locale}: featured cards align their screenshot and copy at every width`, async ({page}) => {
        for (const width of [1440, 768, 390, 320]) for (const [path, count] of [['/', 4], ['/portfolio/', featured.length]] as const) {
            await open(page, localePath(locale, path), width, 900);
            const cards = page.locator('article:has(figure)');
            await expect(cards).toHaveCount(count);
            await expect(cards.locator('figure[data-asset-kind="screenshot"]')).toHaveCount(count);
            const boxes = await cards.evaluateAll(elements => elements.map(element => {
                const box = (selector: string) => { const {x, y, right, bottom} = element.querySelector(selector)!.getBoundingClientRect(); return {x, y, right, bottom}; };
                return {image: box('figure'), title: box('h3'), scope: box('p:has(strong)')};
            }));
            for (const box of boxes) {
                expect(box.title.x).toBeCloseTo(boxes[0].title.x, 0);
                expect(box.image.right).toBeCloseTo(boxes[0].image.right, 0);
                expect(box.scope.x).toBeCloseTo(box.title.x, 0);
                if (width >= 700) {
                    expect(box.image.right).toBeLessThan(box.title.x);
                    expect(Math.abs(box.image.y - box.title.y)).toBeLessThan(8);
                } else {
                    expect(box.title.bottom).toBeLessThan(box.image.y);
                    expect(box.image.bottom).toBeLessThan(box.scope.y);
                }
            }
        }
    });

    test(`${locale}: the card opens the description while app and code links keep their own target`, async ({page}) => {
        await open(page, localePath(locale, '/portfolio/'), 1440, 900);
        const project = featured.find(item => item.links.length > 1)!;
        const card = page.locator(`article[id="${project.id}"]`);
        for (const link of project.links) {
            const target = card.locator(`a[href="${link.href}"]`);
            await target.scrollIntoViewIfNeeded();
            expect(await target.evaluate(element => { const {x, y, width, height} = element.getBoundingClientRect(); return element.contains(document.elementFromPoint(x + width / 2, y + height / 2)); })).toBe(true);
        }
        const image = (await card.locator('figure').boundingBox())!;
        await page.mouse.click(image.x + image.width / 2, image.y + image.height / 2);
        await expect(page).toHaveURL(new RegExp(`${localePath(locale, portfolioPath(project))}$`));
    });

    test(`${locale}: every project page shows its image on the first screen`, async ({page}) => {
        test.setTimeout(90_000);
        for (const [width, height] of [[1440, 900], [900, 900], [768, 1024], [390, 664]]) for (const project of portfolioProjects) {
            await open(page, localePath(locale, portfolioPath(project)), width, height);
            const image = page.locator('main article[data-project] figure[data-asset]');
            await expect(image).toHaveCount(1);
            await expect(image).toHaveAttribute('data-asset', project.cover);
            if (project.featured) await expect(image).toHaveAttribute('data-asset-kind', 'screenshot');
            const box = (await image.boundingBox())!;
            if (width < 900) expect(box.width).toBeCloseTo((await page.locator('main article[data-project] h2').first().boundingBox())!.width, 0);
            const visible = Math.min(height, box.y + box.height) - box.y;
            expect(visible / box.height, `${project.id} at ${width}px`).toBeGreaterThan(0.75);
            // The side column has its own scroll, so a long word would be clipped there without widening the page.
            expect(await page.locator('main article[data-project] > header').evaluate(element => element.scrollWidth - element.clientWidth), `${project.id}: title fits its column`).toBeLessThanOrEqual(0);
            const source = await loadedSource(page, 'main article[data-project] figure[data-asset] img');
            if (await image.locator('source').count()) expect(source.includes('-mobile-'), source).toBe(width < 700);
        }
    });

    for (const [width, shape] of [[1440, 'wide'], [390, 'narrow']] as const) test(`${locale}: a ${shape} film loads only on request and keeps its place`, async ({page}) => {
        const project = portfolioProjects.find(item => item.film)!;
        const requests: string[] = [];
        page.on('request', request => { if (request.url().endsWith('.mp4')) requests.push(new URL(request.url()).pathname); });
        for (const reducedMotion of ['no-preference', 'reduce'] as const) {
            await page.emulateMedia({reducedMotion});
            await open(page, localePath(locale, portfolioPath(project)), width, 844);
            await page.waitForLoadState('networkidle');
            expect(requests).toEqual([]);
            const figure = page.locator('main article[data-project] figure[data-asset]');
            const height = (await figure.boundingBox())!.height;
            // The light on the edge is the only movement before the click.
            await expect.poll(() => figure.evaluate(element => element.getAnimations({subtree: true}).length)).toBe(reducedMotion === 'reduce' ? 0 : 1);
            await figure.getByRole('button').click();
            const video = figure.locator('video');
            await expect(video).toBeFocused();
            await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.readyState)).toBeGreaterThan(0);
            expect(new Set(requests)).toEqual(new Set([filmPath(project.film!, locale, shape)]));
            await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.2);
            expect(Math.abs((await figure.boundingBox())!.height - height)).toBeLessThan(2);
            requests.length = 0;
        }
    });

    test(`${locale}: the film plays inside its card on the homepage and in the portfolio`, async ({page}) => {
        for (const [path, width] of [['/', 1440], ['/portfolio/', 390]] as const) {
            await open(page, localePath(locale, path), width, 844);
            const card = page.locator('article:has(figure button)');
            await expect(card).toHaveCount(1);
            await card.locator('figure button').click();
            await expect.poll(() => card.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.2);
            await expect(page).toHaveURL(new RegExp(`${localePath(locale, path)}$`));
        }
    });

    test(`${locale}: a film that fails to load can be tried again`, async ({page}) => {
        const project = portfolioProjects.find(item => item.film)!;
        await page.route('**/*.mp4', route => route.abort());
        await open(page, localePath(locale, portfolioPath(project)), 1440, 844);
        await page.waitForLoadState('networkidle');
        const figure = page.locator('main article[data-project] figure[data-asset]');
        await figure.getByRole('button').click();
        await expect(figure.getByRole('alert')).toBeVisible();
        await page.unroute('**/*.mp4');
        await figure.getByRole('alert').getByRole('button').click();
        await expect.poll(() => figure.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.2);
    });

    test(`${locale}: project pages fit at 320px and keep comfortable targets`, async ({page}) => {
        for (const project of portfolioProjects) {
            await open(page, localePath(locale, portfolioPath(project)), 320, 844);
            for (const link of await page.locator('main article a, main article + footer a').all()) {
                const box = (await link.boundingBox())!;
                expect(box.height, `${project.id}: ${await link.getAttribute('href')}`).toBeGreaterThanOrEqual(44);
                expect(box.x + box.width).toBeLessThanOrEqual(320);
            }
        }
    });

    test(`${locale}: portfolio pages stay short on a phone`, async ({page}) => {
        // DECISION: The list keeps its length from before the redesign, plus 100px for the fourth repository and 300px for the order platform, and 545px for its film among the featured projects, 700px for 3D Studio and for product sentences that first say what each project is, all ordered by the owner; project pages stay under two thirds of theirs,
        // with 400px more for a page with one figure borrowed from an article (the owner asked for more to look at) 50px for the fifth project in the footer and up to 500px for the introduction that says what the project is (the owner asked every text to begin there).
        for (const [path, limit] of [['/portfolio/', 9100], ...portfolioProjects.map(project => [portfolioPath(project), ['service-business-platform', 'ai-shopping-assistant', '3d-studio'].includes(project.id) ? 7350 : 6550])] as [string, number][]) {
            await open(page, localePath(locale, path), 390, 844);
            expect(await page.evaluate(() => document.documentElement.scrollHeight), path).toBeLessThanOrEqual(limit);
        }
    });
}
