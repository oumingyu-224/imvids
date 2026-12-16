import { envConfigs } from '..';

export const localeNames: Record<string, string> = {
  en: 'English',
  zh: '中文',
};

export const locales = ['en', 'zh'];

export const defaultLocale = envConfigs.locale;

export const localePrefix = 'as-needed';

export const localeDetection = false;

export const localeMessagesRootPath = '@/config/locale/messages';

export const localeMessagesPaths = [
  'common',
  'landing',
  'settings/sidebar',
  'settings/profile',
  'settings/security',
  'settings/billing',
  'settings/payments',
  'settings/credits',
  'settings/my_works',
  'settings/apikeys',
  'settings/tickets',
  'admin/sidebar',
  'admin/users',
  'admin/roles',
  'admin/permissions',
  'admin/categories',
  'admin/posts',
  'admin/payments',
  'admin/subscriptions',
  'admin/credits',
  'admin/settings',
  'admin/apikeys',
  'admin/ai-tasks',
  'admin/chats',
  'admin/tickets',
  'ai/music',
  'ai/chat',
  'ai/image',
  'ai/video',
  'ai/ai-santa-video',
  'ai/ai-christmas-card',
  'ai/ai-photo-to-video',
  'activity/sidebar',
  'activity/ai-tasks',
  'activity/chats',
  'pages/index',
  'pages/pricing',
  'pages/showcases',
  'pages/blog',
  'pages/updates',
  'pages/create',
  'pages/seedream45',
  'pages/seedance2free',
  'pages/nanobananapro',
  'pages/zimage',
  'pages/models',
  'models/seedance-2-5',
  'models/seedance-2-0',
  'models/minimax-h3',
  'models/veo-3-1',
  'models/veo-3-1-lite',
  'models/kling-2-5',
  'models/wan-3-0',
  'models/happywan',
  'models/gemini-omni',
  'models/runway-gen-4',
  'models/gpt-images-2-5',
  'models/nano-banana-pro',
  'models/seedream-4-0',
  'models/flux-kontext-max',
  'models/nano-banana-2',
  'models/nano-banana-3',
  'models/seedream-5-lite',
  'models/seedream-5-5',
  'models/grok-imagine-image',
  'models/grok-imagine-video',
  'admin/prompts',
  'admin/showcases',
];
