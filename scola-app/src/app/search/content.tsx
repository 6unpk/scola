'use client';

import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Star, MapPin, Clock, SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Checkbox from '@/components/ui/Checkbox';
import Select from '@/components/ui/Select';
import api from '@/lib/api';
import { DetailBadges } from '@/components/place/PlaceCardItem';
import { adClick, useSponsored, withSponsored } from '@/lib/sponsored';
import LazyImage from '@/components/ui/LazyImage';
import type { Place, PlacesResponse } from '@/types/place';
import Link from 'next/link';
import { REGIONS as REGION_INFO } from '@/data/regions';
import { FULL_NAME_TO_SLUG } from '@/lib/sigungu';
import {
  PageWrap, SearchBar, SearchBarInner, SearchInput, ResultCount,
  Body, Sidebar, FilterHeader, FilterTitle, ResetBtn,
  FilterGroup, FilterGroupHeader, FilterGroupBody,
  ResultsArea, MobileToolbar, MobileFilterBtn,
  ResultsHeader, ResultsTitle, DesktopSort, RegionShortcut,
  Grid, PlaceCard, CardThumb, CardBody, CardName, CardAddr,
  CardTags, CardTag, CardMeta, CardRating, CardHours,
  EmptyState, SkeletonCard, SkeletonThumb, SkeletonBody, SkeletonLine,
  Pagination, PageBtn,
} from './styles';

const REGIONS = [
  '서울', '부산', '인천', '대구', '광주', '대전', '울산', '세종',
  '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주',
];

// ─── FilterSection ────────────────────────────────────────────────────────────

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <FilterGroup>
      <FilterGroupHeader onClick={() => setOpen((p) => !p)}>
        {title}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </FilterGroupHeader>
      {open && <FilterGroupBody>{children}</FilterGroupBody>}
    </FilterGroup>
  );
}

// ─── SearchContent ────────────────────────────────────────────────────────────

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const logNextSearch = useRef(Boolean(searchParams.get('q')));
  const initialCategory = searchParams.get('category');
  const [category, setCategory] = useState<string[]>(initialCategory ? [initialCategory] : []);
  const [region, setRegion] = useState<string[]>([]);
  const [subregion, setSubregion] = useState<string[]>([]);
  const [subOptions, setSubOptions] = useState<{ value: string; region: string; label: string; count: number }[]>([]);
  const [sort, setSort] = useState('recommend');
  const [is24hours, setIs24hours] = useState(searchParams.get('is_24hours') === 'true');
  const [hasRestaurant, setHasRestaurant] = useState(searchParams.get('has_restaurant') === 'true');
  const [hasSleepRoom, setHasSleepRoom] = useState(searchParams.get('has_sleep_room') === 'true');
  const [hasMassage, setHasMassage] = useState(searchParams.get('has_massage') === 'true');
  const [hasGym, setHasGym] = useState(searchParams.get('has_gym') === 'true');
  const [kidsFacility, setKidsFacility] = useState(searchParams.get('kids_facility') === 'true');
  const [page, setPage] = useState(1);

  const [places, setPlaces] = useState<Place[]>([]);
  const [meta, setMeta] = useState({ total: 0, total_pages: 1 });
  const trimmedQuery = query.trim();
  const regionHit = REGION_INFO.find((r) => r.name === trimmedQuery || r.slug === FULL_NAME_TO_SLUG[trimmedQuery] || `${r.name}도` === trimmedQuery);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const urlQuery = searchParams.get('q') ?? '';
  const ads = useSponsored([...subOptions.filter((o) => subregion.includes(o.value)).map((o) => `${o.region} ${o.label}`), ...region, '검색']);
  useEffect(() => {
    logNextSearch.current = Boolean(urlQuery);
    setQuery(urlQuery);
  }, [urlQuery]);

  const fetchPlaces = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | string[]> = { page: String(page), per: '9', sort };
      if (query)          params.q         = query;
      if (query && logNextSearch.current) params.log = '1';
      logNextSearch.current = false;
      if (category.length) params.category = category;
      if (region.length)   params.region   = region;
      if (subregion.length) params.subregion = subregion;
      if (is24hours)     params.is_24hours      = 'true';
      if (hasRestaurant) params.has_restaurant  = 'true';
      if (hasSleepRoom)  params.has_sleep_room  = 'true';
      if (hasMassage)    params.has_massage     = 'true';
      if (hasGym)        params.has_gym         = 'true';
      if (kidsFacility)  params.kids_facility   = 'true';

      const res = await api.get<PlacesResponse>('/places', { params });
      setPlaces(res.data.data);
      setMeta(res.data.meta);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [query, category, region, subregion, sort, is24hours, hasRestaurant, hasSleepRoom, hasMassage, hasGym, kidsFacility, page]);

  useEffect(() => { fetchPlaces(); }, [fetchPlaces]);
  useEffect(() => { setPage(1); }, [query, category, region, subregion, sort, is24hours, hasRestaurant, hasSleepRoom, hasMassage, hasGym, kidsFacility]);

  useEffect(() => {
    if (region.length === 0) { setSubOptions([]); setSubregion([]); return; }
    api.get<{ data: typeof subOptions }>('/places/subregions', { params: { region } })
      .then((res) => {
        const opts = res.data.data ?? [];
        setSubOptions(opts);
        const valid = new Set(opts.map((o) => o.value));
        setSubregion((prev) => prev.filter((v) => valid.has(v)));
      })
      .catch(() => { setSubOptions([]); });
  }, [region]);

  const resetFilters = () => {
    setQuery(''); setCategory([]); setRegion([]); setSubregion([]); setSort('recommend');
    setIs24hours(false); setHasRestaurant(false); setHasSleepRoom(false);
    setHasMassage(false); setHasGym(false); setKidsFacility(false);
    setPage(1);
  };

  const toggleValue = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const displayAddr = (p: Place) => p.road_address ?? p.address ?? '';
  const displayTags = (p: Place) => p.tags?.length ? p.tags : (p.amenities ?? []);
  const activeFilterCount = [is24hours, hasRestaurant, hasSleepRoom, hasMassage, hasGym, kidsFacility]
    .filter(Boolean).length + category.length + region.length + subregion.length;

  const sortOptions = [
    { value: 'recommend', label: '추천순' },
    { value: 'popular',   label: '인기순' },
    { value: 'rating',    label: '평점 높은 순' },
    { value: 'recent',    label: '최신순' },
  ];

  return (
    <PageWrap>
      <Navbar />

      <SearchBar>
        <SearchBarInner>
          <SearchInput
            placeholder="사우나, 찜질방, 지역 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.nativeEvent.isComposing || !query.trim()) return;
              logNextSearch.current = true;
              fetchPlaces();
            }}
          />
          <ResultCount>
            총 <strong style={{ color: 'white' }}>{meta.total.toLocaleString()}개</strong>의 결과
          </ResultCount>
        </SearchBarInner>
      </SearchBar>

      <Body>
        {/* 모바일 전용: 필터 토글 + 정렬 */}
        <MobileToolbar>
          <MobileFilterBtn
            $active={mobileFiltersOpen || activeFilterCount > 0}
            onClick={() => setMobileFiltersOpen((p) => !p)}
          >
            <SlidersHorizontal size={14} />
            필터{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </MobileFilterBtn>
          <div style={{ flex: 1 }} />
          <Select value={sort} onChange={setSort} options={sortOptions} />
        </MobileToolbar>

        <Sidebar $mobileOpen={mobileFiltersOpen}>
          <FilterHeader>
            <FilterTitle><SlidersHorizontal size={15} /> 필터</FilterTitle>
            <ResetBtn onClick={resetFilters}><X size={12} /> 초기화</ResetBtn>
          </FilterHeader>

          <FilterSection title="카테고리">
            {[
              { value: 'sauna', label: '사우나' },
              { value: 'bath', label: '목욕탕' },
              { value: 'jjimjilbang', label: '찜질방' },
              { value: 'spa', label: '스파' },
              { value: 'seshin', label: '세신샵' },
              { value: 'hotel', label: '호텔' },
              { value: 'waterpark', label: '워터파크' },
            ].map((opt) => (
              <Checkbox
                key={opt.value}
                checked={category.includes(opt.value)}
                onChange={() => setCategory((prev) => toggleValue(prev, opt.value))}
                label={opt.label}
              />
            ))}
          </FilterSection>

          <FilterSection title="지역">
            {REGIONS.map((r) => (
              <Checkbox
                key={r}
                checked={region.includes(r)}
                onChange={() => setRegion((prev) => toggleValue(prev, r))}
                label={r}
              />
            ))}
          </FilterSection>

          {subOptions.length > 0 && (
            <FilterSection title="세부 지역">
              {subOptions.map((o) => (
                <Checkbox
                  key={o.value}
                  checked={subregion.includes(o.value)}
                  onChange={() => setSubregion((prev) => toggleValue(prev, o.value))}
                  label={`${region.length > 1 ? `${o.region} ` : ''}${o.label} (${o.count})`}
                />
              ))}
            </FilterSection>
          )}

          <FilterSection title="운영 조건">
            {[
              { label: '24시간 운영', state: is24hours,    set: setIs24hours },
              { label: '식당/매점',   state: hasRestaurant, set: setHasRestaurant },
              { label: '수면실',      state: hasSleepRoom,  set: setHasSleepRoom },
              { label: '세신/마사지', state: hasMassage,    set: setHasMassage },
              { label: '헬스장',      state: hasGym,        set: setHasGym },
              { label: '키즈 시설',   state: kidsFacility,  set: setKidsFacility },
            ].map(({ label, state, set }) => (
              <Checkbox key={label} checked={state} onChange={set} label={label} />
            ))}
          </FilterSection>
        </Sidebar>

        <ResultsArea>
          <ResultsHeader>
            <ResultsTitle>
              <strong>{meta.total.toLocaleString()}개</strong>의 장소를 찾았습니다
            </ResultsTitle>
            <DesktopSort>
              <Select value={sort} onChange={setSort} options={sortOptions} />
            </DesktopSort>
          </ResultsHeader>

          {regionHit && (
            <RegionShortcut as={Link} href={`/sauna/${regionHit.slug}`}>
              <strong>{regionHit.name} 사우나, 찜질방 추천</strong>
              <span>지역별로 골라 둔 곳 보기</span>
            </RegionShortcut>
          )}

          <Grid>
            {loading ? (
              Array.from({ length: 9 }).map((_, i) => (
                <SkeletonCard key={i}>
                  <SkeletonThumb />
                  <SkeletonBody>
                    <SkeletonLine $w="70%" />
                    <SkeletonLine $w="50%" />
                    <SkeletonLine $w="90%" />
                  </SkeletonBody>
                </SkeletonCard>
              ))
            ) : places.length === 0 ? (
              <EmptyState>조건에 맞는 장소가 없습니다.</EmptyState>
            ) : (
              (page === 1 ? withSponsored(ads, places) : places).map((place) => (
                <PlaceCard key={place.id} onClick={() => { adClick(place); router.push(`/place/${place.id}`); }}>
                  <CardThumb>
                    <LazyImage
                      src={place.thumbnail ?? '/place-placeholder.svg'}
                      alt={place.name}
                      fallback="/place-placeholder.svg"
                    />
                    <DetailBadges place={place} />
                  </CardThumb>
                  <CardBody>
                    <CardName>{place.name}</CardName>
                    <CardAddr><MapPin size={11} /><span>{displayAddr(place)}</span></CardAddr>
                    <CardTags>
                      {displayTags(place).slice(0, 3).map((tag) => (
                        <CardTag key={tag}>{tag}</CardTag>
                      ))}
                    </CardTags>
                    <CardMeta>
                      <CardRating>
                        {place.rating ? (
                          <>
                            <Star size={13} fill="#EAB308" color="#EAB308" />
                            {place.rating}
                            <span style={{ fontWeight: 400, color: '#9E9E9E', fontSize: 12 }}>
                              ({(place.review_count ?? place.visitor_review_count ?? 0).toLocaleString()})
                            </span>
                          </>
                        ) : (
                          <span style={{ fontSize: 12, color: '#9E9E9E' }}>
                            리뷰 {(place.visitor_review_count ?? 0).toLocaleString()}개
                          </span>
                        )}
                      </CardRating>
                    </CardMeta>
                    {(place.open_hours ?? place.business_hours) && (
                      <CardHours>
                        <Clock size={11} />{place.open_hours ?? place.business_hours}
                      </CardHours>
                    )}
                  </CardBody>
                </PlaceCard>
              ))
            )}
          </Grid>

          {meta.total_pages > 1 && (
            <Pagination>
              <PageBtn onClick={() => setPage((p) => p - 1)} disabled={page === 1}>‹</PageBtn>
              {Array.from({ length: Math.min(meta.total_pages, 10) }, (_, i) => {
                const n = Math.max(1, Math.min(page - 4, meta.total_pages - 9)) + i;
                return <PageBtn key={n} $active={n === page} onClick={() => setPage(n)}>{n}</PageBtn>;
              })}
              <PageBtn onClick={() => setPage((p) => p + 1)} disabled={page === meta.total_pages}>›</PageBtn>
            </Pagination>
          )}
        </ResultsArea>
      </Body>

      <Footer />
    </PageWrap>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchContent />
    </Suspense>
  );
}
