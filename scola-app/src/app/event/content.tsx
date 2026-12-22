'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

interface Row { rank: number; nickname: string | null; points: number; mine: boolean }
interface Prize { place_id: number; name: string; thumbnail: string | null; region: string; label: string }
interface EventData {
  round: number; title: string; prize_note: string | null; prizes: Prize[]; starts_at: string; ends_at: string; winners: number; participants: number;
  ranking: Row[]; me: { rank: number | null; points: number } | null;
}

const Wrap = styled.div`min-height:100vh;display:flex;flex-direction:column;background:${({ theme }) => theme.colors.gray50};`;
const Main = styled.main`flex:1;width:100%;max-width:720px;margin:0 auto;padding:28px 20px 64px;`;
const Hero = styled.section`padding:32px 24px;border-radius:${({ theme }) => theme.radius.lg};background:${({ theme }) => theme.colors.dark};color:#fff;`;
const Title = styled.h1`font-size:26px;font-weight:800;line-height:1.35;word-break:keep-all;`;
const Period = styled.p`margin-top:10px;font-size:14px;color:rgba(255,255,255,0.7);`;
const Cta = styled(Link)`display:inline-block;margin-top:20px;padding:12px 22px;border-radius:${({ theme }) => theme.radius.md};background:${({ theme }) => theme.colors.primary};color:#fff;font-size:15px;font-weight:800;`;
const Card = styled.section`margin-top:16px;padding:24px;border-radius:${({ theme }) => theme.radius.lg};background:${({ theme }) => theme.colors.white};border:1px solid ${({ theme }) => theme.colors.gray200};`;
const H2 = styled.h2`font-size:17px;font-weight:800;margin-bottom:14px;color:${({ theme }) => theme.colors.dark};`;
const List = styled.ul`display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.6;color:${({ theme }) => theme.colors.gray700};list-style:disc;padding-left:18px;word-break:keep-all;`;
const Me = styled.p`margin-bottom:14px;padding:12px 14px;border-radius:${({ theme }) => theme.radius.md};background:${({ theme }) => theme.colors.primaryLight};font-size:14px;font-weight:700;color:${({ theme }) => theme.colors.primaryDark};`;
const RankRow = styled.li<{ $win: boolean; $mine: boolean }>`display:flex;align-items:center;gap:12px;padding:12px 4px;border-bottom:1px solid ${({ theme }) => theme.colors.gray100};font-size:15px;font-weight:${({ $mine }) => ($mine ? 800 : 500)};color:${({ theme }) => theme.colors.dark};&:last-child{border-bottom:none;}
  b{width:28px;text-align:center;font-weight:800;color:${({ theme, $win }) => ($win ? theme.colors.primary : theme.colors.gray500)};}
  span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  em{font-style:normal;font-weight:800;}`;
const PrizeItem = styled(Link)`display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid ${({ theme }) => theme.colors.gray100};&:last-child{border-bottom:none;}
  img{width:56px;height:56px;border-radius:${({ theme }) => theme.radius.md};object-fit:cover;flex-shrink:0;background:${({ theme }) => theme.colors.gray100};}
  div{flex:1;min-width:0;}
  strong{display:block;font-size:15px;font-weight:700;color:${({ theme }) => theme.colors.dark};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  span{display:block;margin-top:2px;font-size:13px;color:${({ theme }) => theme.colors.gray500};}`;
const Empty = styled.p`font-size:14px;color:${({ theme }) => theme.colors.gray500};line-height:1.6;`;

const day = (iso: string) => new Date(iso).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric' });

export default function EventPage() {
  const token = useAuthStore((s) => s.token);
  const [data, setData] = useState<EventData | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api.get('/api/v1/event').then((res) => setData(res.data.data)).catch(() => {}).finally(() => setLoaded(true));
  }, [token]);

  const started = data ? Date.now() >= new Date(data.starts_at).getTime() : false;

  return (
    <Wrap>
      <Navbar />
      <Main>
        <Hero>
          <Title>{data?.title || '후기 쓰고 사우나 이용권 받기'}</Title>
          <Period>{data ? `${data.round}회차, ${day(data.starts_at)}부터 ${day(data.ends_at)}까지` : loaded ? '다음 회차를 준비하고 있어요.' : ''}</Period>
          <Cta href="/reviews/write">다녀온 후기 쓰기</Cta>
        </Hero>

        <Card>
          <H2>참여 방법</H2>
          <List>
            <li>다녀온 사우나, 찜질방의 &quot;다녀왔어요&quot; 후기를 20자 이상 쓰면 30점, 사진을 붙이면 20점이 더 쌓여요.</li>
            <li>기간 안에 후기로 쌓은 점수만 셉니다. 댓글이나 추천으로 받은 점수는 세지 않아요.</li>
            <li>기간이 끝났을 때 점수가 높은 {data?.winners ?? 5}명에게 사우나 무료 이용권을 드려요.</li>
          </List>
        </Card>

        <Card>
          <H2>지금 순위</H2>
          {data?.me && (
            <Me>{data.me.rank ? `내 순위 ${data.me.rank}위, ${data.me.points}점` : '아직 이번 회차 점수가 없어요. 후기를 쓰면 순위에 올라갑니다.'}</Me>
          )}
          {data && data.ranking.length > 0 ? (
            <ul>
              {data.ranking.map((row) => (
                <RankRow key={row.rank} $win={row.rank <= data.winners} $mine={row.mine}>
                  <b>{row.rank}</b>
                  <span>{row.nickname || '이름 없음'}</span>
                  <em>{row.points}점</em>
                </RankRow>
              ))}
            </ul>
          ) : (
            <Empty>{started ? '아직 후기를 쓴 분이 없어요. 지금 쓰면 1위입니다.' : '이벤트가 시작되면 여기에 순위가 나옵니다.'}</Empty>
          )}
        </Card>

        <Card>
          <H2>이용권</H2>
          {data?.prize_note && <Empty style={{ marginBottom: data.prizes.length ? 12 : 0 }}>{data.prize_note}</Empty>}
          {data?.prizes.map((prize) => (
            <PrizeItem key={prize.place_id} href={`/place/${prize.place_id}`}>
              <img src={prize.thumbnail || '/place-placeholder.svg'} alt="" />
              <div>
                <strong>{prize.name}</strong>
                <span>{prize.region}, {prize.label}</span>
              </div>
            </PrizeItem>
          ))}
          {!data?.prize_note && !data?.prizes.length && <Empty>이용권을 내어 주실 업장을 모으고 있어요. 정해지는 대로 이곳에 올립니다.</Empty>}
        </Card>

        <Card>
          <H2>알아두실 점</H2>
          <List>
            <li>같은 장소의 후기는 한 번만 쓸 수 있고, 후기 점수는 하루 3건까지 쌓여요.</li>
            <li>점수가 같으면 그 점수에 먼저 도달한 분이 앞 순위입니다.</li>
            <li>다녀오지 않고 쓴 후기, 베껴 쓴 후기, 신고로 숨겨진 후기는 점수에서 빠집니다.</li>
            <li>당첨되신 분께는 가입하신 이메일로 연락드려요. 7일 안에 답이 없으면 다음 순위로 넘어갑니다.</li>
            <li>받은 이용권으로 다녀와서 쓰는 후기에는 이용권을 제공받았다는 점을 적어 주세요.</li>
            <li>탕, 탈의실, 사우나 안에서 찍은 사진은 올릴 수 없어요.</li>
          </List>
        </Card>
      </Main>
      <Footer />
    </Wrap>
  );
}
