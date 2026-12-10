'use client';

import { Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { RiImageLine } from '@remixicon/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import UserAvatar from '@/components/ui/UserAvatar';
import { useAuthStore } from '@/store/authStore';
import LevelBadge from '@/components/ui/LevelBadge';
import { boardDate, fetchBoard, postTitle, type BoardPage } from '@/lib/community';
import {
  BoardBottom, BoardDesc, BoardInfo, BoardTitle, Body, Btn, BtnLink, CommentCount, EmptyRow, Icon, MobileMeta, NewBadge, PageLink, PageWrap,
  Pager, SearchForm, Subject, SubjectLink, Table,
} from './styles';

const PAGE_GROUP = 10;

function Board() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const q = params.get('q') ?? '';
  const [board, setBoard] = useState<BoardPage | null>(null);
  const [failed, setFailed] = useState(false);
  const [keyword, setKeyword] = useState(q);

  useEffect(() => {
    setFailed(false);
    fetchBoard(page, q).then(setBoard).catch(() => setFailed(true));
  }, [page, q]);

  const go = (nextPage: number, nextQ = q) => {
    const sp = new URLSearchParams();
    if (nextPage > 1) sp.set('page', String(nextPage));
    if (nextQ) sp.set('q', nextQ);
    router.push(sp.size ? `${pathname}?${sp}` : pathname);
    window.scrollTo(0, 0);
  };

  const meta = board?.meta;
  const start = Math.floor((page - 1) / PAGE_GROUP) * PAGE_GROUP + 1;
  const end = meta ? Math.min(start + PAGE_GROUP - 1, meta.total_pages) : start;
  const isNew = (iso: string) => Date.now() - new Date(iso).getTime() < 86400000;

  return (
    <Body>
      <BoardTitle>다녀왔어요</BoardTitle>
      <BoardDesc>사우나, 찜질방 다녀온 이야기를 나눠요.</BoardDesc>

      <BoardInfo>
        <span>전체 <strong>{meta?.total.toLocaleString() ?? '-'}</strong>건</span>
        {meta && meta.total_pages > 0 && <span>{page} / {meta.total_pages} 페이지</span>}
      </BoardInfo>

      <Table>
        <thead>
          <tr>
            <th className="num">번호</th>
            <th>제목</th>
            <th className="author">글쓴이</th>
            <th className="date">날짜</th>
            <th className="count">조회</th>
            <th className="count">추천</th>
          </tr>
        </thead>
        <tbody>
          {!board ? (
            <tr><EmptyRow colSpan={6}>{failed ? '글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.' : '불러오는 중...'}</EmptyRow></tr>
          ) : board.data.length === 0 ? (
            <tr><EmptyRow colSpan={6}>{q ? '검색 결과가 없어요.' : '아직 글이 없어요.'}</EmptyRow></tr>
          ) : (
            board.data.map((p, i) => (
              <tr key={p.id}>
                <td className="num">{board.meta.total - (board.meta.page - 1) * board.meta.per - i}</td>
                <Subject className="subject">
                  <SubjectLink href={`/reviews/${p.id}`}>
                    {p.category === 'poll' ? <em>[투표]</em> : p.place && <em>[{p.place.name}]</em>}
                    {postTitle(p)}
                  </SubjectLink>
                  {p.comments_count > 0 && <CommentCount>[{p.comments_count}]</CommentCount>}
                  {p.images.length > 0 && <Icon><RiImageLine size={14} /></Icon>}
                  {isNew(p.created_at) && <NewBadge>N</NewBadge>}
                  <MobileMeta>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><UserAvatar avatar={p.author.avatar} size={16} />{p.author.nickname ?? '알 수 없음'} <LevelBadge level={p.author.level} /></span>
                    <span>{boardDate(p.created_at)}</span>
                    <span>조회 {p.views_count}</span>
                    <span>추천 {p.likes_count}</span>
                  </MobileMeta>
                </Subject>
                <td className="author"><LevelBadge level={p.author.level} /> <UserAvatar avatar={p.author.avatar} size={20} /> {p.author.nickname ?? '알 수 없음'}</td>
                <td className="date">{boardDate(p.created_at)}</td>
                <td className="count">{p.views_count}</td>
                <td className="count">{p.likes_count}</td>
              </tr>
            ))
          )}
        </tbody>
      </Table>

      <BoardBottom><BtnLink
        $primary
        href="/reviews/write"
        onClick={(e) => {
          if (useAuthStore.getState().token) return;
          e.preventDefault();
          router.push('/login?redirect=/reviews/write');
        }}
      >
        글쓰기
      </BtnLink></BoardBottom>

      {meta && meta.total_pages > 1 && (
        <Pager aria-label="페이지">
          <PageLink onClick={() => go(1)} disabled={page === 1}>처음</PageLink>
          <PageLink onClick={() => go(start - 1)} disabled={start === 1}>이전</PageLink>
          {Array.from({ length: end - start + 1 }, (_, i) => start + i).map((n) => (
            <PageLink key={n} $active={n === page} onClick={() => go(n)}>{n}</PageLink>
          ))}
          <PageLink onClick={() => go(end + 1)} disabled={end >= meta.total_pages}>다음</PageLink>
          <PageLink onClick={() => go(meta.total_pages)} disabled={page === meta.total_pages}>맨끝</PageLink>
        </Pager>
      )}

      <SearchForm onSubmit={(e) => { e.preventDefault(); go(1, keyword.trim()); }}>
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="장소 이름, 내용" aria-label="검색어" />
        <Btn $primary type="submit">검색</Btn>
      </SearchForm>
    </Body>
  );
}

export default function CommunityBoard() {
  return (
    <PageWrap>
      <Navbar />
      <Suspense fallback={null}><Board /></Suspense>
      <Footer />
    </PageWrap>
  );
}
