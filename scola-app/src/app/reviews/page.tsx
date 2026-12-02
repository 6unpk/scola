import type { Metadata } from 'next';
import CommunityFeed from './content';

export const metadata: Metadata = {
  title: '커뮤니티',
  description: '사우나, 찜질방 다녀온 이야기와 질문, 수다를 나누는 스콜라 커뮤니티입니다.',
  alternates: { canonical: 'https://scola.kr/reviews' },
  openGraph: {
    siteName: '스콜라',
    title: '커뮤니티 | 스콜라',
    description: '사우나, 찜질방 다녀온 이야기와 질문, 수다를 나누는 스콜라 커뮤니티입니다.',
    url: 'https://scola.kr/reviews',
    type: 'website',
    images: [{ url: 'https://scola.kr/og-image.png', width: 1200, height: 630, alt: '스콜라 - 커뮤니티' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '커뮤니티 | 스콜라',
    description: '사우나, 찜질방 다녀온 이야기와 질문, 수다를 나누는 스콜라 커뮤니티입니다.',
    images: ['https://scola.kr/og-image.png'],
  },
};

export default function Page() {
  return <CommunityFeed />;
}
