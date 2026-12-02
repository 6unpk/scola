import Link from 'next/link';
import styled from 'styled-components';
import { cardBase } from '@/components/ui/Card';

// ─── 레이아웃 ─────────────────────────────────────────────────────────────────

export const PageWrap = styled.div`
  min-height: 100vh;
  background: white;
  display: flex;
  flex-direction: column;
`;

// ─── 히어로 ───────────────────────────────────────────────────────────────────

export const Hero = styled.section`
  background: ${({ theme }) => theme.colors.dark} url('/guide/style-japan.webp') center / cover no-repeat;
  padding: 130px 20px 100px;
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(180deg, rgba(13,13,13,0.55) 0%, rgba(13,13,13,0.7) 60%, rgba(13,13,13,0.92) 100%),
      radial-gradient(ellipse at 30% 50%, rgba(166,33,33,0.25) 0%, transparent 60%);
    pointer-events: none;
  }
`;

export const HeroTitle = styled.h1`
  font-family: var(--font-bagel-fat-one), sans-serif;
  font-size: clamp(36px, 6.5vw, 60px);
  font-weight: 400;
  color: white;
  line-height: 1.22;
  letter-spacing: -0.5px;
  margin-bottom: 14px;

  em {
    font-style: normal;
    color: ${({ theme }) => theme.colors.primary};
  }
`;

export const HeroSub = styled.p`
  font-size: 17px;
  color: rgba(255,255,255,0.6);
  max-width: 560px;
  margin: 0 auto 36px;
  line-height: 1.7;
`;

// ─── 공통 섹션 ────────────────────────────────────────────────────────────────

export const SectionInner = styled.div`
  max-width: 1000px;
  margin: 0 auto;
`;

export const SectionTitle = styled.h2`
  font-size: clamp(22px, 4vw, 30px);
  font-weight: 900;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 40px;
  line-height: 1.3;
`;

// ─── 토토노우 섹션 ────────────────────────────────────────────────────────────

export const TotonoSection = styled.section`
  padding: 80px 20px;
  background: ${({ theme }) => theme.colors.gray50};
`;

export const TotonoCard = styled.div`
  ${cardBase}
`;

export const TotonoHeader = styled.div`
  background: ${({ theme }) => theme.colors.dark};
  padding: 28px 32px;
  display: flex;
  align-items: center;
  gap: 20px;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

export const TotonoWordJp = styled.p`
  font-size: 42px;
  font-weight: 900;
  color: white;
  line-height: 1;
`;

export const TotonoWordKr = styled.p`
  font-size: 14px;
  color: rgba(255,255,255,0.45);
  margin-top: 4px;
  font-weight: 600;
`;

export const TotonoHeaderRight = styled.div`flex: 1;`;

export const TotonoTagline = styled.p`
  font-size: 17px;
  font-weight: 800;
  color: white;
  line-height: 1.5;
  margin-bottom: 6px;
`;

export const TotonoSubTag = styled.p`
  font-size: 13px;
  color: rgba(255,255,255,0.5);
`;

export const TotonoBody = styled.div`padding: 28px 32px;`;

export const TotonoFlow = styled.div`
  display: flex;
  align-items: center;
  gap: 0;
  margin-bottom: 28px;
  overflow-x: auto;
  padding-bottom: 4px;
`;

export const FlowStep = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.gray50};
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.radius.md};
  min-width: 110px;
`;

export const FlowArrow = styled.div`
  flex-shrink: 0;
  display: flex;
  color: ${({ theme }) => theme.colors.gray300};
  padding: 0 6px;
`;

export const FlowIcon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const FlowLabel = styled.p`
  font-size: 13px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.dark};
`;

export const FlowSub = styled.p`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.gray400};
  text-align: center;
`;

export const TotonoDesc = styled.p`
  font-size: 15px;
  line-height: 1.8;
  color: ${({ theme }) => theme.colors.gray600};
  border-left: 3px solid ${({ theme }) => theme.colors.primary};
  padding-left: 16px;
`;

// ─── 키워드 카드 ──────────────────────────────────────────────────────────────

export const KeywordsSection = styled.section`
  padding: 72px 20px;
  background: white;
`;

export const KeywordGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

export const KeywordCard = styled.div`
  ${cardBase}
  padding: 28px 24px;
`;

export const KeywordIcon = styled.div`
  width: 44px;
  height: 44px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
`;

export const KeywordJp = styled.p`
  font-size: 20px;
  font-weight: 900;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 4px;
`;

export const KeywordKr = styled.p`
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.gray400};
  margin-bottom: 14px;
`;

export const KeywordDesc = styled.p`
  font-size: 14px;
  line-height: 1.75;
  color: ${({ theme }) => theme.colors.gray600};
`;

// ─── 인용구 ───────────────────────────────────────────────────────────────────

export const QuoteSection = styled.section`
  background: ${({ theme }) => theme.colors.dark};
  padding: 72px 20px;
`;

export const QuoteTitle = styled(SectionTitle)`
  color: white;
`;

export const QuoteBlock = styled.blockquote`
  border: 2px solid rgba(255,255,255,0.15);
  border-left: 5px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 28px 32px;
  margin: 0;
  background: rgba(255,255,255,0.04);
`;

export const QuoteText = styled.p`
  font-size: 17px;
  line-height: 1.85;
  color: rgba(255,255,255,0.8);
  font-style: italic;

  strong { color: white; font-style: normal; }
`;

// ─── 문화 ─────────────────────────────────────────────────────────────────────

export const CultureSection = styled.section`
  padding: 72px 20px;
  background: ${({ theme }) => theme.colors.gray50};
`;

export const CultureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

export const CultureCard = styled.div`
  ${cardBase}
  padding: 24px;
`;

export const CultureIconWrap = styled.div`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
`;

export const CultureTitle = styled.h3`
  font-size: 15px;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 8px;
`;

export const CultureDesc = styled.p`
  font-size: 13px;
  line-height: 1.7;
  color: ${({ theme }) => theme.colors.gray500};
`;

// ─── CTA ──────────────────────────────────────────────────────────────────────

export const CtaSection = styled.section`
  padding: 80px 20px;
  text-align: center;
  background: white;
`;

export const CtaTitle = styled.h2`
  font-size: clamp(22px, 4vw, 32px);
  font-weight: 900;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 14px;
  line-height: 1.3;
`;

export const CtaSub = styled.p`
  font-size: 16px;
  color: ${({ theme }) => theme.colors.gray500};
  margin-bottom: 32px;
`;

export const CtaBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 16px 32px;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  font-size: 16px;
  font-weight: 800;
  border-radius: ${({ theme }) => theme.radius.full};
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  text-decoration: none;
  transition: background 0.15s;
  &:hover { background: ${({ theme }) => theme.colors.primaryHover}; }
`;
