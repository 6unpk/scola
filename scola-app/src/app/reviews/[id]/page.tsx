import type { Metadata } from 'next';
import PostDetailPage from './content';

export const metadata: Metadata = {
  title: '커뮤니티',
  robots: { index: false, follow: true },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostDetailPage id={Number(id)} />;
}
