import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check } from 'lucide-react';
import { SILVER_CATEGORIES, type BuyingCategory, type ServiceType } from '../data/arasanData';

gsap.registerPlugin(ScrollTrigger);

interface SilverBuyingSectionProps {
  selectedCategoryId: string | null;
  onSelectCategory: (category: BuyingCategory) => void;
  onEnquireSilver: (serviceType: ServiceType, prefillMessage?: string) => void;
}

export function SilverBuyingSection({
  selectedCategoryId,
  onSelectCategory,
  onEnquireSilver,
}: SilverBuyingSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.silver-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.85,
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

  const activeCategory =
    SILVER_CATEGORIES.find((item) => item.id === selectedCategoryId) || null;

  return (
    <section
      id="silver-selling"
      ref={sectionRef}
      data-nav-theme="light"
      className="bg-white text-[#1D1D1F] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="max-w-[680px]">
          <p className="silver-reveal text-[12px] font-semibold tracking-[0.16em] text-[#6E6E73]">
            Silver Selling
          </p>
          <h2 className="silver-reveal mt-4 text-[38px] sm:text-[52px] lg:text-[62px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#1D1D1F]">
            Silver Deserves
            <br />
            Genuine Value.
          </h2>
          <p className="silver-reveal mt-5 text-[17px] sm:text-[19px] leading-[1.6] text-[#6E6E73]">
            Professional evaluation and transparent service for your silver ornaments, utensils, and
            coins.
          </p>
        </div>

        {/* 3-Column Clean White Silver Showcase */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12">
          {SILVER_CATEGORIES.map((category, index) => {
            const isSelected = selectedCategoryId === category.id;
            const imageFailed = failedImages[category.id];

            return (
              <article key={category.id} className="silver-reveal group">
                <button
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  aria-pressed={isSelected}
                  className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] focus-visible:ring-offset-4 rounded-2xl"
                >
                  <div
                    className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F5F5F7] transition-all duration-300 ${
                      isSelected
                        ? 'ring-2 ring-[#1D1D1F] ring-offset-2'
                        : 'ring-1 ring-black/[0.06]'
                    }`}
                  >
                    {!imageFailed ? (
                      <img
                        src={category.image}
                        alt={category.alt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [category.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#F5F5F7] p-8 text-center">
                        <span className="font-serif text-3xl text-[#6E6E73]">
                          0{index + 1}
                        </span>
                        <span className="mt-2 text-base font-medium text-[#1D1D1F]">
                          {category.title}
                        </span>
                      </div>
                    )}

                    {isSelected && (
                      <div className="liquid-glass-light-pill absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[#1D1D1F]">
                        <Check className="h-3.5 w-3.5 text-[#1D1D1F]" />
                        Selected
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-[12px] font-medium text-[#6E6E73] tabular-nums">
                          0{index + 1}
                        </span>
                        <h3 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F] transition-colors group-hover:text-[#A9874F]">
                          {category.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[#6E6E73]">
                        {category.subtitle}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#1D1D1F]/12 text-[#1D1D1F] transition-all duration-200 group-hover:border-[#1D1D1F] group-hover:bg-[#1D1D1F] group-hover:text-white"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        <div className="silver-reveal mt-14 sm:mt-16 pt-10 border-t border-[#EDEDEF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <p className="text-[15px] text-[#6E6E73]">
            {activeCategory ? (
              <>
                Selected for enquiry:{' '}
                <span className="font-semibold text-[#1D1D1F]">{activeCategory.title}</span>
              </>
            ) : (
              'Precision weighing and clear, transparent valuation for silver ornaments, utensils, and coins.'
            )}
          </p>

          <button
            type="button"
            onClick={() =>
              onEnquireSilver('Silver Selling', activeCategory?.enquiryPrompt)
            }
            className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[#1D1D1F] bg-white px-7 py-3.5 text-[14px] font-medium text-[#1D1D1F] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#1D1D1F] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] focus-visible:ring-offset-2"
          >
            {activeCategory
              ? `Enquire About Selling ${activeCategory.title}`
              : 'Enquire About Silver Selling'}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
