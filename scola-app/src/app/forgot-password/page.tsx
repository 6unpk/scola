import type { Metadata } from 'next';
import ForgotPassword from './content';

export const metadata: Metadata = { title: '비밀번호 찾기', robots: { index: false, follow: false } };

export default function Page() {
  return <ForgotPassword />;
}
