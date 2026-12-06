import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { API_BASE } from './config';
import { clearAuth, getToken } from './auth';

export type Category = 'visit' | 'question' | 'free';

export const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'visit', label: '다녀왔어요' },
  { key: 'question', label: '질문' },
  { key: 'free', label: '자유게시판' },
];

export const CATEGORY_NAME: Record<Category, string> = { visit: '다녀왔어요', question: '질문', free: '자유게시판' };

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
  liked: boolean;
  mine: boolean;
  author: Author;
  place: { id: number; name: string; thumbnail: string | null; address: string | null } | null;
}

export interface CommunityComment { id: number; body: string; created_at: string; mine: boolean; author: Author }

export interface NewPost { category: Category; body: string; place_id?: number; rating?: number; images: string[] }

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) { super(message); }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { Accept: 'application/json', ...(init.headers as Record<string, string>) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init.body && typeof init.body === 'string') headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (res.status === 401) clearAuth();
  if (res.status === 204) return undefined as T;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = json.error ?? json.errors?.join('\n') ?? '잠시 후 다시 시도해 주세요.';
    throw new ApiError(res.status === 401 ? '로그인이 필요해요.' : message, res.status, json.code);
  }
  return json;
}

export function fetchFeed(category: Category | null, before?: number | null) {
  const qs = [category && `category=${category}`, before && `before=${before}`].filter(Boolean).join('&');
  return request<{ data: CommunityPost[]; meta: { next_before: number | null } }>(`/api/v1/community/posts${qs ? `?${qs}` : ''}`);
}

export async function fetchPost(id: number) {
  return (await request<{ data: CommunityPost & { comments: CommunityComment[] } }>(`/api/v1/community/posts/${id}`)).data;
}

export async function createPost(post: NewPost) {
  return (await request<{ data: CommunityPost }>('/api/v1/community/posts', { method: 'POST', body: JSON.stringify({ post }) })).data;
}

export async function updatePost(id: number, post: Omit<NewPost, 'category'>) {
  return (await request<{ data: CommunityPost }>(`/api/v1/community/posts/${id}`, { method: 'PATCH', body: JSON.stringify({ post }) })).data;
}

export function deletePost(id: number) {
  return request<void>(`/api/v1/community/posts/${id}`, { method: 'DELETE' });
}

export async function addComment(postId: number, body: string) {
  return (await request<{ data: CommunityComment }>(`/api/v1/community/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify({ comment: { body } }) })).data;
}

export function deleteComment(id: number) {
  return request<void>(`/api/v1/community/comments/${id}`, { method: 'DELETE' });
}

export function setLike(postId: number, on: boolean) {
  return request<{ liked: boolean; likes_count: number }>(`/api/v1/community/posts/${postId}/like`, { method: on ? 'PUT' : 'DELETE' });
}

export function agreeToRules() {
  return request<void>('/api/v1/community/agreement', { method: 'POST' });
}

export function report(targetType: 'post' | 'comment', targetId: number, reason: string) {
  return request<void>('/api/v1/reports', { method: 'POST', body: JSON.stringify({ target_type: targetType, target_id: targetId, reason }) });
}

export function blockUser(userId: number) {
  return request<void>(`/api/v1/me/blocks/${userId}`, { method: 'PUT' });
}

export function unblockUser(userId: number) {
  return request<void>(`/api/v1/me/blocks/${userId}`, { method: 'DELETE' });
}

export async function fetchBlocks() {
  return (await request<{ data: { id: number; nickname: string }[] }>('/api/v1/me/blocks')).data;
}

export async function uploadImage(uri: string) {
  const resized = await manipulateAsync(uri, [{ resize: { width: 1600 } }], { compress: 0.8, format: SaveFormat.JPEG });
  const form = new FormData();
  form.append('file', { uri: resized.uri, name: 'photo.jpg', type: 'image/jpeg' } as unknown as Blob);
  return (await request<{ url: string }>('/api/v1/community/uploads', { method: 'POST', body: form })).url;
}

export function timeAgo(iso: string) {
  const sec = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 60) return '방금';
  if (sec < 3600) return `${Math.floor(sec / 60)}분 전`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}시간 전`;
  if (sec < 86400 * 7) return `${Math.floor(sec / 86400)}일 전`;
  const d = new Date(iso);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
}
