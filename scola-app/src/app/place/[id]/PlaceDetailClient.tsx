'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import {
  RiMapPin2Line, RiPhoneLine, RiTimeLine, RiGlobalLine, RiArrowLeftLine,
  RiCarLine, RiGroupLine, RiTempHotLine, RiStarFill,
  RiCoinLine, RiCheckLine, RiCloseLine, RiSubtractLine,
  RiDropLine, RiFireLine, RiSnowflakeLine, RiEyeLine, RiPencilLine,
  RiShareLine,
} from '@remixicon/react';
import { sharePlace } from '@/lib/share';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ReviewsSection from '@/components/place/ReviewsSection';
import NearbyPlacesSection from '@/components/place/NearbyPlacesSection';
import SuggestionModal from '@/components/place/SuggestionModal';
import ShareButton from '@/components/place/ShareButton';
import BookmarkButton from '@/components/place/BookmarkButton';
import PlaceLocationMap from '@/components/place/PlaceLocationMap';
import dynamic from 'next/dynamic';
import { hasLayout } from '@/lib/layout';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import PlaceGlance from '@/components/place/PlaceGlance';
import PlaceTips from '@/components/place/PlaceTips';
import type { Place } from '@/types/place';
import type { PlaceRegionLinks } from '@/lib/sigungu';
import { CATEGORY_LABEL } from '@/data/categories';

const LayoutViewer = dynamic(() => import('@/components/place/LayoutViewer'), { ssr: false });

const LayoutTeaser = styled(Link)`
  position: relative;
  display: block;
  height: 260px;
  border-radius: 14px;
  overflow: hidden;
  background: #FBF6EC;
  > img {
    position: absolute;
    inset: -12px;
    width: calc(100% + 24px);
    height: calc(100% + 24px);
    object-fit: cover;
    filter: blur(6px) saturate(1.1);
    transform: scale(1.04);
  }
  > div {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-align: center;
    padding: 16px;
    background: linear-gradient(180deg, rgba(251,246,236,0.25) 0%, rgba(13,13,13,0.45) 100%);
  }
  strong { font-size: 16px; font-weight: 800; color: white; text-shadow: 0 1px 6px rgba(0,0,0,0.45); word-break: keep-all; }
  span { margin-top: 4px; padding: 10px 18px; border-radius: 999px; background: #A62121; color: white; font-size: 14px; font-weight: 700; box-shadow: 0 4px 14px rgba(166,33,33,0.35); }
  &:hover span { background: #8F1C1C; }
`;

const BATH_COLORS: Record<string, string> = {
  온탕: '#E57373', 열탕: '#C62828', 냉탕: '#42A5F5', 노천탕: '#66BB6A',
  약탕: '#AB47BC', 쑥탕: '#66BB6A', 한약탕: '#8D6E63', 소금탕: '#FFA726',
  버블탕: '#29B6F6', 탄산탕: '#26C6DA', 황토탕: '#A1887F', 족욕탕: '#EC407A',
  좌욕탕: '#7E57C2',
};
const BATH_ORDER = ['열탕', '온탕', '약탕', '한약탕', '쑥탕', '황토탕', '소금탕', '탄산탕', '버블탕', '노천탕', '족욕탕', '좌욕탕', '냉탕'];
const COLD_NAMES = ['냉탕', '얼음방', '빙설방', '아이스배스'];
const tankIcon = (name: string, bath: boolean) => COLD_NAMES.includes(name) ? <RiSnowflakeLine size={16} /> : bath ? <RiDropLine size={16} /> : <RiFireLine size={16} />;
const SPECIAL_COLORS: Record<string, string> = {
  소금방: '#FFA726', 얼음방: '#29B6F6', 빙설방: '#29B6F6', 아이스배스: '#42A5F5',
  숯가마: '#546E7A', 맥반석방: '#8D6E63', 게르마늄방: '#66BB6A', 편백방: '#81C784',
  황토방: '#A1887F', 불한증막: '#C62828', 한증막: '#EF5350', 불가마: '#F44336',
};
const PageWrap = styled.div`min-height:100vh;background:${({theme})=>theme.colors.gray50};display:flex;flex-direction:column;`;
const Hero = styled.div`width:100%;height:340px;overflow:hidden;background:${({theme})=>theme.colors.dark};position:relative;img{width:100%;height:100%;object-fit:cover;display:block;opacity:0.8;}`;
const HeroOverlay = styled.div`position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,0.1) 0%,rgba(0,0,0,0.65) 100%);`;
const HeroContent = styled.div`position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:20px 28px;max-width:1100px;margin:0 auto;width:100%;left:50%;transform:translateX(-50%);`;
const BackBtn = styled.button`display:flex;align-items:center;gap:6px;padding:8px 14px;background:rgba(0,0,0,0.45);border:1.5px solid rgba(255,255,255,0.25);border-radius:${({theme})=>theme.radius.full};color:white;font-size:13px;font-weight:600;cursor:pointer;backdrop-filter:blur(8px);align-self:flex-start;transition:background 0.15s;&:hover{background:rgba(0,0,0,0.65);}`;
const HeroTop = styled.div`display:flex;justify-content:space-between;align-items:flex-start;gap:12px;`;
const HeroMeta = styled.div`display:flex;flex-direction:column;gap:10px;`;
const HeroName = styled.h1`font-size:30px;font-weight:800;color:white;line-height:1.2;text-shadow:0 2px 8px rgba(0,0,0,0.4);`;
const HeroBadges = styled.div`display:flex;gap:6px;flex-wrap:wrap;`;
const HeroBadge = styled.span`padding:4px 12px;border-radius:${({theme})=>theme.radius.full};font-size:12px;font-weight:700;background:rgba(255,255,255,0.15);border:1.5px solid rgba(255,255,255,0.3);color:white;backdrop-filter:blur(6px);`;
const HeroPrimaryBadge = styled(HeroBadge)`background:${({theme})=>theme.colors.primary};border-color:${({theme})=>theme.colors.primary};`;
const Content = styled.div`max-width:1100px;margin:0 auto;width:100%;padding:28px 20px 64px;display:grid;grid-template-columns:1fr 300px;gap:24px;align-items:flex-start;@media(max-width:${({theme})=>theme.breakpoints.md}){grid-template-columns:1fr;}`;
const Main = styled.div`display:flex;flex-direction:column;gap:20px;`;
const Sidebar = styled.div`display:flex;flex-direction:column;gap:16px;`;
const Card = styled.div`background:white;border:2px solid ${({theme})=>theme.colors.dark};border-radius:${({theme})=>theme.radius.lg};padding:22px;`;
const SectionTitle = styled.h2`font-size:14px;font-weight:800;color:${({theme})=>theme.colors.gray500};text-transform:uppercase;letter-spacing:0.8px;margin-bottom:14px;display:flex;align-items:center;gap:6px;`;
const InfoList = styled.div`display:flex;flex-direction:column;gap:11px;`;
const InfoRow = styled.div`display:flex;align-items:flex-start;gap:10px;font-size:14px;color:${({theme})=>theme.colors.gray700};line-height:1.55;svg{flex-shrink:0;margin-top:2px;color:${({theme})=>theme.colors.gray400};}a{color:${({theme})=>theme.colors.primary};text-decoration:none;&:hover{text-decoration:underline;}}`;
const HoursDetail = styled.div`display:flex;flex-direction:column;gap:3px;font-size:13px;color:${({theme})=>theme.colors.gray500};margin-top:4px;`;
const TankGrid = styled.div`display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px;`;
const TankTile = styled.div<{$color:string}>`display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:${({$color})=>$color}14;border:1.5px solid ${({$color})=>$color}38;`;
const TankIcon = styled.span<{$color:string}>`flex-shrink:0;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${({$color})=>$color};color:#fff;`;
const TankName = styled.span`flex:1;min-width:0;font-size:14px;font-weight:800;color:${({theme})=>theme.colors.dark};word-break:keep-all;`;
const TankTemp = styled.span<{$color:string}>`font-size:17px;font-weight:800;color:${({$color})=>$color};white-space:nowrap;small{font-size:11px;font-weight:700;margin-left:1px;}`;
const AmenityGrid = styled.div`display:grid;grid-template-columns:1fr 1fr;gap:0;`;
const AmenityRow = styled.div<{$status:'yes'|'no'|'unknown'}>`display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-bottom:1px solid ${({theme})=>theme.colors.gray100};font-size:13px;font-weight:600;color:${({$status,theme})=>$status==='yes'?theme.colors.dark:theme.colors.gray300};&:nth-child(odd){border-right:1px solid ${({theme})=>theme.colors.gray100};}&:last-child,&:nth-last-child(2):nth-child(odd){border-bottom:none;}`;
const AmenityStatus = styled.span<{$status:'yes'|'no'|'unknown'}>`display:flex;align-items:center;color:${({$status,theme})=>$status==='yes'?theme.colors.success:theme.colors.gray300};`;
const SpecRow = styled.div`display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid ${({theme})=>theme.colors.gray100};&:last-child{border-bottom:none;}`;
const SpecLabel = styled.span`display:flex;align-items:center;gap:8px;font-size:13px;color:${({theme})=>theme.colors.gray500};font-weight:600;`;
const SpecValue = styled.span`font-size:15px;font-weight:800;color:${({theme})=>theme.colors.dark};`;
const PriceRow = styled.div`display:flex;justify-content:space-between;align-items:center;font-size:14px;padding:9px 0;border-bottom:1px solid ${({theme})=>theme.colors.gray100};color:${({theme})=>theme.colors.gray600};&:last-child{border-bottom:none;}strong{color:${({theme})=>theme.colors.dark};font-weight:800;}`;
const ReviewStat = styled.div`display:flex;gap:20px;`;
const ReviewNum = styled.div`display:flex;flex-direction:column;gap:2px;span:first-child{font-size:26px;font-weight:800;color:${({theme})=>theme.colors.dark};}span:last-child{font-size:11px;color:${({theme})=>theme.colors.gray400};font-weight:600;text-transform:uppercase;letter-spacing:0.3px;}`;
const NaverBtn = styled.a`display:inline-flex;align-items:center;gap:5px;padding:7px 14px;background:#03C75A;border:1.5px solid #03C75A;border-radius:${({theme})=>theme.radius.full};color:white;font-size:12px;font-weight:700;text-decoration:none;transition:opacity 0.15s;&:hover{opacity:0.88;}`;
const ReviewCtaBtn = styled.button`width:100%;display:flex;align-items:center;justify-content:center;gap:6px;padding:11px;margin-bottom:10px;background:${({theme})=>theme.colors.primary};color:#fff;border:none;border-radius:${({theme})=>theme.radius.md};font-size:14px;font-weight:800;cursor:pointer;&:hover{opacity:0.9;}`;
const NudgeBar = styled.div`@media(max-width:${({theme})=>theme.breakpoints.md}){display:none;}position:fixed;left:0;right:0;bottom:0;z-index:400;display:flex;align-items:center;justify-content:center;gap:14px;padding:12px 44px;background:${({theme})=>theme.colors.dark};color:#fff;box-shadow:0 -4px 16px rgba(0,0,0,0.22);`;
const ActionBar = styled.div`display:none;@media(max-width:${({theme})=>theme.breakpoints.md}){display:flex;}position:fixed;left:0;right:0;bottom:0;z-index:400;align-items:center;gap:4px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:${({theme})=>theme.colors.white};border-top:1px solid ${({theme})=>theme.colors.gray200};`;
const ActionItem = styled.a`display:flex;flex-direction:column;align-items:center;gap:2px;min-width:52px;padding:4px 0;background:none;border:none;color:${({theme})=>theme.colors.gray700};font-size:11px;font-weight:600;text-decoration:none;cursor:pointer;`;
const ActionMain = styled.button`flex:1;margin-left:6px;padding:12px;background:${({theme})=>theme.colors.primary};color:#fff;border:none;border-radius:${({theme})=>theme.radius.md};font-size:14px;font-weight:800;cursor:pointer;`;
const ActionSpace = styled.div`display:none;@media(max-width:${({theme})=>theme.breakpoints.md}){display:block;height:calc(64px + env(safe-area-inset-bottom));}`;
const NudgeText = styled.span`font-size:14px;font-weight:600;@media (max-width:480px){font-size:12.5px;}`;
const NudgeBtn = styled.button`flex-shrink:0;padding:8px 16px;background:${({theme})=>theme.colors.primary};color:#fff;border:none;border-radius:${({theme})=>theme.radius.full};font-size:13px;font-weight:800;cursor:pointer;`;
const NudgeClose = styled.button`position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;color:rgba(255,255,255,0.55);cursor:pointer;line-height:1;`;
const RegionMoreLink = styled(Link)`display:flex;align-items:center;justify-content:space-between;padding:11px 14px;border:1px solid ${({theme})=>theme.colors.gray200};border-radius:${({theme})=>theme.radius.md};font-size:14px;font-weight:700;color:${({theme})=>theme.colors.dark};text-decoration:none;&:hover{border-color:${({theme})=>theme.colors.primary};color:${({theme})=>theme.colors.primary};}&+&{margin-top:8px;}`;
const SuggestBtn = styled.button`margin-left:auto;display:inline-flex;align-items:center;gap:3px;padding:3px 9px;background:none;border:1px solid ${({theme})=>theme.colors.gray200};border-radius:${({theme})=>theme.radius.full};font-size:11px;font-weight:700;color:${({theme})=>theme.colors.gray500};cursor:pointer;letter-spacing:0;text-transform:none;&:hover{border-color:${({theme})=>theme.colors.primary};color:${({theme})=>theme.colors.primary};}`;
const InfoSuggestCta = styled.button`width:100%;display:flex;align-items:center;justify-content:center;gap:6px;margin-top:10px;padding:10px;background:white;color:${({theme})=>theme.colors.gray700};border:1.5px solid ${({theme})=>theme.colors.gray300};border-radius:${({theme})=>theme.radius.md};font-size:13px;font-weight:700;cursor:pointer;&:hover{border-color:${({theme})=>theme.colors.dark};color:${({theme})=>theme.colors.dark};}`;
const EmptyInfo = styled.div`display:flex;flex-direction:column;align-items:center;gap:12px;padding:20px 12px;text-align:center;p{font-size:14px;color:${({theme})=>theme.colors.gray500};line-height:1.6;}`;
const LockBody = styled.div`position:relative;`;
const LockPreview = styled.div`filter:blur(5px);user-select:none;pointer-events:none;`;
const LockOverlay = styled.div`position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;p{font-size:14px;font-weight:700;color:${({theme})=>theme.colors.dark};line-height:1.6;}`;
const LockBtn = styled(Link)`display:inline-flex;align-items:center;gap:6px;padding:9px 18px;background:${({theme})=>theme.colors.primary};color:#fff;border-radius:${({theme})=>theme.radius.full};font-size:13px;font-weight:800;text-decoration:none;&:hover{opacity:0.9;}`;
const EmptyBtn = styled.button`display:inline-flex;align-items:center;gap:6px;padding:9px 18px;background:${({theme})=>theme.colors.primary};color:#fff;border:none;border-radius:${({theme})=>theme.radius.full};font-size:13px;font-weight:800;cursor:pointer;&:hover{opacity:0.9;}`;
const SkeletonHero = styled.div`width:100%;height:340px;background:${({theme})=>theme.colors.gray200};`;
const SkeletonBlock = styled.div<{$h?:string;$w?:string}>`height:${({$h})=>$h??'16px'};width:${({$w})=>$w??'100%'};border-radius:6px;background:${({theme})=>theme.colors.gray100};`;

// ─── 장소 특징 ────────────────────────────────────────────────────────────────
const SignatureText = styled.p`font-size:15px;font-weight:700;color:${({theme})=>theme.colors.dark};font-style:italic;line-height:1.6;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid ${({theme})=>theme.colors.gray100};`;
const HighlightList = styled.ul`display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none;`;
const HighlightItem = styled.li`display:flex;align-items:flex-start;gap:10px;font-size:14px;color:${({theme})=>theme.colors.gray700};line-height:1.55;&::before{content:'';display:block;width:3px;height:14px;background:${({theme})=>theme.colors.primary};border-radius:2px;flex-shrink:0;margin-top:3px;}`;
const TagRow = styled.div`display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;`;
const Tag = styled.span`padding:4px 10px;font-size:12px;font-weight:700;border:1.5px solid ${({theme})=>theme.colors.dark};border-radius:${({theme})=>theme.radius.full};color:${({theme})=>theme.colors.dark};`;
const ProfileMeta = styled.div`display:flex;flex-direction:column;gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid ${({theme})=>theme.colors.gray100};`;
const ProfileMetaRow = styled.div`display:flex;gap:10px;font-size:13px;line-height:1.55;`;
const ProfileMetaLabel = styled.span`font-weight:800;color:${({theme})=>theme.colors.gray500};white-space:nowrap;min-width:44px;`;
const ProfileMetaValue = styled.span`color:${({theme})=>theme.colors.gray700};`;

// ─── 리뷰 요약 ────────────────────────────────────────────────────────────────
const OverallText = styled.p`font-size:14px;line-height:1.75;color:${({theme})=>theme.colors.gray700};margin-bottom:16px;`;
const ProConGrid = styled.div`display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;@media(max-width:480px){grid-template-columns:1fr;}`;
const ProConBlock = styled.div<{$type:'pro'|'con'}>``;
const ProConLabel = styled.p<{$type:'pro'|'con'}>`font-size:11px;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;color:${({$type,theme})=>$type==='pro'?theme.colors.success:theme.colors.gray400};margin-bottom:8px;`;
const ProConList = styled.ul`margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;`;
const ProConItem = styled.li<{$type:'pro'|'con'}>`font-size:13px;color:${({theme})=>theme.colors.gray700};line-height:1.5;padding-left:12px;position:relative;&::before{content:'';position:absolute;left:0;top:7px;width:5px;height:5px;border-radius:50%;background:${({$type,theme})=>$type==='pro'?theme.colors.success:theme.colors.gray300};}`;
const KeywordRow = styled.div`display:flex;flex-wrap:wrap;gap:5px;margin-bottom:16px;`;
const Keyword = styled.span`padding:3px 9px;font-size:12px;font-weight:600;background:${({theme})=>theme.colors.gray50};border:1px solid ${({theme})=>theme.colors.gray200};border-radius:${({theme})=>theme.radius.full};color:${({theme})=>theme.colors.gray600};`;
const SentimentBar = styled.div`display:flex;height:5px;border-radius:3px;overflow:hidden;margin-bottom:6px;`;
const SentimentSeg = styled.div<{$color:string;$pct:number}>`background:${({$color})=>$color};flex:${({$pct})=>$pct};`;
const SentimentLabels = styled.div`display:flex;justify-content:space-between;font-size:11px;font-weight:600;color:${({theme})=>theme.colors.gray400};margin-bottom:16px;`;
const QuoteList = styled.div`display:flex;flex-direction:column;gap:10px;`;
const Quote = styled.blockquote`margin:0;padding:10px 14px;border-left:3px solid ${({theme})=>theme.colors.primary};background:${({theme})=>theme.colors.gray50};font-size:13px;color:${({theme})=>theme.colors.gray600};line-height:1.65;font-style:italic;border-radius:0 ${({theme})=>theme.radius.sm} ${({theme})=>theme.radius.sm} 0;`;

type AmenityDef = { label: string; key: keyof Place | null };
const AMENITY_DEFS: AmenityDef[] = [
  { label: '24시간', key: 'is_24hours' }, { label: '식당/매점', key: 'has_restaurant' },
  { label: '수면실', key: 'has_sleep_room' }, { label: '마사지', key: 'has_massage' },
  { label: '헬스장', key: 'has_gym' }, { label: '키즈 시설', key: 'kids_facility' },
  { label: '회원권', key: 'membership_available' }, { label: '주차', key: 'parking' },
];

function getStatus(place: Place, def: AmenityDef): 'yes' | 'no' | 'unknown' {
  if (def.key === 'parking') return place.parking ? 'yes' : place.parking === null ? 'unknown' : 'no';
  const val = def.key ? place[def.key] : null;
  if (val === true) return 'yes';
  if (val === false) return 'no';
  return 'unknown';
}

interface Props { place: Place | null; regionLinks?: PlaceRegionLinks | null; }

export default function PlaceDetailClient({ place, regionLinks }: Props) {
  const router = useRouter();
  const placeId = place?.id;
  useEffect(() => { if (placeId) api.post(`/places/${placeId}/view`).catch(() => {}); }, [placeId]);

  const [showNudge, setShowNudge] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const storedToken = useAuthStore((s) => s.token);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const token = mounted ? storedToken : null;
  const [details, setDetails] = useState<Partial<Place> | null>(null);
  useEffect(() => {
    setDetails(null);
    if (!token || !placeId) return;
    api.get(`/places/${placeId}/details`).then((res) => setDetails(res.data.data)).catch(() => {});
  }, [token, placeId]);
  const [freshHasLayout, setFreshHasLayout] = useState<boolean | null>(null);
  useEffect(() => {
    if (!mounted || token || !placeId) return;
    api.get(`/places/${placeId}`).then((res) => setFreshHasLayout(!!res.data.data?.has_layout)).catch(() => {});
  }, [mounted, token, placeId]);
  useEffect(() => {
    const onScroll = () => setShowNudge(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToReviews = () => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });

  if (!place) return (
    <PageWrap>
      <Navbar />
      <div style={{ flex:1,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:16,padding:80 }}>
        <p style={{ fontSize:18, fontWeight:700 }}>장소를 찾을 수 없습니다.</p>
        <button onClick={() => router.back()} style={{ cursor:'pointer', fontSize:14 }}>돌아가기</button>
      </div>
      <Footer />
    </PageWrap>
  );

  const full: Place = details ? { ...place, ...details } : place;
  const track = (type: string) => api.post(`/places/${place.id}/events`, { event_type: type }).catch(() => {});

  const thumbSrc = place.thumbnail ?? '/place-placeholder.svg';
  const addr = place.road_address ?? place.address;
  const hasBaths = (full.bath_types?.length ?? 0) > 0;
  const hasSpecialRooms = (full.special_rooms?.length ?? 0) > 0;
  const hasAmenities = (full.amenities?.length ?? 0) > 0;
  const hasPriceTiers = place.price_tiers && Object.keys(place.price_tiers).length > 0;
  const hasSaunaSpec = full.sauna_type || full.sauna_temp || full.hot_bath_temp || full.cold_bath_temp || full.room_count;
  const hasFacilityData = AMENITY_DEFS.some((d) => getStatus(full, d) !== 'unknown');

  const profile = place.place_profile;
  const revSummary = place.review_summary;
  const hasProfile = profile && ((profile.highlights?.length ?? 0) > 0 || profile.signature || profile.atmosphere);
  const hasRevSummary = revSummary && (revSummary.overall || (revSummary.pros?.length ?? 0) > 0);

  return (
    <PageWrap>
      <Navbar />
      <Hero>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumbSrc} alt={place.name}
          onError={(e) => { (e.target as HTMLImageElement).src = '/place-placeholder.svg'; }} />
        <HeroOverlay />
        <HeroContent>
          <HeroTop>
            <BackBtn onClick={() => router.back()}><RiArrowLeftLine size={14} /> 목록으로</BackBtn>
            <BookmarkButton placeId={place.id} loggedIn={!!token} initial={!!details?.bookmarked} />
          </HeroTop>
          <HeroMeta>
            <HeroName>{place.name}</HeroName>
            <HeroBadges>
              {place.app_category?.map((cat) => <HeroPrimaryBadge key={cat}>{CATEGORY_LABEL[cat] ?? cat}</HeroPrimaryBadge>)}
              {place.gender_type && <HeroBadge>{place.gender_type}</HeroBadge>}
              {place.sauna_type  && <HeroBadge>{place.sauna_type}</HeroBadge>}
              {place.is_24hours  && <HeroBadge>24시간</HeroBadge>}
            </HeroBadges>
          </HeroMeta>
        </HeroContent>
      </Hero>

      <Content>
        <Main>
          <Card>
            <SectionTitle>한눈에 보기</SectionTitle>
            <PlaceGlance place={place} />
          </Card>

          {!!place.tips_preview?.length && (
            <Card>
              <SectionTitle>가기 전에 알아둘 것</SectionTitle>
              <PlaceTips preview={place.tips_preview} count={place.tips_count ?? 0} tips={token ? details?.tips : undefined} posts={details?.tips_posts} loginHref={`/login?redirect=/place/${place.id}`} />
            </Card>
          )}

          <Card>
            <SectionTitle>기본 정보</SectionTitle>
            <InfoList>
              {addr && <InfoRow><RiMapPin2Line size={15} /><span>{addr}</span></InfoRow>}
              {place.phone && <InfoRow><RiPhoneLine size={15} /><a href={`tel:${place.phone}`} onClick={() => track('call')}>{place.phone}</a></InfoRow>}
              {(place.open_hours ?? place.business_hours) && (
                <InfoRow>
                  <RiTimeLine size={15} />
                  <div>
                    <div>{place.open_hours ?? place.business_hours}</div>
                    {(place.business_hours_detail?.length ?? 0) > 0 && (
                      <HoursDetail>{place.business_hours_detail.map((h, i) => <div key={i}>{h}</div>)}</HoursDetail>
                    )}
                  </div>
                </InfoRow>
              )}
              {place.homepage && <InfoRow><RiGlobalLine size={15} /><a href={place.homepage} target="_blank" rel="noopener noreferrer" onClick={() => track('homepage')}>{place.homepage}</a></InfoRow>}
              {place.parking && <InfoRow><RiCarLine size={15} /><span>{place.parking}{place.parking_count ? ` (${place.parking_count}대)` : ''}</span></InfoRow>}
              {place.age_restriction && <InfoRow><RiGroupLine size={15} /><span>{place.age_restriction}</span></InfoRow>}
            </InfoList>
            {place.description && (
              <p style={{ marginTop:18,fontSize:14,lineHeight:1.75,color:'#616161',borderTop:'1px solid #f0f0f0',paddingTop:16 }}>{place.description}</p>
            )}
          </Card>

          {hasLayout(full.layout) ? (
            <Card>
              <SectionTitle>3D 배치도</SectionTitle>
              <LayoutViewer layout={full.layout} height={340} />
              <p style={{ marginTop:10, fontSize:12, color:'#9E9E9E' }}>손가락으로 돌려 보고, 공간을 누르면 이름과 온도가 보여요. 후기와 공개 자료로 만든 배치라 실제와 다를 수 있어요.</p>
            </Card>
          ) : (freshHasLayout ?? place.has_layout) && !token && (
            <Card>
              <SectionTitle>3D 배치도</SectionTitle>
              <LayoutTeaser href={`/login?redirect=/place/${place.id}`}>
                <img src="/brand/layout-teaser.jpg" alt="" />
                <div>
                  <strong>이곳의 탕, 사우나 배치를 3D로 볼 수 있어요</strong>
                  <span>로그인하고 3D로 보기</span>
                </div>
              </LayoutTeaser>
            </Card>
          )}

          {place.latitude != null && place.longitude != null && (
            <Card>
              <SectionTitle><RiMapPin2Line size={14} /> 위치</SectionTitle>
              <PlaceLocationMap lat={place.latitude} lng={place.longitude} name={place.name} />
              {addr && <p style={{ marginTop:12, fontSize:14, color:'#616161' }}>{addr}</p>}
            </Card>
          )}

          {hasProfile && (
            <Card>
              <SectionTitle>장소 특징</SectionTitle>
              {profile!.signature && <SignatureText>"{profile!.signature}"</SignatureText>}
              {(profile!.highlights?.length ?? 0) > 0 && (
                <HighlightList>
                  {profile!.highlights.map((h, i) => <HighlightItem key={i}>{h}</HighlightItem>)}
                </HighlightList>
              )}
              {(profile!.recommended_for?.length ?? 0) > 0 && (
                <TagRow style={{ marginTop: 14 }}>
                  {profile!.recommended_for.map((t, i) => <Tag key={i}>{t}</Tag>)}
                </TagRow>
              )}
              {(profile!.atmosphere || profile!.best_time || (profile!.tips?.length ?? 0) > 0 || profile!.caution) && (
                <ProfileMeta>
                  {profile!.atmosphere && (
                    <ProfileMetaRow>
                      <ProfileMetaLabel>분위기</ProfileMetaLabel>
                      <ProfileMetaValue>{profile!.atmosphere}</ProfileMetaValue>
                    </ProfileMetaRow>
                  )}
                  {profile!.best_time && (
                    <ProfileMetaRow>
                      <ProfileMetaLabel>방문 팁</ProfileMetaLabel>
                      <ProfileMetaValue>{profile!.best_time}</ProfileMetaValue>
                    </ProfileMetaRow>
                  )}
                  {(profile!.tips?.length ?? 0) > 0 && (
                    <ProfileMetaRow>
                      <ProfileMetaLabel>꿀팁</ProfileMetaLabel>
                      <ProfileMetaValue>{profile!.tips.join(', ')}</ProfileMetaValue>
                    </ProfileMetaRow>
                  )}
                  {profile!.caution && (
                    <ProfileMetaRow>
                      <ProfileMetaLabel>주의</ProfileMetaLabel>
                      <ProfileMetaValue>{profile!.caution}</ProfileMetaValue>
                    </ProfileMetaRow>
                  )}
                </ProfileMeta>
              )}
            </Card>
          )}

          {mounted && !token && (
            <Card>
              <SectionTitle><RiTempHotLine size={14} /> 사우나 정보</SectionTitle>
              <LockBody>
                <LockPreview aria-hidden>
                  <SpecRow><SpecLabel>사우나 온도</SpecLabel><SpecValue>90°C</SpecValue></SpecRow>
                  <SpecRow><SpecLabel>온탕 온도</SpecLabel><SpecValue>41°C</SpecValue></SpecRow>
                  <SpecRow><SpecLabel>냉탕 온도</SpecLabel><SpecValue>16°C</SpecValue></SpecRow>
                  <SpecRow><SpecLabel>탕 종류</SpecLabel><SpecValue>온탕, 열탕, 냉탕</SpecValue></SpecRow>
                </LockPreview>
                <LockOverlay>
                  <p>탕 종류와 온도, 특수 시설, 편의시설은<br />로그인하면 볼 수 있어요.</p>
                  <LockBtn href={`/login?redirect=/place/${place.id}`}>로그인하고 보기</LockBtn>
                </LockOverlay>
              </LockBody>
            </Card>
          )}

          {token && details && (
            <>
          {!hasSaunaSpec && (
            <Card>
              <SectionTitle><RiTempHotLine size={14} /> 사우나 정보</SectionTitle>
              <EmptyInfo>
                <p>아직 등록된 상세 정보가 없어요.<br />다녀오셨다면 온도, 탕 종류 등을 알려주세요!</p>
                <EmptyBtn onClick={() => setSuggestOpen(true)}><RiPencilLine size={14} /> 정보 알려주기</EmptyBtn>
              </EmptyInfo>
            </Card>
          )}

          {hasSaunaSpec && (
            <Card>
              <SectionTitle><RiTempHotLine size={14} /> 사우나 정보<SuggestBtn onClick={() => setSuggestOpen(true)}><RiPencilLine size={12} /> 제보</SuggestBtn></SectionTitle>
              {full.sauna_type && <SpecRow><SpecLabel>종류</SpecLabel><SpecValue>{full.sauna_type}</SpecValue></SpecRow>}
              {full.room_count && <SpecRow><SpecLabel>방 개수</SpecLabel><SpecValue>{full.room_count}개</SpecValue></SpecRow>}
              {full.sauna_temp && <SpecRow><SpecLabel><RiFireLine size={14} color="#EF5350" /> 사우나 온도</SpecLabel><SpecValue style={{color:'#C62828'}}>{full.sauna_temp}</SpecValue></SpecRow>}
              {full.hot_bath_temp && <SpecRow><SpecLabel><RiDropLine size={14} color="#E57373" /> 온탕 온도</SpecLabel><SpecValue style={{color:'#E57373'}}>{full.hot_bath_temp}</SpecValue></SpecRow>}
              {full.cold_bath_temp && <SpecRow><SpecLabel><RiSnowflakeLine size={14} color="#42A5F5" /> 냉탕 온도</SpecLabel><SpecValue style={{color:'#42A5F5'}}>{full.cold_bath_temp}</SpecValue></SpecRow>}
            </Card>
          )}

          {hasBaths && (
            <Card>
              <SectionTitle><RiDropLine size={14} /> 탕 종류</SectionTitle>
              <TankGrid>
                {[...full.bath_types].sort((a, b) => (BATH_ORDER.indexOf(a) + 1 || 99) - (BATH_ORDER.indexOf(b) + 1 || 99)).map((name) => {
                  const color = BATH_COLORS[name] ?? '#9E9E9E';
                  const temp = name === '냉탕' ? full.cold_bath_temp : name === '온탕' ? full.hot_bath_temp : null;
                  return (
                    <TankTile key={name} $color={color}>
                      <TankIcon $color={color}>{tankIcon(name, true)}</TankIcon>
                      <TankName>{name}</TankName>
                      {temp && <TankTemp $color={color}>{temp.replace('°C','')}<small>°C</small></TankTemp>}
                    </TankTile>
                  );
                })}
              </TankGrid>
            </Card>
          )}

          {hasSpecialRooms && (
            <Card>
              <SectionTitle><RiFireLine size={14} /> 특수 시설</SectionTitle>
              <TankGrid>
                {full.special_rooms.map((name) => {
                  const color = SPECIAL_COLORS[name] ?? '#9E9E9E';
                  return (
                    <TankTile key={name} $color={color}>
                      <TankIcon $color={color}>{tankIcon(name, false)}</TankIcon>
                      <TankName>{name}</TankName>
                    </TankTile>
                  );
                })}
              </TankGrid>
            </Card>
          )}

          {(hasFacilityData || hasAmenities) && (
            <Card>
              <SectionTitle>편의시설<SuggestBtn onClick={() => setSuggestOpen(true)}><RiPencilLine size={12} /> 제보</SuggestBtn></SectionTitle>
              <AmenityGrid>
                {AMENITY_DEFS.map((def) => {
                  const status = getStatus(full, def);
                  return (
                    <AmenityRow key={def.label} $status={status}>
                      <span>{def.label}</span>
                      <AmenityStatus $status={status}>
                        {status === 'yes' ? <RiCheckLine size={15} /> : status === 'no' ? <RiCloseLine size={15} /> : <RiSubtractLine size={15} />}
                      </AmenityStatus>
                    </AmenityRow>
                  );
                })}
                {(full.amenities ?? []).filter((a) => !AMENITY_DEFS.some((d) => d.label === a)).map((a) => (
                  <AmenityRow key={a} $status="yes">
                    <span>{a}</span>
                    <AmenityStatus $status="yes"><RiCheckLine size={15} /></AmenityStatus>
                  </AmenityRow>
                ))}
              </AmenityGrid>
            </Card>
          )}
            </>
          )}

          {hasRevSummary && (
            <Card>
              <SectionTitle>방문자 리뷰 요약</SectionTitle>
              {revSummary!.overall && <OverallText>{revSummary!.overall}</OverallText>}

              {((revSummary!.pros?.length ?? 0) > 0 || (revSummary!.cons?.length ?? 0) > 0) && (
                <ProConGrid>
                  {(revSummary!.pros?.length ?? 0) > 0 && (
                    <ProConBlock $type="pro">
                      <ProConLabel $type="pro">장점</ProConLabel>
                      <ProConList>
                        {revSummary!.pros.map((p, i) => <ProConItem key={i} $type="pro">{p}</ProConItem>)}
                      </ProConList>
                    </ProConBlock>
                  )}
                  {(revSummary!.cons?.length ?? 0) > 0 && (
                    <ProConBlock $type="con">
                      <ProConLabel $type="con">아쉬운 점</ProConLabel>
                      <ProConList>
                        {revSummary!.cons.map((c, i) => <ProConItem key={i} $type="con">{c}</ProConItem>)}
                      </ProConList>
                    </ProConBlock>
                  )}
                </ProConGrid>
              )}

              {(revSummary!.keywords?.length ?? 0) > 0 && (
                <KeywordRow>
                  {revSummary!.keywords.map((k, i) => <Keyword key={i}>{k}</Keyword>)}
                </KeywordRow>
              )}

              {revSummary!.sentiment_breakdown && (() => {
                const { positive, neutral, negative } = revSummary!.sentiment_breakdown!;
                return (
                  <>
                    <SentimentBar>
                      <SentimentSeg $color="#22C55E" $pct={positive} />
                      <SentimentSeg $color="#D4D4D4" $pct={neutral} />
                      <SentimentSeg $color="#EF4444" $pct={negative} />
                    </SentimentBar>
                    <SentimentLabels>
                      <span>긍정 {positive}%</span>
                      <span>중립 {neutral}%</span>
                      <span>부정 {negative}%</span>
                    </SentimentLabels>
                  </>
                );
              })()}

              {(revSummary!.representative_reviews?.length ?? 0) > 0 && (
                <QuoteList>
                  {revSummary!.representative_reviews.map((q, i) => <Quote key={i}>{q}</Quote>)}
                </QuoteList>
              )}
            </Card>
          )}

          <ReviewsSection placeId={place.id} />
        </Main>

        <Sidebar>
          <Card>
            {(place.visitor_review_count || place.blog_review_count) && (
              <>
                <SectionTitle><RiStarFill size={13} color="#EAB308" /> 네이버 리뷰</SectionTitle>
                <ReviewStat style={{ marginBottom:14 }}>
                  {place.visitor_review_count && <ReviewNum><span>{place.visitor_review_count.toLocaleString()}</span><span>방문자</span></ReviewNum>}
                  {place.blog_review_count && <ReviewNum><span>{place.blog_review_count.toLocaleString()}</span><span>블로그</span></ReviewNum>}
                </ReviewStat>
              </>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#9E9E9E', marginBottom: 14 }}>
              <RiEyeLine size={13} /> 조회 {(place.views ?? 0).toLocaleString()}
            </div>
            <ReviewCtaBtn onClick={scrollToReviews}>
              <RiPencilLine size={15} /> 이곳 리뷰 남기기
            </ReviewCtaBtn>
            <NaverBtn href={`https://map.naver.com/p/entry/place/${place.naver_place_id}`} target="_blank" rel="noopener noreferrer" onClick={() => track('naver_map')}>
              <RiMapPin2Line size={13} /> 네이버 지도에서 보기
            </NaverBtn>
            <InfoSuggestCta onClick={() => setSuggestOpen(true)}>
              <RiPencilLine size={13} /> 정보 수정/제보하기
            </InfoSuggestCta>
            <ShareButton id={place.id} name={place.name} />
          </Card>

          {regionLinks && (
            <Card>
              <SectionTitle><RiMapPin2Line size={14} /> 이 지역 더 보기</SectionTitle>
              <RegionMoreLink href={`/sauna/${regionLinks.region.slug}`}>
                <span>{regionLinks.region.name} 사우나, 찜질방</span><span>›</span>
              </RegionMoreLink>
              {regionLinks.sigungu && (
                <RegionMoreLink href={`/sauna/${regionLinks.region.slug}/${regionLinks.sigungu.slug}`}>
                  <span>{regionLinks.sigungu.label} 사우나, 목욕탕</span><span>›</span>
                </RegionMoreLink>
              )}
            </Card>
          )}

          {(hasPriceTiers || (place.price_info?.length ?? 0) > 0 || place.admission_fee) && (
            <Card>
              <SectionTitle><RiCoinLine size={14} /> 입장료</SectionTitle>
              {place.admission_fee && !hasPriceTiers && <p style={{ fontSize:16,fontWeight:800,marginBottom:8 }}>{place.admission_fee}</p>}
              {hasPriceTiers && Object.entries(place.price_tiers).map(([tier, price]) => <PriceRow key={tier}><span>{tier}</span><strong>{price as string}</strong></PriceRow>)}
              {!hasPriceTiers && (place.price_info ?? []).filter((line) => line !== place.admission_fee).map((line, i) => <p key={i} style={{ fontSize:13,color:'#616161',marginBottom:4 }}>{line}</p>)}
            </Card>
          )}
        </Sidebar>
      </Content>
      <NearbyPlacesSection currentPlaceId={place.id} address={place.road_address ?? place.address} />

      {showNudge && !nudgeDismissed && (
        <NudgeBar>
          <NudgeText>다녀오셨다면 후기를 남겨주세요</NudgeText>
          <NudgeBtn onClick={() => { setNudgeDismissed(true); scrollToReviews(); }}>후기 쓰기</NudgeBtn>
          <NudgeClose onClick={() => setNudgeDismissed(true)} aria-label="닫기"><RiCloseLine size={18} /></NudgeClose>
        </NudgeBar>
      )}

      <ActionBar>
        {place.phone && <ActionItem href={`tel:${place.phone}`} onClick={() => track('call')}><RiPhoneLine size={20} />전화</ActionItem>}
        <ActionItem href={`https://map.naver.com/p/entry/place/${place.naver_place_id}`} target="_blank" rel="noopener noreferrer" onClick={() => track('naver_map')}><RiMapPin2Line size={20} />길찾기</ActionItem>
        <ActionItem as="button" type="button" onClick={() => sharePlace(place.id, place.name)}><RiShareLine size={20} />공유</ActionItem>
        <ActionMain onClick={scrollToReviews}>후기 쓰기</ActionMain>
      </ActionBar>

      <SuggestionModal place={full} open={suggestOpen} onClose={() => setSuggestOpen(false)} />

      <Footer />
      <ActionSpace />
    </PageWrap>
  );
}
