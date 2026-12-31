import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './tokens.css';
import './base.css';
import './solar.css';
import { SolarI18nProvider, useSolarLocale } from './i18n';
import { StarSystemScene } from '@x-mantou/effects/star-system';
import { createSolarTermsPagePlugin, EARTH, SOLAR_SYSTEM, solarTextureProvider } from '@x-mantou/effects/star-system/solar';

const solarTermsPagePlugin = createSolarTermsPagePlugin(EARTH);
const SOLAR_PAGE_SYSTEM = {
  ...SOLAR_SYSTEM,
  view: {
    cameraPosition: { x: 0, y: 4.6, z: 10.9 },
    cameraTarget: { x: 0, y: 0, z: 0 },
  },
};

function SolarPage() {
  const locale = useSolarLocale();
  return (
    <main className="solarPage">
      <StarSystemScene
        system={SOLAR_PAGE_SYSTEM}
        locale={locale}
        pagePlugins={[solarTermsPagePlugin]}
        textures={solarTextureProvider}
      />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SolarI18nProvider>
      <SolarPage />
    </SolarI18nProvider>
  </StrictMode>,
);
