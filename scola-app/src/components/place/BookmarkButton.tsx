'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { RiHeart3Line, RiHeart3Fill } from '@remixicon/react';
import api from '@/lib/api';

const Btn = styled.button<{ $on: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: ${({ $on, theme }) => ($on ? theme.colors.primary : 'rgba(0,0,0,0.45)')};
  border: 1.5px solid ${({ $on, theme }) => ($on ? theme.colors.primary : 'rgba(255,255,255,0.25)')};
  border-radius: ${({ theme }) => theme.radius.full};
  color: white;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  backdrop-filter: blur(8px);
  flex-shrink: 0;
  &:disabled { cursor: default; }
`;

export default function BookmarkButton({ placeId, loggedIn, initial }: { placeId: number; loggedIn: boolean; initial: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => setOn(initial), [initial]);

  const onClick = async () => {
    if (!loggedIn) {
      router.push(`/login?redirect=/place/${placeId}`);
      return;
    }
    const next = !on;
    setOn(next);
    setBusy(true);
    try {
      if (next) await api.put(`/api/v1/me/bookmarks/${placeId}`);
      else await api.delete(`/api/v1/me/bookmarks/${placeId}`);
    } catch {
      setOn(!next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Btn $on={on} onClick={onClick} disabled={busy} aria-pressed={on}>
      {on ? <><RiHeart3Fill size={14} /> 저장됨</> : <><RiHeart3Line size={14} /> 저장하기</>}
    </Btn>
  );
}
