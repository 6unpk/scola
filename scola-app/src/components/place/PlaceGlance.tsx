'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Baby, BedDouble, Car, Check, ChevronDown, Clock, Dumbbell, Hand, Users, Utensils, type LucideIcon } from 'lucide-react';
import api from '@/lib/api';
import { voterHeader } from '@/lib/community';
import type { Place } from '@/types/place';

const FACTS: [keyof Place, string, LucideIcon][] = [
  ['is_24hours', '24시간 운영', Clock],
  ['has_sleep_room', '수면실', BedDouble],
  ['has_restaurant', '식당/매점', Utensils],
  ['has_massage', '세신/마사지', Hand],
  ['has_gym', '헬스장', Dumbbell],
  ['kids_facility', '키즈 시설', Baby],
  ['parking', '주차', Car],
];

const QUESTIONS: { key: string; label: string; options: string[] }[] = [
  { key: 'sauna_heat', label: '사우나 열기', options: ['뜨거워요', '적당해요', '약해요'] },
  { key: 'cold_bath', label: '냉탕 온도', options: ['차가워요', '적당해요', '미지근해요'] },
  { key: 'sleep', label: '잠자기', options: ['잘 수 있어요', '잠깐 쉴 만해요', '어려워요'] },
  { key: 'solo', label: '혼자 가기', options: ['편해요', '보통이에요', '눈치 보여요'] },
];

type Summary = Record<string, { counts: number[]; my: number | null }>;

const Facts = styled.div`display:flex;flex-wrap:wrap;gap:8px;`;
const Fact = styled.span`
  display:inline-flex;align-items:center;gap:6px;padding:7px 12px;font-size:13px;font-weight:800;
  border-radius:${({ theme }) => theme.radius.full};background:${({ theme }) => theme.colors.primaryLight};color:${({ theme }) => theme.colors.primaryDark};
  svg{color:${({ theme }) => theme.colors.primary};}
`;
const Tops = styled.div`
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:14px;
`;
const Top = styled.div`
  padding:12px 14px;border-radius:${({ theme }) => theme.radius.md};background:${({ theme }) => theme.colors.gray50};
  span{display:block;font-size:12px;font-weight:700;color:${({ theme }) => theme.colors.gray500};}
  strong{display:block;margin-top:2px;font-size:16px;font-weight:900;color:${({ theme }) => theme.colors.dark};word-break:keep-all;}
  small{font-size:12px;font-weight:600;color:${({ theme }) => theme.colors.gray500};}
`;
const Toggle = styled.button<{ $open: boolean }>`
  display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:14px;padding:13px 16px;cursor:pointer;
  font-size:14px;font-weight:800;color:${({ theme }) => theme.colors.white};background:${({ theme }) => theme.colors.dark};
  border:none;border-radius:${({ theme }) => theme.radius.md};
  svg{transition:transform .2s;transform:rotate(${({ $open }) => ($open ? 180 : 0)}deg);}
`;
const Panel = styled.div`margin-top:16px;`;
const Row = styled.div`& + &{margin-top:16px;}`;
const Label = styled.div`font-size:13px;font-weight:800;color:${({ theme }) => theme.colors.dark};margin-bottom:6px;`;
const Options = styled.div`display:flex;flex-direction:column;gap:6px;`;
const Option = styled.button<{ $mine: boolean; $pct: number }>`
  position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:8px;
  width:100%;padding:11px 14px;cursor:pointer;font-size:14px;font-weight:700;text-align:left;
  border-radius:${({ theme }) => theme.radius.md};background:${({ theme }) => theme.colors.white};
  border:1.5px solid ${({ theme, $mine }) => ($mine ? theme.colors.primary : theme.colors.gray200)};
  color:${({ theme, $mine }) => ($mine ? theme.colors.primary : theme.colors.gray800)};
  &::before{content:'';position:absolute;inset:0 auto 0 0;width:${({ $pct }) => $pct}%;background:${({ theme }) => theme.colors.primaryLight};transition:width .3s;}
  &:hover{border-color:${({ theme }) => theme.colors.primary};}
  span{position:relative;display:inline-flex;align-items:center;gap:6px;}
  small{position:relative;font-size:12px;font-weight:700;color:${({ theme }) => theme.colors.gray500};}
`;

export default function PlaceGlance({ place }: { place: Place }) {
  const [summary, setSummary] = useState<Summary>({});
  const [open, setOpen] = useState(false);
  useEffect(() => {
    api.get(`/places/${place.id}/checks`, { headers: voterHeader() }).then((res) => setSummary(res.data.data)).catch(() => {});
  }, [place.id]);

  const answer = (question: string, option: number) => {
    api.post(`/places/${place.id}/checks`, { question, option }, { headers: voterHeader() })
      .then((res) => setSummary(res.data.data))
      .catch(() => {});
  };

  const facts: [string, LucideIcon][] = [
    ...(place.gender_type ? [[place.gender_type, Users] as [string, LucideIcon]] : []),
    ...FACTS.filter(([key]) => place[key]).map(([, label, icon]) => [label, icon] as [string, LucideIcon]),
  ];
  const tops = QUESTIONS.flatMap((q) => {
    const counts = summary[q.key]?.counts ?? [];
    const max = Math.max(0, ...counts);
    return max > 0 ? [{ label: q.label, answer: q.options[counts.indexOf(max)], count: max }] : [];
  });

  return (
    <>
      {facts.length > 0 && (
        <Facts>{facts.map(([label, Icon]) => <Fact key={label}><Icon size={15} />{label}</Fact>)}</Facts>
      )}
      {tops.length > 0 && (
        <Tops>
          {tops.map((t) => (
            <Top key={t.label}><span>{t.label}</span><strong>{t.answer}</strong><small>{t.count}명</small></Top>
          ))}
        </Tops>
      )}
      <Toggle type="button" $open={open} aria-expanded={open} onClick={() => setOpen(!open)}>
        다녀오셨나요? 알려주기
        <ChevronDown size={18} />
      </Toggle>
      {open && (
        <Panel>
          {QUESTIONS.map((q) => {
            const s = summary[q.key];
            const total = s ? s.counts.reduce((a, b) => a + b, 0) : 0;
            return (
              <Row key={q.key}>
                <Label>{q.label}</Label>
                <Options>
                  {q.options.map((label, i) => (
                    <Option key={label} type="button" $mine={s?.my === i} $pct={total ? (s.counts[i] / total) * 100 : 0} onClick={() => answer(q.key, i)}>
                      <span>{s?.my === i && <Check size={15} />}{label}</span>
                      {total > 0 && <small>{s.counts[i]}명</small>}
                    </Option>
                  ))}
                </Options>
              </Row>
            );
          })}
        </Panel>
      )}
    </>
  );
}
