import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BRAND } from '../data/arasanData';

interface ContactSectionProps {
  onEnquireClick: () => void;
}

export function ContactSection({ onEnquireClick }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${BRAND.name}\n${BRAND.fullAddress}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback copy for restricted iframe clipboard permissions
      const textarea = document.createElement('textarea');
      textarea.value = `${BRAND.name}\n${BRAND.fullAddress}`;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2600);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <section
      id="contact"
      data-nav-theme="light"
      className="bg-white text-[#1D1D1F] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="max-w-[700px]">
          <p className="text-[12px] font-semibold tracking-[0.16em] text-[#A9874F]">
            Contact Arasan
          </p>
          <h2 className="mt-4 text-[38px] sm:text-[52px] lg:text-[62px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#1D1D1F]">
            We&apos;re Here to Help.
          </h2>
          <p className="mt-5 text-[17px] sm:text-[19px] leading-[1.6] text-[#6E6E73]">
            Visit our Peelamedu office in Coimbatore or call our team directly for your gold and
            silver selling enquiry.
          </p>
        </div>

        {/* Hairline architectural contact layout */}
        <div className="mt-16 sm:mt-20 pt-12 border-t border-[#EDEDEF] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14">
          {/* Office Address */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] text-[#6E6E73]">
              <MapPin className="h-4 w-4 text-[#A9874F]" />
              Office Address
            </div>

            <div className="mt-5 flex items-center gap-3.5">
              <img
                src={BRAND.emblemSrc}
                alt="ARASAN Gold crown emblem"
                className="h-11 w-11 rounded-xl border border-[#C6A66B]/30 object-cover shrink-0 shadow-xs"
              />
              <div>
                <p className="text-[17px] font-semibold tracking-[-0.01em] text-[#1D1D1F]">
                  {BRAND.name}
                </p>
                <p
                  lang="ta"
                  className="mt-0.5 text-[14px] text-[#6E6E73]"
                  style={{ fontFamily: 'var(--font-tamil)' }}
                >
                  {BRAND.tamilName}
                </p>
              </div>
            </div>

            <address className="mt-6 md:hidden not-italic text-[19px] sm:text-[21px] font-normal leading-[1.6] tracking-[-0.01em] text-[#1D1D1F] break-words">
              {BRAND.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>

            <address className="mt-6 hidden md:block not-italic md:text-[22px] lg:text-[24px] font-normal leading-[1.58] tracking-[-0.015em] text-[#1D1D1F] break-words">
              No. 148, 2nd Floor, Salem Complex, Hope College Bus Stop, Peelamedu, Coimbatore –
              641004.
            </address>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={BRAND.mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-2.5 text-[13.5px] font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#323236] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] focus-visible:ring-offset-2"
              >
                Get Directions
                <ArrowUpRight className="h-4 w-4 text-[#E4D0A3]" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-2 rounded-full border border-[#1D1D1F]/16 bg-white px-5 py-2.5 text-[13.5px] font-medium text-[#1D1D1F] whitespace-nowrap shrink-0 transition-colors hover:border-[#1D1D1F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] focus-visible:ring-offset-2"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#A9874F]" />
                    Address Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#6E6E73]" />
                    Copy Address
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Direct Phone Numbers */}
          <div className="lg:col-span-4 lg:border-l lg:border-[#EDEDEF] lg:pl-12">
            <div className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] text-[#6E6E73]">
              <Phone className="h-4 w-4 text-[#A9874F]" />
              Phone Numbers
            </div>

            <div className="mt-6 flex flex-col gap-4">
              {BRAND.phones.map((phone) => (
                <a
                  key={phone.href}
                  href={phone.href}
                  className="group flex items-center justify-between rounded-2xl border border-[#EDEDEF] bg-[#F5F5F7]/65 px-5 py-4 transition-all duration-200 hover:border-[#C6A66B]/60 hover:bg-[#F5F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                >
                  <span className="text-[18px] font-semibold tracking-[-0.01em] text-[#1D1D1F] tabular-nums">
                    {phone.display}
                  </span>
                  <span className="text-[12.5px] font-medium text-[#A9874F] group-hover:translate-x-0.5 transition-transform">
                    Call
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3.5">
              <a
                href={BRAND.whatsapp.directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#1D1D1F] transition-colors hover:text-[#A9874F] w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-sm"
              >
                <MessageCircle className="h-4 w-4 text-[#A9874F]" />
                WhatsApp {BRAND.whatsapp.display}
              </a>

              <button
                type="button"
                onClick={onEnquireClick}
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#1D1D1F] transition-colors hover:text-[#A9874F] cursor-pointer w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-sm"
              >
                Submit an Online Enquiry
                <ArrowUpRight className="h-4 w-4 text-[#A9874F]" />
              </button>
            </div>
          </div>

          {/* Business Registration */}
          <div className="lg:col-span-3 lg:border-l lg:border-[#EDEDEF] lg:pl-12">
            <div className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] text-[#6E6E73]">
              <ShieldCheck className="h-4 w-4 text-[#A9874F]" />
              Registration
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-[12px] text-[#6E6E73]">Legal Name</p>
                <p className="mt-1 text-[13.5px] font-semibold leading-[1.45] text-[#1D1D1F]">
                  {BRAND.legalName}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[#6E6E73]">Trade Name</p>
                <p className="mt-1 text-[13.5px] font-semibold leading-[1.45] text-[#1D1D1F]">
                  {BRAND.tradeName}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[#6E6E73]">GSTIN</p>
                <p className="mt-1 font-mono text-[15.5px] font-semibold tracking-wide text-[#1D1D1F] tabular-nums">
                  {BRAND.gstin}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
