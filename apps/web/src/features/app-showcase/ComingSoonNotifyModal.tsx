import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCircle2, Share2, X, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import { trackShowcaseEvent } from './appShowcaseData.js';

export const NOTIFY_ROLES = [
  { id: 'player', label: 'Player' },
  { id: 'parent', label: 'Parent' },
  { id: 'coach', label: 'Coach' },
  { id: 'academy_owner', label: 'Academy Owner' },
  { id: 'tournament_organiser', label: 'Organiser' },
  { id: 'scorer', label: 'Scorer' },
  { id: 'fan', label: 'Fan' },
] as const;

export const STORAGE_NOTIFY_KEY = 'sg_app_notify_status';
export const STORAGE_NOTIFY_LAST5 = 'sg_app_notify_mobile_last5';
export const STORAGE_AUTO_CLOSED = 'sg_app_popup_auto_closed';

const ROLE_DELIGHT: Record<string, string> = {
  player: 'Get your squad ready.',
  parent: "Follow your child's matches live, soon.",
  coach: 'Your academy tools are coming.',
  academy_owner: 'Trials, batches and bookings — soon.',
  tournament_organiser: 'Tournament hosting tools are coming.',
  scorer: 'Fast mobile scoring & profile, soon.',
  fan: 'Live scores in your pocket, soon.',
};

function spawnBrandConfetti() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#2563eb', '#06b6d4', '#10b981', '#f5c451'];
  const count = window.innerWidth < 640 ? 44 : 76;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * 0.36;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'as-confetti-dot';
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
    dot.style.background = colors[i % (i % 7 === 0 ? 4 : 3)];
    dot.style.borderRadius = i % 2 === 0 ? '2px' : '9999px';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 110 + Math.random() * 210;
    dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    dot.style.setProperty('--dy', `${Math.sin(angle) * dist - 60}px`);
    document.body.appendChild(dot);
    window.setTimeout(() => dot.remove(), 1700);
  }
}

interface NotifyFormProps {
  sourceCta: string;
  defaultRole?: string;
  compact?: boolean;
  onSuccess?: (result: { already: boolean; masked: string; role: string; channel: string }) => void;
}

export const NotifyLeadForm: React.FC<NotifyFormProps> = ({
  sourceCta,
  defaultRole = '',
  compact = false,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(defaultRole);
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ already: boolean; masked: string; role: string; channel: string } | null>(null);

  const normalizeDigits = (val: string) => {
    let d = val.replace(/\D/g, '');
    if (d.startsWith('91') && d.length === 12) d = d.slice(2);
    if (d.startsWith('0') && d.length === 11) d = d.slice(1);
    return d.slice(0, 10);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = normalizeDigits(mobile);
    const cleanEmail = email.trim().toLowerCase();

    if (!digits && !cleanEmail) {
      setError('Enter a 10-digit Indian mobile number or your email address.');
      return;
    }
    if (mobile.trim() && !/^[6-9]\d{9}$/.test(digits)) {
      setError('Indian mobile numbers are 10 digits starting with 6, 7, 8 or 9.');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!role) {
      setError('Select who you are so we send the right launch update.');
      return;
    }
    if (!consent) {
      setError('Please tick the box so we have your permission to notify you.');
      return;
    }

    const channel = digits ? (whatsappOptIn ? 'whatsapp' : 'sms') : 'email';
    setSubmitting(true);
    trackShowcaseEvent('notify_submit_attempt', { role, channel, source: sourceCta });

    try {
      const params = new URLSearchParams(window.location.search);
      const res = await api.post('/app-launch/notify', {
        name: name.trim(),
        mobile: digits,
        email: cleanEmail,
        role,
        channel,
        consent: true,
        consentVersion: 'v1-2026-12',
        sourceCta,
        utmSource: params.get('utm_source') || undefined,
        utmMedium: params.get('utm_medium') || undefined,
        utmCampaign: params.get('utm_campaign') || undefined,
        website,
      });
      const already = res.data?.status === 'already_subscribed';
      const masked = digits
        ? `+91 ••••• ${digits.slice(-5)}`
        : `${cleanEmail[0]}•••${cleanEmail.slice(cleanEmail.indexOf('@'))}`;
      try {
        localStorage.setItem(STORAGE_NOTIFY_KEY, 'registered');
        if (digits) localStorage.setItem(STORAGE_NOTIFY_LAST5, digits.slice(-5));
      } catch {
        // ignore storage errors
      }
      if (!already) spawnBrandConfetti();
      trackShowcaseEvent(already ? 'notify_already_subscribed' : 'notify_subscribed', {
        role,
        channel,
        hasMobile: Boolean(digits),
        hasEmail: Boolean(cleanEmail),
      });
      const result = { already, masked, role, channel };
      setDone(result);
      onSuccess?.(result);
    } catch (err: any) {
      const msg =
        err?.response?.data?.error?.message ||
        "Couldn't save right now. Check your connection and try again.";
      setError(msg);
      trackShowcaseEvent('notify_error', { code: String(err?.response?.status || 'network') });
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    const shareText = `Sports Ghuru app is launching soon — live scoring across 12 sports, 136 celebrations & MVP posters! Join the launch list: ${window.location.origin}/app?utm_source=share&utm_medium=whatsapp`;
    return (
      <div className="text-center space-y-4 py-2">
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9 text-emerald-400" />
        </div>
        <div>
          <h4 className="text-2xl font-extrabold text-white">
            {done.already ? "You're already on the list!" : "You're on the list!"}
          </h4>
          <p className="text-sm text-cyan-300 font-semibold mt-1">
            Launch day, first message unakku dhaan.
          </p>
        </div>
        <p className="text-[15px] text-slate-300 leading-relaxed">
          We&apos;ll send one {done.channel === 'email' ? 'email' : done.channel === 'whatsapp' ? 'WhatsApp message' : 'SMS'} to{' '}
          <strong className="text-white tabular-nums">{done.masked}</strong> the moment Sports Ghuru launches on Google Play.{' '}
          <span className="text-emerald-300">{ROLE_DELIGHT[done.role] || ''}</span>
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => spawnBrandConfetti()}
            className="flex-1 min-h-[48px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[15px] inline-flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" /> Tell Your Team
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      {/* Honeypot hidden field */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {!compact && (
        <div>
          <label className="block text-[13px] font-semibold text-slate-300 mb-1">
            Your name (optional)
          </label>
          <input
            type="text"
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Arun"
            autoComplete="name"
            className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#050b14] border border-sky-300/20 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      )}

      <div className={compact ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-3'}>
        <div>
          <label className="block text-[13px] font-semibold text-slate-300 mb-1">
            Mobile number (+91)
          </label>
          <div className="flex items-center min-h-[50px] rounded-xl bg-[#050b14] border border-sky-300/20 focus-within:border-cyan-400 overflow-hidden">
            <span className="px-3 text-sm font-bold text-slate-300 border-r border-sky-300/15 select-none">
              +91
            </span>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="98765 43210"
              className="flex-1 min-w-0 px-3 py-2.5 bg-transparent text-base text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-slate-300 mb-1">
            Email (or leave blank if mobile given)
          </label>
          <input
            type="email"
            maxLength={120}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full min-h-[50px] px-3.5 rounded-xl bg-[#050b14] border border-sky-300/20 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      <div>
        <div className="text-[13px] font-semibold text-slate-300 mb-1.5">I am a… *</div>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Select your role">
          {NOTIFY_ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={role === r.id}
              onClick={() => setRole(r.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[13px] font-bold border transition ${
                role === r.id
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-[#050b14] border-sky-300/15 text-slate-300 hover:border-cyan-400/50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {mobile.trim() && (
        <label className="flex items-start gap-2.5 text-[13px] text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={whatsappOptIn}
            onChange={(e) => setWhatsappOptIn(e.target.checked)}
            className="mt-1 w-4 h-4 accent-emerald-500 shrink-0"
          />
          <span>Prefer WhatsApp launch alert (otherwise SMS).</span>
        </label>
      )}

      <label className="flex items-start gap-2.5 text-[13px] text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 w-4 h-4 accent-cyan-500 shrink-0"
        />
        <span>
          Notify me once when the Sports Ghuru Android app launches on Google Play. No spam.{' '}
          <Link to="/privacy" className="text-cyan-300 underline">Privacy Policy</Link>.
        </span>
      </label>

      {error && (
        <div role="alert" className="px-3.5 py-2.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-[13px] font-semibold">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="as-grad-btn w-full min-h-[54px] rounded-2xl font-extrabold text-[15px] inline-flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
      >
        <Bell className="w-4 h-4" />
        {submitting ? 'Saving…' : 'Notify Me on Launch'}
      </button>

      <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        One launch message. No spam. We never sell your number.
      </p>
    </form>
  );
};

interface ComingSoonNotifyModalProps {
  isOpen: boolean;
  sourceCta: string;
  trigger?: 'cta' | 'timed' | 'exit_intent';
  onClose: () => void;
}

export const ComingSoonNotifyModal: React.FC<ComingSoonNotifyModalProps> = ({
  isOpen,
  sourceCta,
  trigger = 'cta',
  onClose,
}) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    trackShowcaseEvent('notify_popup_open', { cta_id: sourceCta, trigger });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    window.setTimeout(() => closeRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleClose = () => {
    if (trigger !== 'cta') {
      try {
        localStorage.setItem(STORAGE_AUTO_CLOSED, new Date().toISOString());
      } catch {
        // ignore
      }
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sg-notify-title"
      aria-describedby="sg-notify-sub"
    >
      <div
        className="fixed inset-0 bg-[#030814]/80 backdrop-blur-md"
        onClick={handleClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full sm:max-w-[480px] max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0a1626] border border-cyan-400/35 shadow-[0_24px_80px_rgba(6,182,212,0.2)] p-5 sm:p-7">
        <div className="absolute inset-x-0 top-0 h-1 rounded-t-3xl bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400" />
        <button
          ref={closeRef}
          type="button"
          onClick={handleClose}
          aria-label="Close popup"
          className="absolute right-3 top-3 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5 pt-1">
          <div className="flex justify-center mb-3">
            <GhuruEyeMark size={52} className="w-13 h-13 drop-shadow-[0_0_18px_rgba(34,211,238,0.45)]" />
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold uppercase tracking-wider mb-2">
            Android App — Coming Soon
          </span>
          <h3 id="sg-notify-title" className="text-2xl font-extrabold text-white tracking-tight">
            Almost There, Champion!
          </h3>
          <p id="sg-notify-sub" className="text-sm text-cyan-300 font-semibold mt-1">
            App ready aagitu irukku — periya entry varum.
          </p>
        </div>

        <NotifyLeadForm sourceCta={sourceCta} />

        <div className="mt-4 text-center space-y-1.5">
          <button
            type="button"
            onClick={handleClose}
            className="text-sm text-slate-400 hover:text-white font-semibold"
          >
            Maybe later
          </button>
          <p className="text-xs text-slate-500">
            Android launches first. iPhone users — the website works in your browser meanwhile.
          </p>
        </div>
      </div>
    </div>
  );
};
