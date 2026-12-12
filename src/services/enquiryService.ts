import { BRAND, type ServiceType } from '../data/arasanData';

export interface EnquiryPayload {
  fullName: string;
  mobileNumber: string;
  serviceType: ServiceType;
  message: string;
  website?: string;
  elapsedMs?: number;
}

export interface EnquiryValidationErrors {
  fullName?: string;
  mobileNumber?: string;
  serviceType?: string;
  message?: string;
}

export interface EnquiryDeliveryStatus {
  saved: boolean;
  emailSent: boolean;
  whatsappSent: boolean;
  whatsappUrl: string;
  mailtoUrl?: string;
}

export interface EnquirySubmissionResult {
  ok: boolean;
  referenceId?: string;
  submittedAt?: string;
  delivery?: EnquiryDeliveryStatus;
  error?: string;
  fieldErrors?: EnquiryValidationErrors;
}

const VALID_SERVICES: ServiceType[] = [
  'Gold Selling',
  'Silver Selling',
  'Doorstep Enquiry',
  'General Enquiry',
];

export function normalizeMobileInput(value: string): string {
  return value.replace(/[\s\-().]/g, '');
}

export function validateEnquiryForm(payload: EnquiryPayload): EnquiryValidationErrors {
  const errors: EnquiryValidationErrors = {};
  const trimmedName = payload.fullName.trim();
  const normalizedMobile = normalizeMobileInput(payload.mobileNumber.trim());
  const trimmedMessage = payload.message.trim();

  if (trimmedName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  } else if (trimmedName.length > 80) {
    errors.fullName = 'Name must be 80 characters or fewer.';
  }

  if (!normalizedMobile) {
    errors.mobileNumber = 'Please enter your mobile number.';
  } else if (
    !/^(\+91|91|0)?[6-9]\d{9}$/.test(normalizedMobile) &&
    !/^\+?\d{10,15}$/.test(normalizedMobile)
  ) {
    errors.mobileNumber = 'Please enter a valid 10-digit mobile number.';
  }

  if (!VALID_SERVICES.includes(payload.serviceType)) {
    errors.serviceType = 'Please select a service type.';
  }

  if (trimmedMessage.length < 5) {
    errors.message = 'Please share brief details about your enquiry.';
  } else if (trimmedMessage.length > 1000) {
    errors.message = 'Message must be 1,000 characters or fewer.';
  }

  return errors;
}

export function buildEnquiryPlainText(payload: {
  fullName: string;
  mobileNumber: string;
  serviceType: ServiceType;
  message: string;
  referenceId?: string;
}): string {
  const lines = [
    `Hello ${BRAND.tradeName},`,
    '',
    'I would like to submit a customer enquiry:',
    ...(payload.referenceId ? [`Reference ID: ${payload.referenceId}`] : []),
    `Service Type: ${payload.serviceType}`,
    `Customer Name: ${payload.fullName.trim()}`,
    `Mobile Number: ${payload.mobileNumber.trim()}`,
    `Message: ${payload.message.trim()}`,
  ];
  return lines.join('\n');
}

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (/^[6-9]\d{9}$/.test(digits)) {
    return `91${digits}`;
  }
  if (/^0[6-9]\d{9}$/.test(digits)) {
    return `91${digits.slice(1)}`;
  }
  return digits || BRAND.whatsapp.number;
}

export function buildWhatsAppEnquiryUrl(
  payload: {
    fullName: string;
    mobileNumber: string;
    serviceType: ServiceType;
    message: string;
    referenceId?: string;
  },
  targetWhatsAppNumber: string = BRAND.whatsapp.number
): string {
  const text = buildEnquiryPlainText(payload);
  const normalized = normalizeWhatsAppDigits(targetWhatsAppNumber);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function buildEmailSubject(payload: {
  fullName: string;
  serviceType: ServiceType;
  referenceId?: string;
}): string {
  const refSuffix = payload.referenceId ? ` (${payload.referenceId})` : '';
  return `[ARASAN Enquiry] ${payload.serviceType} — ${payload.fullName.trim()}${refSuffix}`;
}

export function buildMailtoEnquiryUrl(
  payload: {
    fullName: string;
    mobileNumber: string;
    serviceType: ServiceType;
    message: string;
    referenceId?: string;
  },
  targetEmail: string = BRAND.email
): string {
  const subject = buildEmailSubject(payload);
  const body = buildEnquiryPlainText(payload);
  return `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildGmailEnquiryUrl(
  payload: {
    fullName: string;
    mobileNumber: string;
    serviceType: ServiceType;
    message: string;
    referenceId?: string;
  },
  targetEmail: string = BRAND.email
): string {
  const subject = buildEmailSubject(payload);
  const body = buildEnquiryPlainText(payload);
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Logs customer enquiry to the configured ARASAN server endpoint (/api/enquiries)
 * in the background so owner records are stored alongside direct WhatsApp/Email delivery.
 */
export async function submitEnquiry(payload: EnquiryPayload): Promise<EnquirySubmissionResult> {
  try {
    const response = await fetch('/api/enquiries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => null)) as EnquirySubmissionResult | null;

    if (!response.ok || !data?.ok || !data.referenceId) {
      return {
        ok: false,
        error:
          data?.error ||
          'Unable to log your enquiry on the server right now. Your WhatsApp or Email message can still be sent directly.',
        fieldErrors: data?.fieldErrors,
      };
    }

    return {
      ok: true,
      referenceId: data.referenceId,
      submittedAt: data.submittedAt,
      delivery: data.delivery,
    };
  } catch {
    return {
      ok: false,
      error:
        'Network error while logging your enquiry. You can still send your enquiry directly via WhatsApp or Email.',
    };
  }
}
