export type LandingGeneratorType = 'image' | 'video';

export interface LandingPageConfig {
  /** Primary i18n namespace for page sections (e.g. 'landing', 'ai.video') */
  namespace: string;
  /** Sections to render, in order */
  showSections: string[];
  /** Lock prompt-showcase mode toggle (hide image/video switch) */
  lockedMode?: boolean;
  /** Fixed mode when lockedMode is true */
  defaultMode?: 'image' | 'video';
  /** Workbench generator used by LandingGeneratorToggle */
  workbenchGenerator: LandingGeneratorType;
  /** 默认选中的工作台模型（generator models.ts 的 id），模型页绑定本页主模型 */
  defaultModel?: string;
  /** 玩法页默认参数：工作台默认选中 tab（仅 video 工作台） */
  defaultTab?: 'text-to-video' | 'image-to-video';
  /** 玩法页默认参数：默认宽高比（prompt-showcase 与工作台共用） */
  defaultRatio?: string;
  /** 玩法页默认参数：默认分辨率（prompt-showcase 与工作台共用） */
  defaultResolution?: string;
  /** 玩法页默认参数：输入框初始提示词来源——页面 i18n 中某区块 key（取其 items[0].prompt） */
  defaultPromptKey?: string;
  /** 站点级入口：related-models 区块的模型页链接覆盖（按 MODEL_PAGES slug 顺序展示，不足自动补） */
  relatedSlugs?: string[];
  /** Metadata config for getMetadata */
  metadata?: {
    metadataKey: string;
    canonicalUrl: string;
  };
}

export const homeLandingPageConfig: LandingPageConfig = {
  namespace: 'landing',
  showSections: [
    'hero',
    'prompt-showcase',
    'showcases-flow',
    'logos',
    'introduce',
    'benefits',
    'usage',
    'features',
    'stats',
    'testimonials',
    'pricing',
    'subscribe',
    'faq',
    'cta',
  ],
  lockedMode: false,
  workbenchGenerator: 'image',
};

export const aiVideoGeneratorPageConfig: LandingPageConfig = {
  namespace: 'ai.video',
  showSections: [
    'hero',
    'prompt-showcase',
    'showcases-flow',
    'logos',
    'introduce',
    'benefits',
    'usage',
    'features',
    'stats',
    'testimonials',
    'pricing',
    'subscribe',
    'faq',
    'cta',
  ],
  lockedMode: true,
  defaultMode: 'video',
  workbenchGenerator: 'video',
  metadata: {
    metadataKey: 'ai.video.metadata',
    canonicalUrl: '/ai-video-generator',
  },
};

export const aiImageGeneratorPageConfig: LandingPageConfig = {
  namespace: 'ai.image',
  showSections: [
    'hero',
    'prompt-showcase',
    'showcases-flow',
    'logos',
    'introduce',
    'benefits',
    'usage',
    'features',
    'stats',
    'testimonials',
    'pricing',
    'subscribe',
    'faq',
    'cta',
  ],
  lockedMode: true,
  defaultMode: 'image',
  workbenchGenerator: 'image',
  metadata: {
    metadataKey: 'ai.image.metadata',
    canonicalUrl: '/ai-image-generator',
  },
};

/** 模型页通用 sections：聚焦模型本身，不渲染首页通用的展示区区块 */
const MODEL_PAGE_SECTIONS = [
  'hero',
  'prompt-showcase',
  'usage',
  'prompt-cards',
  'features',
  'testimonials',
  'pricing',
  'faq',
  'cta',
  'related-models',
];

export type ModelCategory = 'video' | 'image';

/** 模型页注册表：slug + 显示名 + 分类 + 系列，供底部「相关系链接区」、导航、/models 页与页脚使用 */
export const MODEL_PAGES: Array<{
  slug: string;
  name: string;
  category: ModelCategory;
  /** 同系列产品分组（如 seedance 系列下的 2.5 / 2.0） */
  series: string;
}> = [
  // —— 视频模型 ——
  { slug: 'seedance-2-5', name: 'Seedance 2.5', category: 'video', series: 'seedance' },
  { slug: 'seedance-2-0', name: 'Seedance 2.0', category: 'video', series: 'seedance' },
  { slug: 'minimax-h3', name: 'MiniMax H3', category: 'video', series: 'minimax' },
  { slug: 'veo-3-1', name: 'Veo 3.1', category: 'video', series: 'veo' },
  { slug: 'veo-3-1-lite', name: 'Veo 3.1 Lite', category: 'video', series: 'veo' },
  { slug: 'kling-2-5', name: 'Kling 2.5', category: 'video', series: 'kling' },
  { slug: 'wan-3-0', name: 'Wan 3.0', category: 'video', series: 'wan' },
  { slug: 'happywan', name: 'HappyWan', category: 'video', series: 'happywan' },
  { slug: 'gemini-omni', name: 'Gemini Omni', category: 'video', series: 'gemini-omni' },
  { slug: 'runway-gen-4', name: 'Runway Gen 4', category: 'video', series: 'runway' },
  { slug: 'grok-imagine-video', name: 'Grok Imagine Video', category: 'video', series: 'grok' },
  // —— 图片模型 ——
  { slug: 'gpt-images-2-5', name: 'GPT Images 2.5', category: 'image', series: 'gpt-images' },
  { slug: 'nano-banana-pro', name: 'Nano Banana Pro', category: 'image', series: 'nano-banana' },
  { slug: 'nano-banana-2', name: 'Nano Banana 2', category: 'image', series: 'nano-banana' },
  { slug: 'nano-banana-3', name: 'Nano Banana 3', category: 'image', series: 'nano-banana' },
  { slug: 'seedream-4-0', name: 'Seedream 4.0', category: 'image', series: 'seedream' },
  { slug: 'seedream-5-lite', name: 'Seedream 5.0 Lite', category: 'image', series: 'seedream' },
  { slug: 'seedream-5-5', name: 'Seedream 5.5', category: 'image', series: 'seedream' },
  { slug: 'flux-kontext-max', name: 'Flux Kontext Max', category: 'image', series: 'flux' },
  { slug: 'grok-imagine-image', name: 'Grok Imagine Image', category: 'image', series: 'grok' },
];

/** 模型页配置工厂：一个模型一页，结构同 ai-video-generator（LandingPageRenderer）
 *  relatedSlugs：related-models 区块展示的模型页（排期「三页互链」用，缺省走自动逻辑） */
function modelPageConfig(
  slug: string,
  mode: LandingGeneratorType,
  modelId: string,
  relatedSlugs?: string[]
): LandingPageConfig {
  return {
    namespace: `models.${slug}`,
    showSections: MODEL_PAGE_SECTIONS,
    lockedMode: true,
    defaultMode: mode,
    workbenchGenerator: mode,
    defaultModel: modelId,
    relatedSlugs,
    metadata: {
      metadataKey: `models.${slug}.metadata`,
      canonicalUrl: `/${slug}`,
    },
  };
}

// —— 视频模型页 ——
export const seedance25ModelPageConfig = modelPageConfig('seedance-2-5', 'video', 'seedance-2-5');
export const seedance20ModelPageConfig = modelPageConfig('seedance-2-0', 'video', 'seedance-2-0');
export const minimaxH3ModelPageConfig = modelPageConfig('minimax-h3', 'video', 'minimax-h3');
// veo / kling / runway 三页互链（排期 12-08）：related-models 各自带 runway-gen-4
export const veo31ModelPageConfig = modelPageConfig('veo-3-1', 'video', 'veo-3-1-premium', [
  'seedance-2-5',
  'minimax-h3',
  'kling-2-5',
  'runway-gen-4',
]);
export const kling25ModelPageConfig = modelPageConfig('kling-2-5', 'video', 'kling-2-5', [
  'seedance-2-5',
  'minimax-h3',
  'veo-3-1',
  'runway-gen-4',
]);
// 变体页（排期 12-14）：正文链回主模型页 /veo-3-1
export const veo31LiteModelPageConfig = modelPageConfig('veo-3-1-lite', 'video', 'veo-3-1-lite', [
  'veo-3-1',
  'seedance-2-5',
  'minimax-h3',
  'grok-imagine-video',
]);
export const wan30ModelPageConfig = modelPageConfig('wan-3-0', 'video', 'wan-3-0');
export const happywanModelPageConfig = modelPageConfig('happywan', 'video', 'happywan');
// 模型页输入框默认提示词：指向页面 json 的私有区块（260308 定，照玩法页机制，不留全站默认）
happywanModelPageConfig.defaultPromptKey = 'happywan-default-prompt';
export const geminiOmniModelPageConfig = modelPageConfig('gemini-omni', 'video', 'gemini-omni');
// 模型页输入框默认提示词：指向页面 json 的私有区块（260308 定，照玩法页机制，不留全站默认）
geminiOmniModelPageConfig.defaultPromptKey = 'gemini-omni-default-prompt';
export const runwayGen4ModelPageConfig = modelPageConfig('runway-gen-4', 'video', 'runway-gen-4', [
  'veo-3-1',
  'kling-2-5',
  'gemini-omni',
  'seedance-2-5',
]);
runwayGen4ModelPageConfig.defaultPromptKey = 'runway-gen-4-default-prompt';

// —— 图片模型页 ——
export const gptImages25ModelPageConfig = modelPageConfig('gpt-images-2-5', 'image', 'gpt-images-2-5-flare');
export const nanoBananaProModelPageConfig = modelPageConfig('nano-banana-pro', 'image', 'nano-banana-pro');
export const seedream40ModelPageConfig = modelPageConfig('seedream-4-0', 'image', 'seedream-4');
export const fluxKontextMaxModelPageConfig = modelPageConfig('flux-kontext-max', 'image', 'flux-kontext-max');
export const nanoBanana2ModelPageConfig = modelPageConfig('nano-banana-2', 'image', 'nano-banana-2');
export const nanoBanana3ModelPageConfig = modelPageConfig('nano-banana-3', 'image', 'nano-banana-3');
// Nano Banana 3 页输入框默认值留空（用户定版 2026-12-10）：defaultPromptKey 指向空 prompt 区块，
// renderer 取到空字符串后初始值为空，placeholder 由 json generator.placeholder 提供
nanoBanana3ModelPageConfig.defaultPromptKey = 'nano-banana-3-default-prompt';
export const seedream5LiteModelPageConfig = modelPageConfig('seedream-5-lite', 'image', 'seedream-5-lite');
export const seedream55ModelPageConfig = modelPageConfig('seedream-5-5', 'image', 'seedream-5-5');
export const grokImagineImageModelPageConfig = modelPageConfig('grok-imagine-image', 'image', 'grok-imagine-image');
export const grokImagineVideoModelPageConfig = modelPageConfig('grok-imagine-video', 'video', 'grok-imagine-video');

// —— 玩法页（08 规范：同一 renderer 同一 json 结构，共享组件零改动）——
// 不进 MODEL_PAGES 注册表、面包屑走 pages 分支（breadcrumb.pages 条目在 landing.json）；
// 结构化数据由页面自己的 page.tsx 渲染，不依赖 renderer 的模型页分支
export const aiSantaVideoPageConfig: LandingPageConfig = {
  namespace: 'ai.ai-santa-video',
  // 玩法页专属：usage 之后插入三个预设提示词卡片（ai-santa-video-prompt-cards），其他模型页不受影响
  showSections: [
    ...MODEL_PAGE_SECTIONS.slice(0, MODEL_PAGE_SECTIONS.indexOf('usage') + 1),
    'ai-santa-video-prompt-cards',
    ...MODEL_PAGE_SECTIONS.slice(MODEL_PAGE_SECTIONS.indexOf('usage') + 1),
    'ai-santa-video-related-links',
  ],
  lockedMode: true,
  defaultMode: 'video',
  workbenchGenerator: 'video',
  defaultModel: 'minimax-h3',
  // 玩法页默认参数：与正文「本页由 MiniMax H3 驱动」一致——默认 tab 图片转视频、
  // 9:16、768P（须在该模型 ratioOptions/resolutionOptions 档位内，否则会被自动校正覆盖）
  defaultTab: 'image-to-video',
  defaultRatio: '9:16',
  defaultResolution: '768P',
  // 输入框初始提示词 = santa-prompt-cards 区块第一条（Spoken Greeting / 亲口祝福）原文
  defaultPromptKey: 'ai-santa-video-prompt-cards',
  metadata: {
    metadataKey: 'ai.ai-santa-video.metadata',
    canonicalUrl: '/ai-santa-video',
  },
};

// 12-04 排期页（Agent必读/11 排期 12-04 节）：ai-christmas-card 玩法页，
// 照 aiSantaVideoPageConfig 同构——只加自有配置行，renderer 等公共组件零改动
export const aiChristmasCardPageConfig: LandingPageConfig = {
  namespace: 'ai.ai-christmas-card',
  // 玩法页专属：usage 之后插入四张预设提示词卡片（ai-christmas-card-prompt-cards），
  // cta 之后插入 5 条内链（ai-christmas-card-related-links），其他模型页不受影响
  showSections: [
    ...MODEL_PAGE_SECTIONS.slice(0, MODEL_PAGE_SECTIONS.indexOf('usage') + 1),
    'ai-christmas-card-prompt-cards',
    ...MODEL_PAGE_SECTIONS.slice(MODEL_PAGE_SECTIONS.indexOf('usage') + 1),
    'ai-christmas-card-related-links',
  ],
  lockedMode: true,
  defaultMode: 'image',
  workbenchGenerator: 'image',
  defaultModel: 'nano-banana-2',
  // 玩法页默认参数：与正文「1:1 社交、3:4 打印、16:9 横版」一致——1:1 在
  // 全量 RATIO_OPTIONS 档位内（nano-banana-2 无写死 ratioOptions，走通用档位）
  defaultRatio: '1:1',
  // 输入框初始提示词 = ai-christmas-card-prompt-cards 区块第一条（Family Photo Card / 全家福贺卡）原文
  defaultPromptKey: 'ai-christmas-card-prompt-cards',
  metadata: {
    metadataKey: 'ai.ai-christmas-card.metadata',
    canonicalUrl: '/ai-christmas-card',
  },
};

// 12-06 排期页（Agent必读/11 排期第十节：MAGI-2 卡接入时的替补）：ai-photo-to-video
// 玩法页，照 aiSantaVideoPageConfig 同构——只加自有配置行，renderer 等公共组件零改动
export const aiPhotoToVideoPageConfig: LandingPageConfig = {
  namespace: 'ai.ai-photo-to-video',
  // 玩法页专属：usage 之后插入四张预设提示词卡片（ai-photo-to-video-prompt-cards），
  // cta 之后插入 5 条内链（ai-photo-to-video-related-links），其他模型页不受影响
  showSections: [
    ...MODEL_PAGE_SECTIONS.slice(0, MODEL_PAGE_SECTIONS.indexOf('usage') + 1),
    'ai-photo-to-video-prompt-cards',
    ...MODEL_PAGE_SECTIONS.slice(MODEL_PAGE_SECTIONS.indexOf('usage') + 1),
    'ai-photo-to-video-related-links',
  ],
  lockedMode: true,
  defaultMode: 'video',
  workbenchGenerator: 'video',
  defaultModel: 'minimax-h3',
  // 玩法页默认参数：与正文「9:16 竖屏发短视频、16:9 横版」一致——9:16、768P 均在
  // minimax-h3 的 ratioOptions/resolutionOptions 档位内，不会被自动校正覆盖
  defaultTab: 'image-to-video',
  defaultRatio: '9:16',
  defaultResolution: '768P',
  // 输入框初始提示词 = ai-photo-to-video-prompt-cards 区块第一条（Gentle Motion / 轻微自然运动）原文
  defaultPromptKey: 'ai-photo-to-video-prompt-cards',
  metadata: {
    metadataKey: 'ai.ai-photo-to-video.metadata',
    canonicalUrl: '/ai-photo-to-video',
  },
};
