// The person behind the company: one source for the homepage introduction, portfolio and structured data.
export const owner = {
    name: 'Michał Sałek',
    links: {
        github: 'https://github.com/MichalSalek',
        linkedin: 'https://www.linkedin.com/in/michal-salek/',
    },
    stack: ['TypeScript', 'Node.js', 'React', 'Next.js', 'PostgreSQL'],
    pl: {
        role: 'Senior Full-Stack Developer',
        experience: '8 lat doświadczenia komercyjnego',
        summary: 'Projektuję, wdrażam i utrzymuję aplikacje webowe: od bazy danych i API po interfejs.',
        homepage: 'Projektuję, wdrażam i utrzymuję aplikacje webowe. Główne technologie: TypeScript, Node.js, React, Next.js i PostgreSQL.',
        company: 'Prowadzę firmę programistyczną Atomic Concept.',
    },
    en: {
        role: 'Senior Full-Stack Developer',
        experience: '8 years of commercial experience',
        summary: 'I design, ship and maintain web applications, from the database and API to the interface.',
        homepage: 'I design, ship and maintain web applications. Main technologies: TypeScript, Node.js, React, Next.js and PostgreSQL.',
        company: 'I run Atomic Concept, a software company.',
    },
};

/**
 * The only place that announces availability for work.
 * DECISION: set it to null after signing a contract; every page then drops the line.
 * @type {{pl: string, en: string} | null}
 */
export const availability = {
    pl: 'od zaraz, B2B lub UoP, zdalnie albo w Krakowie',
    en: 'immediate. Contract (B2B) or employment. Remote or in Kraków, Poland.',
};
