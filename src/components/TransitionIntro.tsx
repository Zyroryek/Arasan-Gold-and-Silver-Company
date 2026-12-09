import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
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
          <p className="intro-reveal text-[12px] font-medium tracking-[0.18em] text-[#A9874F]">
            {BRAND.name}
          </p>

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
