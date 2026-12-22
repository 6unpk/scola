'use client';

import styled from 'styled-components';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/home/HeroSection';
import { EventStrip } from '@/components/layout/EventPromo';
import SituationSection from '@/components/home/SituationSection';
import CuratedPlacesSection from '@/components/home/CuratedPlacesSection';
import MagazineSection from '@/components/home/MagazineSection';
import PromoBannerSection from '@/components/home/PromoBannerSection';
import GuideBannerSection from '@/components/home/GuideBannerSection';
import ReviewsSection from '@/components/home/ReviewsSection';
import type { Post } from '@/types/post';

const Page = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.gray50};
  display: flex;
  flex-direction: column;
`;

export default function HomePage({ posts }: { posts?: Post[] }) {
  return (
    <Page>
      <Navbar />
      <HeroSection />
      <EventStrip />
      <SituationSection />
      <CuratedPlacesSection />
      <MagazineSection initialPosts={posts} />
      <PromoBannerSection />
      <GuideBannerSection />
      <ReviewsSection />
      <Footer />
    </Page>
  );
}
