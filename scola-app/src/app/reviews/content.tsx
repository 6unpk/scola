'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { RiChat3Line, RiHeart3Fill, RiHeart3Line, RiMapPin2Fill } from '@remixicon/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { CATEGORIES, fetchFeed, type Category, type CommunityPost } from '@/lib/community';
import { PostHead, StarRow } from './parts';
import {
  Body, Card, Empty, Foot, Header, HeaderInner, HeaderSub, HeaderTitle, List, LoadMore, MoreCount, PageWrap,
  PlaceLine, Skeleton, Tab, Tabs, Text, Thumb, Thumbs,
} from './styles';

export default function CommunityFeed() {
  const [category, setCategory] = useState<Category | null>(null);
  const [posts, setPosts] = useState<CommunityPost[] | null>(null);
  const [next, setNext] = useState<number | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async (cat: Category | null) => {
    setPosts(null);
    setFailed(false);
    try {
      const res = await fetchFeed(cat);
      setPosts(res.data);
      setNext(res.meta.next_before);
    } catch {
      setFailed(true);
      setPosts([]);
    }
  }, []);

  useEffect(() => { load(category); }, [load, category]);

  const more = async () => {
    if (!next) return;
    setLoadingMore(true);
    try {
      const res = await fetchFeed(category, next);
      setPosts((p) => [...(p ?? []), ...res.data]);
      setNext(res.meta.next_before);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <PageWrap>
      <Navbar />
      <Header>
        <HeaderInner>
          <HeaderTitle>커뮤니티</HeaderTitle>
          <HeaderSub>다녀온 곳 이야기, 궁금한 점, 사우나 수다</HeaderSub>
          <Tabs>
            {[{ key: null, label: '전체' }, ...CATEGORIES].map((c) => (
              <Tab key={c.label} $active={c.key === category} onClick={() => setCategory(c.key)}>{c.label}</Tab>
            ))}
          </Tabs>
        </HeaderInner>
      </Header>

      <Body>
        {posts === null ? (
          <List>{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} />)}</List>
        ) : posts.length === 0 ? (
          <Empty>
            <strong>{failed ? '글을 불러오지 못했어요' : '아직 글이 없어요'}</strong>
            {failed ? '잠시 후 다시 시도해 주세요.' : '다녀온 곳은 장소 페이지에서 후기로 남길 수 있어요.'}
          </Empty>
        ) : (
          <List>
            {posts.map((p) => (
              <Link key={p.id} href={`/reviews/${p.id}`}>
                <Card>
                  <PostHead post={p} />
                  {p.place && (
                    <PlaceLine>
                      <RiMapPin2Fill size={13} />
                      <span>{p.place.name}</span>
                      {p.rating != null && <StarRow value={p.rating} size={12} />}
                    </PlaceLine>
                  )}
                  {p.body && <Text $clamp>{p.body}</Text>}
                  {p.images.length > 0 && (
                    <Thumbs>
                      {p.images.slice(0, 3).map((src, i) => (
                        <Thumb key={src}>
                          <img src={src} alt="" loading="lazy" />
                          {i === 2 && p.images.length > 3 && <MoreCount>+{p.images.length - 3}</MoreCount>}
                        </Thumb>
                      ))}
                    </Thumbs>
                  )}
                  <Foot>
                    {p.liked ? <RiHeart3Fill size={15} color="#A62121" /> : <RiHeart3Line size={15} />}
                    {p.likes_count}
                    <RiChat3Line size={14} style={{ marginLeft: 10 }} />
                    {p.comments_count}
                  </Foot>
                </Card>
              </Link>
            ))}
          </List>
        )}
        {next && posts && posts.length > 0 && (
          <LoadMore onClick={more} disabled={loadingMore}>{loadingMore ? '불러오는 중...' : '더 보기'}</LoadMore>
        )}
      </Body>
      <Footer />
    </PageWrap>
  );
}
