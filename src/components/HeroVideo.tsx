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
import {
  FINAL_REVEAL_CLEAR_TIME,
  HERO_STORY_CUES,
  type HeroStoryCue,
} from '../data/arasanData';

interface HeroVideoProps {
  onFinalRevealChange: (isFinalReveal: boolean) => void;
}

const VIDEO_SRC_4K = '/videos/arasan-brand-film-4k.mp4';
const VIDEO_SRC_HD = '/videos/arasan-brand-film.mp4';
const POSTER_SRC_4K = '/videos/arasan-poster-4k.jpg';

export function HeroVideo({ onFinalRevealChange }: HeroVideoProps) {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const miniVideoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const [activeCue, setActiveCue] = useState<HeroStoryCue | null>(null);
  const [isFinalReveal, setIsFinalReveal] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [miniDismissed, setMiniDismissed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const showFloatingPlayer = scrolledPastHero && !miniDismissed && !autoplayBlocked;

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

  // Track when user scrolls down past the hero so the continuous cinema dock glides in
  useEffect(() => {
    const onScroll = () => {
      const threshold = Math.max(420, window.innerHeight * 0.68);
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

  const syncStoryState = useCallback((currentTime: number) => {
    const inFinalReveal = currentTime >= FINAL_REVEAL_CLEAR_TIME;
    setIsFinalReveal(inFinalReveal);

    if (inFinalReveal) {
      setActiveCue(null);
      return;
    }

    const matched =
      HERO_STORY_CUES.find((cue) => currentTime >= cue.start && currentTime <= cue.end) || null;
    setActiveCue((prev) => (prev?.id === matched?.id ? prev : matched));
  }, []);

  // Keep the 4K hero film playing continuously across loops & scroll positions
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    const ensurePlaying = async () => {
      try {
        video.loop = true;
        if (video.paused) {
          await video.play();
        }
        setAutoplayBlocked(false);
      } catch {
        setAutoplayBlocked(true);
      }
    };

    ensurePlaying();

    // Resume automatically if the browser paused an off-screen video on scroll or tab switch
    const handleVisibilityOrScrollKeepAlive = () => {
      if (document.visibilityState === 'visible' && video.paused && !autoplayBlocked) {
        video.play().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrScrollKeepAlive);

    const tick = () => {
      if (video && !video.paused) {
        syncStoryState(video.currentTime);
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrScrollKeepAlive);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [autoplayBlocked, syncStoryState]);

  // Synchronize the continuous floating cinema player with the hero timeline when docked
  useEffect(() => {
    const heroVideo = heroVideoRef.current;
    const miniVideo = miniVideoRef.current;

    if (heroVideo) {
      // Only one video outputs sound at a time to avoid echo
      heroVideo.muted = showFloatingPlayer ? true : isMuted;
    }

    if (!showFloatingPlayer || !miniVideo) return;

    const startMini = async () => {
      try {
        if (heroVideo && Number.isFinite(heroVideo.currentTime)) {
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
  }, [showFloatingPlayer, isMuted]);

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

  // Render cue text with subtle champagne-gold emphasis on the final phrase
  const renderHeadline = (cue: HeroStoryCue) => {
    if (!cue.accentWord || !cue.headline.endsWith(cue.accentWord)) {
      return cue.headline;
    }
    const lead = cue.headline.slice(0, cue.headline.length - cue.accentWord.length);
    return (
      <>
        <span>{lead}</span>
        <span className="text-[#E4D0A3] font-serif italic font-normal tracking-normal">
          {cue.accentWord}
        </span>
      </>
    );
  };

  return (
    <>
      <section
        id="home"
        data-nav-theme="dark"
        aria-label="ARASAN Gold & Silver Buying Company Brand Film"
        className="relative h-[100svh] min-h-[580px] w-full overflow-hidden bg-[#050505]"
      >
        {/* 4K UHD (3840x2160, 24 FPS, continuous loop) mastered from the original uploaded ARASAN brand film */}
        <video
          ref={heroVideoRef}
          poster={POSTER_SRC_4K}
          autoPlay
          loop
          muted={showFloatingPlayer ? true : isMuted}
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          onTimeUpdate={(e) => syncStoryState(e.currentTarget.currentTime)}
          onPause={(e) => {
            // Prevent silent scroll-induced pauses while the page is visible
            if (document.visibilityState === 'visible' && !autoplayBlocked) {
              e.currentTarget.play().catch(() => {});
            }
          }}
          className={`h-full w-full object-cover object-center transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-95'
          }`}
        >
          <source src={VIDEO_SRC_4K} type="video/mp4" />
          <source src={VIDEO_SRC_HD} type="video/mp4" />
        </video>

        {/* Restrained left-side scrim ONLY when a left-aligned story cue is active.
            Clears completely to opacity-0 before the final ARASAN reveal so the logo & necklace stay 100% pure. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            activeCue && !isFinalReveal ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background:
              'linear-gradient(90deg, rgba(5,5,5,0.68) 0%, rgba(5,5,5,0.34) 36%, rgba(5,5,5,0) 64%)',
          }}
        />

        {/* Subtle top-edge protection only while nav is visible (disappears before final ARASAN reveal) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 transition-opacity duration-700 ${
            isFinalReveal ? 'opacity-0' : 'opacity-80'
          }`}
          style={{
            background: 'linear-gradient(180deg, rgba(5,5,5,0.48) 0%, rgba(5,5,5,0) 100%)',
          }}
        />

        {/* Scene-timed editorial copy placed strictly in left / upper-left negative space */}
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-12">
          <AnimatePresence mode="wait">
            {activeCue && !isFinalReveal && !autoplayBlocked && (
              <motion.div
                key={activeCue.id}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute left-6 sm:left-10 lg:left-12 max-w-[260px] sm:max-w-[380px] lg:max-w-[440px] ${
                  activeCue.position === 'upper-left'
                    ? 'top-[15%] sm:top-[16%]'
                    : 'top-[38%] sm:top-[42%] -translate-y-1/2'
                }`}
              >
                <p className="text-[30px] sm:text-[42px] lg:text-[52px] font-light leading-[1.08] tracking-[-0.02em] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]">
                  {renderHeadline(activeCue)}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Autoplay blocked fallback (only rendered if browser prevents muted autoplay) */}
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

        {/* Quiet bottom controls during active scenes — both fade out completely BEFORE final ARASAN reveal */}
        <div
          className={`absolute inset-x-0 bottom-6 sm:bottom-8 z-20 mx-auto flex max-w-[1280px] items-center justify-between px-6 sm:px-10 lg:px-12 pointer-events-none transition-opacity duration-500 ${
            !isFinalReveal && !autoplayBlocked ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={handleScrollNext}
            className={`liquid-glass-dark inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12.5px] font-medium text-white/90 transition-colors hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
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

      {/* Continuous Floating Liquid-Glass Cinema Player while exploring the page */}
      <AnimatePresence>
        {showFloatingPlayer && (
          <motion.aside
            key="floating-cinema"
            aria-label="Continuous ARASAN brand film player"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 w-[164px] sm:w-[248px] overflow-hidden rounded-2xl border border-[#C6A66B]/30 bg-[#050505]/90 shadow-[0_18px_48px_rgba(0,0,0,0.48)] backdrop-blur-xl"
          >
            <div className="relative aspect-video w-full bg-[#050505]">
              <video
                ref={miniVideoRef}
                poster={POSTER_SRC_4K}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                preload="auto"
                className="h-full w-full object-cover"
              >
                <source src={VIDEO_SRC_HD} type="video/mp4" />
                <source src={VIDEO_SRC_4K} type="video/mp4" />
              </video>

              {/* Subtle top vignette for clean icon contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/65 to-transparent"
              />

              {/* Compact controls */}
              <div className="absolute top-2 right-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Unmute brand film' : 'Mute brand film'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white/90 backdrop-blur-md transition-colors hover:bg-black/80 hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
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
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white/90 backdrop-blur-md transition-colors hover:bg-black/80 hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setMiniDismissed(true)}
                  aria-label="Minimize brand film preview"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white/90 backdrop-blur-md transition-colors hover:bg-black/80 hover:text-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}

        {/* Discreet single circular button to restore floating film if user minimized it */}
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
