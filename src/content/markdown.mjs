import {Marked} from 'marked';
import {pageHref} from './site.mjs';
import {keepShortWords} from './typography.mjs';

const blocks = new Set(['space', 'heading', 'paragraph', 'list', 'list_item', 'code', 'blockquote', 'table', 'hr', 'text', 'strong', 'em', 'codespan', 'link', 'br', 'escape', 'checkbox']);
const plain = value => value.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (_, name) => ({amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'"})[name]);
export const headingId = value => value.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Turns an article into static HTML at build time, so no Markdown code reaches the browser.
 * Headings start at level two, internal links follow the page language, raw HTML and images are refused.
 */
export function renderArticle(locale, markdown) {
    const headings = [];
    const parser = new Marked({
        walkTokens(token) {
            if (!blocks.has(token.type)) throw new Error(`Unsupported Markdown in an article: ${token.type} ${String(token.raw).slice(0, 60)}`);
            if (token.type === 'heading' && ![2, 3].includes(token.depth)) throw new Error(`An article uses headings of level 2 and 3: ${token.text}`);
            if (token.type === 'text' && !token.tokens) token.text = keepShortWords(locale, token.text);
        },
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
                const cells = (row, tag) => `<tr>${row.map(cell => `<${tag}${tag === 'th' ? ' scope="col"' : ''}${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</${tag}>`).join('')}</tr>`;
                return `<div class="table-scroll" tabindex="0"><table><thead>${cells(token.header, 'th')}</thead><tbody>${token.rows.map(row => cells(row, 'td')).join('')}</tbody></table></div>\n`;
            },
        },
    });
    const html = parser.parse(markdown).replaceAll('<pre>', '<pre tabindex="0">');
    return {html, headings: headings.filter(heading => heading.depth === 2).map(({id, title}) => ({id, title})), words: plain(html).split(/\s+/).filter(Boolean).length};
}

/** The article for Markdown mirrors: the same text with links that work outside the site. */
export function articleSource(locale, markdown, origin) {
    return markdown.trim().replace(/\]\((\/[^)]*)\)/g, (_, href) => `](${origin}${pageHref(locale, href)})`);
}
