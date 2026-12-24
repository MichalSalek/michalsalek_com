// Tells Bing and other IndexNow search engines which pages are new or changed, so they need not find out on their own.
// Usage: node scripts/index-now.mjs remember <file>            before publication: what the live pages say now
//        node scripts/index-now.mjs report <file> [--dry-run]  after it: sends the addresses whose text differs
// Pages are compared by their Markdown mirrors: every build renames script files, so the HTML itself always differs.
import {glob, readFile, writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {site} from '../src/content/site.mjs';

// Not a secret: the protocol requires the same value in a public file at the root of the site.
export const indexNowKey = '2f6b1ae3e5ddef7aaf4f107bba450966';
/** Addresses of pages that are new or have another text; both arguments map a mirror's path to its content. */
export function changedPages(before, after) {
    return Object.entries(after).filter(([path, text]) => before[path] !== text).map(([path, text]) => {
        const address = text.match(/^HTML: (https:\/\/\S+)$/m)?.[1];
        if (!address) throw new Error(`No page address in ${path}`);
        return address;
    });
}
async function builtPages() {
    const pages = {};
    for await (const path of glob('**/*.md', {cwd: 'out'})) {
        const text = await readFile(`out/${path}`, 'utf8');
        if (/^HTML: https:/m.test(text)) pages[path] = text;
    }
    return pages;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const [mode, file] = process.argv.slice(2);
    if (!['remember', 'report'].includes(mode) || !file) throw new Error('Usage: index-now.mjs remember|report <file> [--dry-run]');
    const pages = await builtPages();
    if (mode === 'remember') {
        const live = {};
        await Promise.all(Object.keys(pages).map(async path => {
            const response = await fetch(`${site.origin}/${path}`, {signal: AbortSignal.timeout(20000)});
            // A missing mirror means a new page; any other failure would report pages that have not changed.
            if (response.ok) live[path] = await response.text();
            else if (response.status !== 404) throw new Error(`${path}: HTTP ${response.status}`);
        }));
        await writeFile(file, JSON.stringify(live));
    } else {
        const urlList = changedPages(JSON.parse(await readFile(file, 'utf8')), pages);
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
}
