import type {Figure} from './figures.mjs';
import type {ServiceFigure} from './service-figures.mjs';
import type {PagePath} from './site.mjs';
export function figureBySource(source: string): Promise<Figure>;
export function serviceFigureSource(path: PagePath, item: ServiceFigure): string;
