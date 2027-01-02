import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import type {PortfolioCard} from '@/src/content/load-page';
import {openSourceProjects, portfolioMessages} from '@/src/content/portfolio.mjs';
import {keepShortWords} from '@/src/content/typography.mjs';
import {useLocale} from '@/src/i18n/context';
import {ActionLinkAtom} from '../ActionLink.atom';
import {AppLinkAtom} from '../AppLink.atom';
import {ContactSection} from '../ContactSection.organism';
import {OwnerIntroduction} from '../OwnerProfile.molecule';
import {ProjectFilm} from './ProjectFilm.molecule';
import {ProjectArtwork, ProjectLinks, Technologies} from './ProjectParts.molecule';
import styles from './portfolio.module.css';

const cardSizes = '(max-width: 1199px) 56vw, 656px';

/** DECISION: The description link stretches over the card, so code and demo links stay separate, never nested. */
function FeaturedProjects({cards, priorityFirst = false}: {cards: PortfolioCard[]; priorityFirst?: boolean}) {
    const {locale} = useLocale();
    const labels = portfolioMessages[locale];
    return <div className={styles.list}>{cards.map((card, index) => <article className={styles.card} id={card.id} key={card.id}>
        <header className={styles.cardHeader}>
            <h3>{card.title}</h3>
            <p className={styles.kind}>{labels.kinds[card.kind]}</p>
        </header>
        {card.film ? <ProjectFilm asset={card.artwork} film={card.film} sizes={cardSizes}/> : <ProjectArtwork asset={card.artwork} sizes={cardSizes} priority={priorityFirst && index === 0}/>}
        <div className={styles.cardCopy}>
            <p>{card.product}</p>
            <p><strong>{labels.scope}:</strong> {card.scope}</p>
            <Technologies names={card.technologies}/>
            <div className={styles.links}>
                <AppLinkAtom href={card.path} className={styles.details}>{labels.links.details}<span className="visually-hidden">: {card.title}</span></AppLinkAtom>
                <ProjectLinks links={card.links} title={card.title}/>
            </div>
        </div>
    </article>)}</div>;
}

export function PortfolioIndexPage({cards}: {cards: PortfolioCard[]}) {
    const {locale} = useLocale();
    const labels = portfolioMessages[locale];
    return <Container className={styles.page}>
        <OwnerIntroduction/>
        <section aria-labelledby="featured-projects">
            <h2 id="featured-projects">{labels.featured}</h2>
            <FeaturedProjects cards={cards.filter(card => card.featured)} priorityFirst/>
        </section>
        <section aria-labelledby="more-projects">
            <h2 id="more-projects">{labels.more}</h2>
            {cards.filter(card => !card.featured).map(card => <article className={styles.row} id={card.id} key={card.id}>
                <div>
                    <h3><AppLinkAtom href={card.path}>{card.title}</AppLinkAtom></h3>
                    <p className={styles.kind}>{labels.kinds[card.kind]}</p>
                </div>
                <p>{card.product}</p>
                <Technologies names={card.technologies}/>
            </article>)}
        </section>
        <section aria-labelledby="open-source">
            <h2 id="open-source">{labels.openSource}</h2>
            {openSourceProjects.map(project => <article className={styles.row} key={project.name}>
                <h3><a href={project.href}>{project.name}</a></h3>
                <p className={styles.wide}>{project[locale]}</p>
            </article>)}
        </section>
        <ContactSection/>
    </Container>;
}

export function PortfolioShowcase({cards}: {cards: PortfolioCard[]}) {
    const {locale} = useLocale();
    const labels = portfolioMessages[locale];
    return <Container component="section" className={styles.showcase} aria-labelledby="portfolio-showcase-title">
        <header className={styles.showcaseHeader}>
            <Typography variant="h2" component="h2" id="portfolio-showcase-title">{labels.selected}</Typography>
            <p>{keepShortWords(locale, labels.selectedIntro)}</p>
        </header>
        <FeaturedProjects cards={cards}/>
        <ActionLinkAtom href="/portfolio/">{labels.all}</ActionLinkAtom>
    </Container>;
}
