'use client';

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Wand } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

// ai-christmas-card 玩法页专属：四张预设提示词做成可点击卡片，
// 点击方式与首页案例区（showcases-flow）一致——Copy Prompt 复制、Try Now 带提示词进工作台
type ChristmasCardPromptCard = {
  title?: string;
  description?: string;
  prompt?: string;
};

function buildGeneratorConfig(prompt: string) {
  return {
    prompt,
    mode: 'image' as const,
    model: '',
    ratio: '1:1',
    duration: 5,
    resolution: '2K',
    quality: 'standard',
    imageCount: 1,
    referenceImage: null,
    // 四张预设都是图生图（上传照片保脸），Try Now 直接进图生图 tab
    workTab: 'image' as const,
  };
}

export function ChristmasCardPromptCards({
  section,
  className,
}: {
  section: Section;
  className?: string;
}) {
  const t = useTranslations('pages.showcases.ui');
  const cards = (
    Array.isArray(section.items) ? section.items : []
  ) as ChristmasCardPromptCard[];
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

  const tryPrompt = useCallback((prompt: string) => {
    window.dispatchEvent(
      new CustomEvent('prompt-showcase:generate', {
        detail: buildGeneratorConfig(prompt),
      })
    );
  }, []);

  if (cards.length === 0) {
    return null;
  }

  return (
    <section
      id={section.id || 'christmas-card-prompt-cards'}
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

      <div className="container mx-auto grid gap-5 md:grid-cols-2 lg:grid-cols-4">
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
            <div className="flex flex-col gap-2 px-6 pb-6">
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
