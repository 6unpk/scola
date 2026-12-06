'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { setRemember, useAuthStore } from '@/store/authStore';
import { KAKAO_STATE_KEY, kakaoRedirectUri } from '@/components/auth/KakaoButton';

export default function KakaoCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let saved: { nonce?: string; redirect?: string } = {};
    try { saved = JSON.parse(sessionStorage.getItem(KAKAO_STATE_KEY) || '{}'); sessionStorage.removeItem(KAKAO_STATE_KEY); } catch {}
    const code = params.get('code');
    if (params.get('error') || !code) { setError('카카오 로그인을 취소했거나 실패했어요.'); return; }
    if (!saved.nonce || saved.nonce !== params.get('state')) { setError('로그인 요청이 만료됐어요. 다시 시도해 주세요.'); return; }
    api.post('/api/v1/auth/kakao', { code, redirect_uri: kakaoRedirectUri() })
      .then((res) => {
        setRemember(true);
        setAuth(res.data.data.user, res.data.data.token);
        const to = saved.redirect && saved.redirect.startsWith('/') && !saved.redirect.startsWith('//') ? saved.redirect : '/';
        router.replace(to);
      })
      .catch((e) => setError(e?.response?.data?.error ?? '카카오 로그인에 실패했어요.'));
  }, [params, router, setAuth]);

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#FBF6EC', padding: 24, textAlign: 'center' }}>
      {error ? (
        <div>
          <p style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>{error}</p>
          <Link href="/login" style={{ color: '#A62121', fontWeight: 700 }}>로그인 화면으로</Link>
        </div>
      ) : (
        <p style={{ fontSize: 15, color: '#757575' }}>카카오 계정으로 로그인하는 중...</p>
      )}
    </div>
  );
}
