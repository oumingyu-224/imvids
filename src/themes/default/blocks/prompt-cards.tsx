'use client';

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Wand } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

// 通用预设提示词卡片区：json 里写 prompt-cards 区块即渲染，不写不显示（renderer 现有 skip 机制）。
// 区块字段：items[{title,description,prompt}]，以及可选参数：
// - mode: 'video'（默认）| 'image' —— Try Now 进工作台的模式
// - ratio / resolution / workTab —— 工作台预设参数（workTab: 'image' 直进图生图 tab）
// - columns: 3（默认）| 4 —— 卡片栅格列数
// - stackButtons: true 时按钮竖排（4 列窄卡用），默认横排
// ai-santa-video / ai-christmas-card 两个页面的薄壳组件已删，本组件为唯一实现，行为与原私有实现一致
type PromptCardItem = {
  title?: string;
  description?: string;
  prompt?: string;
};

function buildGeneratorConfig(prompt: string, section: Section) {
  return {
    prompt,
    mode: section.mode === 'image' ? ('image' as const) : ('video' as const),
    model: '',
    ratio: typeof section.ratio === 'string' ? section.ratio : '',
    duration: 5,
    resolution: typeof section.resolution === 'string' ? section.resolution : '1080p',
    quality: 'standard',
    imageCount: 1,
    referenceImage: null,
    ...(section.workTab === 'image' || section.workTab === 'text'
      ? { workTab: section.workTab as 'image' | 'text' }
      : {}),
  };
}

const GRID_CLASS: Record<number, string> = {
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
};

export function PromptCards({
  section,
  className,
}: {
  section: Section;
  className?: string;
}) {
  const t = useTranslations('pages.showcases.ui');
  const cards = (Array.isArray(section.items) ? section.items : []) as PromptCardItem[];
  const columns = section.columns === 4 ? 4 : 3;
  const stackButtons = section.stackButtons === true;
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyPrompt = useCallback(async (prompt: string, index: number) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedIndex(index);
      toast.success(t('copied_prompt'));
      window.setTimeout(() => {
        setCopiedIndex((current) => (current === index ? null : current));
      }, 1600);
    } catch {
      toast.error(t('copy_failed'));
    }
  }, [t]);

  const tryPrompt = useCallback(
    (prompt: string) => {
      window.dispatchEvent(
        new CustomEvent('prompt-showcase:generate', {
          detail: buildGeneratorConfig(prompt, section),
        })
      );
    },
    [section]
  );

  if (cards.length === 0) {
    return null;
  }

  return (
    <section
      id={section.id || 'prompt-cards'}
      className={cn('py-12 md:py-16', section.className, className)}
    >
      <motion.div
        className="container mb-10 text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }}
      >
        <h2 className="mx-auto mb-4 max-w-full text-2xl font-bold text-pretty md:max-w-4xl lg:text-3xl">
          {section.title}
        </h2>
        {section.description && (
          <p className="text-muted-foreground text-md mx-auto max-w-full md:max-w-3xl">
            {section.description}
          </p>
        )}
      </motion.div>

      <div
        className={cn(
          'container mx-auto grid gap-5',
          GRID_CLASS[columns]
        )}
      >
        {cards.map((card, index) => (
          <motion.div
            key={card.title || index}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition-transform duration-300 hover:-translate-y-1 dark:border-white/8 dark:bg-white/[0.03]"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{
              duration: 0.5,
              delay: index * 0.08,
              ease: [0.22, 1, 0.36, 1] as const,
            }}
          >
            <div className="flex min-h-0 flex-1 flex-col p-6">
              <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                {card.title}
              </h3>
              <p className="text-[13px] leading-6 text-slate-600 dark:text-slate-300">
                {card.description}
              </p>
              <p className="mt-4 flex-1 text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                {card.prompt}
              </p>
            </div>
            <div
              className={cn(
                'px-6 pb-6',
                stackButtons ? 'flex flex-col gap-2' : 'flex gap-2'
              )}
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!card.prompt}
                onClick={() => copyPrompt(card.prompt || '', index)}
                className="h-9 flex-1 rounded-xl"
              >
                {copiedIndex === index ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
                {t('copy_prompt')}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!card.prompt}
                onClick={() => tryPrompt(card.prompt || '')}
                className="h-9 flex-1 rounded-xl bg-[#1773ea] text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(23,115,234,0.35)] hover:bg-[#1569d5] dark:bg-[#1773ea] dark:text-white dark:hover:bg-[#1569d5]"
              >
                <Wand className="size-4" />
                {t('try_now')}
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
