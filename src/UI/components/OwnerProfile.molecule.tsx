import {useLocale} from '@/src/i18n/context';
import {availability, owner} from '@/src/content/owner.mjs';
import {portfolioMessages} from '@/src/content/portfolio.mjs';
import {servicesAnchor} from '@/src/content/site.mjs';
import {keepShortWords} from '@/src/content/typography.mjs';
import {contactHref, contactPlacement} from '@/src/layers/application/contact-context';
import {ActionLinkAtom} from './ActionLink.atom';
import {AppLinkAtom} from './AppLink.atom';

/** The person behind the company, next to the service offer on the homepage. */
export function OwnerProfile() {
    const {locale, path} = useLocale();
    const profile = owner[locale];
    return <div className="owner-profile">
        <p><strong>{owner.name}</strong> {keepShortWords(locale, `${profile.role}, ${profile.experience}. ${profile.homepage} ${profile.company}`)}</p>
        <div className="owner-profile-links">
            <a href={owner.links.github} rel="me">GitHub</a>
            <AppLinkAtom href={contactHref(locale, path, 'recruitment')} contactPlacement={contactPlacement(path)}>{portfolioMessages[locale].recruiters}</AppLinkAtom>
        </div>
    </div>;
}

/** Portfolio opening: everything a recruiter needs before the first project. */
export function OwnerIntroduction() {
    const {locale, path} = useLocale();
    const labels = portfolioMessages[locale];
    const profile = owner[locale];
    return <header className="owner-introduction">
        <div>
            <h1>{owner.name}</h1>
            <p className="owner-role">{profile.role}</p>
        </div>
        <div className="owner-facts">
            <p className="owner-stack">{owner.stack.join(', ')}</p>
            <p>{keepShortWords(locale, `${profile.experience}. ${profile.summary} ${profile.company}`)}</p>
            {availability && <p><strong>{labels.availability}:</strong> {keepShortWords(locale, availability[locale])}</p>}
            <div className="owner-actions">
                <ActionLinkAtom href={contactHref(locale, path, 'recruitment')} contactPlacement={contactPlacement(path)} className="action-link-primary">{labels.recruitment}</ActionLinkAtom>
                <a className="action-link" href={owner.links.github} rel="me">GitHub</a>
                <a className="action-link" href={owner.links.linkedin} rel="me">LinkedIn</a>
            </div>
            {/* DECISION: Business visitors get one quiet line; the profile itself stays addressed to recruiters and tech leads. */}
            <p className="owner-services">{labels.services.question} <AppLinkAtom href={`/#${servicesAnchor}`}>{labels.services.link}</AppLinkAtom></p>
        </div>
    </header>;
}
