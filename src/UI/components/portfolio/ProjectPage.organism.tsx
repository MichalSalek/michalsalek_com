import Container from '@mui/material/Container';
import type {ProjectPage as ProjectPageContent} from '@/src/content/load-page';
import {blogMessages} from '@/src/content/blog.mjs';
import {portfolioMessages} from '@/src/content/portfolio.mjs';
import {keepShortWords} from '@/src/content/typography.mjs';
import {useLocale} from '@/src/i18n/context';
import {contactHref} from '@/src/layers/application/contact-context';
import {AppLinkAtom} from '../AppLink.atom';
import {ArticleFigureAtom} from '../blog/ArticleFigure.atom';
import {ContactSection} from '../ContactSection.organism';
import {ProjectFilm} from './ProjectFilm.molecule';
import {ProjectArtwork, ProjectLinks, Technologies} from './ProjectParts.molecule';
import styles from './portfolio.module.css';

const coverSizes = '(max-width: 899px) calc(100vw - 48px), (max-width: 1199px) 62vw, 752px';

/** One project: what it is and how it is used, then the problem, his part, technical decisions and current state. */
export function ProjectPage({project, title}: {project: ProjectPageContent; title: string}) {
    const {locale, path} = useLocale();
    const labels = portfolioMessages[locale];
    return <Container className={styles.page}>
        <article className={styles.project} data-project={project.id}>
            <header className={styles.opening}>
                <div className={styles.projectTitle}>
                    <h1>{keepShortWords(locale, title)}</h1>
                    <p className={styles.kind}>{labels.kinds[project.kind]}</p>
                </div>
                <p className={styles.lead}>{project.product}</p>
                {project.links.length > 0 && <div className={styles.links}><ProjectLinks links={project.links} title={title}/></div>}
            </header>
            <div className={styles.body}>
                {project.film ? <ProjectFilm cover asset={project.artwork} film={project.film} sizes={coverSizes}/> : <ProjectArtwork asset={project.artwork} sizes={coverSizes} priority cover/>}
                <section aria-labelledby="about">
                    <h2 id="about">{labels.about}</h2>
                    {project.introduction.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </section>
                {project.steps && <section aria-labelledby="usage">
                    <h2 id="usage">{labels.steps}</h2>
                    <ol className={styles.steps}>{project.steps.map(step => <li key={step}>{step}</li>)}</ol>
                </section>}
                {project.problem && <section aria-labelledby="context">
                    <h2 id="context">{labels.problem}</h2>
                    <p>{project.problem}</p>
                </section>}
                <section aria-labelledby="role">
                    <h2 id="role">{labels.role}</h2>
                    <p>{project.responsibility}</p>
                    <Technologies names={project.technologies} label/>
                </section>
                <section aria-labelledby="engineering">
                    <h2 id="engineering">{labels.decisions}</h2>
                    {project.decisions.map(decision => <div className={styles.decision} key={decision.title}>
                        <h3>{decision.title}</h3>
                        <p>{decision.text}</p>
                        {decision.figure && <ArticleFigureAtom figure={decision.figure}/>}
                        {decision.code.length > 0 && <ul className={styles.code} aria-label={labels.sources}>{decision.code.map(file => <li key={file.href}><a href={file.href}>{file.label}</a></li>)}</ul>}
                    </div>)}
                </section>
                <section aria-labelledby="delivery">
                    <h2 id="delivery">{labels.status}</h2>
                    <p>{project.status}</p>
                </section>
            </div>
        </article>
        <footer className={styles.projectFooter}>
            <nav aria-label={labels.title} className={styles.nextProject}>
                <p>{labels.next}</p>
                <p><AppLinkAtom href={project.next.path}>{project.next.title}</AppLinkAtom></p>
            </nav>
            <ul className={styles.links}>
                <li><AppLinkAtom href="/portfolio/">{labels.all}</AppLinkAtom></li>
                <li><AppLinkAtom href={contactHref(locale, path, 'recruitment')} contactPlacement="project">{labels.recruitment}</AppLinkAtom></li>
            </ul>
            {project.articles.length > 0 && <div className={styles.related}>
                <p>{blogMessages[locale].related}</p>
                <ul className={styles.links}>{project.articles.map(link => <li key={link.path}><AppLinkAtom href={link.path}>{link.title}</AppLinkAtom></li>)}</ul>
            </div>}
            <div className={styles.related}>
                <p>{labels.related}</p>
                <ul className={styles.links}>{project.related.map(link => <li key={link.path}><AppLinkAtom href={link.path}>{link.title}</AppLinkAtom></li>)}</ul>
            </div>
        </footer>
        <ContactSection/>
    </Container>;
}
