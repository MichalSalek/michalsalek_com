import type {SharedFigure} from '@/src/content/load-page';
import styles from './figures.module.css';

/** An illustration borrowed from an article; its HTML is drawn from the article's data at build time. */
export function ArticleFigureAtom({figure}: {figure: SharedFigure}) {
    return <div className={styles.article} data-article-figure={figure.source} dangerouslySetInnerHTML={{__html: figure.html}}/>;
}
