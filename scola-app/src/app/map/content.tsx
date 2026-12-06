'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, MapPin, Navigation, Phone, Share2, Sparkles, Tag, ExternalLink } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import PlacesMap, { CATEGORY_META, type MapView } from '@/components/map/PlacesMap';
import { useNaverMaps } from '@/components/map/useNaverMaps';
import { REGIONS } from '@/data/regions';
import api from '@/lib/api';
import { sharePlace } from '@/lib/share';
import type { PlaceMarker } from '@/types/place';
import {
  ActionBtn, Actions, BackBtn, Badge, Badges, Chip, ChipDot, ChipRow, Controls, Detail, DetailBody, Handle, Hint,
  InfoRow, Item, ItemText, ListHead, MapArea, MapBody, MapFallback, Meta, PageWrap, PanelTitle, Photo, RegionLink,
  RegionLinks, SearchInput, SectionLabel, Sheet, SheetScroll, SortTabs,
} from './styles';

const FILTER_KEY = 'scola:map:filters';
const LIST_LIMIT = 50;
const PRICE = /\d[\d,]*\s*원/;
const PRICE_SKIP = /키워드|쿠폰|알림|SALE|공동구매|회원권|\d+매/;

interface PlaceInfo {
  id: number;
  naver_place_id: string | null;
  name: string;
  phone: string | null;
  thumbnail: string | null;
  road_address: string | null;
  address: string | null;
  is_24hours: boolean | null;
  price_info: string[] | null;
  visitor_review_count: number | null;
  rating: number | string | null;
  app_category: string[];
  place_profile: { highlights?: string[]; summary?: string } | null;
}

function categoryOf(p: { app_category?: string[] | null }) {
  return CATEGORY_META.find((c) => p.app_category?.includes(c.value));
}

function town(addr: string | null | undefined) {
  return (addr ?? '').split(' ').slice(1, 3).join(' ');
}

function distance(a: { lat: number; lng: number }, p: PlaceMarker) {
  const k = Math.cos((a.lat * Math.PI) / 180);
  return (p.latitude - a.lat) ** 2 + ((p.longitude - a.lng) * k) ** 2;
}

const PEEK = 104;

function useSheetDrag(setOpen: (open: boolean) => void) {
  const sheetRef = useRef<HTMLElement>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    const sheet = sheetRef.current;
    if (window.innerWidth >= 768 || !sheet) return;
    const startY = e.clientY;
    const startH = sheet.offsetHeight;
    const max = (sheet.parentElement?.clientHeight ?? 600) * 0.9;
    let moved = false;

    const move = (ev: PointerEvent) => {
      const dy = ev.clientY - startY;
      if (!moved && Math.abs(dy) < 6) return;
      moved = true;
      ev.preventDefault();
      sheet.style.transition = 'none';
      sheet.style.height = `${Math.min(max, Math.max(PEEK, startH - dy))}px`;
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (!moved) return;
      const h = sheet.offsetHeight;
      const openH = (sheet.parentElement?.clientHeight ?? 600) * 0.58;
      sheet.style.transition = '';
      sheet.style.height = '';
      setOpen(h > (PEEK + openH) / 2);
      const swallow = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  return { sheetRef, handlers: { onPointerDown } };
}

function PlaceDetail({ marker, onBack }: { marker: PlaceMarker; onBack: () => void }) {
  const [info, setInfo] = useState<PlaceInfo | null>(null);

  useEffect(() => {
    let active = true;
    setInfo(null);
    api.get<{ data: PlaceInfo }>(`/places/${marker.id}`).then((res) => { if (active) setInfo(res.data.data); }).catch(() => {});
    return () => { active = false; };
  }, [marker.id]);

  const track = (type: string) => api.post(`/places/${marker.id}/events`, { event_type: type }).catch(() => {});
  const cat = categoryOf(marker);
  const prices = (info?.price_info ?? []).filter((l) => PRICE.test(l) && !PRICE_SKIP.test(l)).slice(0, 4);
  const highlights = (info?.place_profile?.highlights ?? []).slice(0, 3);
  const reviews = info?.visitor_review_count ?? marker.review_count;
  const rating = info?.rating != null ? Number(info.rating) : null;
  const naverUrl = info?.naver_place_id ? `https://map.naver.com/p/entry/place/${info.naver_place_id}` : null;

  return (
    <Detail>
      <BackBtn onClick={onBack}><ChevronLeft size={16} />목록</BackBtn>
      <Photo src={marker.thumbnail ?? '/place-placeholder.svg'} alt={marker.name} />
      <DetailBody>
        <h2>{marker.name}</h2>
        <Badges>
          {cat && <span style={{ color: cat.color, fontWeight: 700 }}>{cat.label}</span>}
          {info?.is_24hours && <Badge>24시간</Badge>}
          {rating != null && <span>스콜라 별점 {rating.toFixed(1)}</span>}
          {reviews != null && reviews > 0 && <span>방문자 리뷰 {reviews.toLocaleString()}</span>}
        </Badges>

        <Actions>
          <ActionBtn $primary href={`/place/${marker.id}`}><ExternalLink size={17} />상세 보기</ActionBtn>
          <ActionBtn href={naverUrl ?? undefined} target="_blank" rel="noopener" aria-disabled={!naverUrl} onClick={() => track('naver_map')}>
            <Navigation size={17} />길찾기
          </ActionBtn>
          <ActionBtn href={info?.phone ? `tel:${info.phone}` : undefined} aria-disabled={!info?.phone} onClick={() => track('call')}>
            <Phone size={17} />전화
          </ActionBtn>
          <ActionBtn as="button" type="button" onClick={() => sharePlace(marker.id, marker.name)}><Share2 size={17} />공유</ActionBtn>
        </Actions>

        <InfoRow><MapPin size={16} /><span>{info?.road_address ?? marker.road_address ?? '주소 정보 없음'}</span></InfoRow>
        {info?.phone && <InfoRow><Phone size={16} /><a href={`tel:${info.phone}`} onClick={() => track('call')}>{info.phone}</a></InfoRow>}
        {prices.length > 0 && <InfoRow><Tag size={16} /><ul>{prices.map((l) => <li key={l}>{l}</li>)}</ul></InfoRow>}
        {highlights.length > 0 && <InfoRow><Sparkles size={16} /><ul>{highlights.map((h) => <li key={h}>{h}</li>)}</ul></InfoRow>}
      </DetailBody>
    </Detail>
  );
}

export default function MapContent() {
  const { ready, error, hasKey } = useNaverMaps();
  const [markers, setMarkers] = useState<PlaceMarker[]>([]);
  const [category, setCategory] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<MapView | null>(null);
  const [sort, setSort] = useState<'reviews' | 'near'>('reviews');
  const [selected, setSelected] = useState<PlaceMarker | null>(null);
  const [focus, setFocus] = useState<{ place: PlaceMarker; seq: number } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { sheetRef, handlers: dragHandlers } = useSheetDrag(setSheetOpen);
  const filtersRestored = useRef(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(FILTER_KEY);
      if (raw) {
        const f = JSON.parse(raw);
        setCategory(f.category ?? []);
        setQuery(f.query ?? '');
      }
    } catch {}
    filtersRestored.current = true;
  }, []);

  useEffect(() => {
    if (!filtersRestored.current) return;
    try { sessionStorage.setItem(FILTER_KEY, JSON.stringify({ category, query })); } catch {}
  }, [category, query]);

  useEffect(() => {
    let active = true;
    api.get<{ data: PlaceMarker[] }>('/places/markers')
      .then((res) => { if (active) setMarkers(res.data.data ?? []); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return markers.filter((m) => {
      const catOk = category.length === 0 || m.app_category?.some((c) => category.includes(c));
      const qOk = !q || m.name.toLowerCase().includes(q) || (m.road_address ?? '').toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [markers, category, query]);

  const list = useMemo(() => {
    if (!view) return [];
    const items = [...view.places];
    if (sort === 'near') items.sort((a, b) => distance(view.center, a) - distance(view.center, b));
    else items.sort((a, b) => (b.review_count ?? 0) - (a.review_count ?? 0));
    return items.slice(0, LIST_LIMIT);
  }, [view, sort]);

  const select = (p: PlaceMarker, pan: boolean) => {
    setSelected(p);
    setSheetOpen(true);
    if (pan) setFocus((f) => ({ place: p, seq: (f?.seq ?? 0) + 1 }));
    scrollRef.current?.scrollTo(0, 0);
  };

  const toggleCategory = (v: string) =>
    setCategory((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));

  const total = view?.places.length ?? 0;

  return (
    <PageWrap>
      <Navbar />
      <MapBody>
        <Controls>
          <PanelTitle>전국 사우나, 찜질방 지도</PanelTitle>
          <SearchInput placeholder="이름 또는 지역으로 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
          <ChipRow>
            {CATEGORY_META.map((c) => (
              <Chip key={c.value} $active={category.includes(c.value)} onClick={() => toggleCategory(c.value)}>
                <ChipDot style={{ background: c.color }} />
                {c.label}
              </Chip>
            ))}
          </ChipRow>
        </Controls>

        <Sheet $open={sheetOpen} ref={sheetRef}>
          <Handle aria-label={sheetOpen ? '목록 접기' : '목록 펼치기'} onClick={() => setSheetOpen((o) => !o)} {...dragHandlers} />
          <SheetScroll ref={scrollRef}>
            {selected ? (
              <PlaceDetail marker={selected} onBack={() => setSelected(null)} />
            ) : (
              <>
                <ListHead onClick={() => !sheetOpen && setSheetOpen(true)} {...dragHandlers}>
                  <span>지도 화면 안 <strong>{total.toLocaleString()}곳</strong></span>
                  <SortTabs>
                    <button aria-pressed={sort === 'reviews'} onClick={(e) => { e.stopPropagation(); setSort('reviews'); }}>리뷰 많은순</button>
                    <button aria-pressed={sort === 'near'} onClick={(e) => { e.stopPropagation(); setSort('near'); }}>가까운순</button>
                  </SortTabs>
                </ListHead>
                {list.map((p) => {
                  const cat = categoryOf(p);
                  return (
                    <Item key={p.id} $active={false} onClick={() => select(p, true)}>
                      <img src={p.thumbnail ?? '/place-placeholder.svg'} alt="" loading="lazy" />
                      <ItemText>
                        <strong>{p.name}</strong>
                        <Meta>{cat && <b style={{ color: cat.color }}>{cat.label}</b>}{cat ? '  ' : ''}{town(p.road_address)}</Meta>
                        {(p.review_count ?? 0) > 0 && <Meta>방문자 리뷰 {p.review_count!.toLocaleString()}</Meta>}
                      </ItemText>
                    </Item>
                  );
                })}
                {total > LIST_LIMIT && <Hint>이 화면에 {total.toLocaleString()}곳이 있어요. 지도를 확대하면 동네 단위로 볼 수 있어요.</Hint>}
                {view && total === 0 && <Hint>이 화면에는 장소가 없어요. 지도를 옮기거나 축소해 보세요.</Hint>}
                <SectionLabel>지역별 보기</SectionLabel>
                <RegionLinks>
                  {REGIONS.map((r) => <RegionLink key={r.slug} href={`/sauna/${r.slug}`}>{r.name}</RegionLink>)}
                </RegionLinks>
              </>
            )}
          </SheetScroll>
        </Sheet>

        <MapArea>
          {!hasKey ? (
            <MapFallback>
              <MapPin size={28} />
              <strong>지도를 불러올 수 없습니다</strong>
              <span>지도 API 키(NEXT_PUBLIC_NAVER_MAP_KEY_ID)가 설정되지 않았습니다.</span>
            </MapFallback>
          ) : error ? (
            <MapFallback>
              <MapPin size={28} />
              <strong>지도를 불러오지 못했습니다</strong>
              <span>잠시 후 다시 시도해주세요.</span>
            </MapFallback>
          ) : (
            <PlacesMap
              places={filtered}
              ready={ready}
              selectedId={selected?.id ?? null}
              focus={focus}
              onSelect={(p) => select(p, window.innerWidth < 768)}
              onViewChange={setView}
            />
          )}
        </MapArea>
      </MapBody>
    </PageWrap>
  );
}
