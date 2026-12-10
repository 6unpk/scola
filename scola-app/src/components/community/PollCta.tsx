'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { X } from 'lucide-react';
import { fetchLatestPoll, vote, type CommunityPost } from '@/lib/community';

const Bar = styled.div<{ $show: boolean }>`
  position: fixed;
  left: 50%;
  bottom: 16px;
  z-index: 50;
  width: min(480px, calc(100% - 24px));
  padding: 16px 18px 14px;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.dark};
  color: white;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
  transform: translate(-50%, ${({ $show }) => ($show ? '0' : 'calc(100% + 32px)')});
  transition: transform 0.35s ease;
`;

const Question = styled.p`
  padding-right: 28px;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.4;
`;

const Close = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  padding: 4px;
  color: rgba(255, 255, 255, 0.6);
`;

const Options = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
`;

const Chip = styled.button`
  padding: 8px 14px;
  border-radius: ${({ theme }) => theme.radius.full};
  border: 1.5px solid rgba(255, 255, 255, 0.3);
  color: white;
  font-size: 14px;
  font-weight: 700;
  &:hover { background: ${({ theme }) => theme.colors.primary}; border-color: ${({ theme }) => theme.colors.primary}; }
`;

const Hint = styled.p`
  margin-top: 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.55);
`;

export default function PollCta() {
  const router = useRouter();
  const [poll, setPoll] = useState<CommunityPost | null>(null);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchLatestPoll()
      .then((p) => {
        if (p?.poll && p.poll.my_vote == null && !localStorage.getItem(`poll-cta-closed-${p.id}`)) setPoll(p);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!poll) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max > 0 && scrollY / max > 0.35) setShow(true);
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, [poll]);

  if (!poll?.poll) return null;

  const close = () => {
    localStorage.setItem(`poll-cta-closed-${poll.id}`, '1');
    setShow(false);
  };

  const pick = async (option: number) => {
    if (busy) return;
    setBusy(true);
    try {
      await vote(poll.id, option);
    } finally {
      router.push(`/reviews/${poll.id}`);
    }
  };

  return (
    <Bar $show={show} aria-hidden={!show}>
      <Close onClick={close} aria-label="닫기"><X size={18} /></Close>
      <Question>{poll.body}</Question>
      <Options>
        {poll.poll.options.map((label, i) => <Chip key={label} onClick={() => pick(i)} disabled={busy}>{label}</Chip>)}
      </Options>
      <Hint>고르면 다른 사람들의 선택을 볼 수 있어요</Hint>
    </Bar>
  );
}
