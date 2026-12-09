import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { BRAND, SERVICE_TYPE_OPTIONS, type ServiceType } from '../data/arasanData';
import {
  submitEnquiry,
  validateEnquiryForm,
  type EnquiryDeliveryStatus,
  type EnquiryValidationErrors,
} from '../services/enquiryService';

interface EnquirySectionProps {
  prefillServiceType: ServiceType;
  prefillMessage: string;
  prefillVersion: number;
}

export function EnquirySection({
  prefillServiceType,
  prefillMessage,
  prefillVersion,
}: EnquirySectionProps) {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>(prefillServiceType);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<EnquiryValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState<{
    referenceId: string;
    submittedAt: string;
    serviceType: ServiceType;
    delivery?: EnquiryDeliveryStatus;
  } | null>(null);

  const formOpenedAtRef = useRef<number>(Date.now());
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Sync external CTA selections (Gold Buying / Silver Buying / Doorstep Service)
  useEffect(() => {
    if (prefillVersion === 0) return;
    setServiceType(prefillServiceType);
    if (prefillMessage) {
      setMessage(prefillMessage);
    }
    setSuccessReceipt(null);
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, serviceType: undefined }));
  }, [prefillServiceType, prefillMessage, prefillVersion]);

  // Close glass dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [dropdownOpen]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);

    const payload = {
      fullName: fullName.trim(),
      mobileNumber: mobileNumber.trim(),
      serviceType,
      message: message.trim(),
      website: honeypot,
      elapsedMs: Date.now() - formOpenedAtRef.current,
    };

    const validation = validateEnquiryForm(payload);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      setSubmitError('Please review the highlighted fields before submitting.');
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const result = await submitEnquiry(payload);
    setIsSubmitting(false);

    if (!result.ok || !result.referenceId) {
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      setSubmitError(
        result.error ||
          'We could not send your enquiry right now. Please call us directly.'
      );
      return;
    }

    setSuccessReceipt({
      referenceId: result.referenceId,
      submittedAt: result.submittedAt || new Date().toISOString(),
      serviceType,
      delivery: result.delivery,
    });
    setFullName('');
    setMobileNumber('');
    setMessage('');
    setHoneypot('');
    formOpenedAtRef.current = Date.now();
  };

  const handleReset = () => {
    setSuccessReceipt(null);
    setSubmitError(null);
    setFieldErrors({});
    formOpenedAtRef.current = Date.now();
    window.setTimeout(() => nameInputRef.current?.focus(), 60);
  };

  return (
    <section
      id="enquiry"
      data-nav-theme="dark"
      className="relative bg-[#050505] text-white py-24 sm:py-32 lg:py-40"
    >
      {/* Subtle architectural warm reflection behind glass panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 h-[360px] w-[620px] max-w-[90vw] rounded-full opacity-[0.07] blur-[120px]"
        style={{
          background: 'radial-gradient(circle, #C6A66B 0%, rgba(198,166,107,0) 70%)',
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left editorial column */}
          <div className="lg:col-span-5">
            <p className="text-[12px] font-semibold tracking-[0.18em] text-[#C6A66B]">
              Customer Enquiry
            </p>
            <h2 className="mt-4 text-[38px] sm:text-[52px] lg:text-[58px] font-semibold leading-[1.05] tracking-[-0.03em] text-white">
              Let&apos;s Talk About Your Gold.
            </h2>
            <p className="mt-5 text-[17px] sm:text-[18.5px] leading-[1.65] text-white/70">
              Connect with ARASAN for professional gold and silver selling enquiries.
            </p>

            <div className="mt-12 pt-8 border-t border-white/10 space-y-5">
              <p className="text-[12px] font-medium tracking-[0.14em] text-white/50">
                Direct Phone Lines
              </p>
              <div className="flex flex-col gap-3">
                {BRAND.phones.map((phone) => (
                  <a
                    key={phone.href}
                    href={phone.href}
                    className="inline-flex items-center gap-3 text-[16px] font-medium text-white/90 tabular-nums transition-colors hover:text-[#E4D0A3] w-fit"
                  >
                    <Phone className="h-4 w-4 text-[#C6A66B]" />
                    {phone.display}
                  </a>
                ))}
                <a
                  href={BRAND.whatsapp.directUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 text-[15.5px] font-medium text-white/85 transition-colors hover:text-[#E4D0A3] w-fit"
                >
                  <MessageCircle className="h-4 w-4 text-[#C6A66B]" />
                  WhatsApp {BRAND.whatsapp.display}
                </a>
              </div>
              <p className="pt-2 text-[15.5px] sm:text-[16.5px] leading-[1.65] text-white/75 break-words">
                {BRAND.fullAddress}
              </p>
            </div>
          </div>

          {/* Right liquid-glass enquiry panel */}
          <div className="lg:col-span-7">
            <div className="liquid-glass-panel rounded-3xl p-7 sm:p-10 lg:p-11">
              <AnimatePresence mode="wait">
                {successReceipt ? (
                  <motion.div
                    key="receipt"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="py-6"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#C6A66B]/18 border border-[#C6A66B]/40">
                      <CheckCircle2 className="h-6 w-6 text-[#E4D0A3]" />
                    </div>

                    <h3 className="mt-6 text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-white">
                      Enquiry Received
                    </h3>

                    <p className="mt-3 max-w-md text-[15.5px] leading-[1.65] text-white/75">
                      Thank you for contacting {BRAND.tradeName}. Our team has logged your{' '}
                      {successReceipt.serviceType.toLowerCase()} request and will get in touch
                      promptly.
                    </p>

                    <div className="mt-7 rounded-2xl border border-white/12 bg-white/[0.04] p-5 space-y-2.5 text-[14px]">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-white/55">Reference ID</span>
                        <span className="font-mono font-medium text-[#E4D0A3] tabular-nums">
                          {successReceipt.referenceId}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-white/55">Service Type</span>
                        <span className="font-medium text-white">
                          {successReceipt.serviceType}
                        </span>
                      </div>
                      {successReceipt.delivery?.emailSent && (
                        <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/10">
                          <span className="text-white/55">Email Notification</span>
                          <span className="font-medium text-[#E4D0A3]">Delivered to Arasan</span>
                        </div>
                      )}
                      {successReceipt.delivery?.whatsappSent && (
                        <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/10">
                          <span className="text-white/55">WhatsApp Alert</span>
                          <span className="font-medium text-[#E4D0A3]">Delivered to Arasan</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      {successReceipt.delivery?.whatsappUrl && (
                        <a
                          href={successReceipt.delivery.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#C6A66B] px-6 py-3 text-[13.5px] font-semibold text-[#050505] transition-colors hover:bg-[#E4D0A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4D0A3]"
                        >
                          <MessageCircle className="h-4 w-4" />
                          {successReceipt.delivery.whatsappSent
                            ? 'Open WhatsApp Chat'
                            : 'Send via WhatsApp'}
                        </a>
                      )}

                      {successReceipt.delivery?.mailtoUrl && !successReceipt.delivery.emailSent && (
                        <a
                          href={successReceipt.delivery.mailtoUrl}
                          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-5 py-3 text-[13.5px] font-medium text-white transition-colors hover:border-[#C6A66B] hover:text-[#E4D0A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                        >
                          <Mail className="h-4 w-4 text-[#C6A66B]" />
                          Send via Gmail
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-full border border-white/16 px-5 py-3 text-[13.5px] font-medium text-white/85 transition-colors hover:border-white/40 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
                      >
                        New Enquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-6"
                  >
                    {/* Hidden anti-spam honeypot field */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="enquiry-website">Website</label>
                      <input
                        id="enquiry-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Full Name */}
                      <div>
                        <label
                          htmlFor="enquiry-fullname"
                          className="block text-[13px] font-medium text-white/85"
                        >
                          Full Name <span className="text-[#C6A66B]">*</span>
                        </label>
                        <input
                          ref={nameInputRef}
                          id="enquiry-fullname"
                          name="fullName"
                          type="text"
                          required
                          autoComplete="name"
                          maxLength={80}
                          placeholder="Your full name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (fieldErrors.fullName) {
                              setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(fieldErrors.fullName)}
                          aria-describedby={
                            fieldErrors.fullName ? 'error-fullname' : undefined
                          }
                          className={`mt-2 w-full rounded-xl bg-white/[0.06] px-4 py-3.5 text-[15px] text-white placeholder:text-white/35 border transition-colors focus:outline-none focus:bg-white/[0.09] ${
                            fieldErrors.fullName
                              ? 'border-red-400/80 focus:border-red-400'
                              : 'border-white/14 focus:border-[#C6A66B]'
                          }`}
                        />
                        {fieldErrors.fullName && (
                          <p
                            id="error-fullname"
                            className="mt-2 flex items-center gap-1.5 text-[12.5px] text-red-300"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            {fieldErrors.fullName}
                          </p>
                        )}
                      </div>

                      {/* Mobile Number */}
                      <div>
                        <label
                          htmlFor="enquiry-mobile"
                          className="block text-[13px] font-medium text-white/85"
                        >
                          Mobile Number <span className="text-[#C6A66B]">*</span>
                        </label>
                        <input
                          id="enquiry-mobile"
                          name="mobileNumber"
                          type="tel"
                          inputMode="tel"
                          required
                          autoComplete="tel"
                          maxLength={20}
                          placeholder="+91 98XXX XXXXX"
                          value={mobileNumber}
                          onChange={(e) => {
                            setMobileNumber(e.target.value);
                            if (fieldErrors.mobileNumber) {
                              setFieldErrors((prev) => ({ ...prev, mobileNumber: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(fieldErrors.mobileNumber)}
                          aria-describedby={
                            fieldErrors.mobileNumber ? 'error-mobile' : undefined
                          }
                          className={`mt-2 w-full rounded-xl bg-white/[0.06] px-4 py-3.5 text-[15px] text-white placeholder:text-white/35 tabular-nums border transition-colors focus:outline-none focus:bg-white/[0.09] ${
                            fieldErrors.mobileNumber
                              ? 'border-red-400/80 focus:border-red-400'
                              : 'border-white/14 focus:border-[#C6A66B]'
                          }`}
                        />
                        {fieldErrors.mobileNumber && (
                          <p
                            id="error-mobile"
                            className="mt-2 flex items-center gap-1.5 text-[12.5px] text-red-300"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            {fieldErrors.mobileNumber}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Liquid-Glass Service Type Dropdown */}
                    <div ref={dropdownRef} className="relative">
                      <label
                        id="service-type-label"
                        className="block text-[13px] font-medium text-white/85"
                      >
                        Service Type <span className="text-[#C6A66B]">*</span>
                      </label>
                      <button
                        type="button"
                        aria-labelledby="service-type-label"
                        aria-haspopup="listbox"
                        aria-expanded={dropdownOpen}
                        onClick={() => setDropdownOpen((open) => !open)}
                        className={`mt-2 flex w-full items-center justify-between rounded-xl bg-white/[0.06] px-4 py-3.5 text-left text-[15px] text-white border transition-colors cursor-pointer focus:outline-none focus:border-[#C6A66B] ${
                          fieldErrors.serviceType
                            ? 'border-red-400/80'
                            : dropdownOpen
                              ? 'border-[#C6A66B] bg-white/[0.09]'
                              : 'border-white/14 hover:border-white/25'
                        }`}
                      >
                        <span>{serviceType}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-white/65 transition-transform duration-200 ${
                            dropdownOpen ? 'rotate-180 text-[#E4D0A3]' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {dropdownOpen && (
                          <motion.ul
                            role="listbox"
                            aria-labelledby="service-type-label"
                            initial={{ opacity: 0, y: -6, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.99 }}
                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl bg-[#161619]/95 backdrop-blur-2xl border border-white/16 shadow-[0_20px_50px_rgba(0,0,0,0.65)] py-1.5"
                          >
                            {SERVICE_TYPE_OPTIONS.map((option) => {
                              const selected = option === serviceType;
                              return (
                                <li key={option} role="option" aria-selected={selected}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setServiceType(option);
                                      setDropdownOpen(false);
                                      if (fieldErrors.serviceType) {
                                        setFieldErrors((prev) => ({
                                          ...prev,
                                          serviceType: undefined,
                                        }));
                                      }
                                    }}
                                    className={`flex w-full items-center justify-between px-4 py-3 text-left text-[14.5px] transition-colors cursor-pointer ${
                                      selected
                                        ? 'bg-white/[0.09] text-[#E4D0A3] font-medium'
                                        : 'text-white/85 hover:bg-white/[0.05] hover:text-white'
                                    }`}
                                  >
                                    <span>{option}</span>
                                    {selected && <Check className="h-4 w-4 text-[#C6A66B]" />}
                                  </button>
                                </li>
                              );
                            })}
                          </motion.ul>
                        )}
                      </AnimatePresence>

                      {fieldErrors.serviceType && (
                        <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-red-300">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {fieldErrors.serviceType}
                        </p>
                      )}
                    </div>

                    {/* Message */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="enquiry-message"
                          className="block text-[13px] font-medium text-white/85"
                        >
                          Message <span className="text-[#C6A66B]">*</span>
                        </label>
                        <span className="text-[12px] text-white/40 tabular-nums">
                          {message.length}/1000
                        </span>
                      </div>
                      <textarea
                        id="enquiry-message"
                        name="message"
                        rows={4}
                        required
                        maxLength={1000}
                        placeholder="Share brief details about your gold or silver items, or ask about our doorstep service."
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (fieldErrors.message) {
                            setFieldErrors((prev) => ({ ...prev, message: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.message)}
                        aria-describedby={fieldErrors.message ? 'error-message' : undefined}
                        className={`mt-2 w-full resize-y rounded-xl bg-white/[0.06] px-4 py-3.5 text-[15px] leading-[1.55] text-white placeholder:text-white/35 border transition-colors focus:outline-none focus:bg-white/[0.09] ${
                          fieldErrors.message
                            ? 'border-red-400/80 focus:border-red-400'
                            : 'border-white/14 focus:border-[#C6A66B]'
                        }`}
                      />
                      {fieldErrors.message && (
                        <p
                          id="error-message"
                          className="mt-2 flex items-center gap-1.5 text-[12.5px] text-red-300"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {fieldErrors.message}
                        </p>
                      )}
                    </div>

                    {/* Server / form-level error message */}
                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3.5 text-[13.5px] leading-[1.5] text-red-200"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <p className="text-[12.5px] text-white/50">
                        Your details are handled confidentially for your selling enquiry.
                      </p>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#C6A66B] px-8 py-3.5 text-[14px] font-semibold text-[#050505] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#E4D0A3] disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4D0A3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            Submit Enquiry
                            <Send className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
