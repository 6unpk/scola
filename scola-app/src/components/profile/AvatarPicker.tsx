'use client';

import { useRef, useState } from 'react';
import styled from 'styled-components';
import { Camera } from 'lucide-react';
import Dialog, { DialogBody, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import UserAvatar, { AVATARS } from '@/components/ui/UserAvatar';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  button {
    display: flex;
    justify-content: center;
    padding: 6px;
    border-radius: 50%;
    border: 3px solid transparent;
  }
  button[aria-pressed='true'] { border-color: ${({ theme }) => theme.colors.primary}; }
`;

const Upload = styled.button`
  width: 100%;
  margin-top: 18px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 12px;
  border: 1.5px dashed ${({ theme }) => theme.colors.gray300};
  font-size: 14px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.gray700};
  &:disabled { opacity: 0.5; }
`;

const Msg = styled.p`
  margin-top: 10px;
  font-size: 13px;
  text-align: center;
  color: ${({ theme }) => theme.colors.primary};
`;

async function squareJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 400;
  canvas.getContext('2d')!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 400, 400);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('변환 실패'))), 'image/jpeg', 0.85));
}

export default function AvatarPicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, token, setAuth } = useAuthStore();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const apply = (avatar: string) => {
    if (user && token) setAuth({ ...user, avatar }, token);
    onClose();
  };

  const pick = async (key: string) => {
    setBusy(true); setMsg('');
    try {
      await api.patch('/api/v1/users', { user: { avatar: key } });
      apply(key);
    } catch {
      setMsg('바꾸지 못했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true); setMsg('');
    try {
      const form = new FormData();
      form.append('file', await squareJpeg(file), 'avatar.jpg');
      const res = await fetch(`${api.defaults.baseURL}/api/v1/me/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${useAuthStore.getState().token}` },
        body: form,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? '올리지 못했어요.');
      apply(json.data.user.avatar);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '올리지 못했어요.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="400px">
      <DialogHeader><DialogTitle>프로필 사진</DialogTitle></DialogHeader>
      <DialogBody>
        <Grid>
          {AVATARS.map((key) => (
            <button key={key} type="button" aria-pressed={user?.avatar === key} disabled={busy} onClick={() => pick(key)}>
              <UserAvatar avatar={key} size={64} />
            </button>
          ))}
        </Grid>
        <Upload type="button" disabled={busy} onClick={() => fileRef.current?.click()}>
          <Camera size={17} />{busy ? '저장 중...' : '내 사진 올리기'}
        </Upload>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
        {msg && <Msg>{msg}</Msg>}
      </DialogBody>
    </Dialog>
  );
}
