import styled from 'styled-components';

export const LEVEL_NAMES = ['냉탕 입문', '온탕 단골', '열탕 마니아', '한증막 고수', '사우나 장인', '토토노우 마스터'];
const COLORS = ['#4A90D9', '#5FB3A1', '#E8734A', '#8C4A3A', '#A62121', '#0D0D0D'];

const Pill = styled.span<{ $c: string }>`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
  line-height: 16px;
  color: white;
  background: ${({ $c }) => $c};
  vertical-align: 1px;
`;

export default function LevelBadge({ level, withName = false }: { level?: number | null; withName?: boolean }) {
  if (!level) return null;
  const i = Math.min(Math.max(level, 1), 6) - 1;
  return <Pill $c={COLORS[i]} title={LEVEL_NAMES[i]}>Lv.{level}{withName ? ` ${LEVEL_NAMES[i]}` : ''}</Pill>;
}
