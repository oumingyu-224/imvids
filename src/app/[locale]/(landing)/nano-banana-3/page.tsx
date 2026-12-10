import { setRequestLocale } from 'next-intl/server';

import { nanoBanana3ModelPageConfig } from '@/config/landing-pages';
import { getMetadata } from '@/shared/lib/seo';

import { LandingPageRenderer } from '../landing-page-renderer';

export const generateMetadata = getMetadata({
  metadataKey: 'models.nano-banana-3.metadata',
  canonicalUrl: '/nano-banana-3',
});

export default async function NanoBanana3Page({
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
      config={nanoBanana3ModelPageConfig}
      promptKey={promptKey}
    />
  );
}
