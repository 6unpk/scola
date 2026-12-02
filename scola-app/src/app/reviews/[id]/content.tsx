'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowLeftSLine, RiChat3Line, RiHeart3Fill, RiHeart3Line, RiMore2Fill } from '@remixicon/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Dialog, { DialogBody, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useAuthStore } from '@/store/authStore';
import {
  REPORT_REASONS, RULES, addComment, agreeToRules, blockUser, deleteComment, deletePost, errorCode, errorMessage,
  fetchPost, report, setLike, timeAgo, type CommunityComment, type PostDetail,
} from '@/lib/community';
import { PostHead, StarRow } from '../parts';
import {
  Action, Actions, Author, Back, Body, Comment, CommentForm, Comments, Detail, Empty, Head, IconBtn, LoginPrompt, Menu,
  PageWrap, Photos, PlaceCard, PrimaryBtn, ReasonList, RuleList, Skeleton, Tags, Text, Time,
} from '../styles';

type MenuItem = { label: string; onClick: () => void };

function MoreMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  return (
    <div ref={ref} style={{ position: 'relative', marginLeft: 'auto' }}>
      <IconBtn aria-label="더보기" onClick={() => setOpen((v) => !v)}><RiMore2Fill size={18} /></IconBtn>
      {open && (
        <Menu>
          {items.map((i) => <button key={i.label} onClick={() => { setOpen(false); i.onClick(); }}>{i.label}</button>)}
        </Menu>
      )}
    </div>
  );
}

export default function PostDetailPage({ id }: { id: number }) {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const [post, setPost] = useState<PostDetail | null>(null);
  const [missing, setMissing] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [reporting, setReporting] = useState<{ type: 'post' | 'comment'; id: number } | null>(null);
  const [agreeing, setAgreeing] = useState(false);

  const load = useCallback(async () => {
    try {
      setPost(await fetchPost(id));
    } catch {
      setMissing(true);
    }
  }, [id]);

  useEffect(() => { load(); }, [load, token]);

  const login = () => router.push(`/login?redirect=/reviews/${id}`);
  const loggedIn = () => !!useAuthStore.getState().token;

  const toggleLike = async () => {
    if (!post) return;
    if (!loggedIn()) return login();
    const on = !post.liked;
    setPost({ ...post, liked: on, likes_count: post.likes_count + (on ? 1 : -1) });
    try {
      const res = await setLike(post.id, on);
      setPost((p) => p && { ...p, ...res });
    } catch (e) {
      setPost((p) => p && { ...p, liked: !on, likes_count: p.likes_count + (on ? -1 : 1) });
      alert(errorMessage(e));
    }
  };

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const body = draft.trim();
    if (!body || !post) return;
    setSending(true);
    try {
      await addComment(post.id, body);
      setDraft('');
      await load();
    } catch (err) {
      if (errorCode(err) === 'agreement_required') setAgreeing(true);
      else alert(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const agree = async () => {
    try {
      await agreeToRules();
      setAgreeing(false);
      send();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const block = async (userId: number | null, nickname: string | null) => {
    if (!userId) return;
    if (!confirm(`${nickname ?? '이 사용자'}님을 차단할까요? 이 사용자의 글과 댓글이 더 이상 보이지 않아요.`)) return;
    try {
      await blockUser(userId);
      if (post?.author.id === userId) router.push('/reviews');
      else load();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const sendReport = async (reason: string) => {
    if (!reporting) return;
    try {
      await report(reporting.type, reporting.id, reason);
      alert('신고가 접수됐어요. 운영자가 24시간 안에 검토할게요.');
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setReporting(null);
    }
  };

  const guard = (fn: () => void) => () => (loggedIn() ? fn() : login());

  const postMenu = (p: PostDetail): MenuItem[] => p.mine
    ? [{
      label: '글 삭제',
      onClick: async () => {
        if (!confirm('글을 삭제할까요? 삭제하면 되돌릴 수 없어요.')) return;
        try { await deletePost(p.id); router.push('/reviews'); } catch (err) { alert(errorMessage(err)); }
      },
    }]
    : [
      { label: '글 신고', onClick: guard(() => setReporting({ type: 'post', id: p.id })) },
      ...(p.author.id ? [{ label: '작성자 차단', onClick: guard(() => block(p.author.id, p.author.nickname)) }] : []),
    ];

  const commentMenu = (c: CommunityComment): MenuItem[] => c.mine
    ? [{ label: '댓글 삭제', onClick: async () => { try { await deleteComment(c.id); load(); } catch (err) { alert(errorMessage(err)); } } }]
    : [
      { label: '댓글 신고', onClick: guard(() => setReporting({ type: 'comment', id: c.id })) },
      { label: '작성자 차단', onClick: guard(() => block(c.author.id, c.author.nickname)) },
    ];

  return (
    <PageWrap>
      <Navbar />
      <Body>
        <Back href="/reviews"><RiArrowLeftSLine size={18} />커뮤니티</Back>
        {missing ? (
          <Empty><strong>삭제됐거나 볼 수 없는 글이에요</strong></Empty>
        ) : !post ? (
          <Skeleton style={{ height: 240 }} />
        ) : (
          <>
            <Detail>
              <PostHead post={post}><MoreMenu items={postMenu(post)} /></PostHead>
              {post.place && (
                  <PlaceCard href={`/place/${post.place.id}`}>
                    <img src={post.place.thumbnail ?? '/place-placeholder.svg'} alt="" />
                    <div style={{ minWidth: 0 }}>
                      <strong>{post.place.name}</strong>
                      {post.place.address && <small>{post.place.address}</small>}
                      {post.rating != null && <div style={{ marginTop: 4 }}><StarRow value={post.rating} /></div>}
                    </div>
                  </PlaceCard>
              )}
              {post.body && <Text style={{ fontSize: 16 }}>{post.body}</Text>}
              {post.tags.length > 0 && <Tags>{post.tags.map((t) => <span key={t}>{t}</span>)}</Tags>}
              {post.images.length > 0 && (
                <Photos>{post.images.map((src) => <img key={src} src={src} alt="" loading="lazy" />)}</Photos>
              )}
              <Actions>
                <Action $on={post.liked} onClick={toggleLike}>
                  {post.liked ? <RiHeart3Fill size={19} /> : <RiHeart3Line size={19} />}좋아요 {post.likes_count}
                </Action>
                <Action as="span"><RiChat3Line size={18} />댓글 {post.comments.length}</Action>
              </Actions>
            </Detail>

            <Comments>
              {post.comments.map((c) => (
                <Comment key={c.id}>
                  <Head>
                    <Author>{c.author.nickname ?? '알 수 없음'}</Author>
                    <Time>{timeAgo(c.created_at)}</Time>
                    {token && <MoreMenu items={commentMenu(c)} />}
                  </Head>
                  <p>{c.body}</p>
                </Comment>
              ))}
              {token ? (
                <CommentForm onSubmit={send}>
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="댓글을 남겨 보세요" maxLength={500} rows={1} />
                  <button type="submit" disabled={!draft.trim() || sending}>등록</button>
                </CommentForm>
              ) : (
                <LoginPrompt onClick={login}>로그인하고 댓글 남기기</LoginPrompt>
              )}
            </Comments>
          </>
        )}
      </Body>
      <Footer />

      <Dialog open={!!reporting} onClose={() => setReporting(null)} maxWidth="400px">
        <DialogHeader><DialogTitle>신고 사유를 골라 주세요</DialogTitle></DialogHeader>
        <DialogBody>
          <ReasonList>{REPORT_REASONS.map((r) => <button key={r} onClick={() => sendReport(r)}>{r}</button>)}</ReasonList>
        </DialogBody>
      </Dialog>

      <Dialog open={agreeing} onClose={() => setAgreeing(false)} maxWidth="440px">
        <DialogHeader><DialogTitle>커뮤니티 이용 규칙</DialogTitle></DialogHeader>
        <DialogBody>
          <p style={{ fontSize: 13, color: '#757575', marginBottom: 12 }}>댓글을 쓰려면 아래 규칙에 동의해 주세요. 규칙을 어기는 내용은 허용하지 않아요.</p>
          <RuleList>{RULES.map((r) => <li key={r}>{r}</li>)}</RuleList>
          <div style={{ marginTop: 18 }}><PrimaryBtn onClick={agree}>동의하고 계속하기</PrimaryBtn></div>
        </DialogBody>
      </Dialog>
    </PageWrap>
  );
}
