import { REGIONS } from '@/data/regions';
import { fetchSubregions, sigunguSlug, MIN_SUBREGION_PLACES } from '@/lib/sigungu';
import { serverFetch } from '@/lib/serverFetch';

export const SITE = 'https://scola.kr';
export const MIN_INDEX_REVIEWS = 10;
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.scola.kr';

export async function fetchPaged<T>(path: string, per: number): Promise<T[]> {
  const rows: T[] = [];
  let page = 1;
  let totalPages = 1;
  try {
    while (page <= totalPages) {
      const res = await serverFetch(`${API_BASE}${path}${path.includes('?') ? '&' : '?'}per=${per}&page=${page}`, { next: { revalidate: 86400 } });
      if (!res.ok) break;
      const data = await res.json();
      const items: T[] = data.data ?? [];
      if (items.length === 0) break;
      rows.push(...items);
      totalPages = data.meta?.total_pages ?? page;
      page++;
    }
  } catch {
    return rows;
  }
  return rows;
}

export async function indexablePlaceIds(): Promise<number[]> {
  const places = await fetchPaged<{ id: number; visitor_review_count: number | null }>('/places?sort=name', 100);
  return [...new Set(places.filter((p) => (p.visitor_review_count ?? 0) >= MIN_INDEX_REVIEWS).map((p) => p.id))];
}

export async function regionUrls(): Promise<{ loc: string; lastmod?: string }[]> {
  const subs = await Promise.all(REGIONS.map((r) => fetchSubregions(r.name)));
  const latest = (rows: { updated_at?: string }[]) => rows.map((s) => s.updated_at ?? '').sort().pop() || undefined;
  return [{ loc: `${SITE}/sauna`, lastmod: latest(subs.flat()) }, ...REGIONS.flatMap((r, i) => [
    { loc: `${SITE}/sauna/${r.slug}`, lastmod: latest(subs[i]) },
    ...subs[i].filter((s) => s.count >= MIN_SUBREGION_PLACES).map((s) => ({ loc: `${SITE}/sauna/${r.slug}/${sigunguSlug(s.label)}`, lastmod: s.updated_at })),
  ])];
}

export function xml(body: string) {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}

export function urlset(urls: (string | { loc: string; lastmod?: string | null })[]) {
  const items = urls
    .map((u) => (typeof u === 'string' ? { loc: u } : u))
    .map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n');
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`);
}
