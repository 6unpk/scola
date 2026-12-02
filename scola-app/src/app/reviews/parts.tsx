'use client';

import { RiStarFill, RiStarLine } from '@remixicon/react';
import { CATEGORY_NAME, timeAgo, type CommunityPost } from '@/lib/community';
import { Author, Badge, Head, Stars, Time } from './styles';

export function StarRow({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <Stars>
      {[1, 2, 3, 4, 5].map((n) =>
        n <= value ? <RiStarFill key={n} size={size} color="#EAB308" /> : <RiStarLine key={n} size={size} color="#D1D5DB" />,
      )}
    </Stars>
  );
}

export function PostHead({ post, children }: { post: CommunityPost; children?: React.ReactNode }) {
  return (
    <Head>
      <Badge $visit={post.category === 'visit'}>{CATEGORY_NAME[post.category]}</Badge>
      <Author>{post.author.nickname ?? '알 수 없음'}</Author>
      <Time>{timeAgo(post.created_at)}</Time>
      {children}
    </Head>
  );
}
