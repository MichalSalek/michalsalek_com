import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import sharp from 'sharp';
import { blogIndex, blogPath, blogPosts, findBlogPost } from '../src/content/blog.mjs';
import { articleSource } from '../src/content/markdown.mjs';
import {figureText} from '../src/content/figures.mjs';
import { findPortfolioProject } from '../src/content/portfolio.mjs';
import { site, routes, localePath, pageUrl } from '../src/content/site.mjs';

const text = element => element.textContent.replace(/\s+/g, ' ').trim();
const xml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const sitemap = [];
const full = [];
const sections = {
    'Services and company': [], Portfolio: [], Blog: [],
};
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
        const post = findBlogPost(path);
        // An article keeps its own Markdown, with code blocks and tables; other pages are read from the exported HTML.
        if (post) lines.push(`Author: ${site.owner}`, `Published: ${post.publishedAt}`, `Updated: ${post.updatedAt}`, '', post[locale].description, '', articleSource(locale, await readFile(`src/content/blog/${locale}/${post.slug}.md`, 'utf8'), site.origin, JSON.parse(await readFile(`src/content/blog/figures/${post.slug}.json`, 'utf8'))), '');
        else for (const element of document.querySelectorAll('main h2, main h3, main p, main li, main dt, main dd, main figcaption, main [data-context-diagram], main [data-article-figure], main figure[data-asset-kind="screenshot"] img')) {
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
            const borrowed = element.closest('[data-article-figure]');
            if (borrowed) {
                if (borrowed !== element) continue;
                const [slug, id] = borrowed.dataset.articleFigure.split('/');
                lines.push(figureText(locale, JSON.parse(await readFile(`src/content/blog/figures/${slug}.json`, 'utf8'))[id]), '');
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
        const section = path.startsWith('/blog/') ? 'Blog' : path.startsWith('/portfolio/') ? 'Portfolio' : 'Services and company';
        sections[section].push(`- [${title} (${locale})](${site.origin}${mdPath}): ${document.querySelector('meta[name="description"]').content}`);
        full.push(markdown);
        hashes[relative] = createHash('sha256').update(html).digest('hex');
        // Only pages with an editorial date announce one; a build date would tell crawlers nothing.
        const updated = (findPortfolioProject(path) ?? post)?.updatedAt ?? (path === '/blog/' ? blogPosts.map(item => item.updatedAt).sort().at(-1) : null);
        sitemap.push(`<url><loc>${xml(pageUrl(locale, path))}</loc>${updated ? `<lastmod>${updated}</lastmod>` : ''}${site.locales.map(language => `<xhtml:link rel="alternate" hreflang="${language}" href="${xml(pageUrl(language, path))}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${xml(pageUrl(site.defaultLocale, path))}"/></url>`);
    }
}
await writeFile('out/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.join('\n')}\n</urlset>\n`);
// Contact links carry the topic and the page they come from. Those addresses are copies of one form, and crawlers spent
// a quarter of their visits on them (server logs, November and December 2026).
const contactCopies = site.locales.map(locale => `Disallow: ${localePath(locale, '/contact/')}?`).join('\n');
await writeFile('out/robots.txt', `User-agent: *\nAllow: /\n${contactCopies}\n\nSitemap: ${site.origin}/sitemap.xml\n`);
for (const locale of site.locales) {
    const home = pageUrl(locale, '/blog/'), date = value => new Date(`${value}T08:00:00Z`).toUTCString();
    const items = blogPosts.map(post => { const url = pageUrl(locale, blogPath(post)); return `<item><title>${xml(post[locale].title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${date(post.publishedAt)}</pubDate><description>${xml(post[locale].description)}</description></item>`; });
    await writeFile(`out${localePath(locale, '/blog/')}feed.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml(`${site.owner}: ${blogIndex[locale].title}`)}</title><link>${home}</link><description>${xml(blogIndex[locale].description)}</description><language>${locale}</language><atom:link href="${home}feed.xml" rel="self" type="application/rss+xml"/>\n${items.join('\n')}\n</channel></rss>\n`);
}
const index = [`# ${site.name}`, '', `> ${site.name} is the software company of ${site.owner}, a Senior Full-Stack Developer in Kraków, Poland. It builds applications, AI features, integrations and automation for businesses. The portfolio describes finished projects with public code where it exists, and the blog explains problems solved in them. Audio services are separate, under /sound/.`, '', `Contact: ${site.email}`, ...Object.entries(sections).flatMap(([name, entries]) => ['', `## ${name}`, '', ...entries])];
await writeFile('out/llms.txt', `${index.join('\n')}\n`);
await writeFile('out/llms-full.txt', full.join('\n\n'));
const sha = execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
const dirty = execFileSync('git', ['status', '--porcelain'], {encoding: 'utf8'}).trim().length > 0;
for (const path of assetPaths) assets[path] = createHash('sha256').update(await readFile(`out${path}`)).digest('hex');
await writeFile('out/release.json', JSON.stringify({sha, dirty, builtAt: new Date().toISOString(), pages: hashes, assets}, null, 2) + '\n');
console.log(`Generated ${sitemap.length} sitemap entries and Markdown mirrors from exported HTML.`);
