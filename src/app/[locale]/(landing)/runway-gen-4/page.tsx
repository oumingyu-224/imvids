import { setRequestLocale } from 'next-intl/server';

import { runwayGen4ModelPageConfig } from '@/config/landing-pages';
import { getMetadata } from '@/shared/lib/seo';

import { LandingPageRenderer } from '../landing-page-renderer';

export const generateMetadata = getMetadata({
  metadataKey: 'models.runway-gen-4.metadata',
  canonicalUrl: '/runway-gen-4',
});

export default async function RunwayGen4Page({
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
      config={runwayGen4ModelPageConfig}
      promptKey={promptKey}
    />
  );
}
