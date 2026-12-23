import type {Locale} from './site.mjs';
export function headingId(value: string): string;
export function renderArticle(locale: Locale, markdown: string): {html: string; headings: {id: string; title: string}[]; words: number};
export function articleSource(locale: Locale, markdown: string, origin: string): string;
