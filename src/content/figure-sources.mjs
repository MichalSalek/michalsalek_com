import {readFile} from 'node:fs/promises';
import {serviceFigures} from './service-figures.mjs';

/** Data of a figure by its source: `<article>/<figure>` from the blog or `services/<page>/<figure>` from an offer page. */
export async function figureBySource(source) {
    const [collection, page, id] = source.split('/');
    const figure = collection === 'services'
        ? serviceFigures[`/software/${page}/`]?.find(item => item.id === id)?.figure
        : JSON.parse(await readFile(`src/content/blog/figures/${collection}.json`, 'utf8'))[page];
    if (!figure) throw new Error(`Unknown figure: ${source}`);
    return figure;
}
/** Every figure of an offer page has one address, also the ones borrowed from articles. */
export const serviceFigureSource = (path, item) => item.source ?? `services/${path.split('/')[2]}/${item.id}`;
