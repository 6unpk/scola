import type { Metadata } from 'next';
import { Suspense } from 'react';
import ApplyPage from './content';

export const metadata: Metadata = {
  title: '후기 이벤트 참여 동의서 | 스콜라',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense>
      <ApplyPage />
    </Suspense>
  );
}
