import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export type Category = 'visit' | 'question' | 'free' | 'poll';

export interface Poll { options: string[]; counts: number[]; total: number; my_vote: number | null }

export const REPORT_REASONS = ['욕설, 비하', '음란물, 불법 촬영', '광고, 도배', '개인정보 노출', '기타'];

export const RULES = [
  '탕, 탈의실, 사우나 안에서 찍은 사진과 다른 사람이 나온 사진은 올릴 수 없어요.',
  '욕설, 비하, 음란한 내용, 광고는 올릴 수 없어요.',
  '다른 사람의 개인정보를 올리지 마세요.',
  '규칙을 어긴 글과 댓글은 신고를 받으면 숨겨지고, 운영자가 24시간 안에 검토해 삭제하거나 이용을 제한해요.',
];

export interface Author { id: number | null; nickname: string | null; avatar?: string | null; level?: number | null }

export interface CommunityPost {
  id: number;
  category: Category;
  body: string | null;
  rating: number | null;
  tags: string[];
  images: string[];
  created_at: string;
  likes_count: number;
  comments_count: number;
  views_count: number;
  liked: boolean;
  mine: boolean;
  author: Author;
  place: { id: number; name: string; thumbnail: string | null; address: string | null } | null;
  poll: Poll | null;
}

export interface CommunityComment { id: number; body: string; created_at: string; mine: boolean; author: Author }

export type PostDetail = CommunityPost & { comments: CommunityComment[] };

export interface BoardPage {
  data: CommunityPost[];
  meta: { total: number; total_pages: number; page: number; per: number };
}

export async function fetchBoard(page: number, q: string) {
  const res = await api.get('/api/v1/community/posts', { params: { category: ['visit', 'poll'], page, q: q || undefined } });
  return res.data as BoardPage;
}

export function postTitle(p: CommunityPost) {
  const line = (p.body ?? '').split('\n').map((l) => l.trim()).find(Boolean);
  return line ? (line.length > 60 ? `${line.slice(0, 60)}...` : line) : `별점 ${p.rating ?? 0}점 후기`;
}

export function boardDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  if (d.toDateString() === now.toDateString()) return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `${String(d.getFullYear()).slice(2)}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

export function fullDate(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export async function fetchPost(id: number) {
  return (await api.get(`/api/v1/community/posts/${id}`, { headers: voterHeader() })).data.data as PostDetail;
}

export function voterHeader() {
  let id = localStorage.getItem('scola-voter');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('scola-voter', id);
  }
  return { 'X-Voter': id };
}

export async function vote(id: number, option: number) {
  return (await api.post(`/api/v1/community/posts/${id}/vote`, { option }, { headers: voterHeader() })).data.data as Poll;
}

export async function fetchLatestPoll() {
  const res = await api.get('/api/v1/community/posts', { params: { category: 'poll', page: 1 }, headers: voterHeader() });
  return ((res.data as BoardPage).data[0] ?? null) as CommunityPost | null;
}

export async function setLike(id: number, on: boolean) {
  const res = on ? await api.put(`/api/v1/community/posts/${id}/like`) : await api.delete(`/api/v1/community/posts/${id}/like`);
  return res.data as { liked: boolean; likes_count: number };
}

export const addComment = (id: number, body: string) => api.post(`/api/v1/community/posts/${id}/comments`, { comment: { body } });
export const deleteComment = (id: number) => api.delete(`/api/v1/community/comments/${id}`);
export const deletePost = (id: number) => api.delete(`/api/v1/community/posts/${id}`);
export const agreeToRules = () => api.post('/api/v1/community/agreement');
export const report = (targetType: 'post' | 'comment', targetId: number, reason: string) =>
  api.post('/api/v1/reports', { target_type: targetType, target_id: targetId, reason });
export const blockUser = (userId: number) => api.put(`/api/v1/me/blocks/${userId}`);

export function errorCode(e: unknown): string | undefined {
  return (e as { response?: { data?: { code?: string } } })?.response?.data?.code;
}

export function errorMessage(e: unknown): string {
  const data = (e as { response?: { data?: { error?: string; errors?: string[] } } })?.response?.data;
  return data?.error ?? data?.errors?.join('\n') ?? '잠시 후 다시 시도해 주세요.';
}


export interface PostInput {
  body: string;
  rating: number;
  place_id: number;
  tags: string[];
  images: string[];
}

export async function createVisit(input: PostInput) {
  return (await api.post('/api/v1/community/posts', { post: { ...input, category: 'visit' } })).data.data as CommunityPost;
}

export async function updatePost(id: number, input: PostInput) {
  return (await api.patch(`/api/v1/community/posts/${id}`, { post: input })).data.data as CommunityPost;
}

export interface PlaceHit { id: number; name: string; road_address: string | null; address: string | null; thumbnail: string | null }

export async function searchPlaces(q: string) {
  return (await api.get('/places', { params: { q, per: 8 } })).data.data as PlaceHit[];
}

async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 1600 / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('변환 실패'))), 'image/jpeg', 0.8));
}

export async function uploadImage(file: File) {
  const form = new FormData();
  form.append('file', await shrink(file), 'photo.jpg');
  const token = useAuthStore.getState().token;
  const res = await fetch(`${api.defaults.baseURL}/api/v1/community/uploads`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw { response: { status: res.status, data: json } };
  return json.url as string;
}
