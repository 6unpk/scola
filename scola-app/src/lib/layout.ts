export interface LayoutZone {
  type: string;
  label?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  temp?: number;
  door?: 'n' | 's' | 'e' | 'w' | 'none';
  color?: string;
}

export interface LayoutFloor {
  name: string;
  w?: number;
  h?: number;
  zones: LayoutZone[];
}

export interface PlaceLayout {
  version?: number;
  floors: LayoutFloor[];
}

export const ZONE_META: Record<string, { label: string; color: string; kind: 'pool' | 'room' | 'area' | 'mark'; wall?: number }> = {
  hot: { label: '온탕', color: '#E8734A', kind: 'pool' },
  cold: { label: '냉탕', color: '#4A90D9', kind: 'pool' },
  outdoor: { label: '노천탕', color: '#6BB8A8', kind: 'pool' },
  dry: { label: '건식 사우나', color: '#C8955C', kind: 'room', wall: 1.6 },
  steam: { label: '습식 사우나', color: '#9FB7C9', kind: 'room', wall: 1.6 },
  kiln: { label: '불한증막', color: '#8C4A3A', kind: 'room', wall: 1.6 },
  salt: { label: '소금방', color: '#E2D9C6', kind: 'room', wall: 1.2 },
  ice: { label: '얼음방', color: '#A9DDF0', kind: 'room', wall: 1.2 },
  sleep: { label: '수면실', color: '#7F7AA8', kind: 'room', wall: 1.2 },
  rest: { label: '휴게실', color: '#CFC6B4', kind: 'room', wall: 0.6 },
  food: { label: '식당', color: '#F0B54A', kind: 'room', wall: 0.6 },
  kids: { label: '키즈존', color: '#F29BB5', kind: 'room', wall: 0.6 },
  gym: { label: '헬스장', color: '#8E9AA6', kind: 'room', wall: 0.6 },
  seshin: { label: '세신', color: '#B7A6E0', kind: 'room', wall: 0.9 },
  locker: { label: '탈의실', color: '#C9C9C9', kind: 'room', wall: 0.9 },
  shower: { label: '샤워', color: '#BFE3F2', kind: 'room', wall: 0.9 },
  entrance: { label: '입구', color: '#A62121', kind: 'mark' },
  stairs: { label: '계단', color: '#6D6D6D', kind: 'mark' },
  pool: { label: '탕', color: '#6FB7D6', kind: 'pool' },
  room: { label: '방', color: '#CFC6B4', kind: 'room', wall: 1 },
  area: { label: '구역', color: '#E2D3B5', kind: 'area' },
  mark: { label: '표시', color: '#A62121', kind: 'mark' },
};

export function hasLayout(layout: PlaceLayout | null | undefined): layout is PlaceLayout {
  return !!layout?.floors?.some((f) => f.zones?.length > 0);
}
