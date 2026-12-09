import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Phone } from 'lucide-react';
import { BRAND } from '../data/arasanData';

gsap.registerPlugin(ScrollTrigger);

interface DoorstepSectionProps {
  onEnquireDoorstep: () => void;
}

export function DoorstepSection({ onEnquireDoorstep }: DoorstepSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.doorstep-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 76%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="doorstep"
      ref={sectionRef}
      data-nav-theme="dark"
      className="relative overflow-hidden bg-[#111113] text-white py-28 sm:py-36 lg:py-44"
    >
      {/* Subtle architectural champagne-gold ambient highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 h-[480px] w-[480px] rounded-full opacity-[0.09] blur-[120px]"
        style={{
          background: 'radial-gradient(circle, #C6A66B 0%, rgba(198,166,107,0) 70%)',
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <p className="doorstep-reveal text-[12px] font-semibold tracking-[0.18em] text-[#C6A66B]">
              Doorstep Service
            </p>

            <h2 className="doorstep-reveal mt-5 text-[42px] sm:text-[58px] lg:text-[72px] font-semibold leading-[1.03] tracking-[-0.03em] text-white">
              Convenience
              <br />
              <span className="font-serif italic font-normal text-[#E4D0A3]">
                Comes Closer.
              </span>
            </h2>

            <p className="doorstep-reveal mt-6 max-w-[540px] text-[18px] sm:text-[20px] leading-[1.6] text-white/74">
              Ask our team about doorstep service for your gold and silver selling enquiry.
            </p>

            <div className="doorstep-reveal mt-10 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onEnquireDoorstep}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#C6A66B] px-7 py-3.5 text-[14px] font-semibold text-[#050505] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#E4D0A3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4D0A3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111113]"
              >
                Enquire About Doorstep Service
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href={BRAND.phones[0].href}
                className="inline-flex items-center gap-2 px-3 py-3 text-[14px] font-medium text-white/80 tabular-nums transition-colors hover:text-[#E4D0A3] whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4 text-[#C6A66B]" />
                {BRAND.phones[0].display}
              </a>
            </div>
          </div>

          {/* Minimal architectural gold & glass precision frame */}
          <div className="doorstep-reveal lg:col-span-5">
            <div className="liquid-glass-panel rounded-3xl p-8 sm:p-10">
              <p className="text-[12px] font-medium tracking-[0.16em] text-[#E4D0A3]">
                What to Expect
              </p>
              <div className="mt-6 space-y-6 divide-y divide-white/10">
                <div className="pt-0">
                  <h3 className="text-[16px] font-semibold text-white">
                    Direct Coordination
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-[1.6] text-white/68">
                    Speak directly with our team to check doorstep availability and arrange a
                    suitable visit.
                  </p>
                </div>
                <div className="pt-6">
                  <h3 className="text-[16px] font-semibold text-white">
                    Professional Evaluation
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-[1.6] text-white/68">
                    The same experienced professionals, precision weighing, and transparent
                    approach you receive at our Peelamedu office.
                  </p>
                </div>
                <div className="pt-6">
                  <h3 className="text-[16px] font-semibold text-white">
                    Clear, Unhurried Process
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-[1.6] text-white/68">
                    Every detail explained clearly before you decide to proceed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle gold hairline separator into Deep Black Enquiry section */}
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10 mt-24 sm:mt-32">
        <div className="gold-hairline h-px w-full opacity-40" />
      </div>
    </section>
  );
}
