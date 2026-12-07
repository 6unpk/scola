'use client';

import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { RiCheckboxCircleFill } from '@remixicon/react';
import Dialog, { DialogHeader, DialogTitle, DialogBody, DialogFooter } from '@/components/ui/Dialog';
import { Input, Textarea, Label, FieldGroup } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type { Place } from '@/types/place';

const TOPICS = [
  { key: 'hours', label: '영업시간', memberOnly: false },
  { key: 'price', label: '가격', memberOnly: false },
  { key: 'baths', label: '탕 종류', memberOnly: true },
  { key: 'rooms', label: '찜질방 시설', memberOnly: true },
  { key: 'temps', label: '온도', memberOnly: true },
  { key: 'facilities', label: '편의시설', memberOnly: false },
  { key: 'etc', label: '폐업, 기타', memberOnly: false },
] as const;
type Topic = (typeof TOPICS)[number]['key'];

const BATHS = ['온탕', '열탕', '냉탕', '노천탕', '탄산탕', '약탕', '쑥탕', '한약탕', '소금탕', '버블탕', '황토탕', '족욕탕'];
const ROOMS = ['불가마', '한증막', '불한증막', '숯가마', '황토방', '소금방', '얼음방', '맥반석방', '편백방', '게르마늄방'];
const FACILITIES: { key: keyof Place; label: string }[] = [
  { key: 'is_24hours', label: '24시간' },
  { key: 'has_restaurant', label: '식당, 매점' },
  { key: 'has_sleep_room', label: '수면실' },
  { key: 'has_massage', label: '마사지' },
  { key: 'has_gym', label: '헬스장' },
  { key: 'kids_facility', label: '키즈 시설' },
  { key: 'membership_available', label: '회원권' },
];
const TEMPS: { key: keyof Place; label: string }[] = [
  { key: 'sauna_temp', label: '사우나' },
  { key: 'hot_bath_temp', label: '온탕' },
  { key: 'cold_bath_temp', label: '냉탕' },
];

const Ask = styled.p`
  font-size: 15px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 12px;
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Chip = styled.button<{ $on: boolean }>`
  padding: 8px 14px;
  border-radius: 999px;
  border: 1.5px solid ${({ $on, theme }) => ($on ? theme.colors.primary : theme.colors.gray200)};
  background: ${({ $on, theme }) => ($on ? theme.colors.primary : theme.colors.white)};
  color: ${({ $on, theme }) => ($on ? '#fff' : theme.colors.gray700)};
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
`;

const Section = styled.div`
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.gray100};
`;

const SectionLabel = styled.p`
  font-size: 13px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.gray500};
  margin-bottom: 10px;
`;

const TempRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
`;

const ErrMsg = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.danger};
  margin-top: 12px;
`;

const Success = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  padding: 24px 8px;
  svg { color: ${({ theme }) => theme.colors.success}; }
  strong { font-size: 16px; color: ${({ theme }) => theme.colors.dark}; }
  span { font-size: 13.5px; line-height: 1.6; color: ${({ theme }) => theme.colors.gray500}; }
`;

interface Props {
  place: Place;
  open: boolean;
  onClose: () => void;
}

const text = (v: unknown) => (v === null || v === undefined ? '' : String(v));
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export default function SuggestionModal({ place, open, onClose }: Props) {
  const { isAuthenticated } = useAuthStore();
  const authed = isAuthenticated();

  const initial = useMemo(() => ({
    open_hours: text(place.open_hours ?? place.business_hours),
    admission_fee: text(place.admission_fee),
    sauna_temp: text(place.sauna_temp),
    hot_bath_temp: text(place.hot_bath_temp),
    cold_bath_temp: text(place.cold_bath_temp),
    bath_types: place.bath_types ?? [],
    special_rooms: place.special_rooms ?? [],
    facilities: FACILITIES.filter(({ key }) => place[key] === true).map(({ key }) => key as string),
  }), [place]);

  const [topics, setTopics] = useState<Topic[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [baths, setBaths] = useState<string[]>(initial.bath_types);
  const [rooms, setRooms] = useState<string[]>(initial.special_rooms);
  const [facilities, setFacilities] = useState<string[]>(initial.facilities);
  const [note, setNote] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    setBaths(initial.bath_types);
    setRooms(initial.special_rooms);
    setFacilities(initial.facilities);
  }, [open, initial]);

  const has = (t: Topic) => topics.includes(t);
  const field = (key: keyof typeof initial) => fields[key] ?? (initial[key] as string);
  const setField = (key: string, value: string) => setFields((f) => ({ ...f, [key]: value }));

  const buildPayload = () => {
    const p: Record<string, unknown> = {};
    const putText = (key: keyof typeof initial) => {
      const v = field(key).trim();
      if (v && v !== initial[key]) p[key] = v;
    };
    if (has('hours')) putText('open_hours');
    if (has('price')) putText('admission_fee');
    if (has('temps')) TEMPS.forEach(({ key }) => putText(key as keyof typeof initial));
    if (has('baths') && baths.length && !sameSet(baths, initial.bath_types)) p.bath_types = baths;
    if (has('rooms') && rooms.length && !sameSet(rooms, initial.special_rooms)) p.special_rooms = rooms;
    if (has('facilities')) FACILITIES.forEach(({ key }) => {
      const on = facilities.includes(key as string);
      if (on !== initial.facilities.includes(key as string)) p[key as string] = on;
    });
    return p;
  };

  const handleSubmit = async () => {
    const payload = buildPayload();
    if (Object.keys(payload).length === 0 && !note.trim()) {
      setError(topics.length ? '바뀐 내용을 입력하거나 골라주세요.' : '어떤 정보가 다른지 먼저 골라주세요.');
      return;
    }
    if (!authed && !authorName.trim()) {
      setError('닉네임을 입력해주세요.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await api.post(`/places/${place.id}/suggestions`, {
        suggestion: { payload, author_name: authed ? undefined : authorName.trim(), note: note.trim() || undefined },
      });
      setDone(true);
    } catch (e) {
      const err = e as { response?: { data?: { errors?: string[] } } };
      setError(err.response?.data?.errors?.join(', ') ?? '오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setTopics([]);
    setFields({});
    setBaths(initial.bath_types);
    setRooms(initial.special_rooms);
    setFacilities(initial.facilities);
    setNote('');
    setAuthorName('');
    setError('');
    setDone(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="520px">
      <DialogHeader>
        <DialogTitle>{done ? '제보 완료' : '정보 수정 제보'}</DialogTitle>
      </DialogHeader>

      {done ? (
        <DialogBody>
          <Success>
            <RiCheckboxCircleFill size={44} />
            <strong>제보 감사합니다!</strong>
            <span>확인 후 바로 반영할게요.</span>
          </Success>
          <DialogFooter>
            <Button variant="primary" onClick={handleClose}>닫기</Button>
          </DialogFooter>
        </DialogBody>
      ) : (
        <>
          <DialogBody>
            <Ask>{place.name}에서 어떤 정보가 다른가요?</Ask>
            <Chips>
              {TOPICS.filter(({ memberOnly }) => authed || !memberOnly).map(({ key, label }) => (
                <Chip key={key} type="button" $on={has(key)} onClick={() => setTopics((t) => (t.includes(key) ? t.filter((x) => x !== key) : [...t, key]))}>
                  {label}
                </Chip>
              ))}
            </Chips>

            {has('hours') && (
              <Section>
                <SectionLabel>영업시간</SectionLabel>
                <Input value={field('open_hours')} placeholder="예: 24시간 / 05:00 - 22:00" onChange={(e) => setField('open_hours', e.target.value)} />
              </Section>
            )}

            {has('price') && (
              <Section>
                <SectionLabel>가격</SectionLabel>
                <Input value={field('admission_fee')} placeholder="예: 대인 12,000원, 찜질복 2,000원" onChange={(e) => setField('admission_fee', e.target.value)} />
              </Section>
            )}

            {has('baths') && (
              <Section>
                <SectionLabel>있는 탕을 눌러 주세요</SectionLabel>
                <Chips>
                  {BATHS.map((b) => <Chip key={b} type="button" $on={baths.includes(b)} onClick={() => setBaths((l) => toggle(l, b))}>{b}</Chip>)}
                </Chips>
              </Section>
            )}

            {has('rooms') && (
              <Section>
                <SectionLabel>있는 찜질방을 눌러 주세요</SectionLabel>
                <Chips>
                  {ROOMS.map((r) => <Chip key={r} type="button" $on={rooms.includes(r)} onClick={() => setRooms((l) => toggle(l, r))}>{r}</Chip>)}
                </Chips>
              </Section>
            )}

            {has('temps') && (
              <Section>
                <SectionLabel>아는 온도만 적어 주세요 (°C)</SectionLabel>
                <TempRow>
                  {TEMPS.map(({ key, label }) => (
                    <FieldGroup key={key}>
                      <Label>{label}</Label>
                      <Input value={field(key as keyof typeof initial)} inputMode="numeric" placeholder="예: 90" onChange={(e) => setField(key as string, e.target.value)} />
                    </FieldGroup>
                  ))}
                </TempRow>
              </Section>
            )}

            {has('facilities') && (
              <Section>
                <SectionLabel>있는 것을 눌러 주세요</SectionLabel>
                <Chips>
                  {FACILITIES.map(({ key, label }) => (
                    <Chip key={key} type="button" $on={facilities.includes(key as string)} onClick={() => setFacilities((l) => toggle(l, key as string))}>{label}</Chip>
                  ))}
                </Chips>
              </Section>
            )}

            {(has('etc') || topics.length > 0) && (
              <Section>
                <SectionLabel>{has('etc') ? '어떤 내용인가요?' : '더 알려줄 내용 (선택)'}</SectionLabel>
                <Textarea value={note} maxLength={200} placeholder={has('etc') ? '예: 2025년 말에 폐업했어요' : '예: 남탕만 노천탕이 있어요'} onChange={(e) => setNote(e.target.value)} />
              </Section>
            )}

            {!authed && topics.length > 0 && (
              <Section>
                <SectionLabel>닉네임</SectionLabel>
                <Input value={authorName} placeholder="최대 20자" maxLength={20} onChange={(e) => setAuthorName(e.target.value)} />
              </Section>
            )}

            {error && <ErrMsg>{error}</ErrMsg>}
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose} disabled={submitting}>취소</Button>
            <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? '보내는 중...' : '제보하기'}
            </Button>
          </DialogFooter>
        </>
      )}
    </Dialog>
  );
}
