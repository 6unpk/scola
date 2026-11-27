import { CATEGORY_LABEL } from './config';
import type { SearchPlace } from './api';

const SKIP = /주차|쿠폰|회원|사물함|이불|대여|키워드|인원|매|월|연간|세신|때|마사지|아동|소인|어린이|경로|\d+세|코스|테라피|케어|관리|min|\d+분|차$|커피|음료/;
const PREFER = /^(대인|성인|어른|남자|남성|일반|목욕|입욕|입장|사우나)/;
const PRICE = /^(.*?)\s*(\d{1,3}(?:,\d{3})+|\d{4,6})\s*원$/;

export function priceLabel(lines: string[] | null | undefined) {
  const found = (lines ?? [])
    .map((l) => l.trim())
    .filter((l) => !SKIP.test(l))
    .map((l) => l.match(PRICE))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => ({ name: m[1].trim(), amount: Number(m[2].replace(/,/g, '')) }))
    .filter((p) => p.amount >= 3000 && p.amount <= 100000);
  const pick = found.find((p) => PREFER.test(p.name)) ?? found[0];
  if (!pick) return null;
  return `${pick.name || '입장료'} ${pick.amount.toLocaleString('ko-KR')}원`;
}

function toRad(d: number) {
  return (d * Math.PI) / 180;
}

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(km: number) {
  return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
}

export function placeDistance(place: SearchPlace, coords: { latitude: number; longitude: number } | null) {
  if (!coords || place.latitude == null || place.longitude == null) return null;
  return formatDistance(distanceKm(coords.latitude, coords.longitude, Number(place.latitude), Number(place.longitude)));
}

export function shortArea(addr: string | null | undefined) {
  return (addr ?? '').split(' ').slice(1, 3).join(' ');
}

export function categoryText(cats: string[] | undefined) {
  return (cats ?? []).map((c) => CATEGORY_LABEL[c]).filter(Boolean).slice(0, 2).join(', ');
}

export function highlights(place: SearchPlace) {
  return (place.place_profile?.highlights ?? []).filter((h) => h.length <= 14).slice(0, 2);
}
