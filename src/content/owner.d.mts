import type {Locale} from './site.mjs';

export const owner: {
    name: string;
    links: {github: string; linkedin: string};
    stack: string[];
} & Record<Locale, {role: string; experience: string; summary: string; homepage: string; company: string}>;
export const availability: Record<Locale, string> | null;
