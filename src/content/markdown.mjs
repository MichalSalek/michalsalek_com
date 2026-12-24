import {Marked} from 'marked';
import {figureText, renderFigure} from './figures.mjs';
import {pageHref} from './site.mjs';
import {keepShortWords} from './typography.mjs';

const allowed = new Set(['space', 'heading', 'paragraph', 'list', 'list_item', 'code', 'blockquote', 'table', 'hr', 'text', 'strong', 'em', 'codespan', 'link', 'br', 'escape', 'checkbox', 'figure']);
const figureLine = /^\[\[figure:([a-z0-9-]+)\]\](?:\n+|$)/;
const calculatorMark = id => `<!--calculator:${id}-->`;
const plain = value => value.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (_, name) => ({amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'"})[name]);
export const headingId = value => value.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Turns an article into static HTML at build time, so no Markdown code reaches the browser.
 * Headings start at level two, internal links follow the page language, raw HTML and images are refused.
 * A line `[[figure:name]]` places a figure from the article's data. A calculator is interactive, so it ends one
 * block of HTML and the page renders it itself.
 */
export function renderArticle(locale, markdown, figures = {}, media = {}) {
    const headings = [];
    const calculators = {};
    const parser = new Marked({
        walkTokens(token) {
            if (!allowed.has(token.type)) throw new Error(`Unsupported Markdown in an article: ${token.type} ${String(token.raw).slice(0, 60)}`);
            if (token.type === 'heading' && ![2, 3].includes(token.depth)) throw new Error(`An article uses headings of level 2 and 3: ${token.text}`);
            if (token.type === 'text' && !token.tokens) token.text = keepShortWords(locale, token.text);
        },
        extensions: [{
            name: 'figure', level: 'block',
            start: source => source.match(/^\[\[figure:/m)?.index,
            tokenizer(source) {
                const match = figureLine.exec(source);
                return match ? {type: 'figure', raw: match[0], id: match[1]} : undefined;
            },
            renderer({id}) {
                const figure = figures[id];
                if (!figure) throw new Error(`Unknown figure in an article: ${id}`);
                if (figure.type !== 'calculator') return renderFigure(locale, id, figure, media[id]);
                calculators[id] = figure;
                return calculatorMark(id);
            },
        }],
        renderer: {
            heading({tokens, depth}) {
                const html = this.parser.parseInline(tokens), title = plain(html), id = headingId(title);
                if (headings.some(heading => heading.id === id)) throw new Error(`Repeated heading in an article: ${title}`);
                headings.push({id, title, depth});
                return `<h${depth} id="${id}">${html}</h${depth}>\n`;
            },
            link({href, tokens}) {
                if (!/^(https:\/\/|\/|#)/.test(href)) throw new Error(`Unsupported link in an article: ${href}`);
                return `<a href="${(href.startsWith('/') ? pageHref(locale, href) : href).replaceAll('&', '&amp;').replaceAll('"', '&quot;')}">${this.parser.parseInline(tokens)}</a>`;
            },
            table(token) {
                // The base renderer keeps alignment; the wrapper lets a wide table scroll on a phone, also by keyboard.
                // On a phone a table with whole sentences in its cells turns into a list; short cells stay in columns.
                const stacks = token.header.length > 2 && token.rows.some(row => row.some(cell => cell.text.replace(/\]\([^)]*\)/g, '').length > 60));
                const cells = (row, tag) => `<tr>${row.map((cell, index) => `<${tag}${tag === 'th' ? ' scope="col"' : stacks ? ` data-column="${token.header[index].text.replaceAll('"', '&quot;')}"` : ''}${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</${tag}>`).join('')}</tr>`;
                return `<div class="table-scroll" tabindex="0"><table${stacks ? ' data-stacks' : ''}><thead>${cells(token.header, 'th')}</thead><tbody>${token.rows.map(row => cells(row, 'td')).join('')}</tbody></table></div>\n`;
            },
        },
    });
    const html = parser.parse(markdown).replaceAll('<pre>', '<pre tabindex="0">');
    const blocks = html.split(/(<!--calculator:[a-z0-9-]+-->)/).filter(part => part.trim()).map(part => {
        const id = part.match(/^<!--calculator:([a-z0-9-]+)-->$/)?.[1];
        return id ? {calculator: calculators[id]} : {html: part};
    });
    return {html, blocks, headings: headings.filter(heading => heading.depth === 2).map(({id, title}) => ({id, title})), words: plain(html).split(/\s+/).filter(Boolean).length};
}

/** The article for Markdown mirrors: figures as text and links that work outside the site. */
export function articleSource(locale, markdown, origin, figures = {}) {
    return markdown.trim().replace(/^\[\[figure:([a-z0-9-]+)\]\]$/gm, (_, id) => figureText(locale, figures[id])).replace(/\]\((\/[^)]*)\)/g, (_, href) => `](${origin}${pageHref(locale, href)})`);
}
