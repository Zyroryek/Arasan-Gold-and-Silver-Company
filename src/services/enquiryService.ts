import type { ServiceType } from '../data/arasanData';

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

/**
 * Submits customer enquiry to the configured ARASAN server endpoint (/api/enquiries).
 * Never fakes success: resolves with ok: true ONLY when the server confirms HTTP 201 storage.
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
          'Unable to submit your enquiry right now. Please call +91 99448 89242 or +91 98653 38398 directly.',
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
        'Network error while sending your enquiry. Please check your connection or call +91 99448 89242 directly.',
    };
  }
}
