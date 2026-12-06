'use client';

import { useState } from 'react';
import AuthShell from '@/components/auth/AuthShell';
import { Field, Foot, Form, Notice, Submit, TextLink } from '@/components/auth/AuthForm';
import api from '@/lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setResult(null);
    try {
      const res = await api.post('/api/v1/password/forgot', { email });
      setResult({ ok: true, text: res.data.message });
    } catch (err) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setResult({ ok: false, text: msg ?? '잠시 후 다시 시도해 주세요.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthShell title="비밀번호 찾기" sub="가입한 이메일을 입력하면 비밀번호를 다시 정하는 링크를 보내 드려요.">
      <Form onSubmit={submit}>
        {result && <Notice $error={!result.ok}>{result.text}</Notice>}
        <Field>
          이메일
          <input type="email" required autoComplete="email" placeholder="example@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Submit type="submit" disabled={sending}>{sending ? '보내는 중...' : '재설정 메일 받기'}</Submit>
        <Foot>카카오로 가입했다면 <TextLink href="/login">카카오로 로그인</TextLink>해 주세요.</Foot>
        <Foot><TextLink href="/login">로그인으로 돌아가기</TextLink></Foot>
      </Form>
    </AuthShell>
  );
}
