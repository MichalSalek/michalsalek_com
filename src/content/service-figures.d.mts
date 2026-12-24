import type {Figure} from './figures.mjs';
/** `after` is the index of the chapter's paragraph that the figure follows. */
export type ServiceFigure = {chapter: string; after: number} & ({id: string; figure: Figure; source?: undefined} | {source: string; id?: undefined; figure?: undefined});
export const serviceFigures: Record<string, ServiceFigure[]>;
