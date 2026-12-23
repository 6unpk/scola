import { useEffect, useState } from 'react';
import api from '@/lib/api';
import type { Place } from '@/types/place';

const hit = (id: number, kind: 'view' | 'click') => api.post(`/api/v1/ads/${id}/hit`, { kind }).catch(() => {});

export function useSponsored(keys: string[]) {
  const [ads, setAds] = useState<Place[]>([]);
  const joined = keys.join('|');

  useEffect(() => {
    let live = true;
    api.get<{ data: { id: number; place: Place }[] }>('/api/v1/ads', { params: { keys: joined.split('|') } })
      .then((res) => {
        if (!live) return;
        const rows = res.data.data.map((row) => ({ ...row.place, ad_id: row.id }));
        setAds(rows);
        rows.forEach((row) => hit(row.ad_id, 'view'));
      })
      .catch(() => {});
    return () => { live = false; };
  }, [joined]);

  return ads;
}

export const withSponsored = (ads: Place[], places: Place[]) => [...ads, ...places.filter((place) => !ads.some((ad) => ad.id === place.id))];

export const adClick = (place: Place) => { if (place.ad_id) hit(place.ad_id, 'click'); };
