import { setRequestLocale } from 'next-intl/server';

import { veo31LiteModelPageConfig } from '@/config/landing-pages';
import { getMetadata } from '@/shared/lib/seo';

import { LandingPageRenderer } from '../landing-page-renderer';

export const generateMetadata = getMetadata({
  metadataKey: 'models.veo-3-1-lite.metadata',
  canonicalUrl: '/veo-3-1-lite',
});

export default async function Veo31LitePage({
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
      config={veo31LiteModelPageConfig}
      promptKey={promptKey}
    />
  );
}
