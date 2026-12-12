import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Award,
  Clock,
  Coins,
  Eye,
  Home,
  Scale,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { BRAND, TRUST_QUALITIES, type TrustQuality } from '../data/arasanData';

gsap.registerPlugin(ScrollTrigger);

function QualityIcon({ name }: { name: TrustQuality['icon'] }) {
  const cls = 'h-[19px] w-[19px] text-[#A9874F] stroke-[1.7]';
  switch (name) {
    case 'clock':
      return <Clock className={cls} />;
    case 'users':
      return <Users className={cls} />;
    case 'award':
      return <Award className={cls} />;
    case 'scale':
      return <Scale className={cls} />;
    case 'eye':
      return <Eye className={cls} />;
    case 'coins':
      return <Coins className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'home':
      return <Home className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
  }
}

export function WhyChooseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.trust-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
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
      id="why-arasan"
      ref={sectionRef}
      data-nav-theme="light"
      className="bg-[#F5F5F7] text-[#1D1D1F] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="max-w-[720px]">
            <p className="trust-reveal text-[12px] font-semibold tracking-[0.16em] text-[#A9874F]">
              Why Choose Arasan
            </p>
            <h2 className="trust-reveal mt-4 text-[38px] sm:text-[52px] lg:text-[62px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#1D1D1F]">
              Trust Is More Than a Promise.
            </h2>
            <p className="trust-reveal mt-5 text-[17px] sm:text-[19px] leading-[1.6] text-[#6E6E73]">
              Every customer deserves clarity, professionalism and confidence.
            </p>
          </div>

          {/* Clickable Google Reviews trust indicator (no invented numerical rating or stars) */}
          <a
            href={BRAND.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Read Google reviews for ARASAN Gold and Silver Buying Company"
            className="trust-reveal group inline-flex items-center gap-3 self-start lg:self-end rounded-full border border-[#C6A66B] bg-gradient-to-r from-[#FDF6E7] via-[#F7E9C8] to-[#FDF6E7] px-5 py-2.5 shadow-[0_4px_18px_rgba(198,166,107,0.28)] transition-all duration-200 hover:border-[#A9874F] hover:shadow-[0_6px_22px_rgba(198,166,107,0.4)] hover:scale-[1.015] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
          >
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white shadow-xs">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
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
            <span className="text-[14.5px] md:text-[15.5px] font-bold tracking-[-0.01em] text-[#1D1D1F] whitespace-nowrap">
              Highly Google Rated Company
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8F6F38] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {/* Hairline architectural grid — zero bulky cards */}
        <div className="mt-16 sm:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-black/[0.08]">
          {TRUST_QUALITIES.map((item, idx) => (
            <div
              key={item.id}
              className={`trust-reveal py-8 sm:py-10 border-b border-black/[0.08] ${
                idx % 3 !== 0 ? 'lg:pl-10 lg:border-l lg:border-black/[0.08]' : 'lg:pr-8'
              } ${idx % 3 === 1 ? 'lg:pr-8' : ''} ${
                idx % 2 === 1 ? 'sm:pl-8 lg:pl-10' : 'sm:pr-8'
              }`}
            >
              <div className="flex items-center gap-3">
                <QualityIcon name={item.icon} />
                <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                  {item.title}
                </h3>
              </div>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#6E6E73]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
