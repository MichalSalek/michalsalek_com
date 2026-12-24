// Tells Bing and other IndexNow search engines which pages are new or changed, so they need not find out on their own.
// Usage: node scripts/index-now.mjs <sitemap.xml of the previous release> [--dry-run]
// Only pages whose <lastmod> changed are sent: every build renames script files, so the HTML itself always differs.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {site} from '../src/content/site.mjs';

// Not a secret: the protocol requires the same value in a public file at the root of the site.
export const indexNowKey = '2f6b1ae3e5ddef7aaf4f107bba450966';
const entries = xml => new Map([...xml.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map(([, url, date]) => [url, date ?? '']));
export function changedPages(before, after) {
    const previous = entries(before);
    return [...entries(after)].filter(([url, date]) => previous.get(url) !== date).map(([url]) => url);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const urlList = changedPages(await readFile(process.argv[2], 'utf8'), await readFile('out/sitemap.xml', 'utf8'));
    if (urlList.length === 0) console.log('IndexNow: no new or changed pages.');
    else if (process.argv.includes('--dry-run')) console.log(`IndexNow, dry run:\n${urlList.join('\n')}`);
    else {
        const response = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST', headers: {'Content-Type': 'application/json; charset=utf-8'}, signal: AbortSignal.timeout(20000),
            body: JSON.stringify({host: new URL(site.origin).host, key: indexNowKey, keyLocation: `${site.origin}/${indexNowKey}.txt`, urlList}),
        });
        // 202 means accepted, with the key file still to be checked.
        if (![200, 202].includes(response.status)) throw new Error(`IndexNow refused ${urlList.length} pages: HTTP ${response.status}`);
        console.log(`IndexNow: reported ${urlList.length} pages (HTTP ${response.status}).`);
    }
}
