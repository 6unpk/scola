'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RiStarFill, RiStarLine, RiThumbUpFill, RiThumbUpLine } from '@remixicon/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import UserAvatar from '@/components/ui/UserAvatar';
import LevelBadge from '@/components/ui/LevelBadge';
import Dialog, { DialogBody, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useAuthStore } from '@/store/authStore';
import PollBox from '@/components/community/PollBox';
import {
  REPORT_REASONS, RULES, addComment, agreeToRules, blockUser, deleteComment, deletePost, errorCode, errorMessage,
  fetchPost, fullDate, postTitle, report, setLike, vote, type PostDetail,
} from '@/lib/community';
import {
  BoardTitle, Body, Btn, BtnLink, CommentForm, CommentHead, CommentItem, CommentMeta, Content, LoginNotice, Missing,
  PageWrap, Photos, PlaceBox, ReasonList, Recommend, RecommendBtn, RuleList, Tags, TextBtns, ViewActions, ViewBody,
  ViewHead, ViewMeta, ViewTitle,
} from '../styles';

function Stars({ value }: { value: number }) {
  return (
    <span style={{ display: 'inline-flex', marginTop: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (n <= value ? <RiStarFill key={n} size={14} color="#EAB308" /> : <RiStarLine key={n} size={14} color="#D1D5DB" />))}
    </span>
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
      const data = await fetchPost(id);
      if (data.category !== 'visit' && data.category !== 'poll') setMissing(true);
      else setPost(data);
    } catch {
      setMissing(true);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const loggedIn = () => !!useAuthStore.getState().token;
  const login = () => router.push(`/login?redirect=/reviews/${id}`);
  const guard = (fn: () => void) => () => (loggedIn() ? fn() : login());

  const recommend = async () => {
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
      const res = await addComment(post.id, body);
      setDraft('');
      setPost((p) => p && { ...p, comments: [...p.comments, res.data.data] });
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

  const pick = async (option: number) => {
    try {
      const poll = await vote(id, option);
      setPost((p) => p && { ...p, poll });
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

  const removePost = async () => {
    if (!post || !confirm('글을 삭제할까요? 삭제하면 되돌릴 수 없어요.')) return;
    try { await deletePost(post.id); router.push('/reviews'); } catch (err) { alert(errorMessage(err)); }
  };

  const removeComment = async (commentId: number) => {
    if (!confirm('댓글을 삭제할까요?')) return;
    try {
      await deleteComment(commentId);
      setPost((p) => p && { ...p, comments: p.comments.filter((c) => c.id !== commentId) });
    } catch (err) { alert(errorMessage(err)); }
  };

  return (
    <PageWrap>
      <Navbar />
      <Body>
        <BoardTitle><Link href="/reviews">다녀왔어요</Link></BoardTitle>
        {missing ? (
          <Missing>삭제됐거나 볼 수 없는 글이에요.<div style={{ marginTop: 16 }}><BtnLink href="/reviews">목록</BtnLink></div></Missing>
        ) : !post ? (
          <Missing>불러오는 중...</Missing>
        ) : (
          <>
            <ViewHead>
              <ViewTitle>{post.place && `[${post.place.name}] `}{postTitle(post)}</ViewTitle>
              <ViewMeta>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><UserAvatar avatar={post.author.avatar} size={24} />{post.author.nickname ?? '알 수 없음'}<LevelBadge level={post.author.level} withName /></strong>
                <span>{fullDate(post.created_at)}</span>
                <span>조회 {post.views_count}</span>
                <span>추천 {post.likes_count}</span>
                <span>댓글 {post.comments.length}</span>
              </ViewMeta>
            </ViewHead>

            <ViewBody>
              {post.place && (
                <PlaceBox href={`/place/${post.place.id}`}>
                  <img src={post.place.thumbnail ?? '/place-placeholder.svg'} alt="" />
                  <div style={{ minWidth: 0 }}>
                    <strong>{post.place.name}</strong>
                    {post.place.address && <small>{post.place.address}</small>}
                    {post.rating != null && <Stars value={post.rating} />}
                  </div>
                </PlaceBox>
              )}
              {post.body && post.category !== 'poll' && <Content>{post.body}</Content>}
              {post.poll && <PollBox poll={post.poll} onVote={pick} />}
              {post.tags.length > 0 && <Tags>{post.tags.map((t) => <span key={t}>{t}</span>)}</Tags>}
              {post.images.length > 0 && <Photos>{post.images.map((src) => <img key={src} src={src} alt="" loading="lazy" />)}</Photos>}
              <Recommend>
                <RecommendBtn $on={post.liked} onClick={recommend}>
                  {post.liked ? <RiThumbUpFill size={20} /> : <RiThumbUpLine size={20} />}
                  추천 {post.likes_count}
                </RecommendBtn>
              </Recommend>
            </ViewBody>

            <ViewActions>
              <BtnLink href="/reviews">목록</BtnLink>
              <TextBtns>
                {post.mine ? (
                  <>
                    <button onClick={() => router.push(`/reviews/${post.id}/edit`)}>수정</button>
                    <button onClick={removePost}>삭제</button>
                  </>
                ) : (
                  <>
                    <button onClick={guard(() => setReporting({ type: 'post', id: post.id }))}>신고</button>
                    {post.author.id && <button onClick={guard(() => block(post.author.id, post.author.nickname))}>작성자 차단</button>}
                  </>
                )}
              </TextBtns>
            </ViewActions>

            <CommentHead>댓글 <span>{post.comments.length}</span></CommentHead>
            {post.comments.map((c) => (
              <CommentItem key={c.id}>
                <CommentMeta>
                  <UserAvatar avatar={c.author.avatar} size={28} />
                  <strong>{c.author.nickname ?? '알 수 없음'}</strong>
                  <LevelBadge level={c.author.level} />
                  <span>{fullDate(c.created_at)}</span>
                  <TextBtns>
                    {c.mine ? (
                      <button onClick={() => removeComment(c.id)}>삭제</button>
                    ) : (
                      <>
                        <button onClick={guard(() => setReporting({ type: 'comment', id: c.id }))}>신고</button>
                        <button onClick={guard(() => block(c.author.id, c.author.nickname))}>차단</button>
                      </>
                    )}
                  </TextBtns>
                </CommentMeta>
                <p>{c.body}</p>
              </CommentItem>
            ))}

            {token ? (
              <CommentForm onSubmit={send}>
                <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={post.poll ? "왜 골랐는지 남겨 주세요" : "댓글을 입력해 주세요"} maxLength={500} />
                <div>
                  <span>{draft.length}/500</span>
                  <Btn $primary type="submit" disabled={!draft.trim() || sending}>댓글 등록</Btn>
                </div>
              </CommentForm>
            ) : (
              <LoginNotice onClick={login}>{post.poll ? <>왜 골랐는지 남기려면 <strong>로그인</strong>해 주세요.</> : <>댓글을 쓰려면 <strong>로그인</strong>해 주세요.</>}</LoginNotice>
            )}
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
          <div style={{ marginTop: 18 }}><Btn $primary style={{ width: '100%' }} onClick={agree}>동의하고 계속하기</Btn></div>
        </DialogBody>
      </Dialog>
    </PageWrap>
  );
}
