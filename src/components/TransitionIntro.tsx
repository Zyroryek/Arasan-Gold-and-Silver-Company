import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { BRAND } from '../data/arasanData';

gsap.registerPlugin(ScrollTrigger);

interface TransitionIntroProps {
  onExploreServices: () => void;
  onEnquireClick: () => void;
}

export function TransitionIntro({
  onExploreServices,
  onEnquireClick,
}: TransitionIntroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.intro-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 78%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="intro-statement"
      ref={sectionRef}
      data-nav-theme="light"
      className="relative bg-white text-[#1D1D1F]"
    >
      {/* Seamless architectural transition band from obsidian video hero into pure white */}
      <div
        aria-hidden="true"
        className="h-20 sm:h-28 w-full"
        style={{
          background:
            'linear-gradient(180deg, #050505 0%, #1c1c1e 28%, #8e8e93 64%, #ffffff 100%)',
        }}
      />

      <div className="mx-auto max-w-[1200px] px-6 sm:px-10 pt-16 pb-24 sm:pt-24 sm:pb-32 lg:pt-28 lg:pb-36">
        <div className="max-w-[920px]">
          <div className="intro-reveal flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="text-[12px] font-medium tracking-[0.18em] text-[#A9874F]">
              {BRAND.name}
            </p>

            <a
              href={BRAND.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Read Google reviews for ARASAN Gold and Silver Buying Company"
              className="group inline-flex items-center gap-2.5 rounded-full border border-[#C6A66B] bg-gradient-to-r from-[#FDF6E7] via-[#F7E9C8] to-[#FDF6E7] px-4 sm:px-5 py-2 text-[14px] sm:text-[15px] font-bold tracking-[-0.01em] text-[#1D1D1F] shadow-[0_4px_18px_rgba(198,166,107,0.28)] transition-all duration-200 hover:border-[#A9874F] hover:shadow-[0_6px_22px_rgba(198,166,107,0.4)] hover:scale-[1.015] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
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
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8F6F38] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <h1 className="intro-reveal mt-5 text-[42px] sm:text-[62px] lg:text-[78px] font-semibold leading-[1.03] tracking-[-0.035em] text-[#1D1D1F]">
            A Better Way to Value Gold.
          </h1>

          <p className="intro-reveal mt-7 max-w-[660px] text-[18px] sm:text-[21px] font-normal leading-[1.55] text-[#6E6E73]">
            Professional gold and silver selling with transparent evaluation, precision and genuine
            value.
          </p>

          <p
            lang="ta"
            className="intro-reveal mt-5 text-[14px] sm:text-[15px] font-normal text-[#6E6E73]/90"
            style={{ fontFamily: 'var(--font-tamil)' }}
          >
            {BRAND.tamilName} · Peelamedu, Coimbatore
          </p>

          <div className="intro-reveal mt-10 flex flex-wrap items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={onExploreServices}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#1D1D1F] px-7 py-3.5 text-[14px] font-medium text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#323236] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] focus-visible:ring-offset-2"
            >
              Explore Our Services
              <ArrowDownRight className="h-4 w-4 text-[#E4D0A3]" />
            </button>

            <button
              type="button"
              onClick={onEnquireClick}
              className="inline-flex items-center gap-2 px-3 py-3 text-[14px] font-medium text-[#1D1D1F] whitespace-nowrap shrink-0 transition-colors hover:text-[#A9874F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-md"
            >
              Enquire Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="h-px w-full bg-[#EDEDEF]" />
      </div>
    </section>
  );
}
