'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';
import { X } from 'lucide-react';
import api from '@/lib/api';

const APP_URL = 'https://apps.apple.com/kr/app/id6845689761';
const DISMISS_KEY = 'scola-app-banner-closed';
const HIDE_FOR = 7 * 24 * 60 * 60 * 1000;
const INSTALL_KEY = 'scola-app-install-sent';

export const track = (kind: string, path?: string) => api.post('/app_events', { kind, path }).catch(() => {});

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px 10px 8px;
  background: ${({ theme }) => theme.colors.white};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};
`;

const Close = styled.button`
  display: flex;
  padding: 4px;
  color: ${({ theme }) => theme.colors.gray400};
`;

const Icon = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 9px;
  flex-shrink: 0;
`;

const Text = styled.div`
  flex: 1;
  min-width: 0;
  strong { display: block; font-size: 14px; font-weight: 700; color: ${({ theme }) => theme.colors.dark}; }
  span { display: block; font-size: 12px; color: ${({ theme }) => theme.colors.gray500}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
`;

const Get = styled.a`
  flex-shrink: 0;
  padding: 7px 16px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  font-size: 13px;
  font-weight: 700;
`;

export default function AppBanner() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const closedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (/ScolaApp/.test(ua) && !localStorage.getItem(INSTALL_KEY)) {
      localStorage.setItem(INSTALL_KEY, '1');
      track('app_install');
    }
    setShow(/iPhone|iPod/.test(ua) && !/ScolaApp/.test(ua) && Date.now() - closedAt > HIDE_FOR);
  }, []);

  if (!show || pathname.startsWith('/map')) return null;

  const close = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    setShow(false);
  };

  return (
    <Bar>
      <Close type="button" aria-label="닫기" onClick={close}><X size={16} /></Close>
      <Icon src="/app-icon.png" alt="" />
      <Text>
        <strong>스콜라 앱</strong>
        <span>내 주변 사우나, 앱에서 더 빠르게</span>
      </Text>
      <Get href={APP_URL} target="_blank" rel="noopener" onClick={() => track('banner_click', pathname)}>받기</Get>
    </Bar>
  );
}
