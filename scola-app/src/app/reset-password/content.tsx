'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthShell from '@/components/auth/AuthShell';
import { Field, Foot, Form, Notice, Submit, TextLink } from '@/components/auth/AuthForm';
import api from '@/lib/api';
import { setRemember, useAuthStore } from '@/store/authStore';

export default function ResetPassword() {
  const router = useRouter();
  const token = useSearchParams().get('token') ?? '';
  const setAuth = useAuthStore((s) => s.setAuth);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(token ? null : '링크가 올바르지 않아요. 비밀번호 찾기를 다시 해 주세요.');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError('비밀번호는 6자 이상이어야 해요.');
    if (password !== confirm) return setError('두 비밀번호가 서로 달라요.');
    setSaving(true);
    setError(null);
    try {
      const res = await api.post('/api/v1/password/reset', { token, password, password_confirmation: confirm });
      setRemember(true);
      setAuth(res.data.data.user, res.data.data.token);
      router.replace('/');
    } catch (err) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? '잠시 후 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthShell title="새 비밀번호 설정" sub="새 비밀번호를 정하면 바로 로그인돼요.">
      <Form onSubmit={submit}>
        {error && <Notice $error>{error}</Notice>}
        <Field>
          새 비밀번호
          <input type="password" required autoComplete="new-password" placeholder="6자 이상" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Field>
          새 비밀번호 확인
          <input type="password" required autoComplete="new-password" placeholder="한 번 더 입력" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        <Submit type="submit" disabled={saving || !token}>{saving ? '저장 중...' : '비밀번호 바꾸고 로그인'}</Submit>
        <Foot><TextLink href="/forgot-password">비밀번호 찾기 다시 하기</TextLink></Foot>
      </Form>
    </AuthShell>
  );
}
