import type { Metadata } from 'next';
import { Suspense } from 'react';
import ResetPassword from './content';

export const metadata: Metadata = { title: '새 비밀번호 설정', robots: { index: false, follow: false } };

export default function Page() {
  return <Suspense><ResetPassword /></Suspense>;
}
