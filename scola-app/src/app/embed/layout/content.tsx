'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type { PlaceLayout } from '@/lib/layout';

const LayoutViewer = dynamic(() => import('@/components/place/LayoutViewer'), { ssr: false });

const ALLOWED = [process.env.NEXT_PUBLIC_API_URL, 'https://api.scola.kr', 'http://localhost:3000']
  .filter(Boolean)
  .map((u) => new URL(u as string).origin);

export default function EmbedLayout() {
  const [state, setState] = useState<{ layout: PlaceLayout; floor: number } | null>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!ALLOWED.includes(e.origin) || e.data?.type !== 'scola-layout' || !Array.isArray(e.data.layout?.floors)) return;
      setState({ layout: e.data.layout, floor: Number(e.data.floor) || 0 });
    };
    window.addEventListener('message', onMessage);
    window.parent?.postMessage({ type: 'scola-layout-ready' }, '*');
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (!state) return <div style={{ height: '100vh', display: 'grid', placeItems: 'center', color: '#999', background: '#FBF6EC' }}>배치도를 기다리는 중...</div>;
  return (
    <div style={{ height: '100vh', background: '#FBF6EC' }}>
      <LayoutViewer wheelZoom layout={state.layout} floor={state.floor} height={typeof window !== 'undefined' ? window.innerHeight : 440} />
    </div>
  );
}
