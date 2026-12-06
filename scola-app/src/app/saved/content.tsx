'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Heart } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import PlaceCardItem from '@/components/place/PlaceCardItem';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type { Place } from '@/types/place';

const Page = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.gray50};
`;

const Header = styled.header`
  background: ${({ theme }) => theme.colors.dark};
  padding: 36px 16px 28px;
  > div { max-width: 1100px; margin: 0 auto; }
  h1 { display: flex; align-items: center; gap: 10px; font-size: 28px; font-weight: 900; color: white; }
  h1 svg { color: ${({ theme }) => theme.colors.primary}; }
  p { margin-top: 6px; font-size: 14px; color: rgba(255, 255, 255, 0.6); }
`;

const Body = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px 16px 64px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) { grid-template-columns: minmax(0, 1fr); }
`;

const Item = styled.div`
  position: relative;
  min-width: 0;
  > a { display: block; height: 100%; }
`;

const Unsave = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  color: ${({ theme }) => theme.colors.primary};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
`;

const Empty = styled.div`
  text-align: center;
  padding: 72px 16px;
  color: ${({ theme }) => theme.colors.gray500};
  font-size: 14px;
  strong { display: block; margin-bottom: 8px; font-size: 17px; color: ${({ theme }) => theme.colors.dark}; }
  a { display: inline-block; margin-top: 18px; padding: 11px 20px; border-radius: 999px; background: ${({ theme }) => theme.colors.primary}; color: white; font-weight: 700; }
`;

export default function SavedPlaces() {
  const router = useRouter();
  const [places, setPlaces] = useState<Place[] | null>(null);

  useEffect(() => {
    if (!useAuthStore.getState().token) {
      router.replace('/login?redirect=/saved');
      return;
    }
    api.get('/api/v1/me/bookmarks').then((res) => setPlaces(res.data.data)).catch(() => setPlaces([]));
  }, [router]);

  const unsave = async (id: number) => {
    setPlaces((cur) => (cur ?? []).filter((p) => p.id !== id));
    await api.delete(`/api/v1/me/bookmarks/${id}`).catch(() => {});
  };

  return (
    <Page>
      <Navbar />
      <Header>
        <div>
          <h1><Heart size={26} fill="currentColor" />저장한 곳</h1>
          <p>{places ? `${places.length}곳을 저장했어요` : '불러오는 중...'}</p>
        </div>
      </Header>
      <Body>
        {places && places.length === 0 ? (
          <Empty>
            <strong>아직 저장한 곳이 없어요</strong>
            장소 페이지의 저장하기를 누르면 여기에 모여요.
            <br />
            <Link href="/search">장소 찾아보기</Link>
          </Empty>
        ) : (
          <Grid>
            {(places ?? []).map((p) => (
              <Item key={p.id}>
                <Link href={`/place/${p.id}`}><PlaceCardItem place={p} onClick={() => {}} /></Link>
                <Unsave type="button" aria-label={`${p.name} 저장 해제`} onClick={() => unsave(p.id)}>
                  <Heart size={18} fill="currentColor" />
                </Unsave>
              </Item>
            ))}
          </Grid>
        )}
      </Body>
      <Footer />
    </Page>
  );
}
