import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Phone, X } from 'lucide-react';
import { BRAND, NAV_LINKS } from '../data/arasanData';

interface NavbarProps {
  isFinalRevealActive: boolean;
}

const PRIMARY_NAV_LINKS = NAV_LINKS.filter((link) => link.href !== '#contact');
const CONTACT_NAV_LINK =
  NAV_LINKS.find((link) => link.href === '#contact') || {
    label: 'Contact us',
    href: '#contact',
  };

export const Navbar = memo(function Navbar({ isFinalRevealActive }: NavbarProps) {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [isAtTopHero, setIsAtTopHero] = useState(true);
  const [isNearTop, setIsNearTop] = useState(true);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('#home');
  const [surfaceTone, setSurfaceTone] = useState<'dark' | 'light'>('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScrollState = () => {
      rafId = null;
      const y = window.scrollY;

      const nextAtTopHero = y < 48;
      const nextNearTop = y < 120;
      const nextShowProgress = y > 140;

      setIsAtTopHero((prev) => (prev === nextAtTopHero ? prev : nextAtTopHero));
      setIsNearTop((prev) => (prev === nextNearTop ? prev : nextNearTop));
      setShowProgressBar((prev) => (prev === nextShowProgress ? prev : nextShowProgress));

      if (progressBarRef.current) {
        const docHeight =
          document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      const probeY = 96;
      const themedSections = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
      let detectedTone: 'dark' | 'light' = 'dark';
      themedSections.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          const theme = el.getAttribute('data-nav-theme');
          if (theme === 'light' || theme === 'dark') {
            detectedTone = theme;
          }
        }
      });
      setSurfaceTone((prev) => (prev === detectedTone ? prev : detectedTone));

      const sectionIds = NAV_LINKS.map((l) => l.href.slice(1));
      let current = '#home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            current = `#${id}`;
          }
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isDarkSurface = isAtTopHero || surfaceTone === 'dark';
  const hideForFinalReveal = isFinalRevealActive && isNearTop && !mobileMenuOpen;

  // Desktop avoids GPU backdrop-blur readback over the playing top hero video; mobile (< 768px) stays unchanged
  const glassClass = isAtTopHero
    ? 'liquid-glass-hero-idle md:backdrop-blur-none md:bg-[#0B0B0D]/78 text-white'
    : surfaceTone === 'light'
      ? 'liquid-glass-light-pill text-[#1D1D1F]'
      : 'liquid-glass-dark text-white';

  const handleNavLinkClick = (href: string) => {
    setMobileMenuOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isContactActive = activeSection === CONTACT_NAV_LINK.href;

  return (
    <>
      {/* Subtle scroll progress hairline */}
      <div
        aria-hidden="true"
        className={`fixed top-0 left-0 right-0 z-50 h-[2px] pointer-events-none transition-opacity duration-500 ${
          showProgressBar ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          ref={progressBarRef}
          className="h-full bg-[#C6A66B] origin-left"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <header
        className={`fixed top-3 sm:top-4 left-0 right-0 z-40 px-3 sm:px-6 transition-all duration-700 ease-out ${
          hideForFinalReveal
            ? 'opacity-0 -translate-y-2 pointer-events-none'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <div
          className={`mx-auto flex h-[60px] sm:h-[66px] lg:h-[72px] max-w-[1260px] lg:max-w-[1340px] items-center justify-between gap-3 lg:gap-7 rounded-full px-4 sm:px-7 lg:px-8 transition-all duration-500 ${glassClass}`}
        >
          {/* Zone 1: Official emblem + prominent bold ARASAN wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavLinkClick('#home');
            }}
            className="inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-sm"
            aria-label={BRAND.name}
          >
            <img
              src={BRAND.emblemSrc}
              alt=""
              aria-hidden="true"
              className="h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 rounded-lg border border-[#C6A66B]/35 object-cover shrink-0"
            />
            <span className="font-logo text-[22px] sm:text-[26px] lg:text-[30px] font-extrabold leading-none tracking-[0.14em] sm:tracking-[0.18em]">
              {BRAND.shortName}
            </span>
          </a>

          {/* Zone 2: Enlarged, clean desktop navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8 text-[16px] xl:text-[16.5px] font-normal"
          >
            {PRIMARY_NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavLinkClick(link.href);
                  }}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-sm ${
                    isDarkSurface
                      ? isActive
                        ? 'text-white font-medium'
                        : 'text-white/80 hover:text-white'
                      : isActive
                        ? 'text-[#1D1D1F] font-medium'
                        : 'text-[#4A4A4F] hover:text-[#1D1D1F]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C6A66B] rounded-full"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Contact us grouped directly beside clickable 99448 89242 (Desktop) + Compact Mobile Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Desktop grouped Contact us | 99448 89242 */}
            <div
              className={`hidden lg:inline-flex items-center gap-4 rounded-full px-5 py-2 transition-colors ${
                isDarkSurface
                  ? 'border border-white/15 bg-white/[0.06]'
                  : 'border border-black/[0.08] bg-black/[0.03]'
              }`}
            >
              <a
                href={CONTACT_NAV_LINK.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavLinkClick(CONTACT_NAV_LINK.href);
                }}
                className={`relative py-0.5 text-[16px] xl:text-[16.5px] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-sm ${
                  isDarkSurface
                    ? isContactActive
                      ? 'text-white font-medium'
                      : 'text-white/88 hover:text-white'
                    : isContactActive
                      ? 'text-[#1D1D1F] font-medium'
                      : 'text-[#1D1D1F]/85 hover:text-[#1D1D1F]'
                }`}
              >
                {CONTACT_NAV_LINK.label}
                {isContactActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C6A66B] rounded-full"
                  />
                )}
              </a>

              <span
                aria-hidden="true"
                className={`h-4 w-px shrink-0 ${isDarkSurface ? 'bg-white/25' : 'bg-[#1D1D1F]/20'}`}
              />

              <a
                href="tel:+919944889242"
                aria-label="Call ARASAN on 99448 89242"
                className={`inline-flex items-center gap-1.5 text-[16px] xl:text-[16.5px] font-medium tabular-nums whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-sm ${
                  isDarkSurface
                    ? 'text-[#E4D0A3] hover:text-white'
                    : 'text-[#1D1D1F] hover:text-[#A9874F]'
                }`}
              >
                <Phone className="h-4 w-4 shrink-0 text-[#C6A66B]" />
                99448 89242
              </a>
            </div>

            {/* Mobile top-bar quick call pill (clean, overflow-safe on 360px screens) */}
            <a
              href="tel:+919944889242"
              aria-label="Call ARASAN on 99448 89242"
              className={`lg:hidden inline-flex items-center justify-center gap-1.5 rounded-full px-3 sm:px-4 py-1.5 text-[13px] sm:text-[14px] font-medium tabular-nums whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
                isDarkSurface
                  ? 'bg-white/95 text-[#050505] hover:bg-[#E4D0A3]'
                  : 'bg-[#1D1D1F] text-white hover:bg-[#323236]'
              }`}
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#A9874F]" />
              99448 89242
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className={`lg:hidden inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
                isDarkSurface
                  ? 'text-white hover:bg-white/10'
                  : 'text-[#1D1D1F] hover:bg-black/5'
              }`}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Liquid Glass Navigation Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-30 bg-black/45 backdrop-blur-md lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="mx-4 mt-[82px] rounded-3xl liquid-glass-dark p-6 text-white"
            >
              <div className="flex flex-col divide-y divide-white/10">
                {PRIMARY_NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavLinkClick(link.href);
                    }}
                    className={`py-3.5 text-[17px] font-normal transition-colors ${
                      activeSection === link.href ? 'text-[#E4D0A3] font-medium' : 'text-white/90'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}

                {/* Grouped Contact us + clickable 99448 89242 */}
                <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={CONTACT_NAV_LINK.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavLinkClick(CONTACT_NAV_LINK.href);
                    }}
                    className={`text-[17px] transition-colors ${
                      isContactActive ? 'text-[#E4D0A3] font-medium' : 'text-white/90'
                    }`}
                  >
                    {CONTACT_NAV_LINK.label}
                  </a>

                  <a
                    href="tel:+919944889242"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Call ARASAN on 99448 89242"
                    className="inline-flex items-center gap-2 rounded-full bg-[#C6A66B] px-4 py-2 text-[14.5px] font-semibold tabular-nums text-[#050505] transition-colors hover:bg-[#E4D0A3]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    99448 89242
                  </a>
                </div>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});

