import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { buildPricingAggregateOffer } from '@/config/constants/pricing';
import { aiPhotoToVideoPageConfig } from '@/config/landing-pages';
import { getMetadata } from '@/shared/lib/seo';
import { JsonLd } from '@/shared/blocks/common/json-ld';

import { LandingPageRenderer } from '../landing-page-renderer';

export const generateMetadata = getMetadata({
  metadataKey: 'ai.ai-photo-to-video.metadata',
  canonicalUrl: '/ai-photo-to-video',
});

// 玩法页 JSON-LD 在页面文件自渲染（SoftwareApplication + FAQPage），
// 不依赖 renderer 的模型页分支——renderer 保持零改动
export default async function AiPhotoToVideoPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ prompt?: string }>;
}) {
  const { locale } = await params;
  const { prompt: promptKey } = await searchParams;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'ai.ai-photo-to-video' });
  const faqItems = (t.raw('faq.items') || []) as Array<{
    question?: string;
    answer?: string;
  }>;
  const faqEntities = faqItems
    .filter((item) => item.question && item.answer)
    .map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    }));

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: String(
            t.raw('generator.title') || 'AI Photo to Video Generator'
          ),
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Web',
          url: `${envConfigs.app_url}${locale === 'zh' ? '/zh' : ''}/ai-photo-to-video`,
          inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
          description: String(t.raw('metadata.description') || ''),
          offers: buildPricingAggregateOffer(),
        }}
      />
      {faqEntities.length ? (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          }}
        />
      ) : null}
      <LandingPageRenderer
        locale={locale}
        config={aiPhotoToVideoPageConfig}
        promptKey={promptKey}
      />
    </>
  );
}
