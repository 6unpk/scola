'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RiCameraLine, RiCloseLine, RiStarFill } from '@remixicon/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Dialog, { DialogBody, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { QUICK_TAGS } from '@/data/reviewTags';
import { useAuthStore } from '@/store/authStore';
import {
  RULES, agreeToRules, createVisit, errorCode, errorMessage, fetchPost, searchPlaces, updatePost, uploadImage, type PlaceHit,
} from '@/lib/community';
import {
  BoardTitle, Body, Btn, BtnLink, FormButtons, FormRow, FormTable, Missing, Notice, PageWrap, PhotoPick, Picked, Required,
  Results, RuleList, StarPick, TagPick, TextArea, TextInput,
} from './styles';

const MAX_IMAGES = 4;

type Photo = { url?: string; file?: File; preview: string };

export default function PostForm({ editId }: { editId?: number }) {
  const router = useRouter();
  const [ready, setReady] = useState(!editId);
  const [place, setPlace] = useState<PlaceHit | null>(null);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<PlaceHit[]>([]);
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [body, setBody] = useState('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [saving, setSaving] = useState(false);
  const [agreeing, setAgreeing] = useState(false);
  const [missing, setMissing] = useState(false);
  const back = editId ? `/reviews/${editId}` : '/reviews';

  useEffect(() => {
    if (!useAuthStore.getState().token) router.replace(`/login?redirect=${editId ? `/reviews/${editId}/edit` : '/reviews/write'}`);
  }, [router, editId]);

  useEffect(() => {
    if (!editId) return;
    fetchPost(editId).then((p) => {
      if (!p.mine || p.category !== 'visit' || !p.place) { setMissing(true); return; }
      setPlace({ id: p.place.id, name: p.place.name, road_address: p.place.address, address: null, thumbnail: p.place.thumbnail });
      setRating(p.rating ?? 0);
      setTags(p.tags);
      setBody(p.body ?? '');
      setPhotos(p.images.map((url) => ({ url, preview: url })));
      setReady(true);
    }).catch(() => setMissing(true));
  }, [editId]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setHits([]); return; }
    const t = setTimeout(() => { searchPlaces(q).then(setHits).catch(() => {}); }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const room = MAX_IMAGES - photos.length;
    const next = Array.from(files).slice(0, room).map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setPhotos((cur) => [...cur, ...next]);
  };

  const submit = async () => {
    if (!place) return alert('다녀온 곳을 골라 주세요.');
    if (!rating) return alert('별점을 골라 주세요.');
    setSaving(true);
    try {
      const images: string[] = [];
      for (const p of photos) images.push(p.url ?? (await uploadImage(p.file!)));
      setPhotos(images.map((url) => ({ url, preview: url })));
      const input = { place_id: place.id, rating, tags, body: body.trim(), images };
      const post = editId ? await updatePost(editId, input) : await createVisit(input);
      router.push(`/reviews/${post.id}`);
    } catch (e) {
      if (errorCode(e) === 'agreement_required') setAgreeing(true);
      else alert(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const agree = async () => {
    try {
      await agreeToRules();
      setAgreeing(false);
      submit();
    } catch (e) {
      alert(errorMessage(e));
    }
  };

  return (
    <PageWrap>
      <Navbar />
      <Body>
        <BoardTitle>다녀왔어요 {editId ? '글 수정' : '글쓰기'}</BoardTitle>
        {missing ? (
          <Missing>수정할 수 없는 글이에요.</Missing>
        ) : !ready ? (
          <Missing>불러오는 중...</Missing>
        ) : (
          <>
            <FormTable>
              <FormRow>
                <span>다녀온 곳<Required>*</Required></span>
                <div>
                  {place ? (
                    <Picked>
                      {place.thumbnail && <img src={place.thumbnail} alt="" />}
                      <div>
                        <strong>{place.name}</strong>
                        <small>{place.road_address ?? place.address}</small>
                      </div>
                      <button type="button" onClick={() => setPlace(null)}>다시 고르기</button>
                    </Picked>
                  ) : (
                    <>
                      <TextInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="장소 이름으로 검색 (2글자 이상)" />
                      {hits.length > 0 && (
                        <Results>
                          {hits.map((h) => (
                            <li key={h.id}>
                              <button type="button" onClick={() => { setPlace(h); setQuery(''); setHits([]); }}>
                                {h.name}
                                <small>{h.road_address ?? h.address}</small>
                              </button>
                            </li>
                          ))}
                        </Results>
                      )}
                    </>
                  )}
                </div>
              </FormRow>
              <FormRow>
                <span>별점<Required>*</Required></span>
                <div>
                  <StarPick>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" aria-label={`${n}점`} aria-pressed={n <= rating} onClick={() => setRating(n)}>
                        <RiStarFill size={28} />
                      </button>
                    ))}
                  </StarPick>
                </div>
              </FormRow>
              <FormRow>
                <span>태그</span>
                <div>
                  <TagPick>
                    {QUICK_TAGS.map((t) => (
                      <button key={t} type="button" aria-pressed={tags.includes(t)}
                        onClick={() => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))}>
                        {t}
                      </button>
                    ))}
                  </TagPick>
                </div>
              </FormRow>
              <FormRow>
                <label htmlFor="post-body">내용</label>
                <div>
                  <TextArea id="post-body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000}
                    placeholder="물 온도, 시설, 붐비는 정도, 꿀팁을 남겨 주세요" />
                </div>
              </FormRow>
              <FormRow>
                <span>사진</span>
                <div>
                  <PhotoPick>
                    {photos.map((p, i) => (
                      <div key={p.preview}>
                        <img src={p.preview} alt="" />
                        <button type="button" aria-label="사진 빼기" onClick={() => setPhotos((cur) => cur.filter((_, j) => j !== i))}>
                          <RiCloseLine size={14} />
                        </button>
                      </div>
                    ))}
                    {photos.length < MAX_IMAGES && (
                      <label>
                        <RiCameraLine size={20} />
                        {photos.length}/{MAX_IMAGES}
                        <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
                      </label>
                    )}
                  </PhotoPick>
                  <Notice>탕, 탈의실, 사우나 안에서 찍은 사진과 다른 사람이 나온 사진은 올릴 수 없어요. 어기면 글이 삭제되고 이용이 제한돼요.</Notice>
                </div>
              </FormRow>
            </FormTable>
            <FormButtons>
              <BtnLink href={back}>취소</BtnLink>
              <Btn $primary onClick={submit} disabled={saving}>{saving ? '저장 중...' : editId ? '수정 완료' : '작성 완료'}</Btn>
            </FormButtons>
          </>
        )}
      </Body>
      <Footer />

      <Dialog open={agreeing} onClose={() => setAgreeing(false)} maxWidth="440px">
        <DialogHeader><DialogTitle>커뮤니티 이용 규칙</DialogTitle></DialogHeader>
        <DialogBody>
          <p style={{ fontSize: 13, color: '#757575', marginBottom: 12 }}>글을 쓰려면 아래 규칙에 동의해 주세요. 규칙을 어기는 내용은 허용하지 않아요.</p>
          <RuleList>{RULES.map((r) => <li key={r}>{r}</li>)}</RuleList>
          <div style={{ marginTop: 18 }}><Btn $primary style={{ width: '100%' }} onClick={agree}>동의하고 계속하기</Btn></div>
        </DialogBody>
      </Dialog>
    </PageWrap>
  );
}
