import styled from 'styled-components';
import Link from 'next/link';

export const PageWrap = styled.div`
  min-height: 100vh;
  background: white;
  display: flex;
  flex-direction: column;
`;

export const Body = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  padding: 32px 16px 64px;
`;

export const BoardTitle = styled.h1`
  font-size: 24px;
  font-weight: 900;
  color: ${({ theme }) => theme.colors.dark};
  a { color: inherit; }
`;

export const BoardDesc = styled.p`
  margin-top: 4px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.gray500};
`;

export const BoardInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 20px;
  margin-bottom: 8px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray500};
  strong { color: ${({ theme }) => theme.colors.primary}; }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  border-top: 2px solid ${({ theme }) => theme.colors.dark};
  font-size: 14px;

  th {
    height: 42px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.gray700};
    background: ${({ theme }) => theme.colors.gray50};
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};
  }
  td {
    height: 46px;
    padding: 8px 6px;
    text-align: center;
    color: ${({ theme }) => theme.colors.gray600};
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  tbody tr:hover td { background: #fafafa; }
  .num { width: 70px; }
  .author { width: 120px; }
  .date { width: 80px; }
  .count { width: 56px; }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    thead, .num, .author, .date, .count { display: none; }
    td.subject { height: auto; padding: 12px 4px; }
  }
`;

export const Subject = styled.td`
  text-align: left !important;
  white-space: normal !important;
`;

export const SubjectLink = styled(Link)`
  display: inline;
  color: ${({ theme }) => theme.colors.dark};
  font-weight: 500;
  word-break: break-all;
  &:hover { text-decoration: underline; }
  em { font-style: normal; color: ${({ theme }) => theme.colors.gray500}; margin-right: 4px; }
`;

export const CommentCount = styled.span`
  margin-left: 4px;
  font-size: 12px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.primary};
`;

export const Icon = styled.span`
  display: inline-flex;
  vertical-align: -2px;
  margin-left: 4px;
  color: ${({ theme }) => theme.colors.gray400};
`;

export const NewBadge = styled.span`
  display: inline-block;
  margin-left: 4px;
  padding: 0 4px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 800;
  line-height: 15px;
  color: white;
  background: ${({ theme }) => theme.colors.primary};
  vertical-align: 1px;
`;

export const MobileMeta = styled.div`
  display: none;
  margin-top: 6px;
  gap: 10px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.gray500};
  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) { display: flex; flex-wrap: wrap; }
`;

export const EmptyRow = styled.td`
  height: 160px !important;
  color: ${({ theme }) => theme.colors.gray500} !important;
`;

export const Pager = styled.nav`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 24px;
`;

export const PageLink = styled.button<{ $active?: boolean }>`
  min-width: 34px;
  height: 34px;
  padding: 0 8px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.dark : theme.colors.gray200)};
  background: ${({ $active, theme }) => ($active ? theme.colors.dark : 'white')};
  color: ${({ $active, theme }) => ($active ? 'white' : theme.colors.gray700)};
  font-size: 13px;
  font-weight: 600;
  &:disabled { opacity: 0.4; }
`;

export const SearchForm = styled.form`
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 20px;
  input {
    width: 240px;
    max-width: 60vw;
    height: 38px;
    padding: 0 12px;
    border: 1px solid ${({ theme }) => theme.colors.gray200};
    border-radius: ${({ theme }) => theme.radius.sm};
    font-size: 16px;
  }
`;

export const Btn = styled.button<{ $primary?: boolean }>`
  height: 38px;
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ $primary, theme }) => ($primary ? theme.colors.primary : theme.colors.gray200)};
  background: ${({ $primary, theme }) => ($primary ? theme.colors.primary : 'white')};
  color: ${({ $primary, theme }) => ($primary ? 'white' : theme.colors.gray700)};
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  &:disabled { opacity: 0.4; }
`;

export const BtnLink = styled(Link)<{ $primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  height: 38px;
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ $primary, theme }) => ($primary ? theme.colors.primary : theme.colors.gray200)};
  background: ${({ $primary, theme }) => ($primary ? theme.colors.primary : 'white')};
  color: ${({ $primary, theme }) => ($primary ? 'white' : theme.colors.gray700)};
  font-size: 14px;
  font-weight: 600;
`;

export const ViewHead = styled.div`
  margin-top: 20px;
  border-top: 2px solid ${({ theme }) => theme.colors.dark};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};
  padding: 18px 4px 14px;
`;

export const ViewTitle = styled.h2`
  font-size: 20px;
  font-weight: 800;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.dark};
  word-break: break-all;
`;

export const ViewMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin-top: 10px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray500};
  strong { color: ${({ theme }) => theme.colors.dark}; font-weight: 700; }
`;

export const ViewBody = styled.div`
  padding: 24px 4px 8px;
  min-height: 120px;
`;

export const PlaceBox = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  margin-bottom: 20px;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.gray50};
  img { width: 56px; height: 56px; border-radius: ${({ theme }) => theme.radius.sm}; object-fit: cover; flex-shrink: 0; }
  strong { display: block; font-size: 15px; font-weight: 800; color: ${({ theme }) => theme.colors.dark}; }
  small { display: block; margin-top: 2px; font-size: 12px; color: ${({ theme }) => theme.colors.gray500}; }
`;

export const Content = styled.p`
  font-size: 16px;
  line-height: 1.8;
  color: ${({ theme }) => theme.colors.dark};
  white-space: pre-wrap;
  word-break: break-word;
`;

export const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 16px;
  span {
    padding: 3px 10px;
    border-radius: ${({ theme }) => theme.radius.full};
    border: 1px solid ${({ theme }) => theme.colors.gray200};
    font-size: 12px;
    color: ${({ theme }) => theme.colors.gray700};
  }
`;

export const Photos = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
  img { max-width: 100%; border-radius: ${({ theme }) => theme.radius.sm}; display: block; }
`;

export const Recommend = styled.div`
  display: flex;
  justify-content: center;
  margin: 32px 0 24px;
`;

export const RecommendBtn = styled.button<{ $on: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  width: 76px;
  height: 64px;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ $on, theme }) => ($on ? theme.colors.primary : theme.colors.gray200)};
  color: ${({ $on, theme }) => ($on ? theme.colors.primary : theme.colors.gray700)};
  font-size: 13px;
  font-weight: 700;
`;

export const ViewActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 12px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.gray200};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};
`;

export const TextBtns = styled.div`
  display: flex;
  gap: 12px;
  button { font-size: 13px; color: ${({ theme }) => theme.colors.gray500}; }
  button:hover { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
`;

export const CommentHead = styled.h3`
  margin-top: 28px;
  padding-bottom: 10px;
  font-size: 15px;
  font-weight: 800;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dark};
  span { color: ${({ theme }) => theme.colors.primary}; }
`;

export const CommentItem = styled.div`
  padding: 14px 4px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
  p { margin-top: 6px; font-size: 15px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
`;

export const CommentMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray400};
  strong { color: ${({ theme }) => theme.colors.dark}; font-weight: 700; }
  > div { margin-left: auto; }
`;

export const CommentForm = styled.form`
  margin-top: 16px;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.sm};
  textarea {
    display: block;
    width: 100%;
    min-height: 90px;
    padding: 12px;
    border: 0;
    resize: vertical;
    font-size: 16px;
    font-family: inherit;
    outline: none;
  }
  div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 8px 8px 12px;
    border-top: 1px solid ${({ theme }) => theme.colors.gray100};
    font-size: 12px;
    color: ${({ theme }) => theme.colors.gray400};
  }
`;

export const LoginNotice = styled.button`
  width: 100%;
  margin-top: 16px;
  padding: 20px;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.gray500};
  strong { color: ${({ theme }) => theme.colors.primary}; }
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

export const Missing = styled.div`
  padding: 80px 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.gray500};
`;

export const BoardBottom = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
`;

export const FormTable = styled.div`
  margin-top: 20px;
  border-top: 2px solid ${({ theme }) => theme.colors.dark};
`;

export const FormRow = styled.div`
  display: grid;
  grid-template-columns: 120px 1fr;
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  > label, > span {
    padding: 14px 12px;
    font-size: 14px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.gray700};
    background: ${({ theme }) => theme.colors.gray50};
  }
  > div { padding: 10px 12px; min-width: 0; }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: 1fr;
    > label, > span { padding: 10px 4px 0; background: none; }
    > div { padding: 8px 4px 12px; }
  }
`;

export const Required = styled.em`
  font-style: normal;
  color: ${({ theme }) => theme.colors.primary};
  margin-left: 2px;
`;

export const TextInput = styled.input`
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-size: 16px;
`;

export const TextArea = styled.textarea`
  width: 100%;
  min-height: 240px;
  padding: 12px;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-size: 16px;
  line-height: 1.7;
  font-family: inherit;
  resize: vertical;
`;

export const Results = styled.ul`
  margin-top: 6px;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.sm};
  max-height: 260px;
  overflow-y: auto;
  li button {
    display: block;
    width: 100%;
    text-align: left;
    padding: 10px 12px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
    font-size: 14px;
    &:hover { background: ${({ theme }) => theme.colors.gray50}; }
    small { display: block; margin-top: 2px; font-size: 12px; color: ${({ theme }) => theme.colors.gray500}; }
  }
`;

export const Picked = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  img { width: 44px; height: 44px; border-radius: ${({ theme }) => theme.radius.sm}; object-fit: cover; }
  strong { font-size: 15px; font-weight: 800; }
  small { display: block; font-size: 12px; color: ${({ theme }) => theme.colors.gray500}; }
  button { margin-left: auto; font-size: 13px; color: ${({ theme }) => theme.colors.gray500}; text-decoration: underline; }
`;

export const StarPick = styled.div`
  display: flex;
  gap: 4px;
  button { color: #D1D5DB; }
  button[aria-pressed='true'] { color: #EAB308; }
`;

export const TagPick = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  button {
    padding: 5px 12px;
    border-radius: ${({ theme }) => theme.radius.full};
    border: 1px solid ${({ theme }) => theme.colors.gray200};
    font-size: 13px;
    color: ${({ theme }) => theme.colors.gray700};
  }
  button[aria-pressed='true'] {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.primaryLight};
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 700;
  }
`;

export const PhotoPick = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  > div, > label {
    position: relative;
    width: 88px;
    height: 88px;
    border-radius: ${({ theme }) => theme.radius.sm};
    overflow: hidden;
    background: ${({ theme }) => theme.colors.gray50};
  }
  img { width: 100%; height: 100%; object-fit: cover; }
  > div button {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.6);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  > label {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    border: 1px dashed ${({ theme }) => theme.colors.gray300};
    color: ${({ theme }) => theme.colors.gray500};
    font-size: 12px;
    cursor: pointer;
  }
  input { display: none; }
`;

export const Notice = styled.p`
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.primary};
`;

export const FormButtons = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
`;
