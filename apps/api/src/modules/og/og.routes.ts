import { Router, Request, Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import { config } from '../../config/index.js';

const router = Router();

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function absoluteUrl(base: string, maybeRelative?: string | null): string {
  const fallback = `${base}/brand/sports-ghuru-logo.png`;
  if (!maybeRelative) return fallback;
  const trimmed = String(maybeRelative).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${base}${trimmed}`;
  return fallback;
}

function renderOgHtml(opts: {
  title: string;
  description: string;
  image: string;
  url: string;
  type?: string;
}) {
  const t = esc(opts.title);
  const d = esc(opts.description.slice(0, 200));
  const img = esc(opts.image);
  const u = esc(opts.url);
  const ogType = esc(opts.type || 'website');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${t}</title>
  <meta name="description" content="${d}" />
  <meta property="og:site_name" content="Sports Ghuru" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:title" content="${t}" />
  <meta property="og:description" content="${d}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:url" content="${u}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${t}" />
  <meta name="twitter:description" content="${d}" />
  <meta name="twitter:image" content="${img}" />
  <meta http-equiv="refresh" content="0;url=${u}" />
</head>
<body style="background:#060B19;color:#f8fafc;font-family:sans-serif;padding:24px;">
  <h1>${t}</h1>
  <p>${d}</p>
  <p><a href="${u}" style="color:#34d399;">Open on Sports Ghuru →</a></p>
</body>
</html>`;
}

/**
 * Dynamic crawler-friendly OG metadata endpoint for WhatsApp, Facebook, X, Telegram & LinkedIn.
 * Never exposes private phone numbers or non-public minor data.
 */
const ALLOWED_OG_KINDS = new Set(['news', 'tournaments', 'academies', 'matches', 'athletes']);
const CRAWLER_UA_RE = /(whatsapp|facebookexternalhit|twitterbot|linkedinbot|telegrambot|slackbot|discordbot)/i;

router.get('/:kind/:slugOrId', async (req: Request, res: Response, next) => {
  // On single-server hosting (SERVE_WEB_DIST=true), only intercept social crawlers
  // mounted at root '/'. Real browsers fall through to the React SPA index.html.
  const isRootMount = !req.baseUrl || req.baseUrl === '/';
  if (isRootMount && process.env.SERVE_WEB_DIST === 'true') {
    const ua = String(req.headers['user-agent'] || '');
    if (!CRAWLER_UA_RE.test(ua)) return next();
  }
  const base = (config.frontendUrl || 'https://sports-ghuru-website.vercel.app').replace(/\/$/, '');
  const kind = String(req.params.kind || '').toLowerCase();
  if (!ALLOWED_OG_KINDS.has(kind)) return next();
  const key = String(req.params.slugOrId || '').trim();

  let title = 'Sports Ghuru — Play. Celebrate. Showcase.';
  let description =
    'Live scoring across 12 sports, verified athlete passports, free academy trials, tournaments, and English & Tamil sports news.';
  let image = `${base}/brand/sports-ghuru-logo.png`;
  let url = base;
  let type = 'website';

  try {
    if (kind === 'news') {
      url = `${base}/news/${encodeURIComponent(key)}`;
      type = 'article';
      const article = await prisma.newsArticle.findUnique({
        where: { slug: key },
        select: { title: true, metaTitle: true, summary: true, metaDescription: true, imageUrl: true, ogImageUrl: true, status: true },
      });
      if (article && article.status === 'PUBLISHED') {
        title = `${article.metaTitle || article.title} | Sports Ghuru`;
        description = article.metaDescription || article.summary || description;
        image = absoluteUrl(base, article.ogImageUrl || article.imageUrl);
      }
    } else if (kind === 'tournaments') {
      url = `${base}/tournaments/${encodeURIComponent(key)}`;
      const t = await prisma.tournament.findUnique({
        where: { slug: key },
        select: { title: true, sport: true, locality: true, city: true, venue: true },
      });
      if (t) {
        title = `${t.title} — ${t.sport} Tournament | Sports Ghuru`;
        description = `Follow fixtures, standings, live scores and registration for ${t.title} (${t.locality || t.venue || t.city || 'Chennai'}).`;
      }
    } else if (kind === 'academies') {
      url = `${base}/academies/${encodeURIComponent(key)}`;
      const a = await prisma.academy.findUnique({
        where: { slug: key },
        select: { name: true, sportsJson: true, coverImageUrl: true, description: true },
      });
      if (a) {
        let sportsText = 'Multi-Sport';
        try {
          const parsed = JSON.parse(a.sportsJson || '[]');
          if (Array.isArray(parsed) && parsed.length > 0) sportsText = parsed.slice(0, 3).join(', ');
        } catch {}
        title = `${a.name} — Book Free Trial | Sports Ghuru`;
        description = a.description || `${sportsText} coaching in Chennai. Book a 100% free trial session on Sports Ghuru.`;
        image = absoluteUrl(base, a.coverImageUrl);
      }
    } else if (kind === 'matches') {
      url = `${base}/matches/${encodeURIComponent(key)}`;
      const m = await prisma.scoringMatch.findUnique({
        where: { id: key },
        select: {
          title: true,
          sport: true,
          venue: true,
          team1Name: true,
          team2Name: true,
        },
      });
      if (m) {
        const pair = m.team1Name && m.team2Name ? `${m.team1Name} vs ${m.team2Name}` : m.title;
        title = `${pair} — ${m.sport} Scorecard | Sports Ghuru`;
        description = `Live ${m.sport} scorecard & highlights${m.venue ? ` from ${m.venue}` : ''}. Open directly on Sports Ghuru — no app install needed.`;
      }
    } else if (kind === 'athletes') {
      url = `${base}/athletes/${encodeURIComponent(key)}`;
      type = 'profile';
      const p = await prisma.athleteProfile.findUnique({
        where: { shareSlug: key },
        select: { displayName: true, city: true, isPublic: true, isMinor: true, photoUrl: true, coverImageUrl: true },
      });
      if (p && p.isPublic && !p.isMinor) {
        title = `${p.displayName} — Athlete Passport | Sports Ghuru`;
        description = `Verified athlete passport${p.city ? ` • ${p.city}` : ''}. View stats, milestones & trading card on Sports Ghuru.`;
        image = absoluteUrl(base, p.photoUrl || p.coverImageUrl);
      }
    }
  } catch {
    // Graceful fallback to brand OG tags
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  res.status(200).send(renderOgHtml({ title, description, image, url, type }));
});

export const ogRoutes = router;
