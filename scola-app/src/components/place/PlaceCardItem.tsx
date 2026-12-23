'use client';

import styled from 'styled-components';
import { Star, MapPin, Clock, Box, ListChecks } from 'lucide-react';
import LazyImage from '@/components/ui/LazyImage';
import type { Place } from '@/types/place';
import { cardBase, cardHover, cardThumbDivider, tagBase } from '@/components/ui/Card';

// ─── Styled ───────────────────────────────────────────────────────────────────

export const PlaceCard = styled.div`
  flex: 0 0 260px;
  min-width: 0;
  max-width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  ${cardBase}
  ${cardHover}
`;

export const PlaceThumbnail = styled.div`
  position: relative;
  height: 140px;
  overflow: hidden;
  ${cardThumbDivider}
`;

export const PlaceBody = styled.div`padding: 14px; flex: 1;`;

const Badges = styled.div`
  position: absolute;
  top: 8px;
  left: 8px;
  right: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  pointer-events: none;
`;

const Badge = styled.span<{ $accent?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 8px;
  border-radius: 999px;
  background: ${({ $accent, theme }) => ($accent ? theme.colors.primary : 'rgba(13,13,13,0.78)')};
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 2px 6px rgba(0,0,0,0.2);
`;

export function DetailBadges({ place }: { place: Pick<Place, 'has_layout' | 'has_details' | 'ad_id'> }) {
  if (!place.has_layout && !place.has_details && !place.ad_id) return null;
  return (
    <Badges>
      {place.ad_id && <Badge style={{ background: '#fff', color: '#0D0D0D', border: '1px solid rgba(13,13,13,0.2)' }}>광고</Badge>}
      {place.has_layout && <Badge $accent><Box size={11} strokeWidth={2.6} />3D 배치도</Badge>}
      {place.has_details && <Badge><ListChecks size={11} strokeWidth={2.6} />상세 정보</Badge>}
    </Badges>
  );
}

export const PlaceName = styled.h3`
  font-size: 15px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const PlaceAddr = styled.p`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.gray500};
  display: flex;
  align-items: center;
  gap: 3px;
  margin-bottom: 10px;
  overflow: hidden;
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const PlaceTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 10px;
`;

export const PlaceTag = styled.span`
  ${tagBase}
`;

export const PlaceMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const PlaceRating = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.dark};
`;

export const PlaceHours = styled.div`
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  color: ${({ theme }) => theme.colors.gray500};
  margin-top: 8px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

export const SkeletonCard = styled.div`
  flex: 0 0 260px;
  background: white;
  border: 2px solid ${({ theme }) => theme.colors.gray100};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
`;

export const SkeletonThumb = styled.div`
  height: 140px;
  background: ${({ theme }) => theme.colors.gray100};
`;

export const SkeletonBody = styled.div`
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const SkeletonLine = styled.div<{ $w?: string }>`
  height: 12px;
  border-radius: 4px;
  background: ${({ theme }) => theme.colors.gray100};
  width: ${({ $w }) => $w ?? '100%'};
`;

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  place: Place;
  onClick: () => void;
}

export default function PlaceCardItem({ place, onClick }: Props) {
  const tags = place.tags?.length ? place.tags : (place.amenities ?? []);
  const addr = place.road_address ?? place.address ?? '';

  return (
    <PlaceCard onClick={onClick}>
      <PlaceThumbnail>
        <LazyImage
          src={place.thumbnail ?? '/place-placeholder.svg'}
          alt={place.name}
          fallback="/place-placeholder.svg"
        />
        <DetailBadges place={place} />
      </PlaceThumbnail>
      <PlaceBody>
        <PlaceName>{place.name}</PlaceName>
        <PlaceAddr><MapPin size={11} /><span>{addr}</span></PlaceAddr>
        <PlaceTags>
          {tags.slice(0, 3).map((tag) => <PlaceTag key={tag}>{tag}</PlaceTag>)}
        </PlaceTags>
        <PlaceMeta>
          <PlaceRating>
            <Star size={13} fill="#EAB308" color="#EAB308" />
            <span style={{ fontWeight: 400, color: '#9E9E9E', fontSize: 12 }}>
              리뷰 {(place.visitor_review_count ?? 0).toLocaleString()}개
            </span>
          </PlaceRating>
        </PlaceMeta>
        {(place.open_hours ?? place.business_hours) && (
          <PlaceHours>
            <Clock size={11} />{place.open_hours ?? place.business_hours}
          </PlaceHours>
        )}
      </PlaceBody>
    </PlaceCard>
  );
}
