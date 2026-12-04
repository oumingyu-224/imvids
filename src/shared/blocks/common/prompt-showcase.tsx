'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import {
  Aperture,
  AudioLines,
  Banana,
  BarChart3,
  ChevronDown,
  CircleSlash,
  Image as ImageIcon,
  ImagePlus,
  Orbit,
  X,
  Sparkles,
  Triangle,
  Video,
} from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { cn } from '@/shared/lib/utils';

import {
  IMAGE_MODELS as GEN_IMAGE_MODELS,
  VIDEO_MODELS as GEN_VIDEO_MODELS,
  type GeneratorModel,
} from '@/shared/blocks/generator/models';

import './prompt-showcase.css';

// 模型 pill：带对应模型页链接（SEO 内链）。左键点击阻止导航仅切换模型，
// 中键/Cmd+点击在新标签打开模型页
const MODELS = [
  { name: 'Seedance', icon: BarChart3, href: '/seedance-2-5' },
  { name: 'Seedream', icon: AudioLines, href: '/seedream-4-0' },
  { name: 'Veo', icon: Sparkles, href: '/veo-3-1' },
  { name: 'Wan', icon: Aperture, href: '/wan-3-0' },
  { name: 'Grok', icon: CircleSlash, href: '/grok-imagine-image' },
  { name: 'Kling', icon: Orbit, href: '/kling-2-5' },
  { name: 'Nano Banana', icon: Banana, href: '/nano-banana-pro' },
  { name: 'Flux', icon: Triangle, href: '/flux-kontext-max' },
];

const VIDEO_RATIOS = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'];
const IMAGE_RATIOS = ['1:1', '4:3', '3:4', '16:9', '9:16', '2:3', '3:2', '21:9'];
const RESOLUTIONS = ['480p', '720p', '1080p'];
const QUALITIES = ['Basic', 'High'];
const IMAGE_COUNTS = [1, 2, 3, 4];

/** 全站输入框默认示例提示词（聚焦时自动清空）；玩法页可经 defaultPrompt 传入自己的值 */
const DEFAULT_PROMPT =
  'A young desert survivor, wearing a hooded desert cloak, runs across golden sand dunes under the intense sunlight.';

type Mode = 'image' | 'video';

export interface PromptShowcaseConfig {
  prompt: string;
  mode: Mode;
  model: string;
  ratio: string;
  duration: number;
  resolution: string;
  quality: string;
  imageCount: number;
  referenceImage: string | null;
  /** 图片模式初始 tab：'image' = 图生图。可选，不传 = 文生图（原行为） */
  workTab?: 'text' | 'image';
}

function OptionChip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
        active
          ? 'bg-white text-[#15171c]'
          : 'bg-white/[0.07] text-white/70 hover:bg-white/[0.12] hover:text-white'
      )}
    >
      {children}
    </button>
  );
}

function PanelLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] font-medium text-white/45">{children}</p>;
}

function PromptImageUploadButton({
  image,
  onSelect,
  onRemove,
}: {
  image: string | null;
  onSelect: (file: File | undefined) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative size-6 shrink-0">
      <button
        type="button"
        title={image ? undefined : 'Upload image'}
        onClick={(event) => {
          event.stopPropagation();
          inputRef.current?.click();
        }}
        className="block size-6 overflow-hidden rounded-md transition-opacity hover:opacity-80"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            className="size-6 object-cover"
          />
        ) : (
          <ImagePlus className="size-6 text-white/50" />
        )}
      </button>

      {image ? (
        <button
          type="button"
          title="Remove image"
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
          className="absolute -right-1.5 -top-1.5 z-10 flex size-4 items-center justify-center rounded-full bg-white text-[#15171c] shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-colors hover:bg-white/80"
        >
          <X className="size-2.5" strokeWidth={3} />
        </button>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          onSelect(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
    </div>
  );
}

function ModelDropdown({
  value,
  models,
  onChange,
}: {
  value: string;
  models: GeneratorModel[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = models.find((model) => model.name === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-8 items-center gap-2 rounded-full bg-white/[0.07] px-3.5 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.12]"
      >
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current.icon}
            alt=""
            className="size-4 shrink-0 object-contain"
          />
        ) : null}
        <span className="max-w-36 truncate">{value}</span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-white/50 transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>
      {open ? (
        <div className="absolute bottom-full left-0 z-20 mb-2 min-w-full overflow-hidden rounded-2xl border border-white/10 bg-[#14161c] py-1 shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
          <div className="max-h-72 overflow-y-auto">
            {models.map((model) => (
              <button
                key={model.id}
                type="button"
                onClick={() => {
                  onChange(model.name);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 whitespace-nowrap px-4 py-2 text-left text-[14px] transition-colors hover:bg-white/[0.08]',
                  model.name === value ? 'text-[#f5d78e]' : 'text-white/80'
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={model.icon}
                  alt=""
                  className="size-5 shrink-0 object-contain"
                />
                <span className="truncate">{model.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function PromptShowcase({
  className,
  variant = 'page',
  lockedMode = false,
  defaultMode = 'image',
  /** 玩法页默认参数：默认模型（模型 id，按 VIDEO/IMAGE_MODELS 的 id 匹配其显示名） */
  defaultModel,
  /** 玩法页默认参数：默认宽高比（仅 defaultMode 对应侧生效） */
  defaultRatio,
  /** 玩法页默认参数：默认分辨率 */
  defaultResolution,
  /** 玩法页默认参数：输入框 placeholder 文案（不传用全站默认） */
  placeholder = 'Describe your idea...',
  /** 玩法页默认参数：输入框初始提示词（不传用全站默认示例，聚焦自动清空） */
  defaultPrompt = DEFAULT_PROMPT,
  onGenerate,
}: {
  className?: string;
  variant?: 'page' | 'panel';
  /** 锁定模式（内页）：隐藏 image/video 切换胶囊，固定为 defaultMode */
  lockedMode?: boolean;
  defaultMode?: Mode;
  defaultModel?: string;
  defaultRatio?: string;
  defaultResolution?: string;
  placeholder?: string;
  defaultPrompt?: string;
  onGenerate?: (config: PromptShowcaseConfig) => void;
}) {
  const isPanel = variant === 'panel';
  const [value, setValue] = useState(defaultPrompt);
  const [activeModel, setActiveModel] = useState(() => {
    if (defaultModel) {
      const table = defaultMode === 'video' ? GEN_VIDEO_MODELS : GEN_IMAGE_MODELS;
      const matched = table.find((m) => m.id === defaultModel)?.name;
      if (matched) return matched;
    }
    return 'Seedance';
  });
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [model, setModel] = useState(() => {
    if (defaultModel) {
      const table = defaultMode === 'video' ? GEN_VIDEO_MODELS : GEN_IMAGE_MODELS;
      const matched = table.find((m) => m.id === defaultModel)?.name;
      if (matched) return matched;
    }
    return defaultMode === 'video'
      ? GEN_VIDEO_MODELS[0].name
      : GEN_IMAGE_MODELS[0].name;
  });
  const [videoRatio, setVideoRatio] = useState(defaultRatio ?? '16:9');
  const [imageRatio, setImageRatio] = useState('1:1');
  const [duration, setDuration] = useState(5);
  const [resolution, setResolution] = useState(
    defaultResolution ?? '480p'
  );
  const [quality, setQuality] = useState('Basic');
  const [imageCount, setImageCount] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const [floatingExpanded, setFloatingExpanded] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const floatingExpandedRef = useRef(false);
  const expanded = hovered || focused || configOpen;
  const containerRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isPanel) return;
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          collapseFloating();
        } else {
          setFloating(true);
        }
      },
      { threshold: 0, rootMargin: '-160px 0px 0px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const updateFloatingExpanded = (next: boolean) => {
    floatingExpandedRef.current = next;
    setFloatingExpanded(next);
  };

  const collapseFloating = () => {
    floatingExpandedRef.current = false;
    setFloatingExpanded(false);
    setFloating(false);
  };

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!containerRef.current?.contains(target)) {
        setHovered(false);
        setConfigOpen(false);
      }
      if (
        floatingExpandedRef.current &&
        !containerRef.current?.contains(target) &&
        !floatingRef.current?.contains(target)
      ) {
        updateFloatingExpanded(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const handleModeChange = (next: Mode) => {
    setMode(next);
    setModel(
      next === 'image' ? GEN_IMAGE_MODELS[0].name : GEN_VIDEO_MODELS[0].name
    );
  };

  const handleToggleExpanded = () => {
    setHovered(true);
  };

  const handleImageSelect = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const currentRatio = mode === 'video' ? videoRatio : imageRatio;
  const summary =
    mode === 'video'
      ? `${videoRatio} | ${duration}s | ${resolution} | ...`
      : `${imageRatio} | ...`;
  const durationPercent = ((duration - 4) / (15 - 4)) * 100;

  const handleGenerate = () => {
    const config: PromptShowcaseConfig = {
      prompt: value,
      mode,
      model,
      ratio: currentRatio,
      duration,
      resolution,
      quality,
      imageCount,
      referenceImage: uploadedImage,
    };

    if (onGenerate) {
      onGenerate(config);
    } else {
      window.dispatchEvent(
        new CustomEvent('prompt-showcase:generate', { detail: config })
      );
    }
  };

  const renderPromptBox = (forceExpanded: boolean, isFloating = false) => {
    const boxExpanded = forceExpanded || expanded;
    return (
      <div
        className="prompt-glow-border relative rounded-[22px]"
        onClick={handleToggleExpanded}
      >
        <div className="relative z-10 rounded-[22px] bg-[#0d0f14]/90 px-5 py-4">
          <div className="flex items-center gap-3">
            <PromptImageUploadButton
              image={uploadedImage}
              onSelect={handleImageSelect}
              onRemove={() => setUploadedImage(null)}
            />
            <input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onFocus={() => {
                setFocused(true);
                // 全站默认示例提示词聚焦时清空（方便直接输入）；页面自带默认提示词不清
                if (value === DEFAULT_PROMPT) {
                  setValue('');
                }
                if (!isFloating) {
                  collapseFloating();
                }
              }}
              onBlur={() => setFocused(false)}
              placeholder={placeholder}
              className="min-w-0 flex-1 bg-transparent text-[15px] text-white/85 outline-none placeholder:text-white/40"
            />
            {!boxExpanded ? (
              <button
                type="button"
                disabled={!value.trim()}
                onClick={(event) => {
                  event.stopPropagation();
                  handleGenerate();
                }}
                className={cn(
                  'flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors',
                  value.trim()
                    ? 'bg-[linear-gradient(135deg,#f0c46a_0%,#ddb04f_100%)] text-[#2b2410] hover:opacity-90'
                    : 'cursor-not-allowed bg-white/10 text-white/40'
                )}
              >
                <Sparkles className="size-4" />
                Generate
              </button>
            ) : null}
          </div>

          {boxExpanded ? (
            <div className="prompt-toolbar-in mt-4 flex flex-wrap items-center gap-2">
              <div
              className={cn(
                'flex h-9 items-center gap-1 rounded-full bg-white/[0.07] p-1',
                lockedMode && 'hidden'
              )}
            >
                <button
                  type="button"
                  onClick={() => handleModeChange('image')}
                  className={cn(
                    'flex h-7 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors',
                    mode === 'image'
                      ? 'bg-white/[0.15] text-white'
                      : 'text-white/60 hover:text-white'
                  )}
                >
                  <ImageIcon className="size-4" />
                  Image
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('video')}
                  className={cn(
                    'flex h-7 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors',
                    mode === 'video'
                      ? 'bg-white/[0.15] text-white'
                      : 'text-white/60 hover:text-white'
                  )}
                >
                  <Video className="size-4" />
                  Video
                </button>
              </div>
              <ModelDropdown
                value={model}
                models={(mode === 'image' ? GEN_IMAGE_MODELS : GEN_VIDEO_MODELS).filter(
                  (m) => !m.hidden
                )}
                onChange={setModel}
              />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setConfigOpen((prev) => !prev)}
                  className="flex h-8 items-center gap-2 rounded-full bg-white/[0.07] px-3.5 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.12]"
                >
                  <span className="max-w-52 truncate">{summary}</span>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 text-white/50 transition-transform',
                      configOpen && 'rotate-180'
                    )}
                  />
                </button>

                {configOpen ? (
                  <div className="prompt-toolbar-in absolute bottom-full left-0 z-20 mb-2 w-[380px] max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 bg-[#14161c] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
                    <PanelLabel>Aspect Ratio</PanelLabel>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(mode === 'video' ? VIDEO_RATIOS : IMAGE_RATIOS).map(
                        (option) => (
                          <OptionChip
                            key={option}
                            active={currentRatio === option}
                            onClick={() =>
                              mode === 'video'
                                ? setVideoRatio(option)
                                : setImageRatio(option)
                            }
                          >
                            {option}
                          </OptionChip>
                        )
                      )}
                    </div>

                    {mode === 'video' ? (
                      <>
                        <div className="mt-5 flex items-center justify-between">
                          <PanelLabel>Duration</PanelLabel>
                          <span className="text-[13px] font-semibold text-white">
                            {duration}s
                          </span>
                        </div>
                        <input
                          type="range"
                          min={4}
                          max={15}
                          step={1}
                          value={duration}
                          onChange={(event) =>
                            setDuration(Number(event.target.value))
                          }
                          className="prompt-duration-slider mt-3 w-full"
                          style={{
                            background: `linear-gradient(to right, #f0c46a 0%, #f0c46a ${durationPercent}%, rgba(255,255,255,0.15) ${durationPercent}%, rgba(255,255,255,0.15) 100%)`,
                          }}
                        />
                        <div className="mt-5">
                          <PanelLabel>Resolution</PanelLabel>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {RESOLUTIONS.map((option) => (
                              <OptionChip
                                key={option}
                                active={resolution === option}
                                onClick={() => setResolution(option)}
                              >
                                {option}
                              </OptionChip>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="mt-5">
                          <PanelLabel>Quality</PanelLabel>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {QUALITIES.map((option) => (
                              <OptionChip
                                key={option}
                                active={quality === option}
                                onClick={() => setQuality(option)}
                              >
                                {option}
                              </OptionChip>
                            ))}
                          </div>
                        </div>
                        <div className="mt-5">
                          <PanelLabel>Number of Images</PanelLabel>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {IMAGE_COUNTS.map((option) => (
                              <OptionChip
                                key={option}
                                active={imageCount === option}
                                onClick={() => setImageCount(option)}
                              >
                                {option}
                              </OptionChip>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                disabled={!value.trim()}
                onClick={(event) => {
                  event.stopPropagation();
                  handleGenerate();
                }}
                className={cn(
                  'ml-auto flex h-8 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition-colors',
                  value.trim()
                    ? 'bg-[linear-gradient(135deg,#f0c46a_0%,#ddb04f_100%)] text-[#2b2410] hover:opacity-90'
                    : 'cursor-not-allowed bg-white/10 text-white/40'
                )}
              >
                <Sparkles className="size-4" />
                Generate
              </button>
            </div>
          ) : null}
        </div>
      </div>
    );
  };

  if (isPanel) {
    return (
      <div ref={containerRef} className={cn('w-full', className)}>
        {renderPromptBox(true)}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn('mx-auto w-full max-w-6xl', className)}
    >
      {renderPromptBox(false)}

      <div className="mt-6 flex justify-center">
        <div className="prompt-model-bar mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-full px-8 py-4">
          {MODELS.map((model) => {
            const active = activeModel === model.name;
            return (
              <Link
                key={model.name}
                href={model.href}
                aria-label={`Use ${model.name} or open the ${model.name} page`}
                onClick={(event) => {
                  // 左键点击只切换模型，不离开当前页；修饰键点击保留链接行为
                  if (
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey &&
                    event.button === 0
                  ) {
                    event.preventDefault();
                    setActiveModel(model.name);
                  }
                }}
                className={cn(
                  'flex items-center gap-2 text-[15px] font-medium transition-colors',
                  active ? 'text-[#f5d78e]' : 'text-white/80 hover:text-white'
                )}
              >
                <model.icon className="size-4" />
                <span>{model.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
        <motion.button
          type="button"
          onClick={() => updateFloatingExpanded(true)}
          initial={false}
          animate={{
            opacity: floating && !floatingExpanded ? 1 : 0,
            y: floating && !floatingExpanded ? 0 : 32,
            x: '-50%',
            scale: floating && !floatingExpanded ? 1 : 0.6,
          }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`prompt-glow-border pointer-events-auto absolute bottom-0 left-1/2 flex h-14 w-[380px] max-w-[calc(100vw-2rem)] items-center justify-between rounded-2xl border border-white/10 bg-[#0d0f14]/95 pl-5 pr-2 shadow-[0_16px_40px_rgba(0,0,0,0.45)] ${
            floating && !floatingExpanded ? '' : 'pointer-events-none'
          }`}
        >
          <span className="text-[15px] text-white/50">
            Describe your idea...
          </span>
          <span className="flex size-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f0c46a_0%,#ddb04f_100%)]">
            <Sparkles className="size-4 text-[#2b2410]" />
          </span>
        </motion.button>

        <motion.div
          ref={floatingRef}
          initial={false}
          animate={{
            opacity: floating && floatingExpanded ? 1 : 0,
            y: floating && floatingExpanded ? 0 : 32,
            x: '-50%',
            scale: floating && floatingExpanded ? 1 : 0.6,
          }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`absolute bottom-0 left-1/2 w-[896px] max-w-[calc(100vw-2rem)] ${
            floating && floatingExpanded ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {renderPromptBox(true, true)}
        </motion.div>
      </div>
    </div>
  );
}
