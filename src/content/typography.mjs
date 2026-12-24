/** Polish typesetting: a one-letter word stays with the word it belongs to, and 29 400 stays one number. */
export function keepShortWords(locale, text) {
    return locale === 'pl' ? text.replace(/(?<=^|[\s(„])([aiouwz])\s+/gi, '$1\u00a0').replace(/(?<=\d) (?=\d{3}(?!\d))/g, '\u00a0') : text;
}
