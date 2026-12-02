import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { getThemePage } from '@/core/theme';
import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';
import { Breadcrumbs } from '@/shared/blocks/common/breadcrumbs';
import { JsonLd } from '@/shared/blocks/common/json-ld';
import { getPost } from '@/shared/models/post';
import { DynamicPage } from '@/shared/types/blocks/landing';

const SITE = envConfigs.app_url;

// 详情页 Title 规则：{文章标题 | Oddbeam}，总长 ≤60 字符，标题超长时截断标题部分
function buildPageTitle(postTitle: string) {
  const suffix = ' | Oddbeam';
  const maxTitleLength = 60 - suffix.length;
  const title =
    postTitle.length > maxTitleLength
      ? postTitle.slice(0, maxTitleLength).trimEnd()
      : postTitle;
  return `${title}${suffix}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  const post = await getPost({ slug, locale });
  // 找不到文章直接 404，不生成占位 metadata（不拿 slug 当标题）
  if (!post) {
    notFound();
  }

  const isZh = locale !== defaultLocale;
  const localePrefix = isZh ? '/zh' : '';
  const inLanguage = isZh ? 'zh-CN' : 'en';
  const selfUrl = `${SITE}${localePrefix}/blog/${slug}`;

  const title = post.title || '';
  const rawDescription = post.description || '';
  const description =
    rawDescription.length > 160
      ? rawDescription.slice(0, 160).trimEnd()
      : rawDescription;

  // og:image 用文章封面；无封面的文章回退站点默认图
  const imageUrl = post.image
    ? `${SITE}${post.image}`
    : `${SITE}${envConfigs.app_preview_image}`;

  // ISO 发布日期；本地文章未单独记录修改时间，dateModified 与发布时间一致
  const publishedIso = post.date || post.created_at;

  // hreflang：en/zh/x-default 互指，且只在对方语言的文章真实存在时才输出该条
  const otherLocale = isZh ? defaultLocale : 'zh';
  const otherPost = await getPost({ slug, locale: otherLocale });
  const enUrl = `${SITE}/blog/${slug}`;
  const zhUrl = `${SITE}/zh/blog/${slug}`;
  const languages: Record<string, string> = {};
  if (!isZh) {
    languages.en = selfUrl;
    languages['x-default'] = enUrl;
    if (otherPost) {
      languages.zh = zhUrl;
    }
  } else {
    languages.zh = selfUrl;
    if (otherPost) {
      languages.en = enUrl;
      languages['x-default'] = enUrl;
    }
  }

  return {
    title: buildPageTitle(title),
    description,
    alternates: {
      canonical: selfUrl,
      languages,
    },
    openGraph: {
      type: 'article',
      url: selfUrl,
      title,
      description,
      siteName: envConfigs.app_name,
      locale: isZh ? 'zh_CN' : 'en_US',
      images: [imageUrl],
      publishedTime: publishedIso,
      modifiedTime: publishedIso,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const post = await getPost({ slug, locale });

  // 找不到文章返回真正的 404，不渲染 "Post not found" 空壳
  if (!post) {
    notFound();
  }

  const isZh = locale !== defaultLocale;
  const selfUrl = `${SITE}${isZh ? '/zh' : ''}/blog/${slug}`;
  const imageUrl = post.image
    ? `${SITE}${post.image}`
    : `${SITE}${envConfigs.app_preview_image}`;
  const publishedIso = post.date || post.created_at;

  // build page sections
  const page: DynamicPage = {
    sections: {
      blogDetail: {
        block: 'blog-detail',
        data: {
          post,
        },
      },
    },
  };

  const Page = await getThemePage('dynamic-page');

  const tl = await getTranslations('landing');

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          image: imageUrl,
          datePublished: publishedIso,
          dateModified: publishedIso,
          author: {
            '@type': 'Organization',
            name: post.author_name || 'Oddbeam Team',
          },
          publisher: {
            '@type': 'Organization',
            name: envConfigs.app_name,
            logo: {
              '@type': 'ImageObject',
              url: `${SITE}/logo.png`,
            },
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': selfUrl,
          },
          inLanguage: isZh ? 'zh-CN' : 'en',
        }}
      />
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 md:px-8">
        <Breadcrumbs
          items={[
            { name: tl.raw('breadcrumb.brand'), href: '/' },
            { name: tl.raw('breadcrumb.pages.blog'), href: '/blog' },
            { name: post.title || slug },
          ]}
        />
      </div>
      <Page locale={locale} page={page} />
    </>
  );
}
