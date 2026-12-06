'use client';

import styled from 'styled-components';
import Link from 'next/link';

export const PageWrap = styled.div`
  height: 100dvh;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.white};
`;

export const MapBody = styled.div`
  flex: 1;
  min-height: 0;
  position: relative;
  display: grid;
  grid-template-columns: 380px 1fr;
  grid-template-rows: auto 1fr;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: flex;
    flex-direction: column;
  }
`;

export const Controls = styled.div`
  grid-column: 1;
  grid-row: 1;
  padding: 16px 16px 12px;
  border-right: 1px solid ${({ theme }) => theme.colors.gray200};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: white;
  z-index: 2;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    border-right: none;
    padding: 10px 12px 8px;
    gap: 8px;
  }
`;

export const PanelTitle = styled.h1`
  font-size: 18px;
  font-weight: 900;
  color: ${({ theme }) => theme.colors.dark};
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) { display: none; }
`;

export const SearchInput = styled.input`
  width: 100%;
  padding: 11px 14px;
  border: 1.5px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.md};
  font-size: 16px;
  color: ${({ theme }) => theme.colors.dark};
  outline: none;
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; }
  &::placeholder { color: ${({ theme }) => theme.colors.gray400}; }
`;

export const ChipRow = styled.div`
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const ChipDot = styled.i`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
`;

export const Chip = styled.button<{ $active: boolean }>`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radius.full};
  font-size: 13px;
  font-weight: 700;
  border: 1.5px solid ${({ $active, theme }) => ($active ? theme.colors.primary : theme.colors.gray200)};
  background: ${({ $active, theme }) => ($active ? theme.colors.primaryLight : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.primary : theme.colors.gray700)};
`;

export const Sheet = styled.aside<{ $open: boolean }>`
  grid-column: 1;
  grid-row: 2;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid ${({ theme }) => theme.colors.gray200};
  background: white;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 5;
    height: ${({ $open }) => ($open ? '58%' : '104px')};
    border-right: none;
    border-radius: 18px 18px 0 0;
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
    transition: height 0.2s ease;
  }
`;

export const Handle = styled.button`
  display: none;
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: block;
    flex-shrink: 0;
    width: 100%;
    height: 26px;
    touch-action: none;
    cursor: grab;
    position: relative;
    &::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 9px;
      width: 40px;
      height: 4px;
      margin-left: -20px;
      border-radius: 2px;
      background: ${({ theme }) => theme.colors.gray200};
    }
  }
`;

export const SheetScroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
`;

export const ListHead = styled.div`
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px 10px;
  background: white;
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray500};
  strong { color: ${({ theme }) => theme.colors.dark}; font-weight: 800; }
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) { padding-top: 2px; touch-action: none; }
`;

export const SortTabs = styled.div`
  display: flex;
  gap: 2px;
  flex-shrink: 0;
  button { padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 700; color: ${({ theme }) => theme.colors.gray400}; }
  button[aria-pressed='true'] { color: ${({ theme }) => theme.colors.dark}; background: ${({ theme }) => theme.colors.gray50}; }
`;

export const Item = styled.button<{ $active: boolean }>`
  display: flex;
  gap: 12px;
  width: 100%;
  text-align: left;
  padding: 14px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
  background: ${({ $active, theme }) => ($active ? theme.colors.primaryLight : 'white')};
  &:hover { background: ${({ $active, theme }) => ($active ? theme.colors.primaryLight : '#fafafa')}; }
  img { width: 72px; height: 72px; border-radius: 10px; object-fit: cover; flex-shrink: 0; background: ${({ theme }) => theme.colors.gray100}; }
`;

export const ItemText = styled.div`
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  strong { font-size: 15px; font-weight: 800; color: ${({ theme }) => theme.colors.dark}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

export const Meta = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.gray500};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  b { font-weight: 700; }
`;

export const Hint = styled.p`
  padding: 16px;
  font-size: 12px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.gray400};
  text-align: center;
`;

export const Detail = styled.div`
  padding-bottom: 20px;
`;

export const BackBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin: 10px 12px 6px;
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.gray600};
`;

export const Photo = styled.img`
  display: block;
  width: calc(100% - 32px);
  margin: 0 16px;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.gray100};
`;

export const DetailBody = styled.div`
  padding: 14px 16px 0;
  h2 { font-size: 20px; font-weight: 900; color: ${({ theme }) => theme.colors.dark}; line-height: 1.3; }
`;

export const Badges = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray500};
`;

export const Badge = styled.span`
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.primary};
`;

export const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin: 16px 0;
`;

export const ActionBtn = styled.a<{ $primary?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 0;
  border-radius: 10px;
  border: 1px solid ${({ $primary, theme }) => ($primary ? theme.colors.primary : theme.colors.gray200)};
  background: ${({ $primary, theme }) => ($primary ? theme.colors.primary : 'white')};
  color: ${({ $primary, theme }) => ($primary ? 'white' : theme.colors.gray700)};
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  &[aria-disabled='true'] { opacity: 0.35; pointer-events: none; }
`;

export const InfoRow = styled.div`
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.gray100};
  font-size: 14px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.gray700};
  svg { flex-shrink: 0; margin-top: 3px; color: ${({ theme }) => theme.colors.gray400}; }
  a { color: ${({ theme }) => theme.colors.dark}; text-decoration: underline; }
  ul { display: flex; flex-direction: column; gap: 2px; }
`;

export const MapArea = styled.div`
  grid-column: 2;
  grid-row: 1 / 3;
  min-width: 0;
  min-height: 0;
  position: relative;
  background: ${({ theme }) => theme.colors.gray50};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    flex: 1;
  }
`;

export const MapFallback = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  text-align: center;
  padding: 24px;
  color: ${({ theme }) => theme.colors.gray500};
  font-size: 14px;
  strong { color: ${({ theme }) => theme.colors.dark}; font-size: 16px; font-weight: 800; }
`;

export const RegionLinks = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 16px 20px;
`;

export const RegionLink = styled(Link)`
  padding: 5px 11px;
  border-radius: ${({ theme }) => theme.radius.full};
  font-size: 12px;
  font-weight: 600;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  color: ${({ theme }) => theme.colors.gray700};
  &:hover { border-color: ${({ theme }) => theme.colors.primary}; color: ${({ theme }) => theme.colors.primary}; }
`;

export const SectionLabel = styled.p`
  padding: 16px 16px 8px;
  font-size: 13px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.dark};
`;
