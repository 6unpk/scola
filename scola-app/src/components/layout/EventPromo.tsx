'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styled, { keyframes } from 'styled-components';
import { ChevronRight, X } from 'lucide-react';
import api from '@/lib/api';
import { track } from './AppBanner';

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
      <FabLink href="/event" onClick={() => track('event_fab_click', pathname)} aria-label={`${event.title} 보러 가기`}>
        <Bubble>후기 1개만 써도 사우나가 <em>무료!</em></Bubble>
        <img src="/brand/shark/bath-sm.webp" alt="" />
      </FabLink>
      <FabClose type="button" aria-label="이벤트 안내 닫기" onClick={close}><X size={12} /></FabClose>
    </Fab>
  );
}

const Strip = styled(Link)`
  position: relative;
  display: block;
  background: #FBF6EC;
  color: #1F1A17;
  overflow: hidden;
  word-break: keep-all;
  img { position: absolute; right: 16px; bottom: -22px; width: 112px; height: auto; animation: ${bob} 2.8s ease-in-out infinite; }
  @media (min-width: ${({ theme }) => theme.breakpoints.md}) { img { right: max(40px, calc(50% - 560px)); bottom: -26px; width: 124px; } }
  @media (prefers-reduced-motion: reduce) { img { animation: none; } }
`;

const StripText = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 132px 20px 20px;
  @media (min-width: ${({ theme }) => theme.breakpoints.md}) { padding: 30px 160px 30px 20px; strong { font-size: 20px; } }
  strong { display: flex; align-items: center; gap: 2px; font-size: 16px; white-space: nowrap; font-weight: 900; line-height: 1.35; }
  span { display: block; margin-top: 4px; font-size: 13px; font-weight: 600; color: #5C524A; }
  em { font-style: normal; font-weight: 800; color: ${({ theme }) => theme.colors.primary}; }
`;

export function EventStrip() {
  const event = useLiveEvent();
  if (!event) return null;
  const end = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric' }).format(new Date(event.ends_at));

  return (
    <Strip href="/event" onClick={() => track('event_strip_click', '/')}>
      <StripText>
        <strong>후기 1개만 써도 사우나가 무료! <ChevronRight size={20} strokeWidth={3} /></strong>
        <span><em>{end}까지</em>, 20자 후기면 참여돼요</span>
      </StripText>
      <img src="/brand/shark/bath-sm.webp" alt="" />
    </Strip>
  );
}
