// Public project catalogue. The order drives the list, neighbours and structured data.
// kind: 'client' projects stay anonymous (NDA); 'own' projects may link to code and a live application.
// cover: an asset from the library, ideally a real screenshot with sample data. `short` names the project in navigation.
// repository.commit pins links to source files, so a later refactor cannot break them.
export const portfolioProjects = [
    {
        id: 'service-business-platform', slug: 'service-business-platform', kind: 'own', featured: true, contactTopic: 'saas',
        cover: 'demo-nailfolio', publishedAt: '2026-11-06', updatedAt: '2027-01-02',
        services: ['/software/custom-software/', '/software/fullstack/'],
        technologies: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Prisma', 'Stripe', 'Playwright', 'k6'],
        links: [{kind: 'app', href: 'https://nailfolio.app/'}, {kind: 'code', href: 'https://github.com/MichalSalek/SaaS-FRAMEWORK-public'}],
        repository: {url: 'https://github.com/MichalSalek/SaaS-FRAMEWORK-public', commit: '9b90e27560cc632db946ac5f047378594adc72f3'},
        pl: {
            short: 'Nailfolio',
            title: 'Nailfolio, aplikacja dla stylistek paznokci',
            product: 'Nailfolio to aplikacja internetowa, w której stylistka paznokci pokazuje klientkom swoje prace. Klientki wybierają z galerii wzory na kolejną wizytę i wysyłają stylistce wiadomości.',
            scope: 'Cały produkt, czyli architektura, frontend, osobne API, baza danych, płatności i wdrożenia.',
            description: 'Nailfolio: galeria, wiadomości i karty klientek dla stylistek paznokci. Architektura, API, limity sprawdzane w transakcjach, testy obciążeniowe i wybrany kod.',
        },
        en: {
            short: 'Nailfolio',
            title: 'Nailfolio, an app for nail artists',
            product: 'Nailfolio is a web app where nail artists show clients their work. Clients pick designs from the gallery for their next appointment and message the artist.',
            scope: 'The whole product: architecture, frontend, a separate API, database, payments and releases.',
            description: 'Nailfolio: gallery, messaging and client records for nail artists. Architecture, API, account limits, load tests and selected public code.',
        },
    },
    {
        id: 'ai-shopping-assistant', slug: 'ai-shopping-assistant', kind: 'own', featured: true, contactTopic: 'ai-assistant',
        cover: 'demo-shop-conversation', publishedAt: '2026-12-23', updatedAt: '2027-01-02',
        services: ['/software/ai-automation/', '/software/fullstack/'],
        technologies: ['TypeScript', 'Next.js', 'React', 'Vercel AI SDK', 'LanceDB', 'Zod', 'Docker', 'Playwright'],
        links: [{kind: 'demo', href: 'https://ecommerce-agent.michalsalek.com/chat'}, {kind: 'code', href: 'https://github.com/MichalSalek/ecommerce-agent-ai'}],
        repository: {url: 'https://github.com/MichalSalek/ecommerce-agent-ai', commit: 'd70311fb980cfed0eec6d8b09689cc771079c889'},
        pl: {
            short: 'Sklep z asystentem AI',
            title: 'Sklep z asystentem zakupowym AI',
            product: 'To demonstracyjny sklep internetowy, w którym asystent AI pomaga w zakupach. Klient pisze po polsku lub angielsku, na przykład że chce urządzić balkon do 250 euro, a asystent układa zestaw produktów, który mieści się w tej kwocie. Sumę i dostępność sprawdza kod sklepu.',
            scope: 'Agent AI wywołujący funkcje sklepu, wyszukiwanie wektorowe, koszyk, testy i wdrożenie.',
            description: 'Sklep demonstracyjny z asystentem AI, który podaje źródła odpowiedzi. Ceny i koszyk sprawdza kod, a działanie asystenta 95 testowych rozmów. Demo i kod.',
        },
        en: {
            short: 'Store with an AI assistant',
            title: 'Store with an AI shopping assistant',
            product: 'This is a demo online store where an AI assistant helps people shop. Shoppers write in Polish or English, for example that they want to furnish a balcony for up to €250, and the assistant puts together a set of products that fits that amount. The store’s code checks the total and the stock.',
            scope: 'Vector search, the cart, tests, deployment and the AI agent that calls store functions.',
            description: 'A demo store with an AI assistant that names its sources. Code checks prices and the cart, and 95 test conversations check the assistant. Live demo and code.',
        },
    },
    {
        id: 'order-platform', slug: 'order-platform', kind: 'own', featured: true, contactTopic: 'backend',
        cover: 'demo-order-steps', publishedAt: '2027-01-02', updatedAt: '2027-01-02',
        services: ['/software/backend/', '/software/architecture/'],
        technologies: ['TypeScript', 'Go', 'NestJS', 'Kafka', 'PostgreSQL', 'Prisma', 'Redis', 'Docker', 'Kubernetes'],
        links: [{kind: 'code', href: 'https://github.com/MichalSalek/one-service-many-languages'}],
        repository: {url: 'https://github.com/MichalSalek/one-service-many-languages', commit: '44cb7ad82bf436aea0aa9398a8c0e237725c5a95'},
        film: {name: 'order-refund-v2', pl: 'Jak sklep zwraca spóźnioną płatność', en: 'How the shop refunds a late payment'},
        pl: {
            short: 'System zamówień',
            title: 'System obsługi zamówień w sklepie internetowym',
            product: 'To ta część sklepu internetowego, której kupujący nie widzi: przyjmuje zamówienie, rezerwuje towar i pobiera płatność. Gdy karta zostanie odrzucona albo bank odpowie za późno, towar wraca na stan, a pobrane już pieniądze wracają do klienta.',
            scope: 'Podział na trzy usługi, zasady obsługi zamówień, wspólne testy dla dwóch wersji usługi magazynu i pomiary wydajności.',
            description: 'Backend sklepu złożony z trzech usług połączonych przez Kafkę. Usługa magazynu ma wersje w TypeScripcie i w Go, a cały kod jest publiczny i działa w Dockerze.',
        },
        en: {
            short: 'Order platform',
            title: 'Order platform for an online shop',
            product: 'This is the part of an online shop that customers never see: it accepts the order, reserves the items and takes the payment. When a card is declined or the bank answers too late, the items go back into stock, and any money already taken goes back to the customer.',
            scope: 'The split into three services, the rules for handling orders, performance measurements and shared tests for two versions of the inventory service.',
            description: 'A shop backend of three services connected through Kafka. The inventory service has TypeScript and Go versions, and all the code is public and runs in Docker.',
        },
    },
    {
        id: 'b2b-service-platform', slug: 'b2b-service-platform', kind: 'client', featured: true, contactTopic: 'saas',
        cover: 'demo-business-account', publishedAt: '2026-11-06', updatedAt: '2027-01-02',
        services: ['/software/custom-software/', '/software/integrations/', '/software/fullstack/'],
        technologies: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Prisma', 'Stripe'],
        links: [],
        pl: {
            short: 'Panel SaaS B2B',
            title: 'Panel SaaS B2B z kluczami API i rozliczeniami',
            product: 'To panel internetowy dla sklepów, które wykupiły abonament na wirtualną przymierzalnię, czyli usługę pokazującą na ekranie, jak produkt wygląda na kupującym. Sklep zarządza w nim zespołem, abonamentem i połączeniem z przymierzalnią, a także sprawdza faktury i wykorzystanie limitu.',
            scope: 'Architektura, frontend, API, baza danych i rozliczenia w Stripe, a także wdrożenia i utrzymanie.',
            description: 'Panel SaaS B2B: konta firmowe, klucze API, zliczanie użycia odporne na ponowione żądania i subskrypcje Stripe. Mój zakres i decyzje techniczne.',
        },
        en: {
            short: 'B2B SaaS dashboard',
            title: 'B2B SaaS dashboard with API keys and billing',
            product: 'This is a web dashboard for online stores that subscribe to a virtual try-on service, which shows shoppers on screen how a product would look on them. A store uses it to manage its team, its subscription and its connection to the service, and to check its invoices and how much of its limit it has used.',
            scope: 'Architecture, frontend, API, database and Stripe billing, plus releases and maintenance.',
            description: 'A B2B SaaS dashboard: company accounts, API keys, retry-safe usage metering and Stripe subscriptions. My role and technical decisions.',
        },
    },
    {
        id: 'shopify-product-experience', slug: 'shopify-product-experience', kind: 'client', featured: true, contactTopic: 'ecommerce',
        cover: 'demo-product-catalog', publishedAt: '2026-11-06', updatedAt: '2027-01-02',
        services: ['/software/integrations/', '/software/custom-software/'],
        technologies: ['TypeScript', 'React', 'Node.js', 'Express', 'Shopify GraphQL', 'Liquid', 'PostgreSQL', 'Prisma'],
        links: [],
        pl: {
            short: 'Przymierzalnia Shopify',
            title: 'Wirtualna przymierzalnia butów dla Shopify',
            product: 'To aplikacja dla sklepów działających na platformie Shopify. Sprzedawca wybiera w niej buty do wirtualnego przymierzania, a kupujący widzi na stronie produktu, jak wyglądałyby na jego nogach, i może od razu dodać je do koszyka.',
            scope: 'Architektura, panel sprzedawcy, serwer, rozszerzenie motywu sklepu, wdrożenia i utrzymanie.',
            description: 'Aplikacja Shopify: panel sprzedawcy, przygotowanie produktów w tle, limity planu przy równoczesnych zgłoszeniach i połączenie z koszykiem.',
        },
        en: {
            short: 'Shopify try-on app',
            title: 'Virtual shoe try-on for Shopify',
            product: 'This is an app for stores that run on Shopify. Merchants use it to choose shoes for virtual try-on, and shoppers see on the product page how the shoes would look on their feet and can add them to the cart.',
            scope: 'Architecture, merchant dashboard, server, theme extension, releases and maintenance.',
            description: 'A Shopify app: merchant dashboard, product preparation in background jobs, plan limits under concurrent requests and cart integration.',
        },
    },
    {
        id: '3d-studio', slug: '3d-studio', kind: 'client', featured: false, contactTopic: '3d',
        cover: 'portfolio-studio', publishedAt: '2027-01-02', updatedAt: '2027-01-02',
        services: ['/software/custom-software/', '/software/fullstack/'],
        technologies: ['TypeScript', 'React', 'Next.js', 'MUI', 'Three.js', 'Node.js', 'PostgreSQL', 'Prisma'],
        links: [],
        pl: {
            short: '3D Studio',
            title: '3D Studio: aplikacja do tworzenia modeli 3D butów i toreb ze zdjęć',
            product: '3D Studio to aplikacja internetowa, która ze zwykłych zdjęć tworzy trójwymiarowe modele butów i toreb. Korzystają z niej marki i sklepy, które chcą pokazywać swoje produkty w wirtualnej przymierzalni.',
            scope: 'Cała aplikacja, z której korzystają marki: ekrany, część serwerowa, baza danych, edytor modeli i system próśb o poprawki.',
            description: 'Aplikacja, która ze zdjęć tworzy modele 3D butów i toreb do wirtualnej przymierzalni. Czym jest, jak się z niej korzysta i za co odpowiadałem.',
        },
        en: {
            short: '3D Studio',
            title: '3D Studio: an app that turns photos into 3D models of shoes and bags',
            product: '3D Studio is a web application that creates three-dimensional models of shoes and bags from ordinary photos. It is used by brands and stores that want to offer virtual try-on for their products.',
            scope: 'The whole application that the brands use: screens, server side, database, model editor and the system for correction requests.',
            description: 'An application that turns photos into 3D models of shoes and bags for virtual try-on. What it is, how it is used and what I was responsible for.',
        },
    },
    {
        id: 'editorial-search-analytics', slug: 'editorial-search-analytics', kind: 'client', featured: false, contactTopic: 'reporting',
        cover: 'portfolio-editorial', publishedAt: '2026-11-06', updatedAt: '2027-01-02',
        services: ['/software/reporting/', '/software/custom-software/'],
        technologies: ['React', 'TypeScript', 'REST API'],
        links: [],
        pl: {
            short: 'Narzędzie SEO',
            title: 'Narzędzie SEO dla redakcji',
            product: 'To narzędzie dla redakcji, w którym redaktorzy sprawdzają, na którym miejscu w wynikach Google są ich artykuły. Pozycje są podane osobno dla każdego języka, a także osobno dla telefonu i komputera.',
            scope: 'Przejęcie niedokończonego frontendu i migracja z JavaScriptu do TypeScriptu w trybie ścisłym.',
            description: 'Frontend narzędzia SEO dla redakcji: migracja do TypeScriptu, kontrakty API uzgodnione z zespołem Rails i historia pozycji według języka i urządzenia.',
        },
        en: {
            short: 'SEO tool',
            title: 'SEO tool for a newsroom',
            product: 'This is a tool that newsroom editors use to check how high their articles appear in Google results. Positions are shown separately for each language, and for phones and computers.',
            scope: 'I took over an unfinished frontend and migrated it from JavaScript to TypeScript in strict mode.',
            description: 'The frontend of a newsroom SEO tool: migration to TypeScript, API contracts agreed with a Rails team and ranking history by language and device.',
        },
    },
    {
        id: 'remote-ai-assistant', slug: 'remote-ai-assistant', kind: 'own', featured: false, contactTopic: 'ai-assistant',
        cover: 'demo-project-assistant', publishedAt: '2026-11-06', updatedAt: '2027-01-02',
        services: ['/software/ai-automation/', '/software/automation/'],
        technologies: ['Python', 'FastAPI', 'SQLite', 'Ollama', 'llama.cpp', 'SMTP'],
        links: [],
        pl: {
            short: 'Asystent programisty',
            title: 'Asystent AI do zadań programistycznych',
            product: 'To program, dzięki któremu zlecam agentowi AI zadania programistyczne na odległość. Wysyłam e-mail albo wiadomość na czacie, agent wykonuje zadanie na moim komputerze, a wynik dostaję w tej samej rozmowie.',
            scope: 'Cały projekt, czyli usługi w Pythonie, panel z czatem, trwała kolejka zleceń i wznawianie po przerwie.',
            description: 'Asystent AI sterowany e-mailem i czatem: zlecenia zapisywane w SQLite, osobny stan wysyłki, wznawianie po awarii i dostęp dla znanych nadawców.',
        },
        en: {
            short: 'Coding assistant',
            title: 'AI assistant for coding tasks',
            product: 'This is a program that lets me give coding tasks to an AI agent remotely. I send an email or a chat message, the agent does the task on my computer, and I get the result in the same conversation.',
            scope: 'The whole project: Python services, a web panel with chat, a durable task queue and recovery after interruptions.',
            description: 'An AI assistant driven by email and chat: durable tasks in SQLite, separate delivery state, crash recovery and access for known senders only.',
        },
    },
    {
        id: '3d-house-planning', slug: '3d-house-planning', kind: 'own', featured: false, contactTopic: '3d',
        cover: 'demo-house-studio', publishedAt: '2026-11-06', updatedAt: '2027-01-02',
        services: ['/software/custom-software/', '/software/ai-automation/'],
        technologies: ['TypeScript', 'Three.js', 'WebAssembly', 'Manifold', 'Zod', 'Vite'],
        links: [],
        pl: {
            short: 'Pracownia 3D',
            title: 'Pracownia 3D do projektowania domu',
            product: 'To program do planowania domu na modelu prawdziwego terenu. Dom można w nim obejrzeć z każdej strony, zmierzyć i zobaczyć w przekroju, a także sprawdzić, jak pada na niego światło o wybranej godzinie.',
            scope: 'Cały projekt, czyli generator geometrii, reguły budowlane, przeglądarka 3D i eksport.',
            description: 'Pracownia 3D w TypeScripcie: dom jako plik danych, bryły i przekroje w WebAssembly, reguły budowlane, światło, warianty i eksport.',
        },
        en: {
            short: '3D studio',
            title: '3D studio for designing a house',
            product: 'This is a program for planning a house on a model of real terrain. You can view the house from every side, measure it, see it in cross-section and check how the light falls on it at a chosen time of day.',
            scope: 'The whole project: geometry generator, building rules, 3D viewer and export.',
            description: 'A 3D studio in TypeScript: a house as a data file, solids and sections in WebAssembly, building rules, daylight, design options and export.',
        },
    },
    {
        id: 'technology-product-website', slug: 'technology-product-website', kind: 'client', featured: false, contactTopic: 'product-website',
        cover: 'portfolio-website', publishedAt: '2026-11-06', updatedAt: '2027-01-02',
        services: ['/software/websites/', '/software/integrations/'],
        technologies: ['TypeScript', 'React', 'Next.js', 'MUI', 'Cloudflare Pages', 'Turnstile'],
        links: [],
        pl: {
            short: 'Strona przymierzalni',
            title: 'Strona produktu: przymierzalnia 3D i AR',
            product: 'To strona internetowa firmy, która tworzy wirtualną przymierzalnię, czyli usługę pokazującą na ekranie, jak produkt wygląda na kupującym. Marki i sklepy dowiadują się z niej, do czego służy przymierzalnia i ile kosztuje, a przez formularz mogą skontaktować się z firmą.',
            scope: 'Struktura, responsywny interfejs, formularze, techniczne SEO i publikacja.',
            description: 'Strona produktu w Next.js: statyczne podstrony na Cloudflare Pages, treść poza komponentami, techniczne SEO i formularze chronione przed botami.',
        },
        en: {
            short: 'Try-on product website',
            title: 'Product website for 3D and AR try-on',
            product: 'This is the website of a company that makes virtual try-on, a service that shows shoppers on screen how a product would look on them. Brands and stores can find out what the service is for and what it costs, and contact the company through a form.',
            scope: 'Structure, responsive interface, forms, technical SEO and publishing.',
            description: 'A product website in Next.js: static pages on Cloudflare Pages, content kept outside components, technical SEO and forms protected from bots.',
        },
    },
];

export const openSourceProjects = [
    {
        name: 'llm-models-chain', href: 'https://github.com/MichalSalek/llm-models-chain',
        pl: 'Przełącza dostawcę modelu językowego po awarii i pilnuje limitu wydatków.',
        en: 'Switches the language model provider after a failure and keeps to a budget.',
    },
    {
        name: 'markdown-docs-mcp', href: 'https://github.com/MichalSalek/markdown-docs-mcp',
        pl: 'Agent kodujący pyta dokumentację projektu i zużywa o jedną trzecią mniej tokenów.',
        en: 'A coding agent asks the project documentation and uses a third fewer tokens.',
    },
    {
        name: 'prisma-dto-gen', href: 'https://github.com/MichalSalek/prisma-dto-gen',
        pl: 'Typy TypeScript ze schematu Prisma.',
        en: 'TypeScript types from a Prisma schema.',
    },
];

export const portfolioIndex = {
    pl: {title: 'Portfolio: Michał Sałek, Senior Full-Stack Developer', description: 'Senior Full-Stack Developer z 8-letnim doświadczeniem. TypeScript, Node.js, React, Next.js, PostgreSQL. Opisy projektów, a przy części z nich kod i demo.'},
    en: {title: 'Michał Sałek, Senior Full-Stack Developer: Portfolio', description: 'Senior Full-Stack Developer with 8 years of experience. TypeScript, Node.js, React, Next.js, PostgreSQL. Project descriptions, some with code and a live demo.'},
};

export const portfolioMessages = {
    pl: {
        title: 'Portfolio', featured: 'Wybrane projekty', more: 'Pozostałe projekty', openSource: 'Open source',
        kinds: {client: 'Projekt dla klienta objęty umową o poufności (NDA)', own: 'Projekt własny'},
        links: {app: 'Otwórz aplikację', demo: 'Otwórz demo', code: 'Zobacz kod', details: 'Opis projektu'},
        availability: 'Dostępność', about: 'Czym jest ten projekt', steps: 'Jak się z niego korzysta', role: 'Za co odpowiadałem', scope: 'Mój zakres', technologies: 'Technologie', recruitment: 'Porozmawiajmy o współpracy B2B', recruiters: 'Kontakt dla rekruterów', services: {question: 'Potrzebujesz aplikacji dla firmy?', link: 'Zobacz usługi Atomic Concept'},
        problem: 'Jaki problem rozwiązuje', decisions: 'Decyzje techniczne', status: 'Stan projektu', sources: 'Pliki w repozytorium',
        next: 'Następny projekt', all: 'Wszystkie projekty', selected: 'Wybrane realizacje',
        selectedIntro: 'Przy każdym projekcie podaję, za co odpowiadałem, a w jego opisie najtrudniejsze decyzje techniczne.',
        related: 'Usługi związane z projektem',
        film: 'Odtwórz film', filmError: 'Nie udało się odtworzyć filmu.', filmRetry: 'Spróbuj ponownie',
    },
    en: {
        title: 'Portfolio', featured: 'Selected projects', more: 'Other projects', openSource: 'Open source',
        kinds: {client: 'Client project under a non-disclosure agreement (NDA)', own: 'Personal project'},
        links: {app: 'Open the app', demo: 'Open the demo', code: 'View the code', details: 'Project details'},
        availability: 'Availability', about: 'What this project is', steps: 'How it is used', role: 'What I was responsible for', scope: 'My role', technologies: 'Technologies', recruitment: 'Discuss contract work (B2B)', recruiters: 'For recruiters', services: {question: 'Need software built for your business?', link: 'See Atomic Concept services'},
        problem: 'The problem it solves', decisions: 'Technical decisions', status: 'Project status', sources: 'Files in the repository',
        next: 'Next project', all: 'All projects', selected: 'Selected projects',
        selectedIntro: 'Each project says what I was responsible for, and its page explains the hardest technical decisions.',
        related: 'Services related to this project',
        film: 'Play the film', filmError: 'The film could not be played.', filmRetry: 'Try again',
    },
};

export function portfolioPath(project) { return `/portfolio/${project.slug}/`; }
export function filmPath(film, locale, shape) { return `/films/${film.name}-${locale}-${shape}.mp4`; }
export function findPortfolioProject(path) { return portfolioProjects.find(project => portfolioPath(project) === path); }
export function projectsForService(locale, path) {
    return portfolioProjects.filter(project => project.services.includes(path))
        .sort((first, second) => Number(second.services[0] === path) - Number(first.services[0] === path))
        .slice(0, 2).map(project => ({path: portfolioPath(project), title: project[locale].title}));
}
/** A link to one source file at the pinned commit. A README keeps its folder, because the name alone says nothing. */
export function sourceLink(project, path) {
    if (!project.repository) throw new Error(`Missing public repository: ${project.id}`);
    return {label: path.split('/').slice(path.endsWith('README.md') ? -2 : -1).join('/'), href: `${project.repository.url}/blob/${project.repository.commit}/${path}`};
}
export const portfolioRoutes = ['/portfolio/', ...portfolioProjects.map(portfolioPath)];
