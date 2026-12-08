import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Phone, X } from 'lucide-react';
import { BRAND, NAV_LINKS } from '../data/arasanData';

interface NavbarProps {
  isFinalRevealActive: boolean;
  onEnquireClick: () => void;
}

export function Navbar({ isFinalRevealActive, onEnquireClick }: NavbarProps) {
  const [scrollY, setScrollY] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('#home');
  const [surfaceTone, setSurfaceTone] = useState<'dark' | 'light'>('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrollY(y);

      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);

      // Determine active nav section and surface tone based on viewport center/top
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
      setSurfaceTone(detectedTone);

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
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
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

  const isAtTopHero = scrollY < 48;
  const hideForFinalReveal = isFinalRevealActive && scrollY < 120 && !mobileMenuOpen;

  const glassClass = isAtTopHero
    ? 'liquid-glass-hero-idle text-white'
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

  return (
    <>
      {/* Subtle scroll progress hairline (hidden at top hero to keep film pristine) */}
      <div
        aria-hidden="true"
        className={`fixed top-0 left-0 right-0 z-50 h-[2px] pointer-events-none transition-opacity duration-500 ${
          scrollY > 140 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="h-full bg-[#C6A66B] origin-left transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <header
        className={`fixed top-3 sm:top-4 left-0 right-0 z-40 px-4 sm:px-6 transition-all duration-700 ease-out ${
          hideForFinalReveal
            ? 'opacity-0 -translate-y-2 pointer-events-none'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <div
          className={`mx-auto flex h-[54px] sm:h-[58px] max-w-[1200px] items-center justify-between gap-8 rounded-full px-5 sm:px-7 transition-all duration-500 ${glassClass}`}
        >
          {/* Zone 1: Clean official emblem + single wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavLinkClick('#home');
            }}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-sm"
            aria-label={BRAND.name}
          >
            <img
              src={BRAND.emblemSrc}
              alt=""
              aria-hidden="true"
              className="h-7 w-7 rounded-lg border border-[#C6A66B]/35 object-cover shrink-0"
            />
            <span className="font-serif text-[19px] sm:text-[21px] font-semibold tracking-[0.24em]">
              {BRAND.shortName}
            </span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium"
          >
            {NAV_LINKS.map((link) => {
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
                    isAtTopHero || surfaceTone === 'dark'
                      ? isActive
                        ? 'text-white'
                        : 'text-white/72 hover:text-white'
                      : isActive
                        ? 'text-[#1D1D1F]'
                        : 'text-[#6E6E73] hover:text-[#1D1D1F]'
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

          {/* Zone 3: Primary action + Mobile menu button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEnquireClick();
              }}
              className={`hidden sm:inline-flex items-center justify-center rounded-full px-5 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
                isAtTopHero || surfaceTone === 'dark'
                  ? 'bg-white/95 text-[#050505] hover:bg-[#E4D0A3]'
                  : 'bg-[#1D1D1F] text-white hover:bg-[#323236]'
              }`}
            >
              Enquire Now
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className={`lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] ${
                isAtTopHero || surfaceTone === 'dark'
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
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavLinkClick(link.href);
                    }}
                    className={`py-3.5 text-[16px] font-medium transition-colors ${
                      activeSection === link.href ? 'text-[#E4D0A3]' : 'text-white/85'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onEnquireClick();
                  }}
                  className="w-full rounded-full bg-[#C6A66B] py-3.5 text-center text-[14px] font-semibold text-[#050505] transition-colors hover:bg-[#E4D0A3] cursor-pointer"
                >
                  Enquire Now
                </button>
                <div className="flex items-center justify-center gap-4 pt-2 text-[13px] text-white/75 tabular-nums">
                  <a
                    href={BRAND.phones[0].href}
                    className="inline-flex items-center gap-1.5 hover:text-[#E4D0A3]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#C6A66B]" />
                    {BRAND.phones[0].display}
                  </a>
                </div>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
