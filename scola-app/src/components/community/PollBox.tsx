'use client';

import styled from 'styled-components';
import type { Poll } from '@/lib/community';

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 20px;
`;

const Option = styled.button<{ $mine?: boolean; $pct?: number; $done?: boolean }>`
  position: relative;
  overflow: hidden;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 14px 16px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1.5px solid ${({ $mine, theme }) => ($mine ? theme.colors.primary : theme.colors.gray200)};
  background: white;
  font-size: 15px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.dark};
  text-align: left;
  cursor: ${({ $done }) => ($done ? 'default' : 'pointer')};
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    width: ${({ $pct }) => $pct ?? 0}%;
    background: ${({ $mine, theme }) => ($mine ? theme.colors.primaryLight : theme.colors.gray100)};
    transition: width 0.5s ease;
  }
  span { position: relative; }
  &:hover { border-color: ${({ $done, $mine, theme }) => ($done && !$mine ? theme.colors.gray200 : theme.colors.primary)}; }
`;

const Total = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray500};
`;

export default function PollBox({ poll, onVote }: { poll: Poll; onVote: (option: number) => void }) {
  const done = poll.my_vote != null;
  return (
    <Wrap>
      {poll.options.map((label, i) => {
        const pct = poll.total ? Math.round((poll.counts[i] / poll.total) * 100) : 0;
        return (
          <Option key={label} $done={done} $mine={poll.my_vote === i} $pct={done ? pct : 0} disabled={done} onClick={() => onVote(i)}>
            <span>{label}</span>
            {done && <span>{pct}%</span>}
          </Option>
        );
      })}
      <Total>{done ? `${poll.total.toLocaleString()}명 참여` : '고르면 다른 사람들의 선택을 볼 수 있어요'}</Total>
    </Wrap>
  );
}
