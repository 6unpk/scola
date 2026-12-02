import type { Metadata } from 'next';
import PostForm from '../PostForm';

export const metadata: Metadata = { title: '다녀왔어요 글쓰기', robots: { index: false, follow: false } };

export default function Page() {
  return <PostForm />;
}
