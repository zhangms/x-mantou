import { memo } from 'react';
import { usePageTracking } from '@/app/usePageTracking';
import { useFitScale } from '@/lib/useFitScale';
import { PageNav } from '@/components/PageNav';
import { ArchitectureSection } from '@/pages/ArchitectureSection';
import { ClosingSection } from '@/pages/ClosingSection';
import { DifferenceCompareSection } from '@/pages/DifferenceCompareSection';
import { EvolutionSection } from '@/pages/EvolutionSection';
import { HeroSection } from '@/pages/HeroSection';
import { InputLayerSection } from '@/pages/InputLayerSection';
import { MemorySection } from '@/pages/MemorySection';
import { OverallSection } from '@/pages/OverallSection';
import { OverviewSection } from '@/pages/OverviewSection';
import { RuntimeSection } from '@/pages/RuntimeSection';

const StaticSections = memo(function StaticSections() {
  return (
    <>
      <HeroSection />
      <DifferenceCompareSection />
      <OverviewSection />
      <ArchitectureSection />
      <InputLayerSection />
      <MemorySection />
      <RuntimeSection />
      <OverallSection />
      <EvolutionSection />
      <ClosingSection />
    </>
  );
});

export default function App() {
  const { activePage, goToPage } = usePageTracking();
  useFitScale();

  return (
    <>
      <a className="skip-link" href="#main">
        跳到正文
      </a>

      <main id="main" tabIndex={-1}>
        <StaticSections />
      </main>

      <PageNav activePage={activePage} onSelect={(id) => goToPage(id, false)} />
    </>
  );
}
