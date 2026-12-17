import type { Metadata } from 'next';
import PartnersPage from './content';
import { serverFetch } from '@/lib/serverFetch';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.scola.kr';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: '스콜라 제휴 - 사우나, 찜질방 광고 안내',
  description: '사우나, 찜질방을 찾는 손님이 스콜라에서 갈 곳을 고릅니다. 업체 운영자를 위한 스콜라 광고, 마케팅 안내입니다.',
  alternates: { canonical: 'https://scola.kr/partners' },
  openGraph: {
    siteName: '스콜라',
    title: '스콜라 제휴 - 사우나, 찜질방 광고 안내',
    description: '사우나, 찜질방 운영자를 위한 스콜라 광고, 마케팅 안내입니다.',
    url: 'https://scola.kr/partners',
    type: 'website',
    images: [{ url: 'https://scola.kr/og-image.png', width: 1200, height: 630, alt: '스콜라 제휴' }],
  },
};

async function fetchPlaceCount(): Promise<number | null> {
  try {
    const res = await serverFetch(`${API_BASE}/places?per=1`, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.meta?.total ?? null;
  } catch {
    return null;
  }
}

export default async function Page() {
  return <PartnersPage placeCount={await fetchPlaceCount()} />;
}
