export function serverFetch(url: string, init: RequestInit & { next?: { revalidate?: number } } = {}) {
  const key = process.env.SCOLA_EDGE_KEY;
  return fetch(url, key ? { ...init, headers: { ...init.headers, 'X-Scola-Edge': key } } : init);
}
