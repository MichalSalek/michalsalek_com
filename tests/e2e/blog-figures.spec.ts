import {expect, test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {blogPath, blogPosts} from '../../src/content/blog.mjs';
import {money, monthlyCost, type CalculatorFigure, type Figures} from '../../src/content/figures.mjs';
import {localePath, site} from '../../src/content/site.mjs';

const figuresOf = (slug: string) => JSON.parse(readFileSync(`src/content/blog/figures/${slug}.json`, 'utf8')) as Figures;
const cost = blogPosts.find(post => post.slug === 'how-much-an-ai-assistant-costs-to-run')!;

for (const locale of site.locales) {
    test(`${locale}: every figure is complete and readable at 320 pixels`, async ({page}) => {
        await page.setViewportSize({width: 320, height: 800});
        for (const post of blogPosts) {
            await page.goto(localePath(locale, blogPath(post)));
            const figures = page.locator('[data-blog-article] figure');
            await expect(figures).toHaveCount(Object.keys(figuresOf(post.slug)).length);
            for (const figure of await figures.all()) {
                await expect(figure.locator('figcaption strong')).not.toBeEmpty();
                const problems = await figure.evaluate(element => {
                    const box = element.getBoundingClientRect();
                    return [...element.querySelectorAll<HTMLElement>('*')].filter(item => {
                        // Hidden on a phone: every cell of such a table shows the name of its column instead.
                        if (item.closest('table[data-stacks] thead')) return false;
                        const own = [...item.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
                        const rect = item.getBoundingClientRect();
                        return rect.right > box.right + 1 || (own && (parseFloat(getComputedStyle(item).fontSize) < 12 || item.scrollWidth > item.clientWidth + 1 && getComputedStyle(item).display !== 'inline'));
                    }).map(item => `${item.className || item.tagName}: ${item.textContent!.slice(0, 40)}`);
                });
                expect(problems, post.slug).toEqual([]);
            }
        }
    });

    test(`${locale}: the calculator follows the reader's numbers and ignores nonsense`, async ({page}) => {
        const calculator = Object.values(figuresOf(cost.slug)).find(item => item.type === 'calculator') as CalculatorFigure;
        await page.goto(localePath(locale, blogPath(cost)));
        const figure = page.locator('figure[data-figure="calculator"]');
        const costs = figure.locator('tbody td:last-child');
        const expected = (conversations: number) => calculator.models.map(model => money(locale, monthlyCost({...calculator.defaults, conversations}, model)));
        await expect(costs).toHaveText(expected(calculator.defaults.conversations));
        const conversations = figure.getByRole('spinbutton').first();
        await conversations.fill('2500');
        await expect(costs).toHaveText(expected(2500));
        await conversations.fill('-5');
        await expect(costs).toHaveText(expected(0));
        await conversations.fill('');
        await expect(costs).toHaveText(expected(0));
    });
}

test('the calculator hands its numbers to the contact form and keeps what the visitor wrote', async ({page}) => {
    await page.goto(localePath('pl', blogPath(cost)));
    const message = page.locator('[name="message"]');
    const figure = page.locator('figure[data-figure="calculator"]');
    const link = figure.getByRole('link', {name: 'Wstaw te liczby do formularza kontaktowego'});
    await expect(page.locator('form button[type="submit"]')).toBeEnabled();
    await expect(figure.getByRole('status')).toBeEmpty();
    await figure.getByRole('spinbutton').first().fill('2500');
    await expect(figure.getByRole('status')).toHaveText('Koszt samego modelu: od 9,60 USD do 768,00 USD miesięcznie.');
    await link.click();
    await expect(page.locator('#project-contact')).toBeInViewport();
    await expect(message).toHaveValue(/Rozmowy w miesiącu: 2500\n[\s\S]*od 9,60 USD do 768,00 USD miesięcznie/);
    await message.fill(`Dzień dobry.\n\n${await message.inputValue()}zwroty i dostawę`);
    await figure.getByRole('spinbutton').first().fill('100');
    await link.click();
    await expect(message).toHaveValue(/^Dzień dobry\.\n\n[\s\S]*Rozmowy w miesiącu: 100\n[\s\S]*zwroty i dostawę$/);
    await expect(message).not.toHaveValue(/2500/);
});

test('without JavaScript the calculator shows the example from the article', async ({browser}) => {
    const context = await browser.newContext({javaScriptEnabled: false});
    const page = await context.newPage();
    await page.goto(localePath('pl', blogPath(cost)));
    await expect(page.locator('figure[data-figure="calculator"] tbody')).toContainText('153,60 USD');
    await context.close();
});
