'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { Lock } from 'lucide-react';

const SECTIONS: [string, string][] = [
  ['bring', '챙길 것, 유료 항목'],
  ['crowding', '붐비는 때'],
  ['prices', '요금'],
  ['etc', '알아두면 좋은 점'],
];

const Group = styled.div`& + &{margin-top:18px;}`;
const GroupTitle = styled.h3`font-size:14px;font-weight:900;color:${({ theme }) => theme.colors.dark};margin-bottom:8px;`;
const List = styled.ul`display:flex;flex-direction:column;gap:7px;list-style:none;padding:0;margin:0;`;
const Item = styled.li`
  position:relative;padding-left:14px;font-size:14px;line-height:1.55;color:${({ theme }) => theme.colors.gray700};word-break:keep-all;overflow-wrap:anywhere;
  &::before{content:'';position:absolute;left:0;top:9px;width:5px;height:5px;border-radius:50%;background:${({ theme }) => theme.colors.primary};}
`;
const More = styled(Link)`
  display:flex;align-items:center;justify-content:center;gap:7px;margin-top:16px;padding:13px 16px;text-decoration:none;
  font-size:14px;font-weight:800;color:${({ theme }) => theme.colors.primary};background:${({ theme }) => theme.colors.primaryLight};
  border-radius:${({ theme }) => theme.radius.md};
`;
const Source = styled.p`margin-top:16px;font-size:12px;color:${({ theme }) => theme.colors.gray500};`;

type Props = { preview: string[]; count: number; tips?: Record<string, string[]>; posts?: number | null; loginHref: string };

export default function PlaceTips({ preview, count, tips, posts, loginHref }: Props) {
  if (tips) {
    return (
      <>
        {SECTIONS.filter(([key]) => tips[key]?.length).map(([key, title]) => (
          <Group key={key}>
            <GroupTitle>{title}</GroupTitle>
            <List>{tips[key].map((t) => <Item key={t}>{t}</Item>)}</List>
          </Group>
        ))}
        {!!posts && <Source>블로그 방문 후기 {posts}건을 정리한 내용이라 지금과 다를 수 있어요.</Source>}
      </>
    );
  }
  return (
    <>
      <List>{preview.map((t) => <Item key={t}>{t}</Item>)}</List>
      {count > preview.length && (
        <More href={loginHref}><Lock size={15} />나머지 {count - preview.length}개는 로그인하고 보기</More>
      )}
    </>
  );
}
