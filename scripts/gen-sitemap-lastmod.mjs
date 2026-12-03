// 构建（build）前生成 sitemap 静态页的 lastmod 映射：
// 对每个页面的内容源文件取 git 最后一次提交时间，写入 src/generated/sitemap-lastmod.json。
// 运行时（Cloudflare Workers）没有 git 与源码文件，因此必须在构建期生成。
// 页面路径必须与 src/app/sitemap.ts 的 staticPaths 一一对应；缺失即失败，不静默跳过。
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const PAGE_FILES = {
  '': [
    'src/config/locale/messages/en/landing.json',
    'src/config/locale/messages/zh/landing.json',
    'src/app/[locale]/(landing)/page.tsx',
    'src/app/[locale]/(landing)/landing-page-renderer.tsx',
  ],
  '/pricing': [
    'src/config/locale/messages/en/pages/pricing.json',
    'src/config/locale/messages/zh/pages/pricing.json',
    'src/app/[locale]/(landing)/pricing/page.tsx',
  ],
  '/blog': [
    'src/config/locale/messages/en/pages/blog.json',
    'src/config/locale/messages/zh/pages/blog.json',
    'src/app/[locale]/(landing)/blog/page.tsx',
    'src/app/[locale]/(landing)/blog/[slug]/page.tsx',
    'content/posts',
  ],
  '/updates': [
    'src/config/locale/messages/en/pages/updates.json',
    'src/config/locale/messages/zh/pages/updates.json',
  ],
  '/models': [
    'src/config/locale/messages/en/pages/models.json',
    'src/config/locale/messages/zh/pages/models.json',
  ],
  '/ai-video-generator': [
    'src/config/locale/messages/en/ai/video.json',
    'src/config/locale/messages/zh/ai/video.json',
    'src/app/[locale]/(landing)/(ai)/ai-video-generator/page.tsx',
  ],
  '/ai-image-generator': [
    'src/config/locale/messages/en/ai/image.json',
    'src/config/locale/messages/zh/ai/image.json',
    'src/app/[locale]/(landing)/(ai)/ai-image-generator/page.tsx',
  ],
  '/ai-music-generator': [
    'src/config/locale/messages/en/ai/music.json',
    'src/config/locale/messages/zh/ai/music.json',
    'src/app/[locale]/(landing)/(ai)/ai-music-generator/page.tsx',
  ],
  '/ai-santa-video': [
    'src/config/locale/messages/en/ai/santa-video.json',
    'src/config/locale/messages/zh/ai/santa-video.json',
    'src/app/[locale]/(landing)/ai-santa-video/page.tsx',
    'src/config/landing-pages.ts',
  ],
  '/seedance-2-free': [
    'src/config/locale/messages/en/pages/seedance2free.json',
    'src/config/locale/messages/zh/pages/seedance2free.json',
  ],
  '/z-image': [
    'src/config/locale/messages/en/pages/zimage.json',
    'src/config/locale/messages/zh/pages/zimage.json',
  ],
  // —— 模型页：en/zh 两个 i18n JSON + 页面入口 ——
  ...Object.fromEntries(
    [
      'seedance-2-5',
      'seedance-2-0',
      'minimax-h3',
      'veo-3-1',
      'kling-2-5',
      'wan-3-0',
      'gpt-images-2-5',
      'flux-kontext-max',
      'seedream-4-0',
      'nano-banana-2',
      'seedream-5-lite',
      'nano-banana-pro',
      'grok-imagine-image',
    ].map((slug) => [
      `/${slug}`,
      [
        `src/config/locale/messages/en/models/${slug}.json`,
        `src/config/locale/messages/zh/models/${slug}.json`,
        `src/app/[locale]/(landing)/${slug}/page.tsx`,
      ],
    ])
  ),
};

function lastCommitIso(files) {
  const existing = files.filter((f) => existsSync(f));
  if (existing.length === 0) {
    return null;
  }
  try {
    // :(literal) 前缀防止 [locale] 被当作 pathspec glob
    const args = existing
      .map((f) => `':(literal)${f}'`)
      .join(' ');
    const out = execSync(
      `git log -1 --format=%ct -- ${args}`,
      { encoding: 'utf8' }
    ).trim();
    if (!out) {
      return null;
    }
    return new Date(Number(out) * 1000).toISOString();
  } catch {
    return null;
  }
}

const result = {};
const missing = [];
for (const [path, files] of Object.entries(PAGE_FILES)) {
  const iso = lastCommitIso(files);
  if (!iso) {
    missing.push(path);
  } else {
    result[path] = iso;
  }
}

if (missing.length > 0) {
  console.error(
    `生成 sitemap lastmod 失败，以下路径取不到 git 提交时间: ${missing.join(', ')}`
  );
  process.exit(1);
}

mkdirSync('src/generated', { recursive: true });
writeFileSync(
  'src/generated/sitemap-lastmod.json',
  JSON.stringify(result, null, 2) + '\n'
);
console.log(`sitemap lastmod 已生成: ${Object.keys(result).length} 条`);
