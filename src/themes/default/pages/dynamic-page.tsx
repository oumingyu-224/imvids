import { getThemeBlock } from '@/core/theme';
import type { DynamicPage as DynamicPageType, Section } from '@/shared/types/blocks/landing';

export default async function DynamicPage({
  locale,
  page,
  data,
}: {
  locale?: string;
  page: DynamicPageType;
  data?: Record<string, any>;
}) {
  const entries = Object.entries(page?.sections ?? {});

  async function renderSection(
    sectionKey: string,
    section?: Section
  ): Promise<React.ReactNode> {
    if (!section || section.disabled === true) {
      return null;
    }
    if (page.show_sections && !page.show_sections.includes(sectionKey)) {
      return null;
    }

    const block = section.block || section.id || sectionKey;

    try {
      if (section.component) {
        return section.component;
      }

      const DynamicBlock = await getThemeBlock(block);
      return (
        <DynamicBlock
          key={sectionKey}
          section={section}
          {...(data || section.data || {})}
        />
      );
    } catch (error) {
      return null;
    }
  }

  const nodes: React.ReactNode[] = [];
  let i = 0;
  while (i < entries.length) {
    const [sectionKey, section] = entries[i];
    const next = entries[i + 1];

    // hero 与紧随的提示词输入区包进同一容器，背景视频覆盖整块
    if (
      sectionKey === 'hero' &&
      next &&
      next[0] === 'prompt-showcase' &&
      section?.background_image?.src
    ) {
      const heroNode = await renderSection(sectionKey, section);
      const promptNode = await renderSection(next[0], next[1]);
      nodes.push(
        <div key="hero-with-prompt" className="relative">
          <div className="absolute inset-0 overflow-hidden">
            {/\.(mp4|webm)(\?.*)?$/.test(section.background_image.src) ? (
              <video
                src={section.background_image.src}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="absolute h-full w-full object-cover"
              />
            ) : (
              <img
                src={section.background_image.src}
                alt=""
                className="absolute h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-background/25 via-transparent to-background/80" />
          </div>
          <div className="relative z-10 pb-10">
            {heroNode}
            {promptNode}
          </div>
        </div>
      );
      i += 2;
      continue;
    }

    nodes.push(await renderSection(sectionKey, section));
    i += 1;
  }

  return (
    <>
      {page.title && !page.sections?.hero && (
        <h1 className="sr-only">{page.title}</h1>
      )}
      {nodes}
    </>
  );
}
