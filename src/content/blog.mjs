import posts from './blog/posts.json' with {type: 'json'};

// Published articles. Texts live in blog/<locale>/<slug>.md; one record here describes both languages.
// cover: a picture of the subject from the asset library, for lists, the article opening and link previews. services: offer pages on the same subject.
// preview: the figure that stands for the article on those pages.
// projects: portfolio IDs the article draws on. featured: also listed on the homepage.
export const blogPosts = [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || posts.indexOf(a) - posts.indexOf(b));

export const blogIndex = {
    pl: {title: 'Blog o budowaniu aplikacji i AI w firmie', description: 'Artykuły Michała Sałka o problemach rozwiązanych w działających aplikacjach: AI w sklepie, PostgreSQL pod obciążeniem, płatności Stripe i koszty modeli.'},
    en: {title: 'Blog about building applications and AI features', description: 'Articles by Michał Sałek about problems solved in working applications: AI in a shop, PostgreSQL under load, Stripe payments and the cost of models.'},
};
export const blogMessages = {
    pl: {name: 'Blog', intro: 'Opisuję problemy, które rozwiązałem w swoich aplikacjach, razem z kodem i wynikami pomiarów.', contents: 'Spis treści', published: 'Opublikowano', updated: 'Zaktualizowano', minutes: 'min czytania', project: 'Projekt, z którego pochodzi przykład', services: 'Powiązane usługi', selected: 'Z bloga', topic: 'Artykuły na ten temat', next: 'Następny artykuł', all: 'Wszystkie artykuły', related: 'Artykuły o tym projekcie', feed: 'Kanał RSS'},
    en: {name: 'Blog', intro: 'I describe problems I solved in my own applications, with the code and the measurements.', contents: 'Contents', published: 'Published', updated: 'Updated', minutes: 'min read', project: 'The project this example comes from', services: 'Related services', selected: 'From the blog', topic: 'Related articles', next: 'Next article', all: 'All articles', related: 'Articles about this project', feed: 'RSS feed'},
};
export const blogPath = post => `/blog/${post.slug}/`;
export const findBlogPost = path => blogPosts.find(post => blogPath(post) === path);
export const postsForProject = id => blogPosts.filter(post => post.projects.includes(id));
/** Articles for an offer page; the ones that name it first come first. */
export const postsForService = path => blogPosts.filter(post => post.services.includes(path)).sort((a, b) => a.services.indexOf(path) - b.services.indexOf(path)).slice(0, 3);
export const blogRoutes = ['/blog/', ...blogPosts.map(blogPath)];
