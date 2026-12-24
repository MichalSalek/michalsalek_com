import {keepShortWords} from './typography.mjs';

/**
 * Explanatory figures of blog articles. An article keeps them as data in `blog/figures/<slug>.json`,
 * and this module turns them into static HTML for the page and into text for the Markdown mirror.
 * Labels stay real text in both languages, so they scale on a phone and can be searched and read aloud.
 */
const labels = {
    pl: {yes: 'Tak', no: 'Nie', failure: 'Gdy serwer padnie tutaj', tokens: 'tokenów', model: 'Model', input: 'Cena wejścia za 1 mln', output: 'Cena wyjścia za 1 mln', month: 'Koszt miesięczny'},
    en: {yes: 'Yes', no: 'No', failure: 'If the server dies here', tokens: 'tokens', model: 'Model', input: 'Input price per 1M', output: 'Output price per 1M', month: 'Cost per month'},
};
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const pick = (locale, value) => (value !== null && typeof value === 'object' ? value[locale] : value) ?? '';
// The word joiner keeps “e-mail” on one line in narrow boxes.
const say = (locale, value) => escape(keepShortWords(locale, String(pick(locale, value))).replace(/\b(e-)(?=mail)/gi, '$1\u2060'));
const tone = value => (value ? ` data-tone="${escape(value)}"` : '');
const percent = (value, max) => `${Math.round((value / max) * 1000) / 10}%`;

/** Monthly model cost of the calculator; the same formula as in the article. */
export const monthlyCost = ({conversations, messages, calls, inputTokens, outputTokens}, model) =>
    conversations * messages * calls * (inputTokens * model.input + outputTokens * model.output) / 1_000_000;
export const money = (locale, value) => `${new Intl.NumberFormat(locale === 'pl' ? 'pl-PL' : 'en-GB', {minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always'}).format(value)} USD`;

const types = {
    // The numbers that sum up an article, right after its short answer.
    numbers: {
        html: (locale, figure) => `<ul class="fig-numbers">${figure.items.map(item => `<li><strong>${say(locale, item.value)}</strong> <span>${say(locale, item.label)}</span></li>`).join('')}</ul>`,
        text: (locale, figure) => figure.items.map(item => `- ${pick(locale, item.value)} ${pick(locale, item.label)}`),
    },
    // Variants of one process side by side: the steps of each, where it breaks and how it ends.
    sequences: {
        html: (locale, figure) => `<ul class="fig-groups">${figure.rows.map(row => `<li>${row.label ? `<p class="fig-heading">${say(locale, row.label)}</p>` : ''}<ol class="fig-steps">${row.steps.map(step => `<li${tone(step.tone)}>${say(locale, step.text)}</li>`).join('')}</ol>${row.result ? `<p class="fig-result"${tone(row.tone)}>${say(locale, row.result)}</p>` : ''}</li>`).join('')}</ul>`,
        text: (locale, figure) => figure.rows.map(row => `- ${row.label ? `${pick(locale, row.label)}: ` : ''}${row.steps.map((step, index) => `(${index + 1}) ${pick(locale, step.text)}`).join(', ')}${row.result ? `. ${pick(locale, row.result)}` : ''}`),
    },
    // What a whole consists of. Bars share one scale, so their lengths can be compared too.
    stack: {
        html: (locale, figure) => {
            const total = row => row.parts.reduce((sum, part) => sum + part.value, 0), max = Math.max(...figure.rows.map(total));
            return `<ul class="fig-groups">${figure.rows.map(row => `<li>${row.label ? `<p class="fig-heading">${say(locale, row.label)}</p>` : ''}<p class="fig-stack" aria-hidden="true">${row.parts.map(part => `<span${tone(part.tone)} style="width:${percent(part.value, max)}"></span>`).join('')}</p><ul class="fig-parts">${row.parts.map(part => `<li${tone(part.tone)}><span>${say(locale, part.label)}</span> <b>${say(locale, part.text)}</b></li>`).join('')}</ul></li>`).join('')}</ul>`;
        },
        text: (locale, figure) => figure.rows.flatMap(row => [...(row.label ? [`${pick(locale, row.label)}:`, ''] : []), ...row.parts.map(part => `- ${pick(locale, part.label)}: ${pick(locale, part.text)}`), '']),
    },
    // When things happen and how long they last, on one axis.
    intervals: {
        html: (locale, figure) => `<ul class="fig-groups">${figure.groups.map(group => {
            const max = group.max ?? figure.max, ticks = group.ticks ?? figure.ticks;
            return `<li>${group.label ? `<p class="fig-heading">${say(locale, group.label)}</p>` : ''}<ul class="fig-intervals">${group.rows.map(row => `<li><span class="fig-label">${say(locale, row.label)}</span><span class="fig-line" aria-hidden="true">${row.spans.map(span => `<span${tone(span.tone)} style="left:${percent(span.from, max)};width:${percent(span.to - span.from, max)}"></span>`).join('')}</span><span class="fig-value">${say(locale, row.text)}</span></li>`).join('')}</ul><p class="fig-ticks" aria-hidden="true"><span>${ticks.map(tick => `<span style="left:${percent(tick.at, max)}">${say(locale, tick.text)}</span>`).join('')}</span></p></li>`;
        }).join('')}</ul>`,
        text: (locale, figure) => figure.groups.flatMap(group => [...(group.label ? [`${pick(locale, group.label)}:`, ''] : []), ...group.rows.map(row => `- ${pick(locale, row.label)}: ${pick(locale, row.text)}`), '']),
    },
    // One database row at consecutive moments; `changed` lists the cells that differ from the moment before, `note` explains the row.
    records: {
        html: (locale, figure) => `<div class="table-scroll" tabindex="0"><table class="fig-records" data-stacks><thead><tr><th scope="col">${say(locale, figure.moment)}</th>${figure.columns.map(column => `<th scope="col"><code>${say(locale, column)}</code></th>`).join('')}${figure.note ? `<th scope="col">${say(locale, figure.note)}</th>` : ''}</tr></thead><tbody>${figure.rows.map(row => `<tr><th scope="row">${say(locale, row.label)}</th>${row.cells.map((cell, index) => `<td${row.changed?.includes(index) ? ' data-changed' : ''} data-column="${say(locale, figure.columns[index])}"><code>${say(locale, cell)}</code></td>`).join('')}${row.note ? `<td data-column="${say(locale, figure.note)}">${say(locale, row.note)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`,
        text: (locale, figure) => [[figure.moment, ...figure.columns, ...(figure.note ? [figure.note] : [])], ...figure.rows.map(row => [row.label, ...row.cells, ...(row.note ? [row.note] : [])])].flatMap((cells, index) => [`| ${cells.map(cell => pick(locale, cell)).join(' | ')} |`, ...(index === 0 ? [`|${'---|'.repeat(cells.length)}`] : [])]),
    },
    // A comparison or a list of cases. On a phone it stays a table only while its columns are narrow.
    table: {
        html: (locale, figure) => {
            const width = figure.columns.reduce((sum, column, index) => sum + Math.max(...[column, ...figure.rows.map(row => row[index])].map(cell => String(pick(locale, cell)).length)), 0);
            const label = index => ` data-column="${say(locale, figure.columns[index])}"`;
            return `<div class="table-scroll" tabindex="0"><table class="fig-table"${width > 44 ? ' data-stacks' : ''}><thead><tr>${figure.columns.map(column => `<th scope="col">${say(locale, column)}</th>`).join('')}</tr></thead><tbody>${figure.rows.map(row => `<tr>${row.map((cell, index) => index === 0 ? `<th scope="row">${say(locale, cell)}</th>` : `<td${label(index)}>${say(locale, cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        },
        text: (locale, figure) => [figure.columns, ...figure.rows].flatMap((cells, index) => [`| ${cells.map(cell => pick(locale, cell)).join(' | ')} |`, ...(index === 0 ? [`|${'---|'.repeat(cells.length)}`] : [])]),
    },
    // A quoted conversation; `side` 1 is the assistant.
    dialog: {
        html: (locale, figure) => `<ol class="fig-dialog">${figure.messages.map(item => `<li data-side="${item.side}"${tone(item.tone)}><b>${say(locale, item.who)}</b><p>${say(locale, item.text)}</p></li>`).join('')}</ol>`,
        text: (locale, figure) => figure.messages.map(item => `- ${pick(locale, item.who)}: ${pick(locale, item.text)}`),
    },
    // Horizontal bars, grouped when several measures share one figure. Every group has its own scale.
    bars: {
        html: (locale, figure) => `<ul class="fig-groups">${figure.groups.map(group => {
            const max = group.max ?? Math.max(...group.bars.map(bar => bar.value));
            return `<li>${group.label ? `<p class="fig-heading">${say(locale, group.label)}</p>` : ''}<ul class="fig-bars">${group.bars.map(bar => `<li${tone(bar.tone)}><span class="fig-label">${say(locale, bar.label)}</span><span class="fig-track" aria-hidden="true"><span style="width:${percent(bar.value, max)}"></span></span><span class="fig-value">${say(locale, bar.text)}</span></li>`).join('')}</ul></li>`;
        }).join('')}</ul>`,
        text: (locale, figure) => figure.groups.flatMap(group => [...(group.label ? [`${pick(locale, group.label)}:`, ''] : []), ...group.bars.map(bar => `- ${pick(locale, bar.label)}: ${pick(locale, bar.text)}`), '']),
    },
    // One column per step of a growing value.
    columns: {
        html: (locale, figure) => {
            const max = Math.max(...figure.items.map(item => item.value));
            return `<ol class="fig-columns">${figure.items.map(item => `<li><span class="fig-value">${say(locale, item.text)}</span><span class="fig-column" aria-hidden="true" style="--share:${Math.round((item.value / max) * 1000) / 1000}"></span><span class="fig-label">${say(locale, item.label)}</span></li>`).join('')}</ol><p class="fig-axis">${say(locale, figure.axis)}</p>`;
        },
        text: (locale, figure) => [`${pick(locale, figure.axis)}:`, '', ...figure.items.map(item => `- ${pick(locale, item.label)}: ${pick(locale, item.text)}`)],
    },
    // Events in order of time, each in the column of whoever does it.
    lanes: {
        html: (locale, figure) => `<table class="fig-lanes"><thead><tr>${figure.lanes.map(lane => `<th scope="col">${say(locale, lane)}</th>`).join('')}</tr></thead><tbody>${figure.events.map(event => `<tr>${figure.lanes.map((_, lane) => lane === event.lane ? `<td${tone(event.tone)}>${say(locale, event.text)}</td>` : '<td></td>').join('')}</tr>`).join('')}</tbody></table>`,
        text: (locale, figure) => figure.events.map((event, index) => `${index + 1}. ${pick(locale, figure.lanes[event.lane])}: ${pick(locale, event.text)}`),
    },
    // Questions asked one after another; the first "yes" ends the search.
    tree: {
        html: (locale, figure) => `<ol class="fig-tree">${figure.questions.map(item => `<li><p class="fig-question">${say(locale, item.question)}</p><p class="fig-answer"><b>${labels[locale].yes}</b> ${say(locale, item.answer)}</p><p class="fig-no"><b>${labels[locale].no}</b></p></li>`).join('')}<li><p class="fig-answer">${say(locale, figure.otherwise)}</p></li></ol>`,
        text: (locale, figure) => [...figure.questions.map((item, index) => `${index + 1}. ${pick(locale, item.question)} ${labels[locale].yes}: ${pick(locale, item.answer)}`), `${figure.questions.length + 1}. ${pick(locale, figure.otherwise)}`],
    },
    // Consecutive steps, each with what happens when the server dies at that moment.
    failures: {
        html: (locale, figure) => `<ol class="fig-failures">${figure.steps.map(step => `<li><div><strong>${say(locale, step.title)}</strong><p>${say(locale, step.detail)}</p></div><div class="fig-failure"><b>${labels[locale].failure}</b><p>${say(locale, step.failure)}</p></div></li>`).join('')}</ol>`,
        text: (locale, figure) => figure.steps.map((step, index) => `${index + 1}. ${pick(locale, step.title)}. ${pick(locale, step.detail)} ${labels[locale].failure}: ${pick(locale, step.failure)}`),
    },
    // Real events with their time.
    timeline: {
        html: (locale, figure) => `<ol class="fig-timeline">${figure.events.map(event => `<li${tone(event.tone)}><span class="fig-time">${say(locale, event.time)}</span><div><strong>${say(locale, event.title)}</strong><p>${say(locale, event.detail)}</p></div></li>`).join('')}</ol>`,
        text: (locale, figure) => figure.events.map(event => `- ${pick(locale, event.time)}: ${pick(locale, event.title)}. ${pick(locale, event.detail)}`),
    },
    // Database pages with the entries they hold; `mark` shows whose entry it is.
    pages: {
        html: (locale, figure) => `<ul class="fig-pages">${figure.pages.map(page => `<li${tone(page.tone)}><p class="fig-heading">${say(locale, page.label)}</p><ul>${page.entries.map(entry => `<li${tone(entry.mark)}>${say(locale, entry.text)}</li>`).join('')}</ul></li>`).join('')}</ul><ul class="fig-legend">${figure.legend.map(item => `<li${tone(item.mark)}>${say(locale, item.text)}</li>`).join('')}</ul>`,
        text: (locale, figure) => [...figure.pages.map(page => `- ${pick(locale, page.label)}: ${page.entries.map(entry => pick(locale, entry.text)).join(', ')}`), ...figure.legend.map(item => `- ${pick(locale, item.text)}`)],
    },
    // A sentence cut into the pieces that a language model reads.
    tokens: {
        html: (locale, figure) => `<ul class="fig-groups">${figure.sentences.map(item => `<li><p class="fig-heading">${say(locale, item.label)}: ${item.pieces.length} ${labels[locale].tokens}</p><p class="fig-tokens">${item.pieces.map((piece, index) => `<span${index === 0 || piece.startsWith(' ') ? ' data-word' : ''}>${escape(piece.trim())}</span>`).join(' ')}</p></li>`).join('')}</ul>`,
        text: (locale, figure) => figure.sentences.map(item => `- ${pick(locale, item.label)}: ${item.pieces.map(piece => piece.trim()).join(' | ')} (${item.pieces.length} ${labels[locale].tokens})`),
    },
    // A real screen from the asset library; the build supplies its responsive files.
    screenshot: {
        html: (locale, figure, media) => media ? `<div class="fig-screen" data-asset="${escape(media.id)}"><picture>${media.mobile ? `<source media="(max-width: 700px)" srcset="${media.mobile.src}" width="${media.mobile.width}" height="${media.mobile.height}">` : ''}<img src="${media.src}" srcset="${media.srcSet ?? ''}" sizes="(max-width: 899px) calc(100vw - 48px), 736px" width="${media.width}" height="${media.height}" alt="${escape(media.alt)}" loading="lazy" decoding="async"></picture></div>` : `<p>${escape(figure.asset)}</p>`,
        text: () => [],
    },
    // Rendered by the page as an interactive form; the mirror keeps the table for the starting values.
    calculator: {
        html: () => '',
        text: (locale, figure) => [`| ${labels[locale].model} | ${labels[locale].input} | ${labels[locale].output} | ${labels[locale].month} |`, '|---|---:|---:|---:|', ...figure.models.map(model => `| ${model.name} | ${money(locale, model.input)} | ${money(locale, model.output)} | ${money(locale, monthlyCost(figure.defaults, model))} |`)],
    },
};
const caption = (locale, figure) => `<figcaption><strong>${say(locale, figure.title)}</strong>${figure.caption ? `<p>${say(locale, figure.caption)}</p>` : ''}</figcaption>`;

export function renderFigure(locale, id, figure, media) {
    const type = types[figure.type];
    if (!type) throw new Error(`Unknown figure type: ${id} ${figure.type}`);
    return `<figure class="fig" data-figure="${escape(figure.type)}" id="figure-${escape(id)}">${caption(locale, figure)}${type.html(locale, figure, media)}</figure>\n`;
}
export function figureText(locale, figure) {
    return [`**${pick(locale, figure.title)}**`, ...(figure.caption ? ['', pick(locale, figure.caption)] : []), '', ...types[figure.type].text(locale, figure)].join('\n').trim();
}

/** Problems an author can fix: an unknown type, a missing translation or a figure without a place in the text. */
export function figureProblems(figures, sources) {
    const problems = [];
    const walk = (value, path) => {
        if (value === null || typeof value !== 'object') return;
        if (!Array.isArray(value) && ('pl' in value || 'en' in value)) {
            for (const locale of ['pl', 'en']) if (typeof value[locale] !== 'string' || !value[locale].trim()) problems.push(`${path}: missing ${locale} text`);
            if (/[—–·]/.test(`${value.pl}${value.en}`)) problems.push(`${path}: dash or middle dot`);
            return;
        }
        for (const [key, item] of Object.entries(value)) walk(item, `${path}.${key}`);
    };
    for (const [id, figure] of Object.entries(figures)) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) problems.push(`${id}: invalid name`);
        if (!types[figure.type]) { problems.push(`${id}: unknown type ${figure.type}`); continue; }
        if (!figure.title) problems.push(`${id}: missing title`);
        walk(figure, id);
        for (const [locale, source] of Object.entries(sources)) {
            const places = source.split('\n').filter(line => line === `[[figure:${id}]]`).length;
            if (places !== 1) problems.push(`${id}: ${places} places in the ${locale} text instead of one`);
        }
    }
    return problems;
}
