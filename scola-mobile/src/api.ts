import { API_BASE } from './config';
import { clearAuth, getToken } from './auth';

export interface Place {
  id: number;
  name: string;
  thumbnail: string | null;
  road_address: string | null;
  address: string | null;
  app_category: string[];
  is_24hours: boolean | null;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  thumbnail: string | null;
  published_at: string;
}

export interface SearchPlace {
  id: number;
  name: string;
  thumbnail: string | null;
  road_address: string | null;
  address: string | null;
  app_category: string[];
  is_24hours: boolean | null;
  latitude: string | number | null;
  longitude: string | number | null;
  rating: string | number | null;
  visitor_review_count: number | null;
  price_info: string[] | null;
  place_profile: { highlights?: string[] } | null;
}

export interface PlaceQuery {
  q?: string;
  category?: string;
  region?: string;
  is_24hours?: boolean;
  sort: 'distance' | 'reviews';
  lat?: number;
  lng?: number;
  page: number;
}

export interface PlacePage {
  data: SearchPlace[];
  meta: { total: number; total_pages: number; page: number };
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

export async function fetchDailyPlaces(): Promise<Place[]> {
  const res = await getJson<{ data: Place[] }>('/places?sort=daily&per=12&has_image=true');
  return res.data;
}

export async function fetchRecentPosts(): Promise<Post[]> {
  const res = await getJson<{ data: Post[] }>('/posts?per=4&page=1');
  return res.data;
}

export function fetchPlaces(query: PlaceQuery): Promise<PlacePage> {
  const params: [string, string][] = [['per', '20'], ['page', String(query.page)], ['sort', query.sort]];
  if (query.q) params.push(['q', query.q], ['log', '1']);
  if (query.category) params.push(['category', query.category]);
  if (query.region) params.push(['region', query.region]);
  if (query.is_24hours) params.push(['is_24hours', 'true']);
  if (query.lat != null && query.lng != null) params.push(['lat', String(query.lat)], ['lng', String(query.lng)]);
  const qs = params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  return getJson<PlacePage>(`/places?${qs}`);
}

export async function fetchBookmarks(): Promise<SearchPlace[]> {
  const token = getToken();
  if (!token) return [];
  const res = await fetch(`${API_BASE}/api/v1/me/bookmarks`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    clearAuth();
    return [];
  }
  if (!res.ok) throw new Error(`${res.status} bookmarks`);
  return (await res.json()).data;
}

export async function setBookmark(placeId: number, on: boolean) {
  const token = getToken();
  if (!token) throw new Error('login required');
  const res = await fetch(`${API_BASE}/api/v1/me/bookmarks/${placeId}`, {
    method: on ? 'PUT' : 'DELETE',
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) clearAuth();
  if (!res.ok) throw new Error(`${res.status} bookmark`);
}
