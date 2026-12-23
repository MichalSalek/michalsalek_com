import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import sharp from 'sharp';
import { site, routes, localePath, pageUrl } from '../src/content/site.mjs';

const text = element => element.textContent.replace(/\s+/g, ' ').trim();
const xml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const sitemap = [];
const full = [];
const index = [`# ${site.name}`, '', `> AI automation, integrations and custom software for small and medium businesses by ${site.name}. Audio services are available separately under /sound/.`, '', `Contact: ${site.email}`, '', '## Pages', ''];
const hashes = {};
const assets = {};
const assetPaths = new Set();
await sharp('public/og-image.svg').png().toFile('out/og-image.png');
// MyDevil also discovers static error pages through its errors directory.
await mkdir('out/errors', {recursive: true});
await copyFile('out/404.html', 'out/errors/404.html');
for (const locale of site.locales) {
    for (const path of routes) {
        const relative = localePath(locale, path);
        const file = `out${relative}index.html`;
        const html = await readFile(file, 'utf8');
        const {document} = new JSDOM(html).window;
        const shareImage = document.querySelector('meta[property="og:image"]')?.content;
        if (shareImage?.startsWith(site.origin + '/')) assetPaths.add(new URL(shareImage).pathname);
        for (const element of document.querySelectorAll('img, picture source')) {
            const candidates = [element.getAttribute('src') ?? '', ...(element.getAttribute('srcset') ?? '').split(',').map(candidate => candidate.trim().split(/\s+/)[0])];
            for (const url of candidates) if (url.startsWith('/')) assetPaths.add(url);
        }
        for (const element of document.querySelectorAll('script, style, noscript, [data-text-export="exclude"], .contact-invitation p')) element.remove();
        const title = text(document.querySelector('h1'));
        const lines = [`# ${title}`, '', `HTML: ${pageUrl(locale, path)}`, `Language: ${locale}`, ''];
        for (const element of document.querySelectorAll('main h2, main h3, main p, main li, main dt, main dd, main figcaption, main [data-context-diagram], main figure[data-asset-kind="screenshot"] img')) {
            const diagram = element.closest('[data-context-diagram]');
            if (diagram) {
                if (diagram !== element) continue;
                lines.push(`## ${text(diagram.querySelector('figcaption :is(h2, h3)'))}`, '', text(diagram.querySelector('figcaption p')), '');
                const ordered = Boolean(diagram.querySelector(':scope > ol'));
                diagram.querySelectorAll(':scope > :is(ol, ul) > li').forEach((step, index) => {
                    lines.push(`${ordered ? `${index + 1}.` : '-'} **${text(step.querySelector(':scope > strong'))}**: ${text(step.querySelector(':scope > p'))}`);
                });
                const exception = diagram.querySelector('[data-diagram-exception]');
                if (exception) lines.push('', `**${text(exception.querySelector('strong'))}**: ${text(exception.querySelector('p'))}`);
                lines.push('');
                continue;
            }
            const tag = element.localName;
            if (tag === 'figcaption' && element.querySelector('h2, h3, p, li, dt, dd')) continue;
            if (tag === 'img') {
                lines.push(`![${element.alt}](<${new URL(element.getAttribute('src'), site.origin)}>)`, '');
                continue;
            }
            const content = text(element);
            if (content) lines.push(`${tag.startsWith('h') ? '## ' : tag === 'dt' ? '### ' : ''}${content}`, '');
        }
        const links = new Map();
        for (const element of document.querySelectorAll('main a[href]')) {
            const href = element.getAttribute('href');
            if (!/^(\/|#|https?:|mailto:|tel:)/.test(href)) continue;
            const anchor = element.cloneNode(true);
            for (const hidden of anchor.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
            const label = text(anchor);
            if (label) links.set(new URL(href, pageUrl(locale, path)).href, label.replace(/[\[\]]/g, '\\$&'));
        }
        if (links.size) lines.push(`## ${locale === 'pl' ? 'Odnośniki' : 'Links'}`, '', ...[...links].map(([href, label]) => `- [${label}](<${href}>)`), '');
        lines.push(`Contact: ${site.email}`, '');
        const markdown = lines.join('\n');
        const mdPath = relative === '/' ? '/index.md' : `${relative.slice(0, -1)}.md`;
        await mkdir(`out${mdPath.slice(0, mdPath.lastIndexOf('/') + 1)}`, {recursive: true});
        await writeFile(`out${mdPath}`, markdown);
        index.push(`- [${title} (${locale})](${site.origin}${mdPath}): ${pageUrl(locale, path)}`);
        full.push(markdown);
        hashes[relative] = createHash('sha256').update(html).digest('hex');
        sitemap.push(`<url><loc>${xml(pageUrl(locale, path))}</loc>${site.locales.map(language => `<xhtml:link rel="alternate" hreflang="${language}" href="${xml(pageUrl(language, path))}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${xml(pageUrl(site.defaultLocale, path))}"/></url>`);
    }
}
await writeFile('out/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.join('\n')}\n</urlset>\n`);
await writeFile('out/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.origin}/sitemap.xml\n`);
await writeFile('out/llms.txt', `${index.join('\n')}\n`);
await writeFile('out/llms-full.txt', full.join('\n\n'));
const sha = execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
const dirty = execFileSync('git', ['status', '--porcelain'], {encoding: 'utf8'}).trim().length > 0;
for (const path of assetPaths) assets[path] = createHash('sha256').update(await readFile(`out${path}`)).digest('hex');
await writeFile('out/release.json', JSON.stringify({sha, dirty, builtAt: new Date().toISOString(), pages: hashes, assets}, null, 2) + '\n');
console.log(`Generated ${sitemap.length} sitemap entries and Markdown mirrors from exported HTML.`);
