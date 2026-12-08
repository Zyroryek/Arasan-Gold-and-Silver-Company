import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STEPS } from '../data/arasanData';

gsap.registerPlugin(ScrollTrigger);

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.process-step', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.process-grid',
          start: 'top 78%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="our-process"
      ref={sectionRef}
      data-nav-theme="light"
      className="bg-white text-[#1D1D1F] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="max-w-[700px]">
          <p className="text-[12px] font-semibold tracking-[0.16em] text-[#A9874F]">
            How Our Service Works
          </p>
          <h2 className="mt-4 text-[38px] sm:text-[52px] lg:text-[62px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#1D1D1F]">
            Simple. Transparent.
            <br />
            Four Clear Steps.
          </h2>
        </div>

        <div className="process-grid mt-16 sm:mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.number}
              className="process-step pt-8 border-t border-[#1D1D1F]/12 flex flex-col"
            >
              <span className="font-serif text-[52px] sm:text-[60px] font-normal leading-none tracking-[-0.02em] text-[#C6A66B] tabular-nums">
                {step.number}
              </span>
              <h3 className="mt-6 text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                {step.title}
              </h3>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-[#6E6E73]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
