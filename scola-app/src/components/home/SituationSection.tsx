'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { Section, SectionInner, SectionHeader, SectionTitle } from '@/components/home/SectionLayout';

const SITUATIONS = [
  { label: '밤새 여는 곳', href: '/search?is_24hours=true' },
  { label: '자고 갈 수 있는 곳', href: '/search?has_sleep_room=true' },
  { label: '여성 전용', href: '/search?q=여성전용' },
  { label: '1인 세신', href: '/search?category=seshin' },
  { label: '아이와 함께', href: '/search?kids_facility=true' },
  { label: '밥까지 해결', href: '/search?has_restaurant=true' },
];

const Row = styled.div`
  display:flex;flex-wrap:wrap;gap:10px;
  @media (max-width:${({ theme }) => theme.breakpoints.md}){
    flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;
    &::-webkit-scrollbar{display:none;}
  }
`;
const Chip = styled(Link)`
  flex-shrink:0;white-space:nowrap;padding:12px 18px;text-decoration:none;
  font-size:15px;font-weight:800;color:${({ theme }) => theme.colors.dark};
  background:${({ theme }) => theme.colors.white};border:2px solid ${({ theme }) => theme.colors.dark};border-radius:${({ theme }) => theme.radius.full};
  &:hover{background:${({ theme }) => theme.colors.dark};color:${({ theme }) => theme.colors.white};}
`;

export default function SituationSection() {
  return (
    <Section style={{ paddingBottom: 0 }}>
      <SectionInner>
        <SectionHeader>
          <SectionTitle>상황별로 찾기</SectionTitle>
        </SectionHeader>
        <Row>
          {SITUATIONS.map((s) => <Chip key={s.href} href={s.href}>{s.label}</Chip>)}
        </Row>
      </SectionInner>
    </Section>
  );
}
