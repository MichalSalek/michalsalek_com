import type {BlogPost} from './blog.mjs';
import type {Figures} from './figures.mjs';
import type {Locale} from './site.mjs';
export const postFields: ('featured' | 'contactTopic' | 'projects' | 'services' | 'preview' | 'highlight')[];
export function postProblems(post: BlogPost, contactTopics: string[]): string[];
export function textProblems(sources: Record<Locale, string>, figures: Figures, preview?: string): string[];
