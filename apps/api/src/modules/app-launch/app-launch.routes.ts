import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../../utils/prisma.js';
import { requireAuth, requireRoles } from '../../middleware/auth.js';

export const appLaunchRoutes = Router();
export const appLaunchAdminRoutes = Router();

const VALID_ROLES = [
  'player',
  'coach',
  'academy_owner',
  'tournament_organiser',
  'scorer',
  'parent',
  'fan',
] as const;

const VALID_SPORTS = [
  'cricket',
  'kabaddi',
  'football',
  'badminton',
  'volleyball',
  'basketball',
  'tennis',
  'table-tennis',
  'hockey',
  'athletics',
  'swimming',
  'chess',
  'other',
] as const;

// Simple per-IP in-memory rate limit (single-instance deployment guard: 5 req / 10 min, 20 / day).
const ipHits = new Map<string, number[]>();
function checkRateLimit(ipKey: string): boolean {
  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const tenMinAgo = now - 10 * 60 * 1000;
  const recent = (ipHits.get(ipKey) || []).filter((t) => t > dayAgo);
  const lastTenMin = recent.filter((t) => t > tenMinAgo);
  if (lastTenMin.length >= 5 || recent.length >= 20) return false;
  recent.push(now);
  ipHits.set(ipKey, recent);
  return true;
}

function hashIp(raw: string): string {
  return crypto.createHash('sha256').update(`sg-notify:${raw}`).digest('hex').slice(0, 32);
}

function normalizeIndianMobile(raw?: string | null): string | null {
  if (!raw) return null;
  let digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

function maskMobile(e164?: string | null): string | null {
  if (!e164) return null;
  const tail = e164.slice(-2);
  const head = e164.slice(3, 5);
  return `+91 ${head}••••••${tail}`;
}

function maskEmail(raw?: string | null): string | null {
  if (!raw) return null;
  const at = raw.indexOf('@');
  if (at <= 0) return '•••';
  return `${raw[0]}•••${raw.slice(at)}`;
}

const notifySchema = z.object({
  name: z.string().trim().max(60).optional().or(z.literal('')),
  mobile: z.string().trim().max(24).optional().or(z.literal('')),
  email: z.string().trim().max(120).optional().or(z.literal('')),
  role: z.enum(VALID_ROLES),
  channel: z.enum(['whatsapp', 'sms', 'email']).optional(),
  sports: z.array(z.enum(VALID_SPORTS)).max(13).optional(),
  city: z.string().trim().max(60).optional().or(z.literal('')),
  consent: z.literal(true),
  consentVersion: z.string().trim().max(32).optional(),
  sourceCta: z.string().trim().max(48).optional(),
  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(100).optional(),
  website: z.string().max(200).optional(), // honeypot
});

// Public POST /api/v1/app-launch/notify
appLaunchRoutes.post('/notify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawIp = req.ip || req.socket.remoteAddress || 'unknown';
    const ipHash = hashIp(rawIp);

    if (!checkRateLimit(ipHash)) {
      return res.status(429).json({
        success: false,
        status: 'rate_limited',
        retryAfterSeconds: 60,
        error: { code: 'RATE_LIMITED', message: 'Too many tries — please wait a minute and try again.' },
      });
    }

    // Honeypot: silently drop bots without storing anything
    if (typeof req.body?.website === 'string' && req.body.website.trim().length > 0) {
      return res.status(201).json({ success: true, status: 'subscribed', message: "You're on the list." });
    }

    const parsed = notifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({
        success: false,
        status: 'invalid',
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please check your details and tick consent to join the launch list.',
        },
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const rawMobile = (data.mobile || '').trim();
    const rawEmail = (data.email || '').trim().toLowerCase();

    if (!rawMobile && !rawEmail) {
      return res.status(422).json({
        success: false,
        status: 'invalid',
        error: { code: 'CONTACT_REQUIRED', message: 'Enter a valid 10-digit Indian mobile number or email address.' },
      });
    }

    const mobileE164 = rawMobile ? normalizeIndianMobile(rawMobile) : null;
    if (rawMobile && !mobileE164) {
      return res.status(422).json({
        success: false,
        status: 'invalid',
        error: { code: 'INVALID_MOBILE', message: 'Indian mobile numbers are 10 digits starting with 6, 7, 8 or 9.' },
      });
    }

    const emailValid = rawEmail ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) : true;
    if (rawEmail && !emailValid) {
      return res.status(422).json({
        success: false,
        status: 'invalid',
        error: { code: 'INVALID_EMAIL', message: 'Enter a valid email address.' },
      });
    }

    const channel = data.channel || (mobileE164 ? 'whatsapp' : 'email');

    // Dedupe on mobileE164 or email
    const existing = await prisma.appLaunchSubscriber.findFirst({
      where: {
        OR: [
          ...(mobileE164 ? [{ mobileE164 }] : []),
          ...(rawEmail ? [{ email: rawEmail }] : []),
        ],
      },
    });

    if (existing) {
      await prisma.appLaunchSubscriber.update({
        where: { id: existing.id },
        data: {
          ...(data.name ? { name: data.name } : {}),
          role: data.role,
          channel,
          ...(data.city ? { city: data.city } : {}),
          ...(data.sports ? { sportsJson: JSON.stringify(data.sports) } : {}),
          consentAt: new Date(),
        },
      });
      return res.status(200).json({
        success: true,
        status: 'already_subscribed',
        message: "You're already on the list — we'll alert you at launch.",
      });
    }

    await prisma.appLaunchSubscriber.create({
      data: {
        name: data.name || null,
        mobileE164,
        email: rawEmail || null,
        role: data.role,
        channel,
        platform: 'android',
        sportsJson: JSON.stringify(data.sports || []),
        city: data.city || null,
        consentVersion: data.consentVersion || 'v1-2026-12',
        consentAt: new Date(),
        sourceCta: data.sourceCta || 'hero_cta',
        utmSource: data.utmSource || null,
        utmMedium: data.utmMedium || null,
        utmCampaign: data.utmCampaign || null,
        status: 'subscribed',
        ipHash,
      },
    });

    return res.status(201).json({
      success: true,
      status: 'subscribed',
      message: "You're on the list! One message when Sports Ghuru launches.",
    });
  } catch (err) {
    next(err);
  }
});

// Admin endpoints (requireAuth + SUPER_ADMIN / SPORTS_ADMIN)
appLaunchAdminRoutes.use(requireAuth, requireRoles('SUPER_ADMIN', 'SPORTS_ADMIN'));

appLaunchAdminRoutes.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '').trim();
    const role = String(req.query.role || '').trim();
    const status = String(req.query.status || '').trim();
    const where: any = {};
    if (role && role !== 'ALL') where.role = role;
    if (status && status !== 'ALL') where.status = status;
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { mobileE164: { contains: q } },
        { city: { contains: q, mode: 'insensitive' } },
      ];
    }
    const [rows, total, byRole, byStatus] = await Promise.all([
      prisma.appLaunchSubscriber.findMany({ where, orderBy: { createdAt: 'desc' }, take: 250 }),
      prisma.appLaunchSubscriber.count(),
      prisma.appLaunchSubscriber.groupBy({ by: ['role'], _count: { role: true } }),
      prisma.appLaunchSubscriber.groupBy({ by: ['status'], _count: { status: true } }),
    ]);

    res.json({
      success: true,
      data: {
        total,
        byRole: byRole.reduce<Record<string, number>>((a, r) => ({ ...a, [r.role]: r._count.role }), {}),
        byStatus: byStatus.reduce<Record<string, number>>((a, s) => ({ ...a, [s.status]: s._count.status }), {}),
        items: rows.map((r) => ({
          id: r.id,
          name: r.name,
          mobileMasked: maskMobile(r.mobileE164),
          emailMasked: maskEmail(r.email),
          role: r.role,
          channel: r.channel,
          platform: r.platform,
          sports: (() => { try { return JSON.parse(r.sportsJson || '[]'); } catch { return []; } })(),
          city: r.city,
          sourceCta: r.sourceCta,
          consentVersion: r.consentVersion,
          consentAt: r.consentAt,
          status: r.status,
          createdAt: r.createdAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

appLaunchAdminRoutes.patch('/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = String(req.body?.status || '').toLowerCase();
    if (!['subscribed', 'notified', 'unsubscribed', 'bounced'].includes(status)) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_STATUS', message: 'Invalid status' } });
    }
    const updated = await prisma.appLaunchSubscriber.update({
      where: { id: req.params.id },
      data: { status },
      select: { id: true, status: true },
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

appLaunchAdminRoutes.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.appLaunchSubscriber.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Subscriber deleted' });
  } catch (err) {
    next(err);
  }
});

appLaunchAdminRoutes.get('/export', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await prisma.appLaunchSubscriber.findMany({ orderBy: { createdAt: 'desc' }, take: 5000 });
    const actor = (req as any).user?.email || (req as any).user?.userId || 'admin';
    const meta = `# Sports Ghuru App Launch List | Actor: ${actor} | Rows: ${rows.length} | IST: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`;
    const headers = ['name', 'mobileE164', 'email', 'role', 'channel', 'platform', 'city', 'sourceCta', 'consentVersion', 'consentAt', 'status', 'createdAt'];
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [
      meta,
      headers.join(','),
      ...rows.map((r: any) => headers.map((h) => esc(r[h] instanceof Date ? r[h].toISOString() : r[h])).join(',')),
    ].join('\n');

    await prisma.auditLog.create({
      data: {
        userId: (req as any).user?.userId || null,
        action: 'EXPORT_APP_LAUNCH_LIST',
        resourceType: 'AppLaunchSubscriber',
        detailsJson: JSON.stringify({ rowCount: rows.length }),
      },
    }).catch(() => {});

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="sports-ghuru-app-launch-subscribers.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});
