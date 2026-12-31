import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../utils/prisma.js';
import { requireAuth, requireRoles } from '../../middleware/auth.js';

export const avatarStudioRoutes = Router();
export const avatarModerationAdminRoutes = Router();

const MAX_DECODED_BYTES = 2 * 1024 * 1024; // 2 MB cap per stored version for DB health (client resizes to <=512px PNG/JPEG/WebP)
const ALLOWED_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;

// Per-user in-memory upload rate limit: 10 saves / 10 min
const userSaveHits = new Map<string, number[]>();
function checkUserRateLimit(userId: string): boolean {
  const now = Date.now();
  const windowStart = now - 10 * 60 * 1000;
  const recent = (userSaveHits.get(userId) || []).filter((t) => t > windowStart);
  if (recent.length >= 10) return false;
  recent.push(now);
  userSaveHits.set(userId, recent);
  return true;
}

/**
 * Strips JPEG APP1 (EXIF/GPS/XMP) and APP13 (IPTC) metadata segments server-side.
 * PNG/WebP client canvas redraw already drops metadata; this adds server defence-in-depth.
 */
function stripJpegExifBuffer(input: Buffer): Buffer {
  if (input.length < 4 || input[0] !== 0xff || input[1] !== 0xd8) return input;
  const chunks: Buffer[] = [input.subarray(0, 2)];
  let pos = 2;
  while (pos + 4 <= input.length) {
    if (input[pos] !== 0xff) {
      chunks.push(input.subarray(pos));
      break;
    }
    const marker = input[pos + 1];
    // Start of Scan (0xDA) or EOI (0xD9): copy remainder untouched
    if (marker === 0xda || marker === 0xd9) {
      chunks.push(input.subarray(pos));
      break;
    }
    const segLen = input.readUInt16BE(pos + 2);
    const nextPos = pos + 2 + segLen;
    if (nextPos > input.length) break;
    // Drop APP1 (0xE1 EXIF/XMP) and APP13 (0xED IPTC)
    if (marker !== 0xe1 && marker !== 0xed) {
      chunks.push(input.subarray(pos, nextPos));
    }
    pos = nextPos;
  }
  return Buffer.concat(chunks);
}

function validateAndSanitizeDataUrl(raw?: string | null): { ok: true; value: string | null } | { ok: false; error: string } {
  if (!raw) return { ok: true, value: null };
  if (raw.includes('/avatars/')) {
    return { ok: false, error: 'Legacy star avatar paths are no longer permitted.' };
  }
  const m = ALLOWED_DATA_URL_RE.exec(raw);
  if (!m) {
    return { ok: false, error: 'Only base64 JPG, PNG, or WebP images are permitted.' };
  }
  const mime = m[1];
  const rawBuf = Buffer.from(m[2], 'base64');
  if (rawBuf.length > MAX_DECODED_BYTES) {
    return { ok: false, error: 'Image version exceeds 2 MB limit. Please resize or use framing export.' };
  }
  const cleanBuf = mime === 'jpeg' ? stripJpegExifBuffer(rawBuf) : rawBuf;
  return { ok: true, value: `data:image/${mime};base64,${cleanBuf.toString('base64')}` };
}

const saveAvatarSchema = z.object({
  displayName: z.string().trim().max(40).default(''),
  sport: z.string().trim().min(2).max(32).default('Cricket'),
  jerseyNumber: z.string().trim().max(2).optional().nullable(),
  haloColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#06b6d4'),
  teamColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#1d4ed8'),
  area: z.string().trim().max(40).optional().nullable(),
  originalDataUrl: z.string().optional().nullable(),
  framedDataUrl: z.string().optional().nullable(),
  posterCacheDataUrl: z.string().optional().nullable(),
  publicOptIn: z.boolean().default(false),
  consent: z.literal(true),
  consentVersion: z.string().trim().max(32).default('avatar-v1-2026-12'),
  isUnder18: z.boolean().default(false),
  guardianName: z.string().trim().max(60).optional().nullable(),
  guardianConsent: z.boolean().optional(),
});

const reportSchema = z.object({
  reason: z.string().trim().min(4).max(240),
});

const moderateSchema = z.object({
  action: z.enum(['APPROVED', 'REJECTED']),
  reason: z.string().trim().max(240).optional(),
});

// ---------------------------------------------------------------------------
// Authenticated Athlete Routes (/api/v1/avatar-studio)
// ---------------------------------------------------------------------------
avatarStudioRoutes.use(requireAuth);

avatarStudioRoutes.get('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = String((req as any).user?.userId || '');
    if (!userId) return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Login required.' } });
    const record = await prisma.athleteAvatar.findUnique({ where: { userId } });
    res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
});

avatarStudioRoutes.put('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = String((req as any).user?.userId || '');
    if (!userId) return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Login required.' } });
    if (!checkUserRateLimit(userId)) {
      return res.status(429).json({
        success: false,
        error: { code: 'RATE_LIMITED', message: 'Too many avatar updates — please wait a few minutes.' },
      });
    }

    const parsed = saveAvatarSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_AVATAR', message: 'Please confirm photo permission and provide valid avatar details.' },
      });
    }

    const data = parsed.data;

    // Server-side minor guardian enforcement
    if (data.isUnder18 && data.publicOptIn) {
      if (!data.guardianName || data.guardianName.trim().length < 2 || data.guardianConsent !== true) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'GUARDIAN_CONSENT_REQUIRED',
            message: 'Under-18 athletes require guardian name and guardian consent before requesting public display.',
          },
        });
      }
    }

    // Validate & strip EXIF from all supplied image versions
    const orig = validateAndSanitizeDataUrl(data.originalDataUrl);
    if (!orig.ok) return res.status(400).json({ success: false, error: { code: 'INVALID_IMAGE', message: orig.error } });
    const framed = validateAndSanitizeDataUrl(data.framedDataUrl);
    if (!framed.ok) return res.status(400).json({ success: false, error: { code: 'INVALID_IMAGE', message: framed.error } });
    const poster = validateAndSanitizeDataUrl(data.posterCacheDataUrl);
    if (!poster.ok) return res.status(400).json({ success: false, error: { code: 'INVALID_IMAGE', message: poster.error } });

    // Private by default! Public opt-in always enters PENDING_REVIEW queue — never auto-public.
    const nextStatus = data.publicOptIn ? 'PENDING_REVIEW' : 'PRIVATE';
    const nextPrivate = true; // Remains private until admin approves!

    const saved = await prisma.athleteAvatar.upsert({
      where: { userId },
      create: {
        userId,
        displayName: data.displayName,
        sport: data.sport,
        jerseyNumber: data.jerseyNumber || null,
        haloColor: data.haloColor,
        teamColor: data.teamColor,
        area: data.area || null,
        originalDataUrl: orig.value,
        framedDataUrl: framed.value,
        posterCacheDataUrl: poster.value,
        isPrivate: nextPrivate,
        publicOptIn: data.publicOptIn,
        consentAt: new Date(),
        consentVersion: data.consentVersion,
        isUnder18: data.isUnder18,
        guardianName: data.isUnder18 ? (data.guardianName || null) : null,
        guardianConsentAt: data.isUnder18 && data.guardianConsent ? new Date() : null,
        moderationStatus: nextStatus,
        moderationReason: null,
      },
      update: {
        displayName: data.displayName,
        sport: data.sport,
        jerseyNumber: data.jerseyNumber || null,
        haloColor: data.haloColor,
        teamColor: data.teamColor,
        area: data.area || null,
        originalDataUrl: orig.value,
        framedDataUrl: framed.value,
        posterCacheDataUrl: poster.value,
        isPrivate: nextPrivate,
        publicOptIn: data.publicOptIn,
        consentAt: new Date(),
        consentVersion: data.consentVersion,
        isUnder18: data.isUnder18,
        guardianName: data.isUnder18 ? (data.guardianName || null) : null,
        guardianConsentAt: data.isUnder18 && data.guardianConsent ? new Date() : null,
        moderationStatus: nextStatus,
        moderationReason: null,
        moderatedByUserId: null,
        moderatedAt: null,
      },
    });

    // Audit log stores metadata ONLY — never image bytes!
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'AVATAR_SAVED',
        resourceType: 'AthleteAvatar',
        resourceId: saved.id,
        detailsJson: JSON.stringify({
          publicOptIn: data.publicOptIn,
          moderationStatus: nextStatus,
          isUnder18: data.isUnder18,
          hasGuardianConsent: Boolean(saved.guardianConsentAt),
          consentVersion: data.consentVersion,
        }),
      },
    });

    res.json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
});

avatarStudioRoutes.delete('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = String((req as any).user?.userId || '');
    if (!userId) return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Login required.' } });
    const existing = await prisma.athleteAvatar.findUnique({ where: { userId } });
    if (!existing) {
      return res.json({ success: true, deleted: false });
    }
    await prisma.athleteAvatar.delete({ where: { userId } });
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'AVATAR_DELETED_ALL_VERSIONS',
        resourceType: 'AthleteAvatar',
        resourceId: existing.id,
        detailsJson: JSON.stringify({ removedOriginal: Boolean(existing.originalDataUrl), removedFramed: Boolean(existing.framedDataUrl), removedPosterCache: Boolean(existing.posterCacheDataUrl) }),
      },
    });
    res.json({ success: true, deleted: true });
  } catch (err) {
    next(err);
  }
});

avatarStudioRoutes.post('/:id/report', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = reportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, error: { code: 'REASON_REQUIRED', message: 'Please provide a brief report reason.' } });
    }
    const existing = await prisma.athleteAvatar.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Avatar not found.' } });
    }
    const updated = await prisma.athleteAvatar.update({
      where: { id: existing.id },
      data: {
        reportCount: { increment: 1 },
        lastReportReason: parsed.data.reason,
      },
    });
    await prisma.auditLog.create({
      data: {
        userId: String((req as any).user?.userId || '') || null,
        action: 'AVATAR_REPORTED',
        resourceType: 'AthleteAvatar',
        resourceId: existing.id,
        detailsJson: JSON.stringify({ reason: parsed.data.reason, reportCount: updated.reportCount }),
      },
    });
    res.json({ success: true, message: 'Report submitted for admin review.' });
  } catch (err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// Admin Moderation Queue (/api/v1/admin/avatars)
// ---------------------------------------------------------------------------
avatarModerationAdminRoutes.use(requireAuth, requireRoles('SUPER_ADMIN', 'SPORTS_ADMIN'));

avatarModerationAdminRoutes.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = String(req.query.status || 'PENDING_REVIEW').toUpperCase();
    const where: any = {};
    if (status === 'REPORTED') where.reportCount = { gt: 0 };
    else if (status !== 'ALL') where.moderationStatus = status;

    const [rows, pendingCount, approvedCount, rejectedCount, reportedCount] = await Promise.all([
      prisma.athleteAvatar.findMany({
        where,
        orderBy: [{ reportCount: 'desc' }, { updatedAt: 'desc' }],
        take: 100,
      }),
      prisma.athleteAvatar.count({ where: { moderationStatus: 'PENDING_REVIEW' } }),
      prisma.athleteAvatar.count({ where: { moderationStatus: 'APPROVED' } }),
      prisma.athleteAvatar.count({ where: { moderationStatus: 'REJECTED' } }),
      prisma.athleteAvatar.count({ where: { reportCount: { gt: 0 } } }),
    ]);

    res.json({
      success: true,
      data: {
        counts: { pendingCount, approvedCount, rejectedCount, reportedCount },
        items: rows,
      },
    });
  } catch (err) {
    next(err);
  }
});

avatarModerationAdminRoutes.patch('/:id/moderate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = moderateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_ACTION', message: 'Invalid moderation action.' } });
    }
    const { action, reason } = parsed.data;
    if (action === 'REJECTED' && (!reason || reason.trim().length < 4)) {
      return res.status(400).json({
        success: false,
        error: { code: 'REASON_REQUIRED', message: 'Rejection reason (at least 4 characters) is required.' },
      });
    }

    const existing = await prisma.athleteAvatar.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Avatar not found.' } });
    }

    // Defence-in-depth: never approve an under-18 avatar without guardian consent
    if (action === 'APPROVED' && existing.isUnder18 && (!existing.guardianName || !existing.guardianConsentAt)) {
      return res.status(400).json({
        success: false,
        error: { code: 'GUARDIAN_CONSENT_REQUIRED', message: 'Cannot approve under-18 avatar without verified guardian consent.' },
      });
    }

    const updated = await prisma.athleteAvatar.update({
      where: { id: existing.id },
      data: {
        moderationStatus: action,
        moderationReason: reason || null,
        moderatedByUserId: String((req as any).user?.userId || '') || null,
        moderatedAt: new Date(),
        isPrivate: !(action === 'APPROVED' && existing.publicOptIn),
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: String((req as any).user?.userId || '') || null,
        action: action === 'APPROVED' ? 'AVATAR_MODERATION_APPROVED' : 'AVATAR_MODERATION_REJECTED',
        resourceType: 'AthleteAvatar',
        resourceId: existing.id,
        detailsJson: JSON.stringify({ reason: reason || null, isUnder18: existing.isUnder18 }),
      },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

avatarModerationAdminRoutes.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.athleteAvatar.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Avatar not found.' } });
    }
    await prisma.athleteAvatar.delete({ where: { id: existing.id } });
    await prisma.auditLog.create({
      data: {
        userId: String((req as any).user?.userId || '') || null,
        action: 'AVATAR_ADMIN_DELETED',
        resourceType: 'AthleteAvatar',
        resourceId: existing.id,
        detailsJson: JSON.stringify({ ownerUserId: existing.userId }),
      },
    });
    res.json({ success: true, deleted: true });
  } catch (err) {
    next(err);
  }
});
