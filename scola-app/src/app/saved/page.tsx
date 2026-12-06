import type { Metadata } from 'next';
import SavedPlaces from './content';

export const metadata: Metadata = { title: '저장한 곳', robots: { index: false, follow: false } };

export default function Page() {
  return <SavedPlaces />;
}
