import type { Metadata } from 'next';
import PostForm from '../../PostForm';

export const metadata: Metadata = { title: '다녀왔어요 글 수정', robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostForm editId={Number(id)} />;
}
