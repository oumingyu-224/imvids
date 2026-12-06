import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

// ai-christmas-card 玩法页专属：页面底部相关页内链（排期要求 5 条：
// /ai-image-generator、/seedream-5-lite、/nano-banana-2、/pricing、/ai-santa-video），
// 放在 cta 之后，引导 SEO 权重流转；仅 ai-christmas-card 页 showSections 引用，不影响其他页面
type RelatedLinkItem = {
  title?: string;
  description?: string;
  url?: string;
};

export function AiChristmasCardRelatedLinks({
  section,
  className,
}: {
  section: Section;
  className?: string;
}) {
  const items = (Array.isArray(section.items) ? section.items : []) as RelatedLinkItem[];

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      id={section.id || 'ai-christmas-card-related-links'}
      className={cn('py-12 md:py-16', section.className, className)}
    >
      <div className="container mx-auto">
        {section.title && (
          <h2 className="mb-3 text-xl font-bold text-pretty md:text-2xl">
            {section.title}
          </h2>
        )}
        {section.description && (
          <p className="text-muted-foreground mb-8 text-[15px]">
            {section.description}
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item, index) => (
            <Link
              key={item.url || index}
              href={item.url || ''}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition-transform duration-300 hover:-translate-y-1 dark:border-white/8 dark:bg-white/[0.03]"
            >
              <div className="min-w-0">
                <h3 className="mb-2 text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-[13px] leading-6 text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
              <ArrowRight className="size-5 shrink-0 text-slate-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#1773ea]" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
