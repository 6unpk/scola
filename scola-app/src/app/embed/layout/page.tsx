import type { Metadata } from 'next';
import EmbedLayout from './content';

export const metadata: Metadata = { title: '3D 배치도 미리보기', robots: { index: false, follow: false } };

export default function Page() {
  return <EmbedLayout />;
}
