import { setRequestLocale } from 'next-intl/server';

import { santaVideoPageConfig } from '@/config/landing-pages';
import { getMetadata } from '@/shared/lib/seo';

import { LandingPageRenderer } from '../landing-page-renderer';

export const generateMetadata = getMetadata({
  metadataKey: 'ai.santa-video.metadata',
  canonicalUrl: '/ai-santa-video',
});

export default async function SantaVideoPage({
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
      config={santaVideoPageConfig}
      promptKey={promptKey}
    />
  );
}
