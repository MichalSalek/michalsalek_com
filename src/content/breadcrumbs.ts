import {servicesAnchor, type PagePath, type StandardPagePath} from './site.mjs';
import type { Messages } from '@/src/i18n/context';
import {blogMessages, findBlogPost} from './blog.mjs';
import {findPortfolioProject, portfolioMessages} from './portfolio.mjs';

export type BreadcrumbItem = {path: PagePath; label: string; fragment?: string};

export function getBreadcrumbs(path: PagePath, messages: Messages, locale: 'pl' | 'en' = 'en'): BreadcrumbItem[] {
    const labels: Record<StandardPagePath, string> = {
        '/': messages.breadcrumbHome,
        '/software/architecture/': messages.breadcrumbArchitecture,
        '/software/backend/': messages.breadcrumbBackend,
        '/software/frontend/': messages.breadcrumbFrontend,
        '/software/ai-automation/': messages.breadcrumbAI,
        '/software/automation/': messages.breadcrumbAutomation,
        '/software/integrations/': messages.breadcrumbIntegrations,
        '/software/websites/': messages.breadcrumbWebsites,
        '/software/custom-software/': messages.breadcrumbApplications,
        '/software/reporting/': messages.breadcrumbReports,
        '/software/fullstack/': messages.breadcrumbFullstack,
        '/sound/': messages.breadcrumbSound,
        '/sound/studio/': messages.breadcrumbStudio,
        '/sound/soundtracks/': messages.breadcrumbSoundtracks,
        '/contact/': messages.contact,
        '/sitemap/': messages.sitemap,
    };
    const items: BreadcrumbItem[] = [{path: '/', label: labels['/']}];
    if (path === '/portfolio/' || findPortfolioProject(path)) {
        items.push({path: '/portfolio/', label: portfolioMessages[locale].title});
        const project = findPortfolioProject(path);
        if (project) items.push({path, label: project[locale].short});
        return items;
    }
    if (path.startsWith('/blog/')) {
        items.push({path: '/blog/', label: blogMessages[locale].name});
        const post = findBlogPost(path);
        if (post) items.push({path, label: post[locale].title});
        return items;
    }
    if (path.startsWith('/software/')) items.push({path: '/', label: messages.breadcrumbSoftware, fragment: servicesAnchor});
    if (path.startsWith('/sound/') && path !== '/sound/') items.push({path: '/sound/', label: labels['/sound/']});
    if (path !== '/') items.push({path, label: labels[path as StandardPagePath]});
    return items;
}
