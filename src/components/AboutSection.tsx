import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND } from '../data/arasanData';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [yearsCount, setYearsCount] = useState<number>(BRAND.experienceYears);
  const [customersCount, setCustomersCount] = useState<number>(BRAND.satisfiedCustomers);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setYearsCount(BRAND.experienceYears);
      setCustomersCount(BRAND.satisfiedCustomers);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 76%',
          once: true,
        },
      });

      const counters = { years: 0, customers: 0 };
      gsap.to(counters, {
        years: BRAND.experienceYears,
        customers: BRAND.satisfiedCustomers,
        duration: 1.4,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.about-stats-row',
          start: 'top 84%',
          once: true,
        },
        onUpdate: () => {
          setYearsCount(Math.round(counters.years));
          setCustomersCount(Math.round(counters.customers / 100) * 100);
        },
        onComplete: () => {
          setYearsCount(BRAND.experienceYears);
          setCustomersCount(BRAND.satisfiedCustomers);
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      data-nav-theme="light"
      className="bg-white text-[#1D1D1F] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Editorial heading column */}
          <div className="lg:col-span-6">
            <p className="about-reveal text-[12px] font-semibold tracking-[0.16em] text-[#A9874F]">
              About Arasan
            </p>
            <h2 className="about-reveal mt-4 text-[38px] sm:text-[52px] lg:text-[62px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#1D1D1F]">
              Built on Trust.
              <br />
              Driven by Experience.
            </h2>
          </div>

          {/* Supporting narrative column */}
          <div className="lg:col-span-6 lg:pt-8">
            <p className="about-reveal text-[17px] sm:text-[19px] leading-[1.68] text-[#1D1D1F]/88">
              {BRAND.tradeName} is committed to professional gold and silver selling services,
              transparent evaluation and genuine value.
            </p>
            <p className="about-reveal mt-6 text-[16px] sm:text-[18px] leading-[1.7] text-[#6E6E73]">
              With 15 years of experience and a strong focus on customer satisfaction, Arasan aims
              to make every interaction reliable, clear and straightforward.
            </p>

            <div className="about-reveal mt-8 space-y-2 text-[13px] text-[#6E6E73] tabular-nums">
              <p className="text-[#1D1D1F]/80">
                Legal Name: <span className="font-medium text-[#1D1D1F]">{BRAND.legalName}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span>State-Registered Company</span>
                <span aria-hidden="true" className="text-[#C6A66B]">
                  ·
                </span>
                <span>GSTIN {BRAND.gstin}</span>
                <span aria-hidden="true" className="text-[#C6A66B]">
                  ·
                </span>
                <span>Coimbatore</span>
              </div>
            </div>
          </div>
        </div>

        {/* Spacious hairline-separated statistics row (no bulky boxes) */}
        <div className="about-stats-row mt-20 sm:mt-24 pt-14 sm:pt-16 border-t border-[#EDEDEF] grid grid-cols-1 sm:grid-cols-2 gap-12 sm:gap-16">
          <div className="about-reveal">
            <div className="font-serif text-[64px] sm:text-[82px] lg:text-[92px] font-medium leading-none tracking-[-0.03em] text-[#1D1D1F] tabular-nums">
              {yearsCount}
              <span className="text-[#A9874F]">+</span>
            </div>
            <p className="mt-4 text-[13px] font-semibold tracking-[0.14em] text-[#6E6E73]">
              Years of Experience
            </p>
            <p className="mt-2 max-w-sm text-[15px] leading-[1.6] text-[#6E6E73]">
              Dedicated precious-metal selling expertise rooted in precision and transparency.
            </p>
          </div>

          <div className="about-reveal sm:border-l sm:border-[#EDEDEF] sm:pl-14 lg:pl-16">
            <div className="font-serif text-[64px] sm:text-[82px] lg:text-[92px] font-medium leading-none tracking-[-0.03em] text-[#1D1D1F] tabular-nums">
              {customersCount.toLocaleString('en-IN')}
              <span className="text-[#A9874F]">+</span>
            </div>
            <p className="mt-4 text-[13px] font-semibold tracking-[0.14em] text-[#6E6E73]">
              Satisfied Customers
            </p>
            <p className="mt-2 max-w-sm text-[15px] leading-[1.6] text-[#6E6E73]">
              Families and individuals across Coimbatore who chose clear, dependable evaluation.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
