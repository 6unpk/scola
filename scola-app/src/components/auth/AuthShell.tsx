'use client';

import styled from 'styled-components';
import { Bookmark, Box, MessageCircle } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';

const Page = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.gray50};
`;

const Body = styled.main`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) { padding: 0 0 32px; align-items: stretch; }
`;

const Card = styled.div`
  width: 100%;
  max-width: 940px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: white;
  border: 1px solid ${({ theme }) => theme.colors.gray100};
  border-radius: 24px;
  overflow: hidden;
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
    border: none;
    border-radius: 0;
  }
`;

const Brand = styled.section`
  position: relative;
  overflow: hidden;
  padding: 44px 40px;
  min-height: 560px;
  background: #0D0D0D;
  color: white;
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at 15% 20%, rgba(166, 33, 33, 0.55), transparent 60%);
  }
  > * { position: relative; }
  h2 {
    font-family: var(--font-bagel-fat-one), sans-serif;
    font-weight: 400;
    font-size: 34px;
    line-height: 1.25;
    em { font-style: normal; color: #E0453F; }
  }
  ul { margin-top: 28px; display: flex; flex-direction: column; gap: 14px; }
  li { display: flex; align-items: center; gap: 10px; font-size: 15px; color: rgba(255, 255, 255, 0.85); }
  li svg { flex-shrink: 0; padding: 6px; width: 30px; height: 30px; border-radius: 10px; background: rgba(255, 255, 255, 0.1); color: #F2A65A; }
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    min-height: 0;
    padding: 28px 20px 26px;
    h2 { font-size: 24px; padding-right: 110px; }
    ul { display: none; }
  }
`;

const Shark = styled.img`
  position: absolute !important;
  right: 24px;
  bottom: -24px;
  width: 210px;
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) { width: 104px; right: 14px; bottom: -14px; }
`;

const Sticker = styled.img<{ $x: string; $y: string; $r: number; $w: number }>`
  position: absolute !important;
  left: ${({ $x }) => $x};
  top: ${({ $y }) => $y};
  width: ${({ $w }) => $w}px;
  transform: rotate(${({ $r }) => $r}deg);
  opacity: 0.95;
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) { display: none; }
`;

const FormSide = styled.section`
  padding: 48px 44px;
  word-break: keep-all;
  display: flex;
  flex-direction: column;
  justify-content: center;
  h1 { font-size: 26px; font-weight: 800; color: ${({ theme }) => theme.colors.dark}; }
  > p { margin-top: 6px; margin-bottom: 26px; font-size: 14px; color: ${({ theme }) => theme.colors.gray500}; }
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) { padding: 28px 20px 0; }
`;

export default function AuthShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <Page>
      <Navbar />
      <Body>
        <Card>
          <Brand>
            <h2>오늘 갈 사우나,<br /><em>스콜라</em>에서 찾아요</h2>
            <ul>
              <li><Bookmark />마음에 드는 곳을 저장하고 모아 보기</li>
              <li><MessageCircle />다녀온 이야기 남기고 댓글로 묻기</li>
              <li><Box />탕, 사우나 배치를 3D로 미리 보기</li>
            </ul>
            <Sticker src="/brand/towel.png" alt="" $x="58%" $y="46%" $r={-10} $w={74} />
            <Sticker src="/brand/milk.png" alt="" $x="10%" $y="74%" $r={8} $w={54} />
            <Sticker src="/brand/egg.png" alt="" $x="34%" $y="82%" $r={-6} $w={50} />
            <Shark src="/brand/shark.png" alt="" />
          </Brand>
          <FormSide>
            <h1>{title}</h1>
            <p>{sub}</p>
            {children}
          </FormSide>
        </Card>
      </Body>
    </Page>
  );
}
