const units = 'ms|s|min|h|euro|eur|usd|zł|mln|dni|days?|raz|razy|sztuk[ai]?|items?|godzin[ay]?|hours?|minut[ay]?|minutes?|sekund[ay]?|seconds?|stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia|january|february|march|april|may|june|july|august|september|october|november|december';
const numberWithUnit = new RegExp(`(?<=\\d) (?=(?:${units})(?![\\p{L}\\d]))`, 'giu');

/** A number stays with its unit. In Polish a one-letter word stays with the next one, and 29 400 stays one number. */
export function keepShortWords(locale, text) {
    const kept = text.replace(numberWithUnit, '\u00a0');
    return locale === 'pl' ? kept.replace(/(?<=^|[\s(„])([aiouwz])\s+/gi, '$1\u00a0').replace(/(?<=\d) (?=\d{3}(?!\d))/g, '\u00a0') : kept;
}
