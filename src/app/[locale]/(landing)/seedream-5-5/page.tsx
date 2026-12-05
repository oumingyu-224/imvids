import { setRequestLocale } from 'next-intl/server';

import { seedream55ModelPageConfig } from '@/config/landing-pages';
import { getMetadata } from '@/shared/lib/seo';

import { LandingPageRenderer } from '../landing-page-renderer';

export const generateMetadata = getMetadata({
  metadataKey: 'models.seedream-5-5.metadata',
  canonicalUrl: '/seedream-5-5',
});

export default async function Seedream55Page({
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
    <LandingPageRenderer
      locale={locale}
      config={seedream55ModelPageConfig}
      promptKey={promptKey}
    />
  );
}
