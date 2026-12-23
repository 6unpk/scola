import { serverFetch } from '@/lib/serverFetch';
import { REGIONS } from '@/data/regions';
import { fetchSubregions, sigunguSlug, MIN_SUBREGION_PLACES } from '@/lib/sigungu';
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.scola.kr';

export const revalidate = 3600;

const BASE = `# 스콜라 (Scola) - 전국 사우나, 찜질방, 스파 정보

> 대한민국 전국의 사우나, 찜질방, 목욕탕, 스파, 세신샵 3,000곳 이상을 위치, 시설, 요금, 실제 이용 후기와 함께 찾는 사우나 디렉토리. 지역별로 큐레이션하고, 수천 개 네이버 방문자 리뷰를 AI로 요약해 내게 맞는 곳을 비교할 수 있습니다.

스콜라(https://scola.kr)는 사우나/찜질방/목욕탕/스파/세신샵 정보를 제공하는 한국 서비스입니다. 각 장소 페이지는 주소, 전화번호, 영업시간, 입장료, 시설 정보(24시간 운영, 수면실, 식당, 세신, 불한증막, 주차 등), 탕 종류와 온도, 네이버 방문자 리뷰의 AI 요약, 회원 이용 후기를 담고 있습니다. 지역, 시군구별 큐레이션 페이지, 전국 사우나 지도, 조건 검색을 제공합니다.

## 지역별 사우나, 찜질방, 스파 추천
- [서울 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/seoul): 도심 한복판의 프리미엄 스파부터 24시간 찜질방까지, 서울 곳곳의 사우나.
- [부산 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/busan): 해운대, 서면의 바다뷰 스파와 온천, 부산의 사우나, 찜질방.
- [인천 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/incheon): 송도, 부평 일대의 대형 스파와 찜질방 등 인천 사우나.
- [대구 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/daegu): 대구 도심과 근교의 사우나, 찜질방, 불한증막.
- [광주 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/gwangju): 광주 지역의 사우나, 찜질방, 스파.
- [대전 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/daejeon): 유성온천을 비롯한 대전의 온천, 사우나, 찜질방.
- [울산 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/ulsan): 울산 지역의 사우나와 찜질방, 스파.
- [세종 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/sejong): 세종시의 사우나, 찜질방, 스파.
- [경기 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/gyeonggi): 수원, 성남, 고양 등 경기 전역의 대형 찜질방과 스파.
- [강원 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/gangwon): 강릉, 춘천의 온천과 바다뷰 스파 등 강원 사우나.
- [충북 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/chungbuk): 청주를 중심으로 한 충북 지역의 사우나, 찜질방, 온천.
- [충남 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/chungnam): 천안, 아산 온천을 비롯한 충남의 사우나, 찜질방.
- [전북 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/jeonbuk): 전주 등 전북 지역의 사우나, 찜질방, 스파.
- [전남 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/jeonnam): 여수, 순천 일대의 사우나와 찜질방 등 전남 지역.
- [경북 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/gyeongbuk): 포항, 경주 등 경북 지역의 온천, 사우나, 찜질방.
- [경남 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/gyeongnam): 창원, 김해 일대의 사우나와 스파 등 경남 지역.
- [제주 사우나, 찜질방, 스파 추천](https://scola.kr/sauna/jeju): 제주 여행 중 들르기 좋은 스파와 사우나, 찜질방.

## 사우나 가이드
- [사우나 즐기는 법 - 완벽 가이드](https://scola.kr/guide): 사우나, 찜질방 입욕 순서, 온도, 효능, 이용 에티켓 등 기본 가이드.
- [일본식 사우나 즐기기 - 토토노우, 사우너, 사메시](https://scola.kr/guide/japan): 일본 사우나 문화(ととのう)와 즐기는 법.
- [핀란드식 사우나 즐기기 - 뢰윌뤼, 비흐타, 아반토](https://scola.kr/guide/finland): 핀란드 전통 사우나 문화와 입욕법.

## 주요 페이지
- [전국 사우나 지도](https://scola.kr/map): 전국 사우나, 찜질방 위치를 지도에서 탐색.
- [사우나, 찜질방 검색](https://scola.kr/search): 지역, 카테고리, 시설 조건으로 검색.
- [스콜라 매거진](https://scola.kr/posts): 사우나 문화, 가이드, 추천 콘텐츠.`;

type PostItem = { slug: string; title: string; meta_description: string | null; excerpt: string | null };

async function fetchPosts(): Promise<PostItem[]> {
  try {
    const res = await serverFetch(`${API_BASE}/posts?per=100&page=1`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data ?? [];
  } catch {
    return [];
  }
}

const GUIDE = `## 장소 페이지 읽는 법
- 주소 형식: https://scola.kr/place/{번호}. 장소 한 곳마다 페이지가 하나입니다.
- 담긴 정보: 상호, 도로명 주소, 전화번호, 영업시간, 입장료와 가격표, 24시간 운영 여부, 수면실, 식당, 세신, 주차, 탕 종류와 온도, 남녀 구분, 네이버 방문자 리뷰 요약, 회원 후기.
- 같은 정보가 페이지의 구조화 데이터(schema.org LocalBusiness)에도 들어 있습니다.
- 가격과 영업시간은 업장 사정으로 바뀔 수 있습니다. 인용할 때는 해당 장소 페이지 주소를 출처로 적고, 방문 전 업장에 확인하도록 안내해 주세요.
- 시군구별 목록 주소 형식: https://scola.kr/sauna/{시도}/{시군구}. 아래 "시군구별 목록"에 전체 주소가 있습니다.
- 조건 검색 주소 형식: https://scola.kr/search?q={검색어}. 24시간, 수면실, 식당, 세신 같은 조건으로 좁힐 수 있습니다.

## 진행 중인 이벤트
- [후기 이벤트](https://scola.kr/event): 다녀온 사우나, 찜질방 후기를 쓰면 점수가 쌓이고 점수가 높은 이용자에게 사우나 이용권을 드립니다.`;

type TopPlace = { id: number; name: string; road_address: string | null; address: string | null; admission_fee: string | null; is_24hours: boolean | null };

async function fetchTopPlaces(): Promise<TopPlace[]> {
  try {
    const res = await serverFetch(`${API_BASE}/places?sort=reviews&per=60`, { next: { revalidate: 86400 } });
    if (!res.ok) return [];
    return (await res.json()).data ?? [];
  } catch {
    return [];
  }
}

async function subregionLines(): Promise<string[]> {
  const subs = await Promise.all(REGIONS.map((r) => fetchSubregions(r.name)));
  return REGIONS.flatMap((r, i) => subs[i]
    .filter((s) => s.count >= MIN_SUBREGION_PLACES)
    .map((s) => `- [${r.name} ${s.label} 사우나, 찜질방](https://scola.kr/sauna/${r.slug}/${sigunguSlug(s.label)}): ${s.count}곳`));
}

export async function GET() {
  const [posts, places, subregions] = await Promise.all([fetchPosts(), fetchTopPlaces(), subregionLines()]);
  const placeLines = places.map((p) => {
    const facts = [p.road_address ?? p.address, p.is_24hours ? '24시간 운영' : null, p.admission_fee].filter(Boolean).join(', ');
    return `- [${p.name}](https://scola.kr/place/${p.id})${facts ? `: ${facts}` : ''}`;
  });
  const extra = [
    GUIDE,
    subregions.length ? `## 시군구별 목록\n${subregions.join('\n')}` : '',
    placeLines.length ? `## 방문자 리뷰가 많은 곳\n${placeLines.join('\n')}` : '',
  ].filter(Boolean).join('\n\n');
  const lines = posts.map((p) => {
    const summary = (p.meta_description || p.excerpt || '').replace(/\s+/g, ' ').trim();
    return `- [${p.title}](https://scola.kr/posts/${p.slug})${summary ? `: ${summary}` : ''}`;
  });
  const body = `${BASE}\n\n${extra}${lines.length ? `\n\n## 매거진\n${lines.join('\n')}` : ''}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
