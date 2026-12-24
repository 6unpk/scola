import { SITE, urlset } from '@/lib/sitemap';
import { fetchPostLinks } from '@/lib/postLinks';

export const revalidate = 86400;

export async function GET() {
  const posts = await fetchPostLinks();
  if (posts.length === 0) throw new Error('sitemap-content: no posts');
  return urlset([
    SITE,
    `${SITE}/posts`,
    ...posts.map((p) => ({ loc: `${SITE}/posts/${p.slug}`, lastmod: p.updated_at })),
    `${SITE}/guide`,
    `${SITE}/guide/finland`,
    `${SITE}/guide/japan`,
    `${SITE}/about`,
    `${SITE}/partners`,
    `${SITE}/event`,
  ]);
}
