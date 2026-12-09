import { BRAND, NAV_LINKS } from '../data/arasanData';

export function Footer() {
  const handleJump = (href: string) => {
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer
      data-nav-theme="light"
      className="bg-[#F5F5F7] text-[#1D1D1F] border-t border-[#EDEDEF]"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <img
                src={BRAND.emblemSrc}
                alt="ARASAN Gold crown emblem"
                className="h-11 w-11 rounded-xl border border-[#C6A66B]/30 object-cover shrink-0 shadow-xs"
              />
              <div>
                <p className="font-logo text-[23px] font-bold leading-none tracking-[0.18em] text-[#1D1D1F]">
                  {BRAND.shortName}
                </p>
                <p className="mt-1.5 text-[11.5px] font-semibold tracking-[0.11em] text-[#1D1D1F]/85">
                  {BRAND.tradeName}
                </p>
              </div>
            </div>
            <p className="mt-2.5 text-[12px] leading-[1.5] text-[#6E6E73]">
              Legal Name: <span className="font-medium text-[#1D1D1F]/85">{BRAND.legalName}</span>
            </p>
            <p
              lang="ta"
              className="mt-1 text-[13.5px] text-[#6E6E73]"
              style={{ fontFamily: 'var(--font-tamil)' }}
            >
              {BRAND.tamilName}
            </p>
            <p className="mt-5 font-serif text-[19px] italic text-[#A9874F]">
              {BRAND.tagline}
            </p>
            <p className="mt-1.5 text-[14px] text-[#6E6E73]">{BRAND.pillars}</p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <p className="text-[12px] font-semibold tracking-[0.14em] text-[#6E6E73]">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#1D1D1F]/85">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleJump(link.href);
                    }}
                    className="transition-colors hover:text-[#A9874F]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#enquiry"
                  onClick={(e) => {
                    e.preventDefault();
                    handleJump('#enquiry');
                  }}
                  className="transition-colors hover:text-[#A9874F]"
                >
                  Enquire Now
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Address Column */}
          <div className="md:col-span-4">
            <p className="text-[12px] font-semibold tracking-[0.14em] text-[#6E6E73]">
              Coimbatore Office
            </p>
            <address className="mt-4 md:hidden not-italic text-[16px] sm:text-[17px] font-normal leading-[1.65] text-[#1D1D1F]/85 break-words">
              {BRAND.fullAddress}
            </address>
            <address className="mt-4 hidden md:block not-italic md:text-[18px] lg:text-[19px] font-normal leading-[1.62] text-[#1D1D1F]/90 break-words">
              No. 148, 2nd Floor, Salem Complex, Hope College Bus Stop, Peelamedu, Coimbatore –
              641004.
            </address>

            <div className="mt-5 flex flex-col gap-1.5 text-[14px] font-medium text-[#1D1D1F] tabular-nums">
              {BRAND.phones.map((phone) => (
                <a
                  key={phone.href}
                  href={phone.href}
                  className="w-fit transition-colors hover:text-[#A9874F]"
                >
                  {phone.display}
                </a>
              ))}
            </div>

            <p className="mt-5 text-[12.5px] text-[#6E6E73] tabular-nums">
              GSTIN: <span className="font-mono text-[#1D1D1F]">{BRAND.gstin}</span>
            </p>
          </div>
        </div>

        <div className="mt-14 pt-7 border-t border-black/[0.07] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[12.5px] text-[#6E6E73]">
          <p>
            &copy; {new Date().getFullYear()} {BRAND.legalName} (Trade Name: {BRAND.tradeName}). All
            rights reserved.
          </p>
          <p>Peelamedu, Coimbatore, Tamil Nadu, India.</p>
        </div>
      </div>
    </footer>
  );
}
