import type { Metadata } from 'next';
import EventPage from './content';

export const metadata: Metadata = {
  title: '1회차 후기 이벤트 - 후기 쓰고 사우나 이용권 받기 | 스콜라',
  description: '1월 한 달 동안 다녀온 사우나, 찜질방 후기를 쓰면 포인트가 쌓이고, 상위 5명에게 무료 이용권을 드립니다.',
  alternates: { canonical: 'https://scola.kr/event' },
};

export default function Page() {
  return <EventPage />;
}
