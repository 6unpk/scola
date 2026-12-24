import { REGIONS } from '@/data/regions';
import { fetchSubregions, sigunguSlug, MIN_SUBREGION_PLACES, type SubregionRow } from '@/lib/sigungu';
import { fetchPaged } from '@/lib/sitemap';

export interface PostLink { slug: string; title: string; updated_at?: string | null }
export interface AreaLink { href: string; label: string }

const SIDO_NAMES = new Set(REGIONS.map((r) => r.name));
const shortName = (label: string) => label.replace(/[시군구]$/, '');

export async function fetchPostLinks(): Promise<PostLink[]> {
  const rows = await fetchPaged<PostLink>('/posts', 50);
  return rows.map(({ slug, title, updated_at }) => ({ slug, title, updated_at }));
}

export function loadSubregions(): Promise<SubregionRow[][]> {
  return Promise.all(REGIONS.map((r) => fetchSubregions(r.name).catch(() => [])));
}

export function areaLinks(title: string, subs: SubregionRow[][]): AreaLink[] {
  const sidos = REGIONS.filter((r) => title.includes(r.name));
  const scope = sidos.length ? sidos : REGIONS;
  const candidates = scope.flatMap((r) =>
    subs[REGIONS.indexOf(r)]
      .filter((s) => s.count >= MIN_SUBREGION_PLACES)
      .map((s) => ({ key: shortName(s.label), label: s.label, href: `/sauna/${r.slug}/${sigunguSlug(s.label)}` })),
  );
  const seen = new Map<string, number>();
  candidates.forEach((c) => seen.set(c.key, (seen.get(c.key) ?? 0) + 1));
  const sigungus = candidates.filter(
    (c) => c.key.length >= 2 && !SIDO_NAMES.has(c.key) && seen.get(c.key) === 1 && title.includes(c.key),
  );
  return [
    ...sidos.map((r) => ({ href: `/sauna/${r.slug}`, label: r.name })),
    ...sigungus.map(({ href, label }) => ({ href, label })),
  ].slice(0, 4);
}

export async function postsForArea(href: string): Promise<PostLink[]> {
  const [posts, subs] = await Promise.all([fetchPostLinks(), loadSubregions()]);
  return posts
    .filter((p) => areaLinks(p.title, subs).some((l) => l.href === href || l.href.startsWith(`${href}/`)))
    .slice(0, 6);
}

export function neighborPosts(posts: PostLink[], slug: string): PostLink[] {
  const i = posts.findIndex((p) => p.slug === slug);
  const others = posts.filter((p) => p.slug !== slug);
  if (i < 0 || others.length <= 4) return others.slice(0, 4);
  const n = posts.length;
  return [-2, -1, 1, 2].map((d) => posts[(i + d + n) % n]);
}
