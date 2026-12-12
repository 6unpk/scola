'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';

const Btn = styled.button`
  width: 100%;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 10px;
  border-radius: 12px;
  background: #000;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
`;

type AppWindow = Window & { ReactNativeWebView?: { postMessage: (msg: string) => void } };

export default function AppleButton() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(/ScolaApp/.test(navigator.userAgent) && /iPhone|iPad/.test(navigator.userAgent) && !!(window as AppWindow).ReactNativeWebView);
  }, []);
  if (!show) return null;
  return (
    <Btn type="button" onClick={() => (window as AppWindow).ReactNativeWebView?.postMessage(JSON.stringify({ type: 'apple' }))}>
      <svg width="16" height="19" viewBox="0 0 814 1000" aria-hidden="true"><path fill="#fff" d="M788 341c-6 4-108 62-108 190 0 149 131 201 135 203-1 3-21 72-69 142-43 62-88 124-156 124s-86-40-165-40c-77 0-104 41-166 41s-106-57-156-127C45 792 0 667 0 548c0-191 124-292 246-292 65 0 119 43 160 43 39 0 100-45 174-45 28 0 129 2 196 87zM554 159c31-37 53-88 53-139 0-7-1-14-2-20-50 2-110 34-146 76-28 32-55 83-55 135 0 8 1 16 2 18 3 1 8 1 13 1 45 0 102-30 135-71z" /></svg>
      Apple로 계속하기
    </Btn>
  );
}
