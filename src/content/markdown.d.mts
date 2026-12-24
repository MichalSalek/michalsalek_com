import type {CalculatorFigure, FigureMedia, Figures} from './figures.mjs';
import type {Locale} from './site.mjs';
export type ArticleBlock = {html: string; calculator?: undefined} | {calculator: CalculatorFigure; html?: undefined};
export function headingId(value: string): string;
export function renderArticle(locale: Locale, markdown: string, figures?: Figures, media?: Record<string, FigureMedia>): {html: string; blocks: ArticleBlock[]; headings: {id: string; title: string}[]; words: number};
export function articleSource(locale: Locale, markdown: string, origin: string, figures?: Figures): string;
