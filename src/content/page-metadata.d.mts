import type {Locale, PagePath} from './site.mjs';
export function getPageMetadata(locale: Locale, path: PagePath, pages: Record<string, {title: string; description: string; intro?: string[]}>): {title: string; description: string; intro?: string[]};
