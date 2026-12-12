import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  Maximize2,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BRAND, FINAL_REVEAL_CLEAR_TIME } from '../data/arasanData';

interface HeroVideoProps {
  onFinalRevealChange: (isFinalReveal: boolean) => void;
}

/**
 * Verified responsive video assets:
 * - Desktop (>= 768px, 16:9, 1920x1080, High@L4.1, VBV 3.5Mbps, faststart, 30.71s): /videos/arasan-desktop-1080p.mp4
 * - Mobile (< 768px, 9:16, 1512x2688, 26.03s): /assets/aistudio/VN20261209_184721_808f09cb.mp4
 */
const DESKTOP_VIDEO_SRC = '/videos/arasan-desktop-1080p.mp4';
const MOBILE_VIDEO_SRC = '/assets/aistudio/VN20261209_184721_808f09cb.mp4';
const DESKTOP_POSTER_SRC = '/videos/arasan-poster.jpg';
const MOBILE_POSTER_SRC = '/videos/arasan-poster-mobile.jpg';

const MOBILE_MEDIA_QUERY = '(max-width: 767px)';

function getInitialIsMobile(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

export const HeroVideo = memo(function HeroVideo({ onFinalRevealChange }: HeroVideoProps) {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const miniVideoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const resumeTimeRef = useRef<number>(0);
  const autoplayBlockedRef = useRef<boolean>(false);
  const isDesktopHeroInViewRef = useRef<boolean>(true);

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

  // Desktop renders strictly ONE single <video> element (no duplicate floating copy); mobile behavior is unchanged
  const showFloatingPlayer =
    usingDedicatedMobileVideo && scrolledPastHero && !miniDismissed && !autoplayBlocked;

  useEffect(() => {
    autoplayBlockedRef.current = autoplayBlocked;
  }, [autoplayBlocked]);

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

  // Mobile-only scroll tracking for the mobile floating cinema player (desktop avoids extra scroll JS)
  useEffect(() => {
    if (!usingDedicatedMobileVideo) {
      setScrolledPastHero(false);
      return;
    }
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
  }, [usingDedicatedMobileVideo]);

  // Desktop-only IntersectionObserver: pause offscreen video so scrolling stays 60fps smooth, resume seamlessly when visible
  useEffect(() => {
    if (usingDedicatedMobileVideo) {
      isDesktopHeroInViewRef.current = true;
      return;
    }
    const section = heroSectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const inView = entry.isIntersecting;
        isDesktopHeroInViewRef.current = inView;
        const video = heroVideoRef.current;
        if (!video || autoplayBlockedRef.current) return;

        if (inView) {
          if (video.paused && document.visibilityState === 'visible') {
            video.play().catch(() => {});
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [usingDedicatedMobileVideo]);

  const syncRevealState = useCallback(
    (currentTime: number, duration: number) => {
      const clearThreshold = usingDedicatedMobileVideo
        ? Number.isFinite(duration) && duration > 4
          ? duration - 1.5
          : 24.5
        : Number.isFinite(duration) && duration > 4
          ? duration - 2.4
          : Math.max(FINAL_REVEAL_CLEAR_TIME, 28.3);
      const nextReveal = currentTime >= clearThreshold;
      setIsFinalReveal((prev) => (prev === nextReveal ? prev : nextReveal));
    },
    [usingDedicatedMobileVideo]
  );

  // Stable playback lifecycle: only runs when activeVideoSrc or viewport mode changes (never interrupts playing desktop video)
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    let cancelled = false;

    const startPlayback = async () => {
      if (!usingDedicatedMobileVideo && !isDesktopHeroInViewRef.current) return;
      try {
        video.loop = true;
        if (
          resumeTimeRef.current > 0 &&
          Number.isFinite(video.duration) &&
          resumeTimeRef.current < video.duration
        ) {
          video.currentTime = resumeTimeRef.current;
          resumeTimeRef.current = 0;
        }
        if (video.paused) {
          await video.play();
        }
        if (!cancelled) {
          autoplayBlockedRef.current = false;
          setAutoplayBlocked(false);
        }
      } catch {
        if (!cancelled) {
          autoplayBlockedRef.current = true;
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
        resumeTimeRef.current = 0;
      }
      if (usingDedicatedMobileVideo) {
        startPlayback();
      }
    };

    const handleCanPlay = () => {
      if (!usingDedicatedMobileVideo && video.paused && isDesktopHeroInViewRef.current) {
        startPlayback();
      }
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    if (!usingDedicatedMobileVideo) {
      video.addEventListener('canplay', handleCanPlay);
      if (video.readyState >= 2) {
        startPlayback();
      }
    } else {
      startPlayback();
    }

    const handleVisibilityKeepAlive = () => {
      const canPlayNow = usingDedicatedMobileVideo || isDesktopHeroInViewRef.current;
      if (
        document.visibilityState === 'visible' &&
        video.paused &&
        !autoplayBlockedRef.current &&
        canPlayNow
      ) {
        video.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityKeepAlive);

    // Desktop avoids 60fps requestAnimationFrame polling (uses native onTimeUpdate only); mobile keeps original rAF sync
    if (usingDedicatedMobileVideo) {
      const tick = () => {
        if (video && !video.paused) {
          syncRevealState(video.currentTime, video.duration);
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      if (!usingDedicatedMobileVideo) {
        video.removeEventListener('canplay', handleCanPlay);
      }
      document.removeEventListener('visibilitychange', handleVisibilityKeepAlive);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeVideoSrc, usingDedicatedMobileVideo, syncRevealState]);

  // Synchronize floating continuous player with hero timeline without duplicate audio (mobile only)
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

  const handleManualPlay = useCallback(async () => {
    const video = heroVideoRef.current;
    if (!video) return;
    try {
      video.loop = true;
      video.muted = isMuted;
      await video.play();
      autoplayBlockedRef.current = false;
      setAutoplayBlocked(false);
    } catch {
      video.muted = true;
      setIsMuted(true);
      await video.play().catch(() => {});
      autoplayBlockedRef.current = false;
      setAutoplayBlocked(false);
    }
  }, [isMuted]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prevMuted) => {
      const nextMuted = !prevMuted;
      const heroVideo = heroVideoRef.current;
      const miniVideo = miniVideoRef.current;

      if (showFloatingPlayer && miniVideo) {
        miniVideo.muted = nextMuted;
        if (heroVideo) heroVideo.muted = true;
      } else if (heroVideo) {
        heroVideo.muted = nextMuted;
        if (miniVideo) miniVideo.muted = true;
      }
      return nextMuted;
    });
  }, [showFloatingPlayer]);

  const handleScrollNext = useCallback(() => {
    const target = document.getElementById('intro-statement');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleReturnToHero = useCallback(() => {
    const heroVideo = heroVideoRef.current;
    const miniVideo = miniVideoRef.current;
    if (heroVideo && miniVideo && Number.isFinite(miniVideo.currentTime)) {
      heroVideo.currentTime = miniVideo.currentTime;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const markVideoReady = useCallback(() => {
    setVideoReady((prev) => (prev ? prev : true));
  }, []);

  return (
    <>
      <section
        ref={heroSectionRef}
        id="home"
        data-nav-theme="dark"
        aria-label="ARASAN Gold and Silver Buying Company Brand Film"
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#050505] ${
          usingDedicatedMobileVideo
            ? 'h-[100svh] min-h-[580px] pt-[74px] pb-[64px]'
            : 'h-screen min-h-[560px] p-0'
        }`}
      >
        {/* Desktop (>=768px): full-bleed edge-to-edge 100vh cinematic hero | Mobile (<768px): unchanged uncropped 9:16 contain layout */}
        <div
          className={
            usingDedicatedMobileVideo
              ? 'relative flex w-full flex-1 min-h-0 items-center justify-center px-2 sm:px-4 md:px-6 max-h-full'
              : 'relative h-full w-full'
          }
        >
          <div
            className={
              usingDedicatedMobileVideo
                ? 'relative flex items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl bg-[#050505] h-full w-full max-w-[min(100%,calc((100svh-146px)*9/16))] max-h-[calc(100svh-146px)]'
                : 'relative h-full w-full overflow-hidden bg-[#050505] [contain:layout_paint]'
            }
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
              disablePictureInPicture={!usingDedicatedMobileVideo}
              onLoadedData={markVideoReady}
              onCanPlay={markVideoReady}
              onPlaying={markVideoReady}
              onTimeUpdate={(e) =>
                syncRevealState(e.currentTarget.currentTime, e.currentTarget.duration)
              }
              onPause={(e) => {
                const allowResume = usingDedicatedMobileVideo || isDesktopHeroInViewRef.current;
                if (
                  document.visibilityState === 'visible' &&
                  !autoplayBlockedRef.current &&
                  allowResume
                ) {
                  e.currentTarget.play().catch(() => {});
                }
              }}
              className={
                usingDedicatedMobileVideo
                  ? `h-full w-full object-contain object-center transition-opacity duration-500 ${
                      videoReady ? 'opacity-100' : 'opacity-90'
                    }`
                  : 'block h-full w-full object-cover object-center transform-gpu [backface-visibility:hidden]'
              }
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
            className={`${
              usingDedicatedMobileVideo
                ? 'liquid-glass-dark'
                : 'border border-white/15 bg-[#111113]/85 shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
            } inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-medium text-white/90 transition-colors hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
              !isFinalReveal && !autoplayBlocked ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            Explore Arasan
            <ChevronDown className="h-3.5 w-3.5 text-[#C6A66B]" />
          </button>

          {!usingDedicatedMobileVideo && (
            <a
              href={BRAND.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View Google reviews for ARASAN Gold and Silver Buying Company"
              className={`hidden md:inline-flex items-center gap-2.5 rounded-full border border-[#E4D0A3]/75 bg-gradient-to-r from-[#C6A66B] via-[#E4D0A3] to-[#C6A66B] px-5 py-2.5 text-[13.5px] font-bold tracking-[0.01em] text-[#050505] shadow-[0_10px_30px_rgba(198,166,107,0.38)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4D0A3] ${
                !isFinalReveal && !autoplayBlocked ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white shadow-xs">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.87-3c-1.07.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.25v3.1A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.25 14.27A7.22 7.22 0 0 1 4.88 12c0-.79.14-1.56.37-2.27v-3.1H1.25A12 12 0 0 0 0 12c0 1.94.46 3.77 1.25 5.37l4-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.76c1.76 0 3.35.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.25 6.63l4 3.1C6.2 6.88 8.86 4.76 12 4.76z"
                  />
                </svg>
              </span>
              <span className="whitespace-nowrap">Highly Google Rated Company</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#050505]" />
            </a>
          )}

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute brand film' : 'Mute brand film'}
            className={`${
              usingDedicatedMobileVideo
                ? 'liquid-glass-dark'
                : 'border border-white/15 bg-[#111113]/85 shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
            } inline-flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition-colors hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
              !isFinalReveal && !autoplayBlocked ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </section>

      {/* Mobile-only Continuous Floating Liquid-Glass Cinema Player (unchanged for mobile < 768px) */}
      {usingDedicatedMobileVideo && (
        <AnimatePresence>
          {showFloatingPlayer && (
            <motion.aside
              key="floating-cinema"
              aria-label="Continuous ARASAN brand film player"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 w-[112px] sm:w-[140px] overflow-hidden rounded-2xl border border-[#C6A66B]/30 bg-[#050505]/95 shadow-[0_18px_48px_rgba(0,0,0,0.48)] backdrop-blur-xl"
            >
              <div className="relative w-full bg-[#050505] aspect-[9/16]">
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
      )}
    </>
  );
});

