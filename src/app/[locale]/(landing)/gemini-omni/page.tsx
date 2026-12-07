import { setRequestLocale } from 'next-intl/server';

import { geminiOmniModelPageConfig } from '@/config/landing-pages';
import { getMetadata } from '@/shared/lib/seo';

import { LandingPageRenderer } from '../landing-page-renderer';

export const generateMetadata = getMetadata({
  metadataKey: 'models.gemini-omni.metadata',
  canonicalUrl: '/gemini-omni',
});

export default async function GeminiOmniPage({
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
      config={geminiOmniModelPageConfig}
      promptKey={promptKey}
    />
  );
}
