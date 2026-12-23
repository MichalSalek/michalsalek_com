import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { localePath, routes, site } from '../src/content/site.mjs';
import {portfolioRoutes} from '../src/content/portfolio.mjs';

const base = (process.argv[2] ?? site.origin).replace(/\/$/, '');
const local = JSON.parse(await readFile('out/release.json', 'utf8'));
const expected = process.argv[3] ?? local.sha;
const gatewayErrors = [502, 503, 504];
async function request(path, options = {}) {
    // DECISION: A single gateway error between the CDN and the host says nothing about the release, so it gets two more
    // attempts and a visible warning. A page that keeps failing, or answers any other status, still stops the release.
    for (let attempt = 1; ; attempt++) {
        const response = await fetch(`${base}${path}`, {signal: AbortSignal.timeout(20000), ...options});
        if (gatewayErrors.includes(response.status) && attempt < 3) {
            console.warn(`${path}: HTTP ${response.status}, attempt ${attempt} of 3 (cf-ray ${response.headers.get('cf-ray') ?? 'none'})`);
            await new Promise(resolve => setTimeout(resolve, 3000));
            continue;
        }
        assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
        return response;
    }
}
const stamp = `?release=${expected}`;
const live = await (await request(`/release.json${stamp}`, {cache: 'no-store'})).json();
assert.equal(live.sha, expected, 'Wrong deployed revision');
assert.equal(live.dirty, false, 'Production must identify a committed revision');
for (const locale of site.locales) for (const path of routes) {
    const relative = localePath(locale, path);
    // Check the canonical URL too: a cache-busting request alone can hide stale HTML.
    const html = await (await request(relative)).text();
    assert.equal(createHash('sha256').update(html).digest('hex'), local.pages[relative], `${relative}: HTML differs from the built artifact`);
}
for (const [path, hash] of Object.entries(local.assets)) {
    const response = await request(path);
    assert(response.headers.get('content-type')?.startsWith('image/'), `${path}: image content type`);
    assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'), hash, `${path}: artwork differs from the built artifact`);
}
for (const path of ['/robots.txt', '/sitemap.xml', '/blog/feed.xml', '/pl/blog/feed.xml', '/llms.txt', '/llms-full.txt', '/og-image.png']) await request(path);
for (const agent of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'GPTBot', 'ChatGPT-User', 'ClaudeBot']) {
    for (const locale of site.locales) for (const path of ['/', ...portfolioRoutes]) {
        await request(localePath(locale, path), {headers: {'User-Agent': agent}});
    }
}
for (const [source, target] of [['/software', '/'], ['/software/', '/'], ['/pl/software/', '/pl/'], ['/contact.html', '/contact/']]) {
    const response = await fetch(`${base}${source}`, {redirect: 'manual', signal: AbortSignal.timeout(20000)});
    assert.equal(response.status, 301, `${source}: permanent redirect`);
    assert.equal(new URL(response.headers.get('location'), base).pathname, target, `${source}: redirect target`);
}
for (const path of [`/missing-release-probe-${expected}/`, `/portfolio/missing-release-probe-${expected}/`, `/pl/portfolio/missing-release-probe-${expected}/`]) {
    const missing = await fetch(`${base}${path}`, {signal: AbortSignal.timeout(20000)});
    assert.equal(missing.status, 404, `${path}: missing pages must return 404`);
    assert((await missing.text()).includes('Page not found'), `${path}: custom static 404 page`);
}
if (base === site.origin) {
    const www = await fetch(base.replace('https://', 'https://www.'), {redirect: 'manual', signal: AbortSignal.timeout(20000)});
    assert.equal(www.status, 301, 'www must redirect permanently');
    assert.equal(www.headers.get('location'), `${site.origin}/`, 'www canonical target');
}
console.log(`Live verification passed: ${expected}, ${Object.keys(local.pages).length} exact HTML artifacts, ${Object.keys(local.assets).length} exact illustrations, redirects, 404 and crawler access.`);
