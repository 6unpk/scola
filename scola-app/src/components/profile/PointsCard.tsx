'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import api from '@/lib/api';
import LevelBadge from '@/components/ui/LevelBadge';

interface PointsData {
  points: number;
  level: number;
  name: string;
  next_at: number | null;
  current_min: number;
  levels: { level: number; name: string; min: number }[];
  rules: { kind: string; label: string; points: number; daily: number | null; daily_points: number | null }[];
  history: { kind: string; label: string; points: number; created_at: string }[];
}

const Card = styled.section`
  background: white;
  border: 1px solid ${({ theme }) => theme.colors.gray100};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 20px;
`;

const Top = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  h2 { font-size: 18px; font-weight: 900; display: flex; align-items: center; gap: 8px; }
  b { font-size: 26px; font-weight: 900; color: ${({ theme }) => theme.colors.primary}; }
  small { font-size: 13px; color: ${({ theme }) => theme.colors.gray500}; margin-left: 2px; }
`;

const Bar = styled.div<{ $p: number }>`
  margin-top: 14px;
  height: 10px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.gray100};
  overflow: hidden;
  &::after {
    content: '';
    display: block;
    height: 100%;
    width: ${({ $p }) => $p}%;
    border-radius: 999px;
    background: linear-gradient(90deg, #F2A65A, #A62121);
  }
`;

const Hint = styled.p`
  margin-top: 8px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray600};
`;

const Toggle = styled.button`
  margin-top: 14px;
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.gray600};
  text-decoration: underline;
`;

const Cols = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 14px;
  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) { grid-template-columns: 1fr; }
  h3 { font-size: 13px; font-weight: 800; margin-bottom: 8px; }
  li { display: flex; justify-content: space-between; gap: 8px; padding: 6px 0; font-size: 13px; border-bottom: 1px solid ${({ theme }) => theme.colors.gray100}; }
  li span:last-child { color: ${({ theme }) => theme.colors.gray500}; white-space: nowrap; }
  li.plus span:last-child { color: ${({ theme }) => theme.colors.primary}; font-weight: 700; }
  p { font-size: 13px; color: ${({ theme }) => theme.colors.gray500}; }
`;

export default function PointsCard() {
  const [data, setData] = useState<PointsData | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => { api.get('/api/v1/me/points').then((r) => setData(r.data.data)).catch(() => {}); }, []);
  if (!data) return null;

  const progress = data.next_at ? ((data.points - data.current_min) / (data.next_at - data.current_min)) * 100 : 100;
  const nextName = data.levels.find((l) => l.level === data.level + 1)?.name;

  return (
    <Card>
      <Top>
        <h2>내 등급 <LevelBadge level={data.level} withName /></h2>
        <div><b>{data.points.toLocaleString()}</b><small>P</small></div>
      </Top>
      <Bar $p={Math.min(100, Math.max(3, progress))} />
      <Hint>{data.next_at ? `${(data.next_at - data.points).toLocaleString()}P 더 모으면 ${nextName}` : '가장 높은 등급이에요'}</Hint>
      <Toggle type="button" onClick={() => setOpen((v) => !v)}>{open ? '접기' : '포인트 모으는 법과 내역 보기'}</Toggle>
      {open && (
        <Cols>
          <div>
            <h3>포인트 모으는 법</h3>
            <ul>
              {data.rules.map((r) => (
                <li key={r.kind}>
                  <span>{r.label}</span>
                  <span>+{r.points}P{r.daily ? ` (하루 ${r.daily}번)` : ''}{r.daily_points ? ` (하루 ${r.daily_points}P까지)` : ''}</span>
                </li>
              ))}
            </ul>
            <h3 style={{ marginTop: 14 }}>등급</h3>
            <ul>{data.levels.map((l) => <li key={l.level}><span>Lv.{l.level} {l.name}</span><span>{l.min.toLocaleString()}P</span></li>)}</ul>
          </div>
          <div>
            <h3>최근 내역</h3>
            {data.history.length === 0 ? <p>아직 모은 포인트가 없어요. 다녀온 곳 이야기를 남겨 보세요.</p> : (
              <ul>
                {data.history.map((h, i) => (
                  <li key={i} className="plus"><span>{h.label}</span><span>+{h.points}P</span></li>
                ))}
              </ul>
            )}
          </div>
        </Cols>
      )}
    </Card>
  );
}
