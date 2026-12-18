import type { Metadata } from 'next';
import HomePage from './home-content';
import JsonLd from '@/components/seo/JsonLd';
import { serverFetch } from '@/lib/serverFetch';
import type { Post } from '@/types/post';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.scola.kr';

async function fetchPosts(): Promise<Post[] | undefined> {
  try {
    const res = await serverFetch(`${API_BASE}/posts?per=8&page=1`, { next: { revalidate: 60 } });
    if (!res.ok) return undefined;
    return (await res.json()).data;
  } catch {
    return undefined;
  }
}

export const metadata: Metadata = {
  title: '스콜라 - 사우나 찜질방 정보 후기',
  description: '전국 사우나, 찜질방, 스파를 한 곳에서 찾아보세요. 위치, 시설 정보, 이용 후기까지.',
  alternates: { canonical: 'https://scola.kr' },
  openGraph: {
    siteName: '스콜라',
    title: '스콜라 - 사우나 찜질방 정보 후기',
    description: '전국 사우나, 찜질방, 스파를 한 곳에서 찾아보세요.',
    url: 'https://scola.kr',
    type: 'website',
    images: [{ url: 'https://scola.kr/og-image.png', width: 1200, height: 630, alt: '스콜라 - 전국 사우나, 찜질방, 스파' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '스콜라 - 사우나 찜질방 정보 후기',
    description: '전국 사우나, 찜질방, 스파를 한 곳에서 찾아보세요.',
    images: ['https://scola.kr/og-image.png'],
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '스콜라',
  alternateName: ['Scola', 'scola.kr'],
  url: 'https://scola.kr',
  description: '전국 사우나, 찜질방, 스파 정보 플랫폼',
  inLanguage: 'ko',
  publisher: { '@id': 'https://scola.kr/#organization' },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: 'https://scola.kr/search?q={search_term_string}' },
    'query-input': 'required name=search_term_string',
  },
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://scola.kr/#organization',
  name: '스콜라',
  alternateName: 'Scola',
  url: 'https://scola.kr',
  logo: 'https://scola.kr/web-app-manifest-512x512.png',
  sameAs: ['https://www.instagram.com/scolakr'],
};

export default async function Page() {
  const posts = await fetchPosts();
  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={organizationJsonLd} />
      <HomePage posts={posts} />
    </>
  );
}
