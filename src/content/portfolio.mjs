// Public project catalogue. The order drives the list, neighbours and structured data.
// kind: 'client' projects stay anonymous (NDA); 'own' projects may link to code and a live application.
// cover: an asset from the library, ideally a real screenshot with sample data. `short` names the project in navigation.
// repository.commit pins links to source files, so a later refactor cannot break them.
export const portfolioProjects = [
    {
        id: 'service-business-platform', slug: 'service-business-platform', kind: 'own', featured: true, contactTopic: 'saas',
        cover: 'demo-nailfolio', publishedAt: '2026-11-06', updatedAt: '2026-12-24',
        services: ['/software/custom-software/', '/software/fullstack/'],
        technologies: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Prisma', 'Stripe', 'Playwright', 'k6'],
        links: [{kind: 'app', href: 'https://nailfolio.app/'}, {kind: 'code', href: 'https://github.com/MichalSalek/SaaS-FRAMEWORK-public'}],
        repository: {url: 'https://github.com/MichalSalek/SaaS-FRAMEWORK-public', commit: '9b90e27560cc632db946ac5f047378594adc72f3'},
        pl: {
            short: 'Nailfolio',
            title: 'Nailfolio, aplikacja dla stylistek paznokci',
            product: 'Stylistka paznokci prowadzi galerię swoich prac, a klientki wybierają w niej wzory na kolejną wizytę i piszą do stylistki w aplikacji.',
            scope: 'Cały produkt, czyli architektura, frontend, osobne API, baza danych, płatności i wdrożenia.',
            description: 'Nailfolio: galeria, wiadomości i karty klientek dla stylistek paznokci. Architektura, API, limity sprawdzane w transakcjach, testy obciążeniowe i wybrany kod.',
        },
        en: {
            short: 'Nailfolio',
            title: 'Nailfolio, an app for nail artists',
            product: 'Nail artists keep a gallery of their work. Clients pick designs from it for their next appointment and message the artist in the app.',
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
        repository: {url: 'https://github.com/MichalSalek/ecommerce-agent-ai', commit: '4a1753586cd268fe58a1861abf583df34880ab7f'},
        pl: {
            short: 'Sklep z asystentem AI',
            title: 'Sklep z asystentem zakupowym AI',
            product: 'Klient pisze po polsku lub angielsku, czego szuka albo co chce wiedzieć. Asystent znajduje i porównuje produkty, odpowiada na podstawie poradników sklepu, podając źródło, i na prośbę klienta dodaje produkty do koszyka.',
            scope: 'Agent AI wywołujący funkcje sklepu, wyszukiwanie wektorowe, koszyk, testy i wdrożenie.',
            description: 'Sklep demonstracyjny z asystentem AI, który podaje źródła odpowiedzi. Ceny i koszyk sprawdza kod, a działanie asystenta 80 testowych rozmów. Demo i kod.',
        },
        en: {
            short: 'Store with an AI assistant',
            title: 'Store with an AI shopping assistant',
            product: 'Shoppers write in Polish or English what they are looking for or want to know. The assistant finds and compares products, answers questions from the store guides, citing the source, and adds products to the cart on request.',
            scope: 'Vector search, the cart, tests, deployment and the AI agent that calls store functions.',
            description: 'A demo store with an AI assistant that names its sources. Code checks prices and the cart, and 80 test conversations check the assistant. Live demo and code.',
        },
    },
    {
        id: 'b2b-service-platform', slug: 'b2b-service-platform', kind: 'client', featured: true, contactTopic: 'saas',
        cover: 'demo-business-account', publishedAt: '2026-11-06', updatedAt: '2026-12-23',
        services: ['/software/custom-software/', '/software/integrations/', '/software/fullstack/'],
        technologies: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Prisma', 'Stripe'],
        links: [],
        pl: {
            short: 'Panel SaaS B2B',
            title: 'Panel SaaS B2B z kluczami API i rozliczeniami',
            product: 'Sklepy korzystające z wirtualnej przymierzalni 3D i AR zarządzają w panelu zespołem, kluczami API i subskrypcją, a także sprawdzają limity i faktury.',
            scope: 'Architektura, frontend, API, baza danych i rozliczenia w Stripe, a także wdrożenia i utrzymanie.',
            description: 'Panel SaaS B2B: konta firmowe, klucze API, zliczanie użycia odporne na ponowione żądania i subskrypcje Stripe. Mój zakres i decyzje techniczne.',
        },
        en: {
            short: 'B2B SaaS dashboard',
            title: 'B2B SaaS dashboard with API keys and billing',
            product: 'A dashboard where online stores using a 3D and AR try-on service manage their team, API keys and subscription, check usage limits and access invoices.',
            scope: 'Architecture, frontend, API, database and Stripe billing, plus releases and maintenance.',
            description: 'A B2B SaaS dashboard: company accounts, API keys, retry-safe usage metering and Stripe subscriptions. My role and technical decisions.',
        },
    },
    {
        id: 'shopify-product-experience', slug: 'shopify-product-experience', kind: 'client', featured: true, contactTopic: 'ecommerce',
        cover: 'demo-product-catalog', publishedAt: '2026-11-06', updatedAt: '2026-12-23',
        services: ['/software/integrations/', '/software/custom-software/'],
        technologies: ['TypeScript', 'React', 'Node.js', 'Express', 'Shopify GraphQL', 'Liquid', 'PostgreSQL', 'Prisma'],
        links: [],
        pl: {
            short: 'Przymierzalnia Shopify',
            title: 'Wirtualna przymierzalnia butów dla Shopify',
            product: 'Sprzedawca przygotowuje w panelu buty do wirtualnego przymierzania, a kupujący przymierza je na stronie produktu i dodaje do koszyka.',
            scope: 'Architektura, panel sprzedawcy, serwer, rozszerzenie motywu sklepu, wdrożenia i utrzymanie.',
            description: 'Aplikacja Shopify: panel sprzedawcy, przygotowanie produktów w tle, limity planu przy równoczesnych zgłoszeniach i połączenie z koszykiem.',
        },
        en: {
            short: 'Shopify try-on app',
            title: 'Virtual shoe try-on for Shopify',
            product: 'Merchants use a dashboard to prepare shoes for virtual try-on. Shoppers try them on from the product page and add them to the cart.',
            scope: 'Architecture, merchant dashboard, server, theme extension, releases and maintenance.',
            description: 'A Shopify app: merchant dashboard, product preparation in background jobs, plan limits under concurrent requests and cart integration.',
        },
    },
    {
        id: 'order-platform', slug: 'order-platform', kind: 'own', featured: false, contactTopic: 'backend',
        cover: 'demo-order-steps', publishedAt: '2027-01-02', updatedAt: '2027-01-02',
        services: ['/software/backend/', '/software/architecture/'],
        technologies: ['TypeScript', 'Go', 'NestJS', 'Kafka', 'PostgreSQL', 'Prisma', 'Redis', 'Docker', 'Kubernetes'],
        links: [{kind: 'code', href: 'https://github.com/MichalSalek/one-service-many-languages'}],
        repository: {url: 'https://github.com/MichalSalek/one-service-many-languages', commit: '44cb7ad82bf436aea0aa9398a8c0e237725c5a95'},
        film: {name: 'order-refund-v2', pl: 'Jak sklep zwraca spóźnioną płatność', en: 'How the shop refunds a late payment'},
        pl: {
            short: 'System zamówień',
            title: 'System obsługi zamówień w sklepie internetowym',
            product: 'Backend sklepu składa się z trzech usług, które obsługują zamówienia, magazyn i płatności. Gdy karta zostanie odrzucona albo bank odpowie za późno, towar wraca na stan, a jeśli pieniądze zostały już pobrane, klient dostaje zwrot.',
            scope: 'Podział na trzy usługi, zasady obsługi zamówień, wspólne testy dla dwóch wersji usługi magazynu i pomiary wydajności.',
            description: 'Backend sklepu złożony z trzech usług połączonych przez Kafkę. Usługa magazynu ma wersje w TypeScripcie i w Go, a cały kod jest publiczny i działa w Dockerze.',
        },
        en: {
            short: 'Order platform',
            title: 'Order platform for an online shop',
            product: 'A shop backend split into three services that handle orders, inventory and payments. When a card is declined or the bank answers too late, the items go back into stock, and the customer is refunded if any money was taken.',
            scope: 'The split into three services, the rules for handling orders, performance measurements and shared tests for two versions of the inventory service.',
            description: 'A shop backend of three services connected through Kafka. The inventory service has TypeScript and Go versions, and all the code is public and runs in Docker.',
        },
    },
    {
        id: 'editorial-search-analytics', slug: 'editorial-search-analytics', kind: 'client', featured: false, contactTopic: 'reporting',
        cover: 'portfolio-editorial', publishedAt: '2026-11-06', updatedAt: '2026-12-23',
        services: ['/software/reporting/', '/software/custom-software/'],
        technologies: ['React', 'TypeScript', 'REST API'],
        links: [],
        pl: {
            short: 'Narzędzie SEO',
            title: 'Narzędzie SEO dla redakcji',
            product: 'Redaktorzy śledzą pozycje swoich artykułów w Google, osobno dla każdego języka i urządzenia.',
            scope: 'Przejęcie niedokończonego frontendu i migracja z JavaScriptu do TypeScriptu w trybie ścisłym.',
            description: 'Frontend narzędzia SEO dla redakcji: migracja do TypeScriptu, kontrakty API uzgodnione z zespołem Rails i historia pozycji według języka i urządzenia.',
        },
        en: {
            short: 'SEO tool',
            title: 'SEO tool for a newsroom',
            product: 'Editors track how their articles rank in Google, separately for each language and device.',
            scope: 'I took over an unfinished frontend and migrated it from JavaScript to TypeScript in strict mode.',
            description: 'The frontend of a newsroom SEO tool: migration to TypeScript, API contracts agreed with a Rails team and ranking history by language and device.',
        },
    },
    {
        id: 'remote-ai-assistant', slug: 'remote-ai-assistant', kind: 'own', featured: false, contactTopic: 'ai-assistant',
        cover: 'demo-project-assistant', publishedAt: '2026-11-06', updatedAt: '2026-12-23',
        services: ['/software/ai-automation/', '/software/automation/'],
        technologies: ['Python', 'FastAPI', 'SQLite', 'Ollama', 'llama.cpp', 'SMTP'],
        links: [],
        pl: {
            short: 'Asystent programisty',
            title: 'Asystent AI do zadań programistycznych',
            product: 'Zlecam zadanie e-mailem lub na czacie, agent AI wykonuje je na moim komputerze, a wynik wraca w tej samej rozmowie.',
            scope: 'Cały projekt, czyli usługi w Pythonie, panel z czatem, trwała kolejka zleceń i wznawianie po przerwie.',
            description: 'Asystent AI sterowany e-mailem i czatem: zlecenia zapisywane w SQLite, osobny stan wysyłki, wznawianie po awarii i dostęp dla znanych nadawców.',
        },
        en: {
            short: 'Coding assistant',
            title: 'AI assistant for coding tasks',
            product: 'I send a task by email or chat, an AI agent carries it out on my computer, and the result comes back in the same conversation.',
            scope: 'The whole project: Python services, a web panel with chat, a durable task queue and recovery after interruptions.',
            description: 'An AI assistant driven by email and chat: durable tasks in SQLite, separate delivery state, crash recovery and access for known senders only.',
        },
    },
    {
        id: '3d-house-planning', slug: '3d-house-planning', kind: 'own', featured: false, contactTopic: '3d',
        cover: 'demo-house-studio', publishedAt: '2026-11-06', updatedAt: '2026-12-23',
        services: ['/software/custom-software/', '/software/ai-automation/'],
        technologies: ['TypeScript', 'Three.js', 'WebAssembly', 'Manifold', 'Zod', 'Vite'],
        links: [],
        pl: {
            short: 'Pracownia 3D',
            title: 'Pracownia 3D do projektowania domu',
            product: 'Projekt domu można obejrzeć na modelu prawdziwego terenu, zmierzyć, przeciąć i sprawdzić, jak pada światło o wybranej godzinie.',
            scope: 'Cały projekt, czyli generator geometrii, reguły budowlane, przeglądarka 3D i eksport.',
            description: 'Pracownia 3D w TypeScripcie: dom jako plik danych, bryły i przekroje w WebAssembly, reguły budowlane, światło, warianty i eksport.',
        },
        en: {
            short: '3D studio',
            title: '3D studio for designing a house',
            product: 'See a house on a model of real terrain, measure it, cut through it and check how the light falls at a chosen time of day.',
            scope: 'The whole project: geometry generator, building rules, 3D viewer and export.',
            description: 'A 3D studio in TypeScript: a house as a data file, solids and sections in WebAssembly, building rules, daylight, design options and export.',
        },
    },
    {
        id: 'technology-product-website', slug: 'technology-product-website', kind: 'client', featured: false, contactTopic: 'product-website',
        cover: 'portfolio-website', publishedAt: '2026-11-06', updatedAt: '2026-12-23',
        services: ['/software/websites/', '/software/integrations/'],
        technologies: ['TypeScript', 'React', 'Next.js', 'MUI', 'Cloudflare Pages', 'Turnstile'],
        links: [],
        pl: {
            short: 'Strona przymierzalni',
            title: 'Strona produktu: przymierzalnia 3D i AR',
            product: 'Serwis pokazuje markom i sprzedawcom, do czego służy przymierzalnia i ile kosztuje. Są tu też materiały o produkcie i formularz kontaktowy.',
            scope: 'Struktura, responsywny interfejs, formularze, techniczne SEO i publikacja.',
            description: 'Strona produktu w Next.js: statyczne podstrony na Cloudflare Pages, treść poza komponentami, techniczne SEO i formularze chronione przed botami.',
        },
        en: {
            short: 'Try-on product website',
            title: 'Product website for 3D and AR try-on',
            product: 'The site shows brands and retailers how virtual try-on is used and what it costs. It also has resources and a contact form.',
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
        kinds: {client: 'Projekt dla klienta, NDA', own: 'Projekt własny'},
        links: {app: 'Otwórz aplikację', demo: 'Otwórz demo', code: 'Zobacz kod', details: 'Opis projektu'},
        availability: 'Dostępność', scope: 'Mój zakres', technologies: 'Technologie', recruitment: 'Kontakt w sprawie rekrutacji', recruiters: 'Kontakt dla rekruterów', services: {question: 'Potrzebujesz aplikacji dla firmy?', link: 'Zobacz usługi Atomic Concept'},
        problem: 'Jaki problem rozwiązuje', decisions: 'Decyzje techniczne', status: 'Stan projektu', sources: 'Pliki w repozytorium',
        next: 'Następny projekt', all: 'Wszystkie projekty', selected: 'Wybrane realizacje',
        selectedIntro: 'Trzy aplikacje, które zbudowałem i wdrożyłem. W każdym opisie podaję zakres swojej pracy i najtrudniejsze decyzje techniczne.',
        related: 'Usługi związane z projektem',
        film: 'Odtwórz film', filmError: 'Nie udało się odtworzyć filmu.', filmRetry: 'Spróbuj ponownie',
    },
    en: {
        title: 'Portfolio', featured: 'Selected projects', more: 'Other projects', openSource: 'Open source',
        kinds: {client: 'Client project under NDA', own: 'Personal project'},
        links: {app: 'Open the app', demo: 'Open the demo', code: 'View the code', details: 'Project details'},
        availability: 'Availability', scope: 'My role', technologies: 'Technologies', recruitment: 'Contact me about a role', recruiters: 'For recruiters', services: {question: 'Need software built for your business?', link: 'See Atomic Concept services'},
        problem: 'The problem it solves', decisions: 'Technical decisions', status: 'Project status', sources: 'Files in the repository',
        next: 'Next project', all: 'All projects', selected: 'Selected projects',
        selectedIntro: 'Three applications I built and shipped. Each description covers my role and the hardest technical decisions.',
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
