'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styled, { keyframes } from 'styled-components';
import { X } from 'lucide-react';
import api from '@/lib/api';

interface LiveEvent { round: number; title: string; winners: number; starts_at: string; ends_at: string }

const DISMISS_KEY = 'scola-event-fab-closed';
const HIDE_FOR = 3 * 24 * 60 * 60 * 1000;
const HIDDEN_ON = ['/event', '/login', '/register', '/reviews/write', '/auth'];

let cached: Promise<LiveEvent | null> | null = null;

const loadEvent = () => {
  cached ??= api.get('/api/v1/event').then((res) => {
    const event: LiveEvent | null = res.data.data;
    const now = Date.now();
    return event && now >= new Date(event.starts_at).getTime() && now <= new Date(event.ends_at).getTime() ? event : null;
  }).catch(() => null);
  return cached;
};

const useLiveEvent = () => {
  const [event, setEvent] = useState<LiveEvent | null>(null);
  useEffect(() => { loadEvent().then(setEvent); }, []);
  return event;
};

const bob = keyframes`0%,100%{transform:translateY(0) rotate(-3deg);}50%{transform:translateY(-6px) rotate(3deg);}`;
const slideIn = keyframes`from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:none;}`;

const Fab = styled.div<{ $lift: number }>`
  position: fixed;
  right: 12px;
  bottom: calc(16px + env(safe-area-inset-bottom));
  z-index: 390;
  display: flex;
  align-items: flex-end;
  animation: ${slideIn} 0.5s 0.8s both;
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    bottom: calc(${({ $lift }) => $lift}px + env(safe-area-inset-bottom));
  }
  @media (prefers-reduced-motion: reduce) { animation: none; img { animation: none; } }
`;

const FabLink = styled(Link)`
  display: flex;
  align-items: flex-end;
  img { width: 72px; height: auto; margin-left: -10px; animation: ${bob} 2.8s ease-in-out infinite; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.18)); }
`;

const Bubble = styled.span`
  margin-bottom: 26px;
  padding: 9px 14px;
  border: 2px solid #1F1A17;
  border-radius: 999px;
  background: #fff;
  color: #1F1A17;
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0,0,0,0.12);
  em { font-style: normal; color: ${({ theme }) => theme.colors.primary}; }
`;

const FabClose = styled.button`
  position: absolute;
  top: -8px;
  right: 0;
  display: flex;
  padding: 4px;
  border: none;
  border-radius: 50%;
  background: #1F1A17;
  color: #fff;
  cursor: pointer;
`;

export function EventFab() {
  const pathname = usePathname();
  const event = useLiveEvent();
  const [closed, setClosed] = useState(true);

  useEffect(() => {
    setClosed(Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < HIDE_FOR);
  }, []);

  if (!event || closed || pathname === '/' || HIDDEN_ON.some((path) => pathname.startsWith(path))) return null;

  const close = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    setClosed(true);
  };

  return (
    <Fab $lift={pathname.startsWith('/place/') ? 80 : pathname.startsWith('/map') ? 124 : 16}>
      <FabLink href="/event" aria-label={`제${event.round}회 ${event.title} 보러 가기`}>
        <Bubble>후기 쓰고 <em>이용권</em> 받기</Bubble>
        <img src="/brand/shark/bath-sm.png" alt="" />
      </FabLink>
      <FabClose type="button" aria-label="이벤트 안내 닫기" onClick={close}><X size={12} /></FabClose>
    </Fab>
  );
}

const StripWrap = styled.section`
  padding: 20px 20px 0;
  background: ${({ theme }) => theme.colors.white};
`;

const Strip = styled(Link)`
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  max-width: 1100px;
  margin: 0 auto;
  padding: 14px 18px 14px 8px;
  border-radius: 16px;
  background: #FBF6EC;
  color: #1F1A17;
  overflow: hidden;
  word-break: keep-all;
  img { width: 96px; height: auto; flex-shrink: 0; animation: ${bob} 2.8s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) { img { animation: none; } }
`;

const StripText = styled.div`
  flex: 1;
  min-width: 0;
  small { display: block; font-size: 12px; font-weight: 800; color: ${({ theme }) => theme.colors.primary}; }
  strong { display: block; margin-top: 2px; font-size: 17px; font-weight: 900; line-height: 1.35; }
  span { display: block; margin-top: 4px; font-size: 13px; color: #5C524A; }
`;

const StripGo = styled.span`
  flex-shrink: 0;
  padding: 9px 14px;
  border-radius: 999px;
  background: #1F1A17;
  color: #fff;
  font-size: 13px;
  font-weight: 800;
  @media (max-width: 420px) { display: none; }
`;

export function EventStrip() {
  const event = useLiveEvent();
  if (!event) return null;
  const end = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric' }).format(new Date(event.ends_at));

  return (
    <StripWrap>
      <Strip href="/event">
        <img src="/brand/shark/bath-sm.png" alt="" />
        <StripText>
          <small>제{event.round}회 {event.title}</small>
          <strong>다녀온 후기 쓰고 사우나 이용권 받기</strong>
          <span>{end}까지, 점수 높은 {event.winners}명에게 드려요</span>
        </StripText>
        <StripGo>자세히</StripGo>
      </Strip>
    </StripWrap>
  );
}
