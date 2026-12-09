import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Maximize2,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FINAL_REVEAL_CLEAR_TIME } from '../data/arasanData';

interface HeroVideoProps {
  onFinalRevealChange: (isFinalReveal: boolean) => void;
}

/**
 * Verified uploaded video assets:
 * - Desktop (>= 768px, 16:9, 3840x2160, 23.5s): /assets/aistudio/VID-20261209-WA0031_1__eb7d1846.mp4
 * - Mobile (< 768px, 9:16, 1512x2688, 26.03s): /assets/aistudio/VN20261209_184721_808f09cb.mp4
 */
const DESKTOP_VIDEO_SRC = '/assets/aistudio/VID-20261209-WA0031_1__eb7d1846.mp4';
const MOBILE_VIDEO_SRC = '/assets/aistudio/VN20261209_184721_808f09cb.mp4';
const DESKTOP_POSTER_SRC = '/videos/arasan-poster.jpg';
const MOBILE_POSTER_SRC = '/videos/arasan-poster-mobile.jpg';

const MOBILE_MEDIA_QUERY = '(max-width: 767px)';

function getInitialIsMobile(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

export function HeroVideo({ onFinalRevealChange }: HeroVideoProps) {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const miniVideoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const resumeTimeRef = useRef<number>(0);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(getInitialIsMobile);
  const [isFinalReveal, setIsFinalReveal] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [miniDismissed, setMiniDismissed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const usingDedicatedMobileVideo = isMobileViewport;
  const activeVideoSrc = usingDedicatedMobileVideo ? MOBILE_VIDEO_SRC : DESKTOP_VIDEO_SRC;
  const activePosterSrc = usingDedicatedMobileVideo ? MOBILE_POSTER_SRC : DESKTOP_POSTER_SRC;

  const showFloatingPlayer = scrolledPastHero && !miniDismissed && !autoplayBlocked;

  // Responsive viewport detection for < 768px vs >= 768px (handles resize + mobile orientation changes)
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    const updateViewport = () => {
      const nextIsMobile = mq.matches;
      setIsMobileViewport((prev) => {
        if (prev !== nextIsMobile) {
          if (heroVideoRef.current) {
            resumeTimeRef.current = heroVideoRef.current.currentTime || 0;
          }
          setVideoReady(false);
        }
        return nextIsMobile;
      });
    };

    updateViewport();
    mq.addEventListener('change', updateViewport);
    window.addEventListener('orientationchange', updateViewport, { passive: true });
    return () => {
      mq.removeEventListener('change', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    onFinalRevealChange(isFinalReveal);
  }, [isFinalReveal, onFinalRevealChange]);

  // Track when user scrolls past the hero so the continuous floating cinema player glides in
  useEffect(() => {
    const onScroll = () => {
      const threshold = Math.max(360, window.innerHeight * 0.65);
      setScrolledPastHero(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const syncRevealState = useCallback(
    (currentTime: number, duration: number) => {
      const clearThreshold = usingDedicatedMobileVideo
        ? Number.isFinite(duration) && duration > 4
          ? duration - 1.5
          : 24.5
        : Number.isFinite(duration) && duration > 4
          ? Math.min(FINAL_REVEAL_CLEAR_TIME, duration - 1.8)
          : FINAL_REVEAL_CLEAR_TIME;
      setIsFinalReveal(currentTime >= clearThreshold);
    },
    [usingDedicatedMobileVideo]
  );

  // Load only the active viewport's single video source and preserve smooth playback across switches
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    let cancelled = false;

    const startPlayback = async () => {
      try {
        video.loop = true;
        if (
          resumeTimeRef.current > 0 &&
          Number.isFinite(video.duration) &&
          resumeTimeRef.current < video.duration
        ) {
          video.currentTime = resumeTimeRef.current;
        }
        if (video.paused) {
          await video.play();
        }
        if (!cancelled) {
          setAutoplayBlocked(false);
        }
      } catch {
        if (!cancelled) {
          setAutoplayBlocked(true);
        }
      }
    };

    const handleLoadedMetadata = () => {
      if (
        resumeTimeRef.current > 0 &&
        Number.isFinite(video.duration) &&
        resumeTimeRef.current < video.duration
      ) {
        video.currentTime = resumeTimeRef.current;
      }
      startPlayback();
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    startPlayback();

    const handleVisibilityKeepAlive = () => {
      if (document.visibilityState === 'visible' && video.paused && !autoplayBlocked) {
        video.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityKeepAlive);

    const tick = () => {
      if (video && !video.paused) {
        syncRevealState(video.currentTime, video.duration);
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      document.removeEventListener('visibilitychange', handleVisibilityKeepAlive);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [activeVideoSrc, autoplayBlocked, syncRevealState]);

  // Synchronize floating continuous player with hero timeline without duplicate audio
  useEffect(() => {
    const heroVideo = heroVideoRef.current;
    const miniVideo = miniVideoRef.current;

    if (heroVideo) {
      heroVideo.muted = showFloatingPlayer ? true : isMuted;
    }

    if (!showFloatingPlayer || !miniVideo) return;

    const startMini = async () => {
      try {
        if (
          heroVideo &&
          Number.isFinite(heroVideo.currentTime) &&
          Number.isFinite(miniVideo.duration) &&
          heroVideo.currentTime < miniVideo.duration
        ) {
          miniVideo.currentTime = heroVideo.currentTime;
        }
        miniVideo.loop = true;
        miniVideo.muted = isMuted;
        await miniVideo.play();
      } catch {
        miniVideo.muted = true;
        miniVideo.play().catch(() => {});
      }
    };

    startMini();
  }, [showFloatingPlayer, isMuted, activeVideoSrc]);

  const handleManualPlay = async () => {
    const video = heroVideoRef.current;
    if (!video) return;
    try {
      video.loop = true;
      video.muted = isMuted;
      await video.play();
      setAutoplayBlocked(false);
    } catch {
      video.muted = true;
      setIsMuted(true);
      await video.play().catch(() => {});
      setAutoplayBlocked(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    const heroVideo = heroVideoRef.current;
    const miniVideo = miniVideoRef.current;

    if (showFloatingPlayer && miniVideo) {
      miniVideo.muted = nextMuted;
      if (heroVideo) heroVideo.muted = true;
    } else if (heroVideo) {
      heroVideo.muted = nextMuted;
      if (miniVideo) miniVideo.muted = true;
    }
  };

  const handleScrollNext = () => {
    const target = document.getElementById('intro-statement');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleReturnToHero = () => {
    const heroVideo = heroVideoRef.current;
    const miniVideo = miniVideoRef.current;
    if (heroVideo && miniVideo && Number.isFinite(miniVideo.currentTime)) {
      heroVideo.currentTime = miniVideo.currentTime;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <section
        id="home"
        data-nav-theme="dark"
        aria-label="ARASAN Gold and Silver Buying Company Brand Film"
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#050505] ${
          usingDedicatedMobileVideo
            ? 'h-[100svh] min-h-[580px] pt-[74px] pb-[64px]'
            : 'min-h-[62svh] md:h-[100svh] md:min-h-[560px] pt-[78px] pb-[68px] md:pt-[84px] md:pb-[74px]'
        }`}
      >
        {/* Uncropped, full-frame responsive video container using strict object-fit: contain */}
        <div
          className={`relative flex w-full flex-1 min-h-0 items-center justify-center px-2 sm:px-4 md:px-6 ${
            usingDedicatedMobileVideo ? 'max-h-full' : 'max-w-[1600px] max-h-full'
          }`}
        >
          <div
            className={`relative flex items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl bg-[#050505] ${
              usingDedicatedMobileVideo
                ? 'h-full w-full max-w-[min(100%,calc((100svh-146px)*9/16))] max-h-[calc(100svh-146px)]'
                : 'w-full max-h-[calc(100svh-158px)] aspect-video'
            }`}
          >
            <video
              ref={heroVideoRef}
              src={activeVideoSrc}
              poster={activePosterSrc}
              autoPlay
              loop
              muted={showFloatingPlayer ? true : isMuted}
              playsInline
              preload="metadata"
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onTimeUpdate={(e) =>
                syncRevealState(e.currentTarget.currentTime, e.currentTarget.duration)
              }
              onPause={(e) => {
                if (document.visibilityState === 'visible' && !autoplayBlocked) {
                  e.currentTarget.play().catch(() => {});
                }
              }}
              className={`h-full w-full object-contain object-center transition-opacity duration-500 ${
                videoReady ? 'opacity-100' : 'opacity-90'
              }`}
            />

            {/* Clean, restrained loading indicator while first frame buffers */}
            {!videoReady && !autoplayBlocked && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/20"
              >
                <span className="h-8 w-8 rounded-full border-2 border-[#C6A66B]/30 border-t-[#E4D0A3] animate-spin" />
              </div>
            )}

            {/* Graceful Play button ONLY if browser blocks autoplay */}
            {autoplayBlocked && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/35 px-6">
                <button
                  type="button"
                  onClick={handleManualPlay}
                  className="liquid-glass-dark inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-[14px] font-medium tracking-wide text-white transition-transform duration-200 hover:scale-[1.02] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                >
                  <Play className="h-4 w-4 fill-[#E4D0A3] text-[#E4D0A3]" />
                  Play Brand Film
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quiet bottom controls placed cleanly below the video frame — fade out before final logo reveal */}
        <div
          className={`absolute inset-x-0 bottom-3 sm:bottom-5 z-20 mx-auto flex max-w-[1260px] items-center justify-between px-4 sm:px-8 pointer-events-none transition-opacity duration-500 ${
            !isFinalReveal && !autoplayBlocked ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={handleScrollNext}
            className={`liquid-glass-dark inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-medium text-white/90 transition-colors hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
              !isFinalReveal && !autoplayBlocked ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            Explore Arasan
            <ChevronDown className="h-3.5 w-3.5 text-[#C6A66B]" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute brand film' : 'Mute brand film'}
            className={`liquid-glass-dark inline-flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition-colors hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
              !isFinalReveal && !autoplayBlocked ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </section>

      {/* Continuous Floating Liquid-Glass Cinema Player while exploring the page (strictly object-contain, never cropped) */}
      <AnimatePresence>
        {showFloatingPlayer && (
          <motion.aside
            key="floating-cinema"
            aria-label="Continuous ARASAN brand film player"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 overflow-hidden rounded-2xl border border-[#C6A66B]/30 bg-[#050505]/95 shadow-[0_18px_48px_rgba(0,0,0,0.48)] backdrop-blur-xl ${
              usingDedicatedMobileVideo ? 'w-[112px] sm:w-[140px]' : 'w-[172px] sm:w-[248px]'
            }`}
          >
            <div
              className={`relative w-full bg-[#050505] ${
                usingDedicatedMobileVideo ? 'aspect-[9/16]' : 'aspect-video'
              }`}
            >
              <video
                ref={miniVideoRef}
                src={activeVideoSrc}
                poster={activePosterSrc}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                className="h-full w-full object-contain object-center"
              />

              {/* Compact controls */}
              <div className="absolute top-2 right-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Unmute brand film' : 'Mute brand film'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white/90 backdrop-blur-md transition-colors hover:bg-black/85 hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReturnToHero}
                  aria-label="Return to full-screen brand film"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white/90 backdrop-blur-md transition-colors hover:bg-black/85 hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setMiniDismissed(true)}
                  aria-label="Minimize brand film preview"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white/90 backdrop-blur-md transition-colors hover:bg-black/85 hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}

        {/* Discreet circular button to restore floating film if user minimized it */}
        {scrolledPastHero && miniDismissed && !autoplayBlocked && (
          <motion.button
            key="reopen-cinema"
            type="button"
            onClick={() => setMiniDismissed(false)}
            aria-label="Show continuous ARASAN brand film"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 liquid-glass-dark inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C6A66B]/35 text-[#E4D0A3] shadow-[0_12px_32px_rgba(0,0,0,0.35)] transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
          >
            <Play className="h-4 w-4 fill-[#E4D0A3] text-[#E4D0A3] ml-0.5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
