/** Polish typesetting: a one-letter word moves to the next line together with the word it belongs to. */
export function keepShortWords(locale, text) {
    return locale === 'pl' ? text.replace(/(?<=^|[\s(„])([aiouwz])\s+/gi, '$1\u00a0') : text;
}
