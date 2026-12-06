'use client';

import Link from 'next/link';
import styled from 'styled-components';

const KEY = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
export const KAKAO_STATE_KEY = 'scola-kakao-state';

const Btn = styled.button`
  width: 100%;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 12px;
  background: #FEE500;
  color: rgba(0, 0, 0, 0.85);
  font-size: 15px;
  font-weight: 700;
  &:hover { filter: brightness(0.97); }
`;

const Agree = styled.p`
  margin-top: 8px;
  font-size: 11.5px;
  line-height: 1.5;
  text-align: center;
  color: ${({ theme }) => theme.colors.gray500};
  a { text-decoration: underline; }
`;

const Or = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0 18px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.gray400};
  &::before, &::after { content: ''; flex: 1; height: 1px; background: ${({ theme }) => theme.colors.gray200}; }
`;

export function kakaoRedirectUri() {
  return `${window.location.origin}/auth/kakao/callback`;
}

export default function KakaoButton({ redirect, label = '카카오로 시작하기' }: { redirect: string; label?: string }) {
  if (!KEY) return null;
  const start = () => {
    const nonce = crypto.randomUUID();
    try { sessionStorage.setItem(KAKAO_STATE_KEY, JSON.stringify({ nonce, redirect })); } catch {}
    const params = new URLSearchParams({ client_id: KEY, redirect_uri: kakaoRedirectUri(), response_type: 'code', state: nonce });
    window.location.href = `https://kauth.kakao.com/oauth/authorize?${params}`;
  };
  return (
    <>
      <Btn type="button" onClick={start}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M12 3C6.48 3 2 6.58 2 11c0 2.86 1.88 5.37 4.7 6.78-.2.73-.74 2.66-.85 3.07-.13.51.19.5.39.37.16-.1 2.55-1.73 3.58-2.43.71.1 1.44.16 2.18.16 5.52 0 10-3.58 10-8s-4.48-8-10-8z" /></svg>
        {label}
      </Btn>
      <Agree>카카오로 시작하면 <Link href="/terms">이용약관</Link>과 <Link href="/privacy">개인정보처리방침</Link>에 동의하게 됩니다.</Agree>
      <Or>또는 이메일로</Or>
    </>
  );
}
