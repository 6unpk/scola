import type { Metadata } from 'next';
import { Suspense } from 'react';
import KakaoCallback from './content';

export const metadata: Metadata = { title: '카카오 로그인', robots: { index: false, follow: false } };

export default function Page() {
  return <Suspense><KakaoCallback /></Suspense>;
}
