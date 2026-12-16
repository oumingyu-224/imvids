import { MetadataRoute } from 'next';

import { postsSource } from '@/core/docs/source';
import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { getPosts, PostStatus, PostType } from '@/shared/models/post';

// sitemap 依赖数据库查询，不参与构建期静态生成
export const dynamic = 'force-dynamic';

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
  '/ai-christmas-card',
  '/ai-photo-to-video',
  '/seedance-2-free',
  '/nano-banana-pro',
  '/z-image',
  // 模型页（一个模型一页）
  '/seedance-2-5',
  '/seedance-2-0',
  '/minimax-h3',
  '/veo-3-1',
  '/veo-3-1-lite',
  '/kling-2-5',
  '/wan-3-0',
  '/happywan',
  '/gemini-omni',
  '/runway-gen-4',
  '/gpt-images-2-5',
  '/flux-kontext-max',
  '/seedream-4-0',
  '/nano-banana-2',
  '/nano-banana-3',
  '/seedream-5-lite',
  '/seedream-5-5',
  '/grok-imagine-image',
  '/grok-imagine-video',
];

// 各页真实内容更新时间（对应实际提交日期，避免全站同一秒刷新 lastmod 信号）
const pathLastModified: Record<string, string> = {
  '': '2026-10-28',
  '/pricing': '2026-10-28',
  '/blog': '2026-10-27',
  '/updates': '2026-10-28',
  '/models': '2026-10-28',
  '/ai-video-generator': '2026-10-27',
  '/ai-image-generator': '2026-10-27',
  '/ai-santa-video': '2026-12-03',
  '/ai-christmas-card': '2026-12-04',
  '/ai-photo-to-video': '2026-12-06',
  '/seedream-5-5': '2026-12-05',
  '/gemini-omni': '2026-12-07',
  '/runway-gen-4': '2026-12-08',
  '/veo-3-1-lite': '2026-12-16',
  '/happywan': '2026-12-11',
  '/nano-banana-3': '2026-12-10',
  '/seedance-2-free': '2026-10-24',
  '/nano-banana-pro': '2026-10-27',
  '/z-image': '2026-10-24',
  '/grok-imagine-image': '2026-10-28',
  '/grok-imagine-video': '2026-12-13',
};
const modelsLastModified = '2026-10-27';
const fallbackLastModified = '2026-10-28';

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
        lastModified: new Date(
          pathLastModified[path] ??
            (path.startsWith('/') && path !== '/' && isModelPage(path)
              ? modelsLastModified
              : fallbackLastModified)
        ),
      }))
    ),
    ...blogUrlSet.values(),
  ];
}

const MODEL_PAGE_PATHS = new Set([
  '/seedance-2-5',
  '/seedance-2-0',
  '/minimax-h3',
  '/veo-3-1',
  '/veo-3-1-lite',
  '/kling-2-5',
  '/wan-3-0',
  '/happywan',
  '/gemini-omni',
  '/runway-gen-4',
  '/gpt-images-2-5',
  '/flux-kontext-max',
  '/seedream-4-0',
  '/nano-banana-2',
  '/nano-banana-3',
  '/seedream-5-lite',
  '/seedream-5-5',
  '/nano-banana-pro',
  '/grok-imagine-video',
]);

function isModelPage(path: string): boolean {
  return MODEL_PAGE_PATHS.has(path);
}
