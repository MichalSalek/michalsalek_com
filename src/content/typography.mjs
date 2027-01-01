const units = 'ms|s|min|h|euro|eur|usd|zł|mln|dni|days?|raz|razy|sztuk[ai]?|items?|godzin[ay]?|hours?|minut[ay]?|minutes?|sekund[ay]?|seconds?|stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia|january|february|march|april|may|june|july|august|september|october|november|december';
const numberWithUnit = new RegExp(`(?<=\\d) (?=(?:${units})(?![\\p{L}\\d]))`, 'giu');

/** A number stays with its unit. In Polish a one-letter word stays with the next one, and 29 400 stays one number. */
export function keepShortWords(locale, text) {
    const kept = text.replace(numberWithUnit, '\u00a0');
    return locale === 'pl' ? kept.replace(/(?<=^|[\s(„])([aiouwz])\s+/gi, '$1\u00a0').replace(/(?<=\d) (?=\d{3}(?!\d))/g, '\u00a0') : kept;
}

/** The same for every text of a page object; media records hold file names and sizes, so they stay as they are. */
export function keepShortWordsIn(locale, value) {
    if (typeof value === 'string') return keepShortWords(locale, value);
    if (Array.isArray(value)) return value.map(item => keepShortWordsIn(locale, item));
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, ['media', 'artwork', 'asset'].includes(key) ? item : keepShortWordsIn(locale, item)]));
}
