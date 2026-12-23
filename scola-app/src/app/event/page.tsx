import type { Metadata } from 'next';
import EventPage from './content';
import { serverFetch } from '@/lib/serverFetch';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.scola.kr';

export const revalidate = 30;

export const metadata: Metadata = {
  title: '후기 이벤트 - 후기 쓰고 사우나 이용권 받기 | 스콜라',
  description: '다녀온 사우나, 찜질방 후기를 쓰면 점수가 쌓이고, 점수가 높은 분께 무료 이용권을 드립니다.',
  alternates: { canonical: 'https://scola.kr/event' },
};

export default async function Page() {
  const initial = await serverFetch(`${API_BASE}/api/v1/event`, { next: { revalidate: 30 } })
    .then((res) => (res.ok ? res.json() : null))
    .then((json) => json?.data ?? null)
    .catch(() => null);
  return <EventPage initial={initial} />;
}
