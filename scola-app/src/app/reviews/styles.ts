import styled from 'styled-components';
import Link from 'next/link';

export const PageWrap = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.gray50};
  display: flex;
  flex-direction: column;
`;

export const Header = styled.div`
  background: ${({ theme }) => theme.colors.dark};
  padding: 32px 16px 0;
`;

export const HeaderInner = styled.div`
  max-width: 720px;
  margin: 0 auto;
`;

export const HeaderTitle = styled.h1`
  font-size: 28px;
  font-weight: 900;
  color: white;
  line-height: 1.2;
`;

export const HeaderSub = styled.p`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.55);
  margin-top: 6px;
`;

export const Tabs = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 20px 0 16px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const Tab = styled.button<{ $active: boolean }>`
  flex-shrink: 0;
  padding: 8px 16px;
  border-radius: ${({ theme }) => theme.radius.full};
  font-size: 14px;
  font-weight: 700;
  background: ${({ $active, theme }) => ($active ? theme.colors.primary : 'rgba(255,255,255,0.12)')};
  color: ${({ $active }) => ($active ? 'white' : 'rgba(255,255,255,0.75)')};
`;

export const Body = styled.div`
  flex: 1;
  max-width: 752px;
  margin: 0 auto;
  width: 100%;
  padding: 20px 16px 64px;
`;

export const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const Card = styled.article`
  background: white;
  border: 1px solid ${({ theme }) => theme.colors.gray100};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 16px;
  cursor: pointer;
  transition: border-color 0.15s;
  &:hover { border-color: ${({ theme }) => theme.colors.gray300}; }
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

export const Badge = styled.span<{ $visit: boolean }>`
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.radius.full};
  font-size: 11px;
  font-weight: 700;
  background: ${({ $visit, theme }) => ($visit ? theme.colors.primaryLight : theme.colors.gray50)};
  color: ${({ $visit, theme }) => ($visit ? theme.colors.primary : theme.colors.gray700)};
`;

export const Author = styled.span`
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.dark};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Time = styled.span`
  flex-shrink: 0;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.gray400};
`;

export const PlaceLine = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 10px;
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.dark};
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-right: 4px; }
`;

export const Stars = styled.span`
  display: inline-flex;
  flex-shrink: 0;
`;

export const Text = styled.p<{ $clamp?: boolean }>`
  margin-top: 8px;
  font-size: 15px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.dark};
  white-space: pre-wrap;
  word-break: break-word;
  ${({ $clamp }) => $clamp && `
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  `}
`;

export const Thumbs = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-top: 10px;
  max-width: 360px;
`;

export const Thumb = styled.div`
  position: relative;
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.gray100};
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

export const MoreCount = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  color: white;
  font-size: 16px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const Foot = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 12px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.gray500};
  svg { color: ${({ theme }) => theme.colors.gray500}; }
`;

export const LoadMore = styled.button`
  display: block;
  margin: 20px auto 0;
  padding: 10px 24px;
  border-radius: ${({ theme }) => theme.radius.full};
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  background: white;
  font-size: 14px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.gray700};
  &:disabled { opacity: 0.5; }
`;

export const Empty = styled.div`
  text-align: center;
  padding: 64px 0;
  color: ${({ theme }) => theme.colors.gray500};
  font-size: 14px;
  strong { display: block; font-size: 16px; color: ${({ theme }) => theme.colors.dark}; margin-bottom: 6px; }
`;

export const Skeleton = styled.div`
  height: 120px;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: linear-gradient(90deg, #ececec 25%, #f5f5f5 50%, #ececec 75%);
  background-size: 200% 100%;
  animation: shimmer 1.2s infinite;
  @keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
`;

export const Detail = styled.article`
  background: white;
  border: 1px solid ${({ theme }) => theme.colors.gray100};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 20px;
`;

export const DetailHead = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const IconBtn = styled.button`
  margin-left: auto;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme }) => theme.colors.gray500};
  display: flex;
  &:hover { background: ${({ theme }) => theme.colors.gray50}; }
`;

export const PlaceCard = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  padding: 10px;
  border: 1px solid ${({ theme }) => theme.colors.gray100};
  border-radius: ${({ theme }) => theme.radius.lg};
  img { width: 52px; height: 52px; border-radius: ${({ theme }) => theme.radius.md}; object-fit: cover; background: ${({ theme }) => theme.colors.gray100}; }
  strong { display: block; font-size: 15px; font-weight: 800; color: ${({ theme }) => theme.colors.dark}; }
  small { display: block; font-size: 12px; color: ${({ theme }) => theme.colors.gray500}; margin-top: 2px; }
`;

export const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
  span {
    padding: 4px 10px;
    border-radius: ${({ theme }) => theme.radius.full};
    background: ${({ theme }) => theme.colors.primaryLight};
    color: ${({ theme }) => theme.colors.primary};
    font-size: 12px;
    font-weight: 600;
  }
`;

export const Photos = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
  img { width: 100%; border-radius: ${({ theme }) => theme.radius.lg}; display: block; background: ${({ theme }) => theme.colors.gray100}; }
`;

export const Actions = styled.div`
  display: flex;
  gap: 18px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid ${({ theme }) => theme.colors.gray100};
`;

export const Action = styled.button<{ $on?: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: ${({ $on, theme }) => ($on ? theme.colors.primary : theme.colors.gray700)};
`;

export const Comments = styled.section`
  margin-top: 12px;
  background: white;
  border: 1px solid ${({ theme }) => theme.colors.gray100};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 4px 20px 16px;
`;

export const Comment = styled.div`
  padding: 12px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
  p { margin-top: 4px; font-size: 15px; line-height: 1.55; white-space: pre-wrap; word-break: break-word; }
`;

export const CommentForm = styled.form`
  display: flex;
  gap: 8px;
  margin-top: 14px;
  textarea {
    flex: 1;
    min-height: 44px;
    max-height: 140px;
    padding: 11px 14px;
    border-radius: ${({ theme }) => theme.radius.md};
    border: 1px solid ${({ theme }) => theme.colors.gray200};
    font-size: 16px;
    resize: vertical;
    font-family: inherit;
  }
  button {
    flex-shrink: 0;
    padding: 0 18px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.primary};
    color: white;
    font-weight: 700;
    &:disabled { opacity: 0.4; }
  }
`;

export const LoginPrompt = styled.button`
  width: 100%;
  margin-top: 14px;
  height: 46px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.gray50};
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 700;
  font-size: 14px;
`;

export const Menu = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 20;
  min-width: 140px;
  background: white;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
  button {
    display: block;
    width: 100%;
    text-align: left;
    padding: 11px 14px;
    font-size: 14px;
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 600;
    &:hover { background: ${({ theme }) => theme.colors.gray50}; }
  }
`;

export const ReasonList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  button {
    text-align: left;
    padding: 12px 14px;
    border-radius: ${({ theme }) => theme.radius.md};
    border: 1px solid ${({ theme }) => theme.colors.gray200};
    font-size: 14px;
    font-weight: 600;
    &:hover { border-color: ${({ theme }) => theme.colors.primary}; color: ${({ theme }) => theme.colors.primary}; }
  }
`;

export const RuleList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  li { font-size: 14px; line-height: 1.55; padding-left: 12px; position: relative; }
  li::before { content: '-'; position: absolute; left: 0; color: ${({ theme }) => theme.colors.primary}; font-weight: 800; }
`;

export const PrimaryBtn = styled.button`
  width: 100%;
  height: 46px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  font-weight: 800;
  &:disabled { opacity: 0.5; }
`;

export const Back = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.gray600};
`;
