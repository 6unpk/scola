import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PlaceDetailClient from './PlaceDetailClient';
import JsonLd from '@/components/seo/JsonLd';
import { resolvePlaceLinks } from '@/lib/sigungu';
import type { Place } from '@/types/place';
import { categoryLabel } from '@/data/categories';
import { MIN_INDEX_REVIEWS } from '@/lib/sitemap';
import { serverFetch } from '@/lib/serverFetch';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.scola.kr';

async function fetchPlace(id: string): Promise<Place | null | undefined> {
  try {
    const res = await serverFetch(`${API_BASE}/places/${id}`, {
      next: { revalidate: 3600 },
    });
    if (res.status === 404) return undefined;
    if (!res.ok) return null;
    const data = await res.json();
    return data.data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const place = await fetchPlace(id);
  if (place === undefined) notFound();

  if (!place) {
    return { title: '장소를 찾을 수 없습니다', robots: { index: false, follow: true } };
  }

  const addr = place.road_address ?? place.address ?? '';
  const links = await resolvePlaceLinks(addr);
  const sigungu = addr.split(/\s+/)[1];
  const area = [links?.region.name, sigungu && /[시군구]$/.test(sigungu) ? sigungu : null].filter(Boolean).join(' ');
  const appCategories = (place.app_category ?? []).filter(Boolean);
  const mainCategory = appCategories[0] ? categoryLabel(appCategories[0]) : '';
  const title = [place.name, [area, mainCategory].filter(Boolean).join(' ')].filter(Boolean).join(' - ');
  const categories = appCategories
    .map((c: string) => categoryLabel(c))
    .join(', ');
  const description = [
    place.description,
    addr && `위치: ${addr}`,
    categories && `시설 유형: ${categories}`,
  ].filter(Boolean).join(' | ').slice(0, 160) || `${place.name} 정보, 위치, 이용 후기를 확인하세요.`;

  // 크기는 이미지마다 달라 하드코딩하지 않음(잘못된 1200×630 선언 제거). R2 호스팅 최적화 이미지.
  const images = [{ url: place.thumbnail ?? 'https://scola.kr/og-image.png', alt: place.name }];

  return {
    title,
    description,
    alternates: { canonical: `https://scola.kr/place/${id}` },
    ...((place.visitor_review_count ?? 0) < MIN_INDEX_REVIEWS && {
      robots: { index: true, follow: true, googleBot: { index: false, follow: true } },
    }),
    openGraph: {
      siteName: '스콜라',
      title,
      description,
      url: `https://scola.kr/place/${id}`,
      type: 'article',
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [place.thumbnail ?? 'https://scola.kr/og-image.png'],
    },
  };
}

type ScolaReview = { body: string | null; rating: number | null; created_at: string; user: { nickname: string } | null; author_name: string | null };

async function fetchReviews(id: string): Promise<ScolaReview[]> {
  try {
    const res = await serverFetch(`${API_BASE}/places/${id}/reviews`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data ?? [];
  } catch {
    return [];
  }
}

function buildJsonLd(place: Place, id: string, reviews: ScolaReview[]) {
  const addr = place.road_address ?? place.address ?? '';
  const review = reviews
    .filter((r) => r.body && /[가-힣a-zA-Z]/.test(r.body))
    .map((r) => ({
      '@type': 'Review',
      reviewBody: r.body,
      datePublished: r.created_at.slice(0, 10),
      author: { '@type': 'Person', name: r.user?.nickname ?? r.author_name ?? '스콜라 회원' },
      ...(r.rating && { reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 } }),
    }));
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: place.name,
    description: place.description ?? undefined,
    url: `https://scola.kr/place/${id}`,
    image: place.thumbnail ?? undefined,
    address: addr ? { '@type': 'PostalAddress', streetAddress: addr, addressCountry: 'KR' } : undefined,
    telephone: place.phone ?? undefined,
    geo: place.latitude && place.longitude
      ? { '@type': 'GeoCoordinates', latitude: place.latitude, longitude: place.longitude }
      : undefined,
    review: review.length ? review : undefined,
  };
}

export default async function PlaceDetailPage(
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const place = await fetchPlace(id);
  if (place === undefined) notFound();
  const [regionLinks, reviews] = await Promise.all([
    place ? resolvePlaceLinks(place.road_address ?? place.address) : null,
    place ? fetchReviews(id) : [],
  ]);

  return (
    <>
      {place && <JsonLd data={buildJsonLd(place, id, reviews)} />}
      <PlaceDetailClient place={place} regionLinks={regionLinks} />
    </>
  );
}
