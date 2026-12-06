'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthShell from '@/components/auth/AuthShell';
import { Field, Foot, Form, Notice, Submit, TextLink } from '@/components/auth/AuthForm';
import api from '@/lib/api';
import { setRemember, useAuthStore } from '@/store/authStore';
import { KAKAO_STATE_KEY, kakaoRedirectUri } from '@/components/auth/KakaoButton';

type Link = { token: string; nickname: string | null };

function errorOf(e: unknown, fallback: string) {
  return (e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? fallback;
}

export default function KakaoCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<Link | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const redirectRef = useRef('/');

  const finish = (data: { user: Parameters<typeof setAuth>[0]; token: string }) => {
    setRemember(true);
    setAuth(data.user, data.token);
    router.replace(redirectRef.current);
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let saved: { nonce?: string; redirect?: string } = {};
    try { saved = JSON.parse(sessionStorage.getItem(KAKAO_STATE_KEY) || '{}'); sessionStorage.removeItem(KAKAO_STATE_KEY); } catch {}
    if (saved.redirect && saved.redirect.startsWith('/') && !saved.redirect.startsWith('//')) redirectRef.current = saved.redirect;
    const code = params.get('code');
    if (params.get('error') || !code) { setError('카카오 로그인을 취소했거나 실패했어요.'); return; }
    if (!saved.nonce || saved.nonce !== params.get('state')) { setError('로그인 요청이 만료됐어요. 다시 시도해 주세요.'); return; }
    api.post('/api/v1/auth/kakao', { code, redirect_uri: kakaoRedirectUri() })
      .then((res) => {
        const data = res.data.data;
        if (data.need_link) setLink({ token: data.link_token, nickname: data.nickname });
        else finish(data);
      })
      .catch((e) => setError(errorOf(e, '카카오 로그인에 실패했어요.')));
  }, []);

  const complete = async (body: Record<string, string>) => {
    if (!link) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.post('/api/v1/auth/kakao/complete', { link_token: link.token, ...body });
      finish(res.data.data);
    } catch (e) {
      setError(errorOf(e, '잠시 후 다시 시도해 주세요.'));
    } finally {
      setBusy(false);
    }
  };

  if (link) {
    return (
      <AuthShell title="이미 스콜라 계정이 있나요?" sub={`${link.nickname ?? '회원'}님, 카카오에서 이메일을 받지 못해 기존 계정을 찾지 못했어요. 이메일로 가입한 적이 있다면 로그인해서 카카오를 연결해 주세요.`}>
        <Form onSubmit={(e) => { e.preventDefault(); complete({ email, password }); }}>
          {error && <Notice $error>{error}</Notice>}
          <Field>
            이메일
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field>
            비밀번호
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Submit type="submit" disabled={busy}>기존 계정에 카카오 연결하기</Submit>
          <Foot><TextLink href="/forgot-password">비밀번호를 잊으셨나요?</TextLink></Foot>
          <Submit type="button" disabled={busy} onClick={() => complete({ mode: 'new' })} style={{ background: 'white', color: '#424242', border: '1.5px solid #D4D4D4' }}>
            처음이에요, 새로 가입할게요
          </Submit>
        </Form>
      </AuthShell>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#FBF6EC', padding: 24, textAlign: 'center' }}>
      {error ? (
        <div>
          <p style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>{error}</p>
          <TextLink href="/login">로그인 화면으로</TextLink>
        </div>
      ) : (
        <p style={{ fontSize: 15, color: '#757575' }}>카카오 계정으로 로그인하는 중...</p>
      )}
    </div>
  );
}
