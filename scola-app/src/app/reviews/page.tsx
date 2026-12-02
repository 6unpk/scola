import type { Metadata } from 'next';
import CommunityBoard from './content';

export const metadata: Metadata = {
  title: '커뮤니티',
  description: '사우나, 찜질방을 다녀온 사람들이 남긴 이야기와 별점, 사진을 모아 보는 스콜라 커뮤니티 게시판입니다.',
  alternates: { canonical: 'https://scola.kr/reviews' },
  openGraph: {
    siteName: '스콜라',
    title: '커뮤니티 | 스콜라',
    description: '사우나, 찜질방을 다녀온 사람들이 남긴 이야기와 별점, 사진을 모아 보는 스콜라 커뮤니티 게시판입니다.',
    url: 'https://scola.kr/reviews',
    type: 'website',
    images: [{ url: 'https://scola.kr/og-image.png', width: 1200, height: 630, alt: '스콜라 - 커뮤니티' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '커뮤니티 | 스콜라',
    description: '사우나, 찜질방을 다녀온 사람들이 남긴 이야기와 별점, 사진을 모아 보는 스콜라 커뮤니티 게시판입니다.',
    images: ['https://scola.kr/og-image.png'],
  },
};

export default function Page() {
  return <CommunityBoard />;
}
