import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import type {BlogArticle, BlogEntry} from '@/src/content/load-page';
import {blogMessages} from '@/src/content/blog.mjs';
import {owner} from '@/src/content/owner.mjs';
import type {VisualAsset} from '@/src/content/visuals.mjs';
import {keepShortWords} from '@/src/content/typography.mjs';
import {useLocale} from '@/src/i18n/context';
import {ActionLinkAtom} from '../ActionLink.atom';
import {AppLinkAtom} from '../AppLink.atom';
import {ArtworkPicture} from '../portfolio/ProjectParts.molecule';
import {ContactSection} from '../ContactSection.organism';
import {CostCalculator} from './CostCalculator.molecule';
import styles from './blog.module.css';
import figures from './figures.module.css';

function PublishedAt({date}: {date: string}) {
    const {locale} = useLocale();
    return <time dateTime={date}>{new Intl.DateTimeFormat(locale === 'pl' ? 'pl-PL' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(date))}</time>;
}

/**
 * Each article is introduced by a picture of its subject.
 * DECISION: No statistic per article (owner): a count, a multiple and a percentage side by side compare nothing and look made up.
 */
function ArticleList({entries, heading: Heading, lead = false}: {entries: BlogEntry[]; heading: 'h2' | 'h3'; lead?: boolean}) {
    return <ul className={styles.list} data-article-list data-lead={lead ? '' : undefined}>{entries.map((entry, index) => <li key={entry.path}>
        <Cover asset={entry.cover} sizes={lead && index === 0 ? '(max-width: 899px) 100vw, 656px' : '(max-width: 599px) 100vw, 368px'} priority={lead && index === 0}/>
        <div>
            <Heading><AppLinkAtom href={entry.path}>{entry.title}</AppLinkAtom></Heading>
            <p>{entry.description}</p>
            <p className={styles.meta}><PublishedAt date={entry.publishedAt}/></p>
        </div>
    </li>)}</ul>;
}

function Cover({asset, sizes, priority = false}: {asset: VisualAsset; sizes: string; priority?: boolean}) {
    return <div className={styles.cover} data-article-cover={asset.id}><ArtworkPicture asset={asset} sizes={sizes} priority={priority}/></div>;
}

export function BlogIndexPage({entries, title}: {entries: BlogEntry[]; title: string}) {
    const {locale} = useLocale();
    const labels = blogMessages[locale];
    return <Container>
        <header className={styles.indexHeader}>
            <Typography variant="h1" component="h1">{keepShortWords(locale, title)}</Typography>
            <p>{keepShortWords(locale, labels.intro)}</p>
        </header>
        <ArticleList entries={entries} heading="h2" lead/>
        <ContactSection/>
    </Container>;
}

/** Selected articles on the homepage, under the projects they come from. */
export function BlogShowcase({entries}: {entries: BlogEntry[]}) {
    const {locale} = useLocale();
    const labels = blogMessages[locale];
    return <Container component="section" className={styles.showcase} aria-labelledby="blog-showcase-title">
        <header>
            <Typography variant="h2" component="h2" id="blog-showcase-title">{labels.selected}</Typography>
            <p>{keepShortWords(locale, labels.intro)}</p>
        </header>
        <ArticleList entries={entries} heading="h3"/>
        <ActionLinkAtom href="/blog/">{labels.all}</ActionLinkAtom>
    </Container>;
}

/** The article body is static HTML made from Markdown at build time; only a calculator is a live component. */
export function BlogArticlePage({article, title}: {article: BlogArticle; title: string}) {
    const {locale} = useLocale();
    const labels = blogMessages[locale];
    return <Container>
        <article className={styles.article} data-blog-article={article.slug}>
            <header className={styles.opening}>
                <div>
                <h1>{keepShortWords(locale, title)}</h1>
                <p className={styles.lead}>{article.description}</p>
                <p className={styles.meta}><AppLinkAtom href="/portfolio/" rel="author">{owner.name}</AppLinkAtom>, <PublishedAt date={article.publishedAt}/>{article.updatedAt !== article.publishedAt && <>, {labels.updated.toLowerCase()} <PublishedAt date={article.updatedAt}/></>}, {article.minutes} {labels.minutes}</p>
                </div>
                <Cover asset={article.cover} sizes="(max-width: 899px) 100vw, 448px" priority/>
            </header>
            <nav className={styles.contents} aria-label={labels.contents}>
                <p>{labels.contents}</p>
                <ul>{article.headings.map(heading => <li key={heading.id}><a href={`#${heading.id}`}>{heading.title}</a></li>)}</ul>
            </nav>
            <div className={styles.body}>
                {article.blocks.map((block, index) => block.calculator
                    ? <CostCalculator figure={block.calculator} key={index}/>
                    : <div className={figures.article} dangerouslySetInnerHTML={{__html: block.html ?? ''}} key={index}/>)}
            </div>
        </article>
        <footer className={styles.footer}>
            {article.projects.length > 0 && <div><p>{labels.project}</p><ul>{article.projects.map(link => <li key={link.path}><AppLinkAtom href={link.path}>{link.title}</AppLinkAtom></li>)}</ul></div>}
            {article.services.length > 0 && <div><p>{labels.services}</p><ul>{article.services.map(link => <li key={link.path}><AppLinkAtom href={link.path}>{link.title}</AppLinkAtom></li>)}</ul></div>}
            {article.next && <div><p>{labels.next}</p><ul><li><AppLinkAtom href={article.next.path}>{article.next.title}</AppLinkAtom></li><li><AppLinkAtom href="/blog/">{labels.all}</AppLinkAtom></li></ul></div>}
        </footer>
        <ContactSection/>
    </Container>;
}
