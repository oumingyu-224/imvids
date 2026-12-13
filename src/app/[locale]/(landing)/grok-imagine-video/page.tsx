import { setRequestLocale } from 'next-intl/server';

import { grokImagineVideoModelPageConfig } from '@/config/landing-pages';
import { getMetadata } from '@/shared/lib/seo';

import { LandingPageRenderer } from '../landing-page-renderer';

export const generateMetadata = getMetadata({
  metadataKey: 'models.grok-imagine-video.metadata',
  canonicalUrl: '/grok-imagine-video',
});

export default async function GrokImagineVideoPage({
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
      config={grokImagineVideoModelPageConfig}
      promptKey={promptKey}
    />
  );
}
