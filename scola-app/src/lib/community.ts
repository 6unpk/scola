import api from '@/lib/api';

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

export interface Author { id: number | null; nickname: string | null }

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

export type PostDetail = CommunityPost & { comments: CommunityComment[] };

export async function fetchFeed(category: Category | null, before?: number | null) {
  const res = await api.get('/api/v1/community/posts', { params: { category: category ?? undefined, before: before ?? undefined } });
  return res.data as { data: CommunityPost[]; meta: { next_before: number | null } };
}

export async function fetchPost(id: number) {
  return (await api.get(`/api/v1/community/posts/${id}`)).data.data as PostDetail;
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

export function timeAgo(iso: string) {
  const sec = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 60) return '방금';
  if (sec < 3600) return `${Math.floor(sec / 60)}분 전`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}시간 전`;
  if (sec < 86400 * 7) return `${Math.floor(sec / 86400)}일 전`;
  const d = new Date(iso);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
}
