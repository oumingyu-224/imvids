import { setRequestLocale } from 'next-intl/server';

import { buildPricingAggregateOffer } from '@/config/constants/pricing';
import { homeLandingPageConfig } from '@/config/landing-pages';
import { envConfigs } from '@/config';
import { JsonLd } from '@/shared/blocks/common/json-ld';

import { LandingPageRenderer } from './landing-page-renderer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// 首页 JSON-LD：Organization + WebSite + SoftwareApplication（全部真实档位）
function buildHomeJsonLd(locale: string) {
  const appName = envConfigs.app_name || 'Oddbeam';
  const appUrl = envConfigs.app_url;
  const pageUrl = locale === 'zh' ? `${appUrl}/zh` : appUrl;
  const inLanguage = locale === 'zh' ? 'zh-CN' : 'en';
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: appName,
          url: pageUrl,
          logo: `${appUrl}/logo.png`,
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: appName,
          url: pageUrl,
          inLanguage,
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: appName,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Web',
          url: pageUrl,
          inLanguage,
          offers: buildPricingAggregateOffer(),
        }}
      />
    </>
  );
}

export default async function LandingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ prompt?: string }>;
}) {
  const { locale } = await params;
  const { prompt: promptKey } = await searchParams;
  setRequestLocale(locale);

  return (
    <>
      {buildHomeJsonLd(locale)}
      <LandingPageRenderer
        locale={locale}
        config={homeLandingPageConfig}
        promptKey={promptKey}
      />
    </>
  );
}
