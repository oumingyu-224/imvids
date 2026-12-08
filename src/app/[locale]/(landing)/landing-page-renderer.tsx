import { getTranslations, setRequestLocale } from 'next-intl/server';

import { getThemePage } from '@/core/theme';
import { buildPricingAggregateOffer } from '@/config/constants/pricing';
import {
  type LandingPageConfig,
} from '@/config/landing-pages';
import { PromptShowcase } from '@/shared/blocks/common/prompt-showcase';
import { RelatedModels } from '@/shared/blocks/common/related-models';
import { Breadcrumbs } from '@/shared/blocks/common/breadcrumbs';
import { JsonLd } from '@/shared/blocks/common/json-ld';
import { envConfigs } from '@/config';
import { GeneratorErrorBoundary } from '@/shared/blocks/common/generator-error-boundary';
import {
  getCurrentSubscription,
  type Subscription,
} from '@/shared/models/subscription';
import { getUserInfo } from '@/shared/models/user';
import { DynamicPage, Section } from '@/shared/types/blocks/landing';
import { ShowcasesFlowDynamic } from '@/themes/default/blocks/showcases-flow-dynamic';

import { LandingGeneratorToggle } from './landing-generator-toggle';

export async function LandingPageRenderer({
  locale,
  config,
  promptKey,
}: {
  locale: string;
  config: LandingPageConfig;
  promptKey?: string;
}) {
  setRequestLocale(locale);

  const t = await getTranslations(config.namespace);
  const landingT = await getTranslations('landing');

  // 与 settings/billing 页同源：服务端直接查库取当前订阅，供工作台档位判定使用
  let currentSubscription: Subscription | undefined;
  try {
    const user = await getUserInfo();
    if (user) {
      currentSubscription = await getCurrentSubscription(user.id);
    }
  } catch {}

  // 模型页标记 + 面包屑 items（hero 之后第一个内容区块上方可见，JSON-LD 同源）
  const isModelPage = config.namespace.startsWith('models.');
  const breadcrumbItems = (() => {
    const brand = String(landingT.raw('breadcrumb.brand') || 'Oddbeam');
    if (isModelPage) {
      const currentSlug = config.namespace.replace('models.', '');
      const modelName = String(t.raw('generator.title') || currentSlug);
      return [
        { name: brand, href: '/' },
        { name: String(landingT.raw('breadcrumb.models') || 'Models'), href: '/models' },
        { name: modelName },
      ];
    }
    const canonicalUrl = config.metadata?.canonicalUrl;
    const pageName = canonicalUrl
      ? landingT.raw(`breadcrumb.pages.${canonicalUrl.replace(/^\//, '').replace(/\//g, '.')}`)
      : null;
    if (canonicalUrl && typeof pageName === 'string' && pageName) {
      return [{ name: brand, href: '/' }, { name: pageName }];
    }
    return null;
  })();

  // build page sections
  const page: DynamicPage = {
    sections: config.showSections.reduce<Record<string, Section>>(
      (acc, section) => {
        // 面包屑：放在 hero 与提示词输入条之后第一个内容区块上方，不进工作台（随 landing 分支切换隐藏）
        if (
          section !== 'hero' &&
          section !== 'prompt-showcase' &&
          !acc.breadcrumbs &&
          breadcrumbItems
        ) {
          acc.breadcrumbs = {
            id: 'breadcrumbs',
            component: (
              <div className="mx-auto w-full max-w-7xl px-4 pt-6 md:px-8">
                <Breadcrumbs items={breadcrumbItems} />
              </div>
            ),
          };
        }
        if (section === 'showcases-flow') {
          const sectionData = (t.raw(section) || landingT.raw(section)) as Section;
          // 展示区防空壳：渲染 landing.json 内置的静态 JSON 条目（10 条，R2 视频+提示词）；
          // 静态也不足 8 条则整节不渲染，绝不留 "No items found" 空态
          const staticItems = Array.isArray(
            (sectionData as Record<string, unknown>).items
          )
            ? ((sectionData as Record<string, unknown>).items as Array<{
                title?: string;
                description?: string;
                image?: { src?: string; alt?: string };
                video?: string;
                prompt?: string;
              }>)
            : [];
          const displayItems = staticItems
            .filter((item) => item.image?.src || item.video)
            .map((item, index) => ({
              id: `static-showcase-${index}`,
              title: item.title ?? '',
              description: item.description ?? '',
              prompt: item.prompt ?? '',
              image: item.image?.src ?? '',
              video: item.video ?? null,
              createdAt: new Date(0).toISOString(),
            }));

          if (displayItems.length < 8) {
            return acc;
          }

          acc[section] = {
            ...sectionData,
            component: (
              <ShowcasesFlowDynamic
                key="showcases-flow"
                id={sectionData.id}
                title={sectionData.title}
                description={sectionData.description}
                excludeTags="hairstyles"
                sortOrder="desc"
                initialItems={displayItems}
              />
            ),
          };
        } else if (section === 'prompt-showcase') {
          // 页面自带初始提示词：defaultPromptKey 指向 i18n 区块，取其 items[0].prompt
          // （t.raw 对缺失 key 返回 key 路径字符串，typeof 判断天然排除）
          const rawPromptBlock =
            config.defaultPromptKey &&
            typeof t.raw(config.defaultPromptKey) === 'object'
              ? (t.raw(config.defaultPromptKey) as {
                  items?: { prompt?: string }[];
                })
              : undefined;
          const defaultPrompt =
            typeof rawPromptBlock?.items?.[0]?.prompt === 'string'
              ? rawPromptBlock.items[0].prompt
              : undefined;
          acc[section] = {
            component: (
              <div className="pt-0 pb-0" key="prompt-showcase">
                <PromptShowcase
                  className="mt-12"
                  lockedMode={config.lockedMode}
                  defaultMode={config.defaultMode}
                  defaultModel={config.defaultModel}
                  defaultRatio={config.defaultRatio}
                  defaultResolution={config.defaultResolution}
                  defaultPrompt={defaultPrompt}
                  placeholder={
                    // t.raw 对缺失 key 返回 key 路径字符串（如 'landing.generator.placeholder'），
                    // 需排除这种回退值，避免把 key 当文案显示
                    typeof t.raw('generator.placeholder') === 'string' &&
                    !String(t.raw('generator.placeholder')).endsWith(
                      'generator.placeholder'
                    )
                      ? (t.raw('generator.placeholder') as string)
                      : undefined
                  }
                />
              </div>
            ),
          };
        } else if (section === 'related-models') {
          // 模型页底部「相关系链接区」：同系列模型页 + 功能页，数据来自 MODEL_PAGES 注册表
          const currentSlug = config.namespace.replace('models.', '');
          acc[section] = {
            component: (
              <RelatedModels
                key="related-models"
                currentSlug={currentSlug}
                relatedSlugs={config.relatedSlugs}
                title={landingT.raw('related_models_title') || undefined}
                videoLabel={landingT.raw('related_func_video') || undefined}
                imageLabel={landingT.raw('related_func_image') || undefined}
              />
            ),
          };
        } else if (section === 'pricing') {
          const pricingT = landingT;
          const { sr_only_title, ...pricing } = pricingT.raw('pricing');
          acc[section] = {
            block: 'pricing',
            data: {
              pricing,
              currentSubscription,
              hidePromo: true,
              hideWhyYearly: true,
              hideCompareTable: true,
            },
          };
        } else {
          const sectionData = (t.raw(section) ||
            landingT.raw(section)) as Section;
          // Skip sections that are explicitly hidden, null, or undefined
          if (
            sectionData &&
            typeof sectionData === 'object' &&
            sectionData.hidden !== true
          ) {
            acc[section] = sectionData;
          }
        }
        return acc;
      },
      {}
    ),
  };

  // load page component
  const Page = await getThemePage('dynamic-page');

  // 模型页 JSON-LD：SoftwareApplication（三档真实价格）+ FAQPage（与页面可见 FAQ 逐字一致）
  let modelJsonLd: React.ReactNode = null;
  if (isModelPage) {
    const currentSlug = config.namespace.replace('models.', '');
    const modelName = String(t.raw('generator.title') || currentSlug);
    const description = String(t.raw('metadata.description') || '');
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

    modelJsonLd = (
      <>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: modelName,
            applicationCategory: 'MultimediaApplication',
            operatingSystem: 'Web',
            url: `${envConfigs.app_url}${
              locale === 'zh' ? '/zh' : ''
            }/${currentSlug}`,
            inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
            description,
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
      </>
    );
  }

  return (
    <>
      {modelJsonLd}
      <GeneratorErrorBoundary>
        <LandingGeneratorToggle
          generator={config.workbenchGenerator}
          landing={<Page locale={locale} page={page} />}
          generatorSrOnlyTitle={t.raw('generator.title')}
          promptKey={promptKey}
          modeLocked={config.lockedMode}
          defaultModel={config.defaultModel}
          defaultTab={config.defaultTab}
          defaultRatio={config.defaultRatio}
          defaultResolution={config.defaultResolution}
          currentSubscription={currentSubscription}
        />
      </GeneratorErrorBoundary>
    </>
  );
}
