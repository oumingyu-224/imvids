import { MetadataRoute } from 'next';

import { postsSource } from '@/core/docs/source';
import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { getPosts, PostStatus, PostType } from '@/shared/models/post';
import lastmodGenerated from '@/generated/sitemap-lastmod.json';

// sitemap 依赖数据库查询，不参与构建期静态生成
export const dynamic = 'force-dynamic';

// 静态页 lastmod 由构建前脚本生成（scripts/gen-sitemap-lastmod.mjs）：
// 取各页内容文件的 git 最后提交时间，不写死日期
const lastmodMap = lastmodGenerated as Record<string, string>;

function lastmodFor(path: string): Date {
  const iso = lastmodMap[path];
  if (!iso) {
    throw new Error(
      `sitemap lastmod 缺少路径映射: ${path}（需在 scripts/gen-sitemap-lastmod.mjs 的 PAGE_FILES 补充）`
    );
  }
  return new Date(iso);
}

// 只收本域真实存在且可索引的静态页面：
// - 不带 query / 参数 / 双斜杠
// - 不收 /create（noindex 工作台）、/showcases、/hairstyles、privacy、terms
// - 动态详情页（blog 文章等）依赖数据库，不在此枚举
const staticPaths = [
  '',
  '/pricing',
  '/blog',
  '/updates',
  '/models',
  '/ai-video-generator',
  '/ai-image-generator',
  '/ai-music-generator',
  '/ai-santa-video',
  '/seedance-2-free',
  '/nano-banana-pro',
  '/z-image',
  // 模型页（一个模型一页）
  '/seedance-2-5',
  '/seedance-2-0',
  '/minimax-h3',
  '/veo-3-1',
  '/kling-2-5',
  '/wan-3-0',
  '/gpt-images-2-5',
  '/flux-kontext-max',
  '/seedream-4-0',
  '/nano-banana-2',
  '/seedream-5-lite',
  '/grok-imagine-image',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = envConfigs.app_url; // 已统一去尾斜杠，不会产生 //

  // 博客文章：本地 mdx（postsSource）+ 数据库（getPosts）合并，去重后按 locale 生成
  // lastmod 用文章真实日期，不写死
  const blogUrlSet = new Map<string, MetadataRoute.Sitemap[number]>();

  // 本地文章（content/posts/*.mdx，线上文章的实际存储位置）
  for (const locale of locales) {
    const localePrefix = locale === defaultLocale ? '' : `/${locale}`;
    for (const page of postsSource.getPages(locale)) {
      const slug = page.slugs[0];
      const date = (page.data as { created_at?: string }).created_at;
      blogUrlSet.set(`${localePrefix}/blog/${slug}`, {
        url: `${appUrl}${localePrefix}/blog/${slug}`,
        lastModified: date ? new Date(date) : new Date(),
      });
    }
  }

  // 数据库文章（status=published）
  const dbPosts = await getPosts({
    type: PostType.ARTICLE,
    status: PostStatus.PUBLISHED,
    limit: 500,
  });
  for (const post of dbPosts) {
    for (const locale of locales) {
      const localePrefix = locale === defaultLocale ? '' : `/${locale}`;
      blogUrlSet.set(`${localePrefix}/blog/${post.slug}`, {
        url: `${appUrl}${localePrefix}/blog/${post.slug}`,
        lastModified: post.updatedAt,
      });
    }
  }

  return [
    ...locales.flatMap((locale) =>
      staticPaths.map((path) => ({
        url:
          locale === defaultLocale
            ? `${appUrl}${path || '/'}`
            : `${appUrl}/${locale}${path}`,
        lastModified: lastmodFor(path),
      }))
    ),
    ...blogUrlSet.values(),
  ];
}
