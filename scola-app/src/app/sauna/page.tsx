import type { Metadata } from 'next';
import { REGIONS } from '@/data/regions';
import { fetchSubregions, sigunguSlug, MIN_SUBREGION_PLACES } from '@/lib/sigungu';
import JsonLd from '@/components/seo/JsonLd';
import RegionsContent, { type RegionGroup } from './content';

export const revalidate = 86400;

const title = '전국 지역별 사우나, 찜질방';
const description = '서울, 경기부터 제주까지 전국 17개 시도와 시군구별 사우나, 찜질방, 목욕탕, 스파를 한 페이지에서 찾아보세요.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: 'https://scola.kr/sauna' },
  openGraph: { siteName: '스콜라', title: `${title} | 스콜라`, description, url: 'https://scola.kr/sauna', type: 'website' },
};

export default async function Page() {
  const subs = await Promise.all(REGIONS.map((r) => fetchSubregions(r.name)));
  const groups: RegionGroup[] = REGIONS.map((r, i) => ({
    slug: r.slug,
    name: r.name,
    total: subs[i].reduce((sum, s) => sum + s.count, 0),
    areas: subs[i]
      .filter((s) => s.count >= MIN_SUBREGION_PLACES)
      .map((s) => ({ label: s.label, count: s.count, href: `/sauna/${r.slug}/${sigunguSlug(s.label)}` })),
  }));

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '홈', item: 'https://scola.kr' },
      { '@type': 'ListItem', position: 2, name: title, item: 'https://scola.kr/sauna' },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumb} />
      <RegionsContent groups={groups} />
    </>
  );
}
