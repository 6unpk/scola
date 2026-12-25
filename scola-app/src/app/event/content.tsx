'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styled, { keyframes } from 'styled-components';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { BadgeCheck, Share2 } from 'lucide-react';
import api from '@/lib/api';
import { shareLink, SITE_URL } from '@/lib/share';
import { useAuthStore } from '@/store/authStore';

interface Row { rank: number; nickname: string | null; points: number; mine: boolean }
interface Prize { place_id: number; name: string; thumbnail: string | null; region: string; label: string; partner?: boolean }
interface EventData {
  round: number; title: string; starts_at: string; ends_at: string; winners: number; participants: number;
  prize_note: string | null; prizes: Prize[]; ranking: Row[]; me: { rank: number | null; points: number } | null;
}

const CREAM = '#FBF6EC';
const SAND = '#F1E8D6';
const INK = '#1F1A17';
const BANANA = '#F6DE8D';

const bob = keyframes`0%,100%{transform:translateY(0) rotate(-1.5deg);}50%{transform:translateY(-10px) rotate(1.5deg);}`;
const drift = keyframes`0%,100%{transform:translateY(0) rotate(var(--r));}50%{transform:translateY(-12px) rotate(calc(var(--r) + 8deg));}`;
const pop = keyframes`0%{opacity:0;transform:scale(0.4) rotate(-14deg);}70%{opacity:1;transform:scale(1.08) rotate(-3deg);}100%{opacity:1;transform:scale(1) rotate(-5deg);}`;
const wiggle = keyframes`0%,86%,100%{transform:rotate(-5deg);}90%{transform:rotate(-9deg);}94%{transform:rotate(-1deg);}`;
const pulse = keyframes`0%,100%{transform:rotate(6deg) scale(1);}50%{transform:rotate(-4deg) scale(1.08);}`;
const rise = keyframes`from{opacity:0;transform:translateY(18px);}to{opacity:1;transform:none;}`;
const nudge = keyframes`0%,100%{transform:translateX(0);}50%{transform:translateX(5px);}`;

const Wrap = styled.div`@media (prefers-reduced-motion: reduce){*{animation:none !important;}}
  min-height:100vh;display:flex;flex-direction:column;background:${CREAM};color:${INK};word-break:keep-all;`;
const Inner = styled.div`width:100%;max-width:560px;margin:0 auto;padding:0 20px;`;

const Hero = styled.section`position:relative;background:${CREAM};padding:24px 0 0;overflow:hidden;text-align:center;`;
const HeroInner = styled(Inner)`position:relative;padding-top:54px;`;
const Mascot = styled.img`display:block;width:54%;max-width:280px;height:auto;margin:0 auto;animation:${bob} 3.2s ease-in-out infinite;`;
const Shout = styled.p`position:absolute;top:0;left:20px;z-index:1;padding:9px 16px;border:2px solid ${INK};border-radius:999px;background:#fff;font-size:16px;font-weight:900;transform:rotate(-5deg);transform-origin:44px 100%;animation:${pop} 0.6s 0.3s cubic-bezier(.3,1.5,.5,1) both, ${wiggle} 4s 1.2s ease-in-out infinite;
  em{font-style:normal;color:${({ theme }) => theme.colors.primary};}
  &::after{content:'';position:absolute;left:44px;bottom:-9px;width:14px;height:14px;background:#fff;border-right:2px solid ${INK};border-bottom:2px solid ${INK};transform:rotate(45deg);}`;
const Prop = styled.img<{ $t: number; $x: string; $w: number; $r: number }>`position:absolute;top:${({ $t }) => $t}px;${({ $x }) => $x};width:${({ $w }) => $w}px;height:auto;--r:${({ $r }) => $r}deg;transform:rotate(var(--r));animation:${drift} ${({ $w }) => 3 + ($w % 5) * 0.5}s ${({ $t }) => ($t % 7) * -0.4}s ease-in-out infinite;pointer-events:none;`;
const Title = styled.h1`animation:${rise} 0.5s 0.2s both;margin-top:22px;font-size:clamp(28px, 8.4vw, 38px);line-height:1.25;font-weight:900;letter-spacing:-1px;`;
const DateRow = styled.div`animation:${rise} 0.5s 0.3s both;display:flex;align-items:center;justify-content:center;gap:10px;margin-top:14px;`;
const State = styled.span<{ $on: boolean }>`flex-shrink:0;padding:6px 12px;border:2px solid ${INK};border-radius:999px;font-size:13px;font-weight:800;background:${({ $on }) => ($on ? INK : 'transparent')};color:${({ $on }) => ($on ? CREAM : INK)};`;
const Dates = styled.div`font-weight:900;font-size:24px;line-height:1;letter-spacing:-0.5px;`;
const Circle = styled.a`position:absolute;right:10px;top:156px;width:88px;height:88px;border-radius:50%;background:${BANANA};color:${INK};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transform:rotate(6deg);animation:${pulse} 2.4s ease-in-out infinite;
  small{font-size:11px;font-weight:800;}
  strong{font-size:16px;font-weight:900;line-height:1.25;}`;
const Tabs = styled.nav`animation:${rise} 0.5s 0.4s both;display:flex;justify-content:center;gap:22px;margin-top:22px;padding:14px 20px;border:2px solid ${INK};border-radius:10px;background:#fff;overflow-x:auto;white-space:nowrap;font-size:15px;font-weight:800;
  a:first-child{box-shadow:inset 0 -3px 0 ${BANANA};}`;

const Intro = styled.section`position:relative;background:#fff;padding:64px 0;text-align:center;overflow:hidden;`;
const IntroText = styled.p`position:relative;font-size:16px;font-weight:800;line-height:2.1;letter-spacing:1.5px;`;
const Flow = styled.section`background:#fff;padding:8px 0 64px;text-align:center;`;
const FlowLine = styled.hr`border:none;border-top:1px solid ${SAND};margin:0 0 48px;`;
const H2 = styled.h2`font-size:20px;font-weight:900;margin-bottom:24px;`;
const Steps = styled.div`display:flex;align-items:flex-start;justify-content:center;gap:6px;`;
const Step = styled.div`flex:1;max-width:120px;
  img{height:92px;width:auto;margin:0 auto 10px;display:block;}
  p{font-size:13px;font-weight:800;line-height:1.5;}
  &:nth-child(1) img{animation:${bob} 2.6s ease-in-out infinite;}
  &:nth-child(3) img{animation:${bob} 2.6s -0.8s ease-in-out infinite;}
  &:nth-child(5) img{animation:${bob} 2.6s -1.6s ease-in-out infinite;}`;
const Arrow = styled.div`animation:${nudge} 1.2s ease-in-out infinite;flex-shrink:0;margin-top:34px;padding:4px 8px;border-radius:4px;background:${BANANA};font-size:11px;font-weight:900;position:relative;
  &::after{content:'';position:absolute;right:-7px;top:50%;transform:translateY(-50%);border:6px solid transparent;border-left-color:${BANANA};border-right:0;}`;

const Board = styled.section`background:${SAND};padding:56px 0 64px;`;
const BoardTitle = styled.h2`font-size:26px;font-weight:900;text-align:center;line-height:1.35;`;
const BoardSub = styled.p`margin-top:8px;font-size:15px;font-weight:800;text-align:center;`;
const SectionHead = styled.h3`position:relative;margin:44px 0 16px;padding-top:16px;font-size:20px;font-weight:900;
  &::before{content:'';position:absolute;top:0;left:0;width:26px;height:4px;background:${({ theme }) => theme.colors.primary};}`;
const Note = styled.p`margin:-6px 0 16px;font-size:14px;line-height:1.7;color:#5C524A;`;
const Grid = styled.div`display:grid;grid-template-columns:1fr 1fr;gap:8px;`;
const Card = styled(Link)`transition:transform 0.15s;&:active{transform:scale(0.97);}display:flex;flex-direction:column;border-radius:10px;background:#fff;overflow:hidden;`;
const Thumb = styled.div`position:relative;aspect-ratio:3/2;background:${CREAM};
  img{width:100%;height:100%;object-fit:cover;display:block;}
  span{position:absolute;top:8px;left:8px;padding:3px 7px;border-radius:3px;background:${INK};color:#fff;font-size:10px;font-weight:800;}`;
const CardBody = styled.div`padding:12px 12px 10px;
  small{display:block;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  strong{display:block;margin-top:6px;font-size:17px;font-weight:900;line-height:1.35;}`;
const CardRow = styled.div`display:flex;align-items:center;justify-content:space-between;margin-top:8px;
  b{display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;}
  b img{height:20px;width:auto;}
  i{font-style:normal;padding:5px 10px;border-radius:999px;background:${({ theme }) => theme.colors.primary};color:#fff;font-size:11px;font-weight:800;}
  i em{font-style:normal;font-size:15px;font-weight:900;margin-right:2px;}`;
const CardFoot = styled.div`margin-top:auto;padding:9px 12px;border-top:1px solid ${SAND};font-size:11px;font-weight:700;color:#5C524A;`;
const Recruit = styled(Link)`grid-column:1 / -1;display:flex;align-items:center;gap:14px;padding:18px;border-radius:10px;background:#fff;
  img{height:84px;width:auto;flex-shrink:0;}
  strong{display:block;font-size:16px;font-weight:900;}
  span{display:block;margin-top:4px;font-size:13px;line-height:1.6;color:#5C524A;}`;

const Seats = styled.p`margin-bottom:10px;padding:14px 16px;border:2px solid ${INK};border-radius:10px;background:${BANANA};color:${INK};font-size:14px;font-weight:800;`;
const Me = styled.p`margin-bottom:10px;padding:14px 16px;border-radius:10px;background:${INK};color:${CREAM};font-size:14px;font-weight:800;`;
const Ranks = styled.ol`border-radius:10px;background:#fff;overflow:hidden;`;
const RankRow = styled.li<{ $win: boolean; $mine: boolean }>`display:flex;align-items:center;gap:12px;padding:13px 16px;border-bottom:1px solid ${SAND};background:${({ $mine }) => ($mine ? '#FFF6D8' : 'transparent')};&:last-child{border-bottom:none;}
  b{flex-shrink:0;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;background:${({ $win }) => ($win ? BANANA : 'transparent')};}
  span{flex:1;min-width:0;font-size:15px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  em{display:flex;align-items:center;gap:5px;font-style:normal;font-size:17px;font-weight:900;}
  em img{height:20px;width:auto;}`;
const Blank = styled.p`padding:24px 16px 28px;
  img{display:block;height:110px;width:auto;margin:0 auto 12px;}
  border-radius:10px;background:#fff;font-size:14px;font-weight:700;text-align:center;line-height:1.7;`;
const Write = styled(Link)`transition:transform 0.15s;&:active{transform:scale(0.97);}display:block;margin-top:14px;padding:16px;border-radius:10px;background:${({ theme }) => theme.colors.primary};color:#fff;font-size:16px;font-weight:900;text-align:center;`;
const Rules = styled.ul`padding:18px 18px 18px 34px;border-radius:10px;background:#fff;list-style:disc;display:flex;flex-direction:column;gap:8px;font-size:13px;line-height:1.7;color:#5C524A;`;

const parts = (iso: string) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { year: p.year, day: `${p.month}.${p.day}` };
};

const Partner = styled.b`position:absolute;bottom:8px;left:8px;display:inline-flex;align-items:center;gap:3px;padding:5px 9px 5px 7px;border-radius:999px;background:${({ theme }) => theme.colors.primary};color:#fff;font-size:11px;font-weight:800;line-height:1;box-shadow:0 2px 6px rgba(0,0,0,0.25);`;
const Share = styled.button`display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:10px;padding:14px;border:1.5px solid ${INK};border-radius:10px;background:#fff;color:${INK};font-size:15px;font-weight:800;cursor:pointer;transition:transform 0.15s;&:active{transform:scale(0.97);}`;

export default function EventPage({ initial }: { initial: EventData | null }) {
  const token = useAuthStore((s) => s.token);
  const [data, setData] = useState<EventData | null>(initial);
  const [loaded, setLoaded] = useState(Boolean(initial));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.get('/api/v1/event').then((res) => setData(res.data.data)).catch(() => {}).finally(() => setLoaded(true));
  }, [token]);

  if (!data) {
    return (
      <Wrap>
        <Navbar />
        <Hero style={{ flex: 1, paddingBottom: 64 }}>
          <HeroInner>
            <Mascot src="/brand/shark/sleep.webp" alt="" />
            {loaded && <Title style={{ fontSize: 28 }}>다음 이벤트를 준비하고 있어요</Title>}
          </HeroInner>
        </Hero>
        <Footer />
      </Wrap>
    );
  }

  const now = Date.now();
  const open = data.participants < data.winners;
  const state = now < new Date(data.starts_at).getTime() ? '예정' : now > new Date(data.ends_at).getTime() ? '종료' : '진행중';
  const from = parts(data.starts_at);
  const to = parts(data.ends_at);

  return (
    <Wrap>
      <Navbar />
      <Hero>
        <HeroInner>
          <Mascot src="/brand/shark/bath.webp" alt="" />
          <Prop src="/brand/steam.webp" alt="" $t={6} $x="right:22px" $w={62} $r={8} />
          <Prop src="/brand/milk.webp" alt="" $t={128} $x="left:26px" $w={34} $r={-12} />
          <Prop src="/brand/towel.webp" alt="" $t={212} $x="left:14px" $w={58} $r={-8} />
          <Prop src="/brand/sikhye.webp" alt="" $t={92} $x="right:34px" $w={40} $r={10} />
          <Shout>후기 <em>1</em>개만 써도 사우나가 <em>무료!</em></Shout>
          <Title>{data.title}</Title>
          <DateRow>
            <State $on={state === '진행중'}>{state}</State>
            <Dates>{from.day} - {to.day}</Dates>
          </DateRow>
          <Circle href="#rank">
            <strong>지금<br />순위</strong>
            <small>보러 가기</small>
          </Circle>
          <Tabs>
            <a href="#prizes">이용권</a>
            <a href="#rank">순위</a>
            <a href="#rules">유의사항</a>
          </Tabs>
        </HeroInner>
        <div style={{ height: 28 }} />
      </Hero>

      <Intro>
        <Inner>
          <IntroText>
            다녀온 사우나 후기, 20자면 돼요<br />
            지금 쓰면 바로 순위에 올라가요<br />
            {data.winners}명에게 사우나 이용권을 드려요
          </IntroText>
        </Inner>
      </Intro>

      <Flow>
        <Inner>
          <FlowLine />
          <H2>이벤트는 이렇게 진행돼요</H2>
          <Steps>
            <Step><img src="/brand/shark/write.webp" alt="" /><p>예전에 다녀온<br />곳도 OK</p></Step>
            <Arrow>쓰기</Arrow>
            <Step><img src="/brand/shark/photo.webp" alt="" /><p>20자 후기에<br />사진 한 장</p></Step>
            <Arrow>순위</Arrow>
            <Step><img src="/brand/shark/star.webp" alt="" /><p>{data.winners}명에게<br />이용권</p></Step>
          </Steps>
        </Inner>
      </Flow>

      <Board>
        <Inner>
          <BoardTitle>{data.title}</BoardTitle>
          <BoardSub>기간: {from.year}.{from.day} - {to.year}.{to.day}</BoardSub>

          <SectionHead id="prizes">이용권을 주는 곳</SectionHead>
          {data.prize_note && <Note>{data.prize_note}</Note>}
          <Grid>
            {data.prizes.map((prize) => (
              <Card key={prize.place_id} href={`/place/${prize.place_id}`}>
                <Thumb>
                  <img src={prize.thumbnail || '/place-placeholder.svg'} alt="" />
                  <span>{prize.region}</span>
                  {prize.partner && <Partner><BadgeCheck size={13} strokeWidth={2.6} />스콜라 공식 제휴</Partner>}
                </Thumb>
                <CardBody>
                  <small>{prize.name}</small>
                  <strong>{prize.label}</strong>
                  <CardRow>
                    <b><img src="/brand/egg.webp" alt="" />순위권</b>
                    <i><em>1</em>명</i>
                  </CardRow>
                </CardBody>
                <CardFoot>장소 정보 보기</CardFoot>
              </Card>
            ))}
            <Recruit href="/partners#apply">
              <img src="/brand/shark/mail.webp" alt="" />
              <div>
                <strong>{data.prizes.length ? '참여 업장을 더 모으고 있어요' : '참여 업장을 모으고 있어요'}</strong>
                <span>사장님이시라면 여기를 눌러 참여 문의를 남겨 주세요.</span>
              </div>
            </Recruit>
          </Grid>

          <SectionHead id="rank">지금 순위</SectionHead>
          {state === '진행중' && open && <Seats>지금 참여 {data.participants}명, 이용권은 {data.winners}장. 자리가 남았어요</Seats>}
          {data.me && <Me>{data.me.rank ? `내 순위 ${data.me.rank}위, ${data.me.points}점` : '아직 이번 회차 점수가 없어요. 후기를 쓰면 순위에 올라가요.'}</Me>}
          {data.ranking.length > 0 ? (
            <Ranks>
              {data.ranking.map((row) => (
                <RankRow key={row.rank} $win={row.rank <= data.winners} $mine={row.mine}>
                  <b>{row.rank}</b>
                  <span>{row.nickname || '이름 없음'}</span>
                  <em><img src="/brand/egg.webp" alt="" />{row.points}</em>
                </RankRow>
              ))}
            </Ranks>
          ) : (
            <Blank><img src="/brand/shark/search.webp" alt="" />{state === '예정' ? '이벤트가 시작되면 여기에 순위가 나와요.' : '아직 아무도 안 썼어요. 지금 쓰면 1위, 이대로 끝나면 당첨이에요.'}</Blank>
          )}
          {state !== '종료' && <Write href="/reviews/write">후기 쓰고 이용권 받기</Write>}
          <Share type="button" onClick={async () => { if ((await shareLink(`${SITE_URL}/event`, `${data?.title ?? '스콜라 후기 이벤트'} | 스콜라`)) === 'copied') { setCopied(true); setTimeout(() => setCopied(false), 2000); } }}>
            <Share2 size={16} />{copied ? '링크를 복사했어요' : '친구에게 공유하기'}
          </Share>

          <SectionHead id="rules">유의사항</SectionHead>
          <Rules>
            <li>&quot;다녀왔어요&quot; 후기를 20자 이상 쓰면 30점, 사진을 붙이면 20점이 더 쌓여요. 댓글이나 추천으로 받은 점수는 세지 않아요.</li>
            <li>같은 장소의 후기는 한 번만 쓸 수 있고, 후기 점수는 하루 3건까지 쌓여요.</li>
            <li>점수가 같으면 그 점수에 먼저 도달한 분이 앞 순위예요.</li>
            <li>다녀오지 않고 쓴 후기, 베껴 쓴 후기, 신고로 숨겨진 후기는 점수에서 빠져요.</li>
            <li>당첨되신 분께는 가입하신 연락처로 알려 드려요. 2일 안에 답이 없으면 다음 순위로 넘어가요.</li>
            <li>받은 이용권으로 다녀와서 쓰는 후기에는 이용권을 제공받았다는 점을 적어 주세요.</li>
          </Rules>
        </Inner>
      </Board>
      <Footer />
    </Wrap>
  );
}
