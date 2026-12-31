import { PageHero } from '../components/PageHero';
import { ToneSection } from '../components/ToneSection';

export function TonePage() {
  return (
    <>
      <PageHero theme="mint" icon="music" title="声调" art="tone" />
      <ToneSection />
    </>
  );
}
