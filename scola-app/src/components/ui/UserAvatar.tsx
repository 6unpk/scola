import styled from 'styled-components';

export const AVATARS = ['shark', 'towel', 'bucket', 'milk', 'hourglass', 'gauge', 'egg', 'mitt'];

const Img = styled.img<{ $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  background: #FBF6EC;
  border: 1px solid ${({ theme }) => theme.colors.gray100};
  vertical-align: middle;
`;

export default function UserAvatar({ avatar, size = 32 }: { avatar?: string | null; size?: number }) {
  const src = avatar?.startsWith('https://') ? avatar : `/avatars/${avatar && AVATARS.includes(avatar) ? avatar : 'shark'}.png`;
  return <Img src={src} alt="" width={size} height={size} $size={size} />;
}
