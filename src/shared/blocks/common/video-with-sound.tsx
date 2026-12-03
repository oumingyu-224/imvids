'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// 页面级当前有声播放者：保证同一时间只有一个视频出声
let currentSoundVideo: HTMLVideoElement | null = null;

export interface VideoWithSoundHandle {
  play: () => void;
  pause: () => void;
}

export interface VideoWithSoundProps {
  src?: string;
  poster?: string;
  className?: string;
  loop?: boolean;
  autoPlay?: boolean;
  preload?: 'auto' | 'metadata' | 'none';
  ariaLabel?: string;
}

// 默认有声播放，被浏览器拦截则降级静音；播放中在右下角显示声音开关
export const VideoWithSound = forwardRef<VideoWithSoundHandle, VideoWithSoundProps>(
  function VideoWithSound(
    { src, poster, className, loop = true, autoPlay = false, preload = 'metadata', ariaLabel },
    ref
  ) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [muted, setMuted] = useState(false);
    const [playing, setPlaying] = useState(false);

    const tryPlay = useCallback(() => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = false;
      setMuted(false);
      video
        .play()
        .catch(() => {
          video.muted = true;
          setMuted(true);
          return video.play();
        })
        .catch(() => {});
    }, []);

    useImperativeHandle(ref, () => ({
      play: tryPlay,
      pause: () => videoRef.current?.pause(),
    }));

    useEffect(() => {
      if (autoPlay) {
        tryPlay();
      }
    }, [autoPlay, tryPlay]);

    if (!src) return null;

    return (
      <>
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          className={className}
          loop={loop}
          autoPlay={autoPlay}
          playsInline
          preload={preload}
          aria-label={ariaLabel}
          onPlay={() => {
            const video = videoRef.current;
            if (!video) return;
            setPlaying(true);
            if (!video.muted) {
              if (currentSoundVideo && currentSoundVideo !== video) {
                currentSoundVideo.pause();
              }
              currentSoundVideo = video;
            }
          }}
          onPause={() => {
            setPlaying(false);
            if (currentSoundVideo === videoRef.current) {
              currentSoundVideo = null;
            }
          }}
        />
        <button
          type="button"
          aria-label={muted ? '开启声音' : '关闭声音'}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            const video = videoRef.current;
            if (!video) return;
            video.muted = !video.muted;
            setMuted(video.muted);
            if (!video.muted) {
              if (currentSoundVideo && currentSoundVideo !== video) {
                currentSoundVideo.pause();
              }
              currentSoundVideo = video;
              if (video.paused) {
                video.play().catch(() => {
                  video.muted = true;
                  setMuted(true);
                });
              }
            }
          }}
          className={`absolute bottom-2 right-2 z-10 flex size-7 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition-opacity hover:bg-black/70 ${
            playing ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
        </button>
      </>
    );
  }
);
