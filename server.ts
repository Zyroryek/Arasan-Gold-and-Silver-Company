import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const ENQUIRIES_FILE = path.resolve(DATA_DIR, 'enquiries.json');

const ALLOWED_SERVICE_TYPES = new Set([
  'Gold Selling',
  'Silver Selling',
  'Doorstep Enquiry',
  'General Enquiry',
]);

// Server-side owner notification targets (configurable via environment secrets)
const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'bharanimicrosoft@gmail.com').trim();
const OWNER_WHATSAPP_NUMBER = (process.env.OWNER_WHATSAPP_NUMBER || '919944889242').replace(
  /\D/g,
  ''
);

interface DeliveryStatus {
  saved: boolean;
  emailSent: boolean;
  whatsappSent: boolean;
  whatsappUrl: string;
  mailtoUrl?: string;
}

interface StoredEnquiry {
  id: string;
  fullName: string;
  mobileNumber: string;
  serviceType: string;
  message: string;
  submittedAt: string;
  delivery?: {
    emailSent: boolean;
    whatsappSent: boolean;
  };
}

// Per-IP sliding window rate limiter (max 5 enquiries per 15 minutes)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const ipRequests = new Map<string, number[]>();

// Duplicate guard (same normalized mobile + serviceType + message within 5 minutes)
const DUPLICATE_WINDOW_MS = 5 * 60 * 1000;
const recentFingerprints = new Map<string, number>();

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function sanitizeText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
}

function normalizeMobile(raw: string): string {
  return raw.replace(/[\s\-().]/g, '');
}

function isValidMobile(normalized: string): boolean {
  if (/^(\+91|91|0)?[6-9]\d{9}$/.test(normalized)) {
    return true;
  }
  return /^\+?\d{10,15}$/.test(normalized);
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatIstTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function generateReferenceId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ARS-${y}${m}${d}-${suffix}`;
}

function buildPlainEnquirySummary(record: StoredEnquiry): string {
  const istTime = formatIstTimestamp(record.submittedAt);
  return [
    'New Customer Enquiry — ARASAN GOLD AND SILVER BUYING COMPANY',
    'Legal Name: ARASAN PRECIOUS METAL AND GEMS BUYING COMPANY',
    `Reference ID: ${record.id}`,
    `Service Type: ${record.serviceType}`,
    `Customer Name: ${record.fullName}`,
    `Mobile Number: ${record.mobileNumber}`,
    `Message: ${record.message}`,
    `Submitted (IST): ${istTime}`,
  ].join('\n');
}

function buildWhatsAppUrl(record: StoredEnquiry): string {
  const text = buildPlainEnquirySummary(record);
  const target = OWNER_WHATSAPP_NUMBER || '919944889242';
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

function buildMailtoUrl(record: StoredEnquiry): string {
  const subject = `[ARASAN Enquiry] ${record.serviceType} — ${record.fullName} (${record.id})`;
  const body = buildPlainEnquirySummary(record);
  return `mailto:${encodeURIComponent(OWNER_EMAIL)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function sendOwnerGmailNotification(record: StoredEnquiry): Promise<boolean> {
  const gmailUser = (process.env.GMAIL_USER || '').trim();
  const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').trim();

  if (!gmailUser || !gmailAppPassword || !OWNER_EMAIL) {
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });

    const istTime = formatIstTimestamp(record.submittedAt);
    const subject = `[ARASAN Enquiry] ${record.serviceType} — ${record.fullName} (${record.id})`;
    const text = buildPlainEnquirySummary(record);
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1D1D1F; max-width: 580px; margin: 0 auto; padding: 24px; background: #FFFFFF; border: 1px solid #EDEDEF; border-radius: 16px;">
        <p style="margin: 0; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #A9874F; font-weight: 600;">ARASAN GOLD AND SILVER BUYING COMPANY</p>
        <p style="margin: 4px 0 0; font-size: 11px; color: #6E6E73;">Legal Name: ARASAN PRECIOUS METAL AND GEMS BUYING COMPANY</p>
        <h2 style="margin: 10px 0 4px; font-size: 22px; color: #1D1D1F;">New Customer Enquiry</h2>
        <p style="margin: 0 0 20px; font-size: 13px; color: #6E6E73;">Reference ID: <strong>${escapeHtml(record.id)}</strong> &bull; ${escapeHtml(istTime)} IST</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 10px 0; border-top: 1px solid #EDEDEF; color: #6E6E73; width: 140px;">Service Type</td>
            <td style="padding: 10px 0; border-top: 1px solid #EDEDEF; font-weight: 600;">${escapeHtml(record.serviceType)}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-top: 1px solid #EDEDEF; color: #6E6E73;">Customer Name</td>
            <td style="padding: 10px 0; border-top: 1px solid #EDEDEF; font-weight: 600;">${escapeHtml(record.fullName)}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-top: 1px solid #EDEDEF; color: #6E6E73;">Mobile Number</td>
            <td style="padding: 10px 0; border-top: 1px solid #EDEDEF; font-weight: 600;">
              <a href="tel:${escapeHtml(record.mobileNumber)}" style="color: #1D1D1F; text-decoration: none;">${escapeHtml(record.mobileNumber)}</a>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-top: 1px solid #EDEDEF; color: #6E6E73; vertical-align: top;">Message</td>
            <td style="padding: 10px 0; border-top: 1px solid #EDEDEF; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(record.message)}</td>
          </tr>
        </table>
      </div>
    `;

    await transporter.sendMail({
      from: `"ARASAN Website Enquiries" <${gmailUser}>`,
      to: OWNER_EMAIL,
      subject,
      text,
      html,
    });

    return true;
  } catch (err) {
    console.error('Owner Gmail notification failed:', err instanceof Error ? err.message : err);
    return false;
  }
}

async function sendOwnerWhatsAppNotification(record: StoredEnquiry): Promise<boolean> {
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const accessToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();

  if (!phoneNumberId || !accessToken || !OWNER_WHATSAPP_NUMBER) {
    return false;
  }

  try {
    const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: OWNER_WHATSAPP_NUMBER,
        type: 'text',
        text: {
          preview_url: false,
          body: buildPlainEnquirySummary(record),
        },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      console.error('Owner WhatsApp Cloud API error:', response.status, errorBody.slice(0, 300));
      return false;
    }

    return true;
  } catch (err) {
    console.error('Owner WhatsApp notification failed:', err instanceof Error ? err.message : err);
    return false;
  }
}

async function appendEnquirySafely(record: StoredEnquiry): Promise<void> {
  if (!ENQUIRIES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path configuration.');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  let existing: StoredEnquiry[] = [];
  try {
    const raw = await fs.readFile(ENQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      existing = parsed;
    }
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== 'ENOENT') {
      throw err;
    }
  }
  existing.push(record);
  const tempPath = path.resolve(
    DATA_DIR,
    `enquiries.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  if (!tempPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp file path.');
  }
  await fs.writeFile(tempPath, JSON.stringify(existing, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  await fs.rename(tempPath, ENQUIRIES_FILE);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'arasan-enquiry-api' });
  });

  app.post('/api/enquiries', async (req: Request, res: Response) => {
    try {
      const now = Date.now();
      const clientIp = getClientIp(req);

      // 1. Sliding window rate limit
      const timestamps = (ipRequests.get(clientIp) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
      if (timestamps.length >= RATE_MAX_REQUESTS) {
        res.status(429).json({
          ok: false,
          error:
            'Too many enquiries submitted recently. Please wait a few minutes or call us directly.',
        });
        return;
      }

      const body = req.body && typeof req.body === 'object' ? req.body : {};

      // 2. Honeypot spam protection
      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        res.status(400).json({
          ok: false,
          error: 'Submission could not be verified. Please try again.',
        });
        return;
      }

      // 3. Minimum dwell-time bot guard
      const elapsedMs = typeof body.elapsedMs === 'number' ? body.elapsedMs : 0;
      if (elapsedMs > 0 && elapsedMs < 1200) {
        res.status(400).json({
          ok: false,
          error: 'Please take a moment to review your details before submitting.',
        });
        return;
      }

      // 4. Strict field validation
      const fullName = sanitizeText(body.fullName);
      const mobileRaw = sanitizeText(body.mobileNumber);
      const mobileNormalized = normalizeMobile(mobileRaw);
      const serviceType = sanitizeText(body.serviceType);
      const message = sanitizeText(body.message);

      const fieldErrors: Record<string, string> = {};

      if (fullName.length < 2 || fullName.length > 80) {
        fieldErrors.fullName = 'Please enter your full name (2 to 80 characters).';
      }
      if (!isValidMobile(mobileNormalized)) {
        fieldErrors.mobileNumber = 'Please enter a valid 10-digit mobile number.';
      }
      if (!ALLOWED_SERVICE_TYPES.has(serviceType)) {
        fieldErrors.serviceType = 'Please select a valid service type.';
      }
      if (message.length < 5 || message.length > 1000) {
        fieldErrors.message = 'Please include a brief enquiry message (5 to 1,000 characters).';
      }

      if (Object.keys(fieldErrors).length > 0) {
        res.status(400).json({
          ok: false,
          error: 'Please check the highlighted fields and try again.',
          fieldErrors,
        });
        return;
      }

      // 5. Duplicate submission prevention
      const fingerprint = crypto
        .createHash('sha256')
        .update(`${mobileNormalized}|${serviceType}|${message.toLowerCase()}`)
        .digest('hex');

      for (const [key, ts] of recentFingerprints.entries()) {
        if (now - ts > DUPLICATE_WINDOW_MS) {
          recentFingerprints.delete(key);
        }
      }

      if (recentFingerprints.has(fingerprint)) {
        res.status(409).json({
          ok: false,
          error: 'This enquiry has already been received. Our team will respond shortly.',
        });
        return;
      }

      const referenceId = generateReferenceId();
      const record: StoredEnquiry = {
        id: referenceId,
        fullName,
        mobileNumber: mobileNormalized,
        serviceType,
        message,
        submittedAt: new Date().toISOString(),
      };

      // Dispatch owner notifications (Gmail SMTP + WhatsApp Cloud API when configured)
      const [emailSent, whatsappSent] = await Promise.all([
        sendOwnerGmailNotification(record),
        sendOwnerWhatsAppNotification(record),
      ]);

      record.delivery = { emailSent, whatsappSent };
      await appendEnquirySafely(record);

      timestamps.push(now);
      ipRequests.set(clientIp, timestamps);
      recentFingerprints.set(fingerprint, now);

      const delivery: DeliveryStatus = {
        saved: true,
        emailSent,
        whatsappSent,
        whatsappUrl: buildWhatsAppUrl(record),
        ...(emailSent ? {} : { mailtoUrl: buildMailtoUrl(record) }),
      };

      res.status(201).json({
        ok: true,
        referenceId,
        submittedAt: record.submittedAt,
        delivery,
      });
    } catch (error) {
      console.error('Failed to process enquiry submission:', error);
      res.status(500).json({
        ok: false,
        error:
          'We could not save your enquiry right now. Please call +91 99448 89242 or +91 98653 38398 directly.',
      });
    }
  });

  // Serve desktop video & poster assets with efficient byte-range streaming and browser caching
  const videosDir = path.resolve(__dirname, IS_PROD ? 'dist/videos' : 'public/videos');
  const desktopVideoPath = path.resolve(
    __dirname,
    IS_PROD
      ? 'dist/assets/aistudio/VN20261209_201040_cbe74b6f.mp4'
      : 'public/assets/aistudio/VN20261209_201040_cbe74b6f.mp4'
  );
  app.get('/assets/aistudio/VN20261209_201040_cbe74b6f.mp4', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(desktopVideoPath, { acceptRanges: true, maxAge: '1d' });
  });
  app.use(
    '/videos',
    express.static(videosDir, {
      maxAge: '1d',
      acceptRanges: true,
      etag: true,
      lastModified: true,
      setHeaders: (res: Response) => {
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ARASAN server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
