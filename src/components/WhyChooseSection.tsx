import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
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
import { TRUST_QUALITIES, type TrustQuality } from '../data/arasanData';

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
