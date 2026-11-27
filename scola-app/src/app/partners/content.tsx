'use client';

import styled from 'styled-components';
import { RiArrowRightLine, RiMapPin2Line, RiStore2Line, RiBookOpenLine } from '@remixicon/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import {
  PageWrap, SectionInner, Hero, HeroTitle, HeroDesc, HeroStats, HeroStat, HeroStatNum, HeroStatLabel,
  IntroSection, IntroGrid, IntroLeft, IntroTitle, IntroDesc, IntroRight, IntroBullet,
  BulletIcon, BulletText, BulletTitle, BulletDesc, CtaBtn,
} from '../guide/styles';

const APPLY_URL = '/b2b-event';

const Wrap = styled(PageWrap)`
  word-break: keep-all;
`;

const GraySection = styled(IntroSection)`
  background: ${({ theme }) => theme.colors.gray50};
`;

const Steps = styled.ol`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  @media (max-width: 700px) { grid-template-columns: 1fr; }
`;

const Step = styled.li`
  padding: 24px;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: white;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
`;

const StepNum = styled.span`
  display: block;
  font-size: 28px;
  font-weight: 900;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: 10px;
`;

const CtaSection = styled.section`
  padding: 100px 20px;
  text-align: center;
  background: ${({ theme }) => theme.colors.dark};
`;

const CtaTitle = styled.h2`
  font-size: clamp(26px, 4.5vw, 40px);
  font-weight: 900;
  color: white;
  margin-bottom: 14px;
  em { font-style: normal; color: ${({ theme }) => theme.colors.primary}; }
`;

const CtaSub = styled.p`
  font-size: 16px;
  color: rgba(255,255,255,0.6);
  margin-bottom: 40px;
`;

const MailLink = styled.a`
  display: inline-block;
  margin-top: 24px;
  font-size: 14px;
  color: rgba(255,255,255,0.5);
  &:hover { color: white; }
`;

const EXPOSURES = [
  { icon: RiMapPin2Line, title: '지도와 지역별 목록', desc: '내 주변이나 가려는 동네에서 사우나를 찾는 손님에게 보입니다.' },
  { icon: RiStore2Line, title: '장소 상세 페이지', desc: '요금, 영업시간, 시설, 리뷰 요약을 보고 전화나 길찾기로 바로 이어집니다.' },
  { icon: RiBookOpenLine, title: '스콜라 매거진', desc: '지역별 추천 글에서 업체를 소개합니다.' },
];

const STEPS = [
  { title: '신청서 작성', desc: '업체명과 연락처를 남겨 주세요. 1분이면 끝납니다.' },
  { title: '안내 연락', desc: '남겨 주신 연락처로 진행 방법을 안내해 드립니다.' },
  { title: '노출 시작', desc: '업체 정보를 정리해 스콜라에 노출합니다.' },
];

export default function PartnersPage({ placeCount }: { placeCount: number | null }) {
  return (
    <Wrap>
      <Navbar />

      <Hero>
        <SectionInner style={{ position: 'relative', zIndex: 1 }}>
          <HeroTitle>스콜라 <em>제휴</em></HeroTitle>
          <HeroDesc>
            사우나, 찜질방을 찾는 손님이 스콜라에서 갈 곳을 고릅니다.<br />
            우리 업체를 그 손님 앞에 먼저 보여 주세요.
          </HeroDesc>
          <HeroStats>
            {placeCount && (
              <HeroStat>
                <HeroStatNum>{placeCount.toLocaleString()}곳</HeroStatNum>
                <HeroStatLabel>등록된 전국 업체</HeroStatLabel>
              </HeroStat>
            )}
            <HeroStat>
              <HeroStatNum>1만 명</HeroStatNum>
              <HeroStatLabel>월 평균 방문자</HeroStatLabel>
            </HeroStat>
          </HeroStats>
        </SectionInner>
      </Hero>

      <IntroSection>
        <SectionInner>
          <IntroGrid>
            <IntroLeft>
              <IntroTitle>손님은 여기서 <em>갈 곳</em>을 고릅니다</IntroTitle>
              <IntroDesc>
                스콜라에 들어오는 사람은 오늘이나 이번 주말에 갈 사우나를 찾고 있습니다.
                지도에서 가까운 곳을 보고, 리뷰 요약을 읽고, 전화나 길찾기를 누릅니다.
              </IntroDesc>
            </IntroLeft>
            <IntroRight>
              {EXPOSURES.map(({ icon: Icon, title, desc }) => (
                <IntroBullet key={title}>
                  <BulletIcon $color="#A62121"><Icon size={18} /></BulletIcon>
                  <BulletText>
                    <BulletTitle>{title}</BulletTitle>
                    <BulletDesc>{desc}</BulletDesc>
                  </BulletText>
                </IntroBullet>
              ))}
            </IntroRight>
          </IntroGrid>
        </SectionInner>
      </IntroSection>

      <GraySection>
        <SectionInner>
          <IntroTitle>신청은 <em>간단합니다</em></IntroTitle>
          <Steps>
            {STEPS.map((s, i) => (
              <Step key={s.title}>
                <StepNum>{i + 1}</StepNum>
                <BulletTitle>{s.title}</BulletTitle>
                <BulletDesc>{s.desc}</BulletDesc>
              </Step>
            ))}
          </Steps>
        </SectionInner>
      </GraySection>

      <CtaSection>
        <CtaTitle>우리 업체를 <em>스콜라</em>에 알려 주세요</CtaTitle>
        <CtaSub>광고, 마케팅 신청은 구글 폼으로 받고 있습니다.</CtaSub>
        <CtaBtn href={APPLY_URL}>광고 신청하기 <RiArrowRightLine size={18} /></CtaBtn>
        <div>
          <MailLink href="mailto:aonmedia@aonmedia.net">이메일 문의 aonmedia@aonmedia.net</MailLink>
        </div>
      </CtaSection>

      <Footer />
    </Wrap>
  );
}
