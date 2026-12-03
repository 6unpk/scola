'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { ChevronRight, Map as MapIcon } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export interface RegionGroup {
  slug: string;
  name: string;
  total: number;
  areas: { label: string; count: number; href: string }[];
}

const Page = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.gray50};
`;

const Header = styled.header`
  background: ${({ theme }) => theme.colors.dark};
  padding: 40px 16px 32px;
`;

const Inner = styled.div`
  max-width: 1100px;
  margin: 0 auto;
`;

const Title = styled.h1`
  font-size: clamp(26px, 5vw, 34px);
  font-weight: 900;
  color: white;
`;

const Sub = styled.p`
  margin-top: 8px;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.6);
  strong { color: white; }
`;

const Jump = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 20px;
  a {
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.85);
    background: rgba(255, 255, 255, 0.1);
    &:hover { background: ${({ theme }) => theme.colors.primary}; color: white; }
  }
`;

const Body = styled.main`
  flex: 1;
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
  padding: 24px 16px 64px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) { grid-template-columns: 1fr; }
`;

const Card = styled.section`
  background: white;
  border: 1px solid ${({ theme }) => theme.colors.gray100};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 18px 18px 16px;
  scroll-margin-top: 80px;
`;

const CardHead = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  h2 { font-size: 20px; font-weight: 900; color: ${({ theme }) => theme.colors.dark}; }
  span { font-size: 13px; color: ${({ theme }) => theme.colors.gray500}; }
  svg { margin-left: auto; color: ${({ theme }) => theme.colors.gray400}; }
  &:hover h2 { color: ${({ theme }) => theme.colors.primary}; }
`;

const Areas = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
  a {
    padding: 5px 10px;
    border-radius: ${({ theme }) => theme.radius.full};
    border: 1px solid ${({ theme }) => theme.colors.gray200};
    font-size: 13px;
    color: ${({ theme }) => theme.colors.gray700};
    &:hover { border-color: ${({ theme }) => theme.colors.primary}; color: ${({ theme }) => theme.colors.primary}; }
  }
  small { color: ${({ theme }) => theme.colors.gray400}; margin-left: 3px; }
`;

const MapCta = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 24px;
  padding: 12px 18px;
  border-radius: ${({ theme }) => theme.radius.full};
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  font-size: 14px;
  font-weight: 700;
`;

export default function RegionsContent({ groups }: { groups: RegionGroup[] }) {
  const total = groups.reduce((sum, g) => sum + g.total, 0);
  return (
    <Page>
      <Navbar />
      <Header>
        <Inner>
          <Title>전국 지역별 사우나, 찜질방</Title>
          <Sub>17개 시도에 등록된 <strong>{total.toLocaleString()}곳</strong>을 시군구별로 모았어요.</Sub>
          <Jump aria-label="시도 바로가기">
            {groups.map((g) => <a key={g.slug} href={`#${g.slug}`}>{g.name}</a>)}
          </Jump>
        </Inner>
      </Header>
      <Body>
        <Grid>
          {groups.map((g) => (
            <Card key={g.slug} id={g.slug}>
              <CardHead href={`/sauna/${g.slug}`}>
                <h2>{g.name}</h2>
                <span>{g.total.toLocaleString()}곳</span>
                <ChevronRight size={18} />
              </CardHead>
              {g.areas.length > 0 && (
                <Areas>
                  {g.areas.map((a) => (
                    <Link key={a.href} href={a.href}>{a.label}<small>{a.count}</small></Link>
                  ))}
                </Areas>
              )}
            </Card>
          ))}
        </Grid>
        <MapCta href="/map"><MapIcon size={16} />지도에서 찾기</MapCta>
      </Body>
      <Footer />
    </Page>
  );
}
