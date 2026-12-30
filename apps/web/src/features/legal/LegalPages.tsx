import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  HeartHandshake,
  Info,
  Newspaper,
} from 'lucide-react';

interface LegalLayoutProps {
  badge: string;
  title: string;
  updatedAt?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const LegalLayout: React.FC<LegalLayoutProps> = ({
  badge,
  title,
  updatedAt = '30 December 2026',
  icon,
  children,
}) => (
  <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 pb-28 sg-text-ink" style={{ background: 'var(--sg-bg-main)' }}>
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold sg-muted-text hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Sports Ghuru
      </Link>

      <header className="sg-card rounded-3xl p-6 sm:p-8 border border-[var(--border)] space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-xs font-extrabold uppercase tracking-wider">
          {icon}
          <span>{badge}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black sg-text-ink tracking-tight">{title}</h1>
        <p className="text-xs sg-muted-text">Last updated: {updatedAt} · Sports Ghuru, Chennai, Tamil Nadu</p>
      </header>

      <div className="sg-card rounded-3xl p-6 sm:p-8 border border-[var(--border)] space-y-6 text-sm leading-relaxed sg-text-ink">
        {children}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs sg-muted-text pt-2">
        <Link to="/about" className="hover:text-emerald-400 underline-offset-4 hover:underline">About</Link>
        <span>•</span>
        <Link to="/contact" className="hover:text-emerald-400 underline-offset-4 hover:underline">Contact</Link>
        <span>•</span>
        <Link to="/privacy" className="hover:text-emerald-400 underline-offset-4 hover:underline">Privacy Policy</Link>
        <span>•</span>
        <Link to="/terms" className="hover:text-emerald-400 underline-offset-4 hover:underline">Terms of Service</Link>
        <span>•</span>
        <Link to="/refund" className="hover:text-emerald-400 underline-offset-4 hover:underline">UPI &amp; Refund Policy</Link>
        <span>•</span>
        <Link to="/child-safety" className="hover:text-emerald-400 underline-offset-4 hover:underline">Child Safety</Link>
      </div>
    </div>
  </div>
);

export const PrivacyPolicyPage: React.FC = () => (
  <LegalLayout badge="Privacy & Data" title="Privacy Policy" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">1. What We Collect</h2>
      <p>
        Sports Ghuru collects only the information needed to operate verified athlete passports, academy free trial bookings,
        tournament registrations, live scoring, and editorial notifications: name, mobile number, email (optional where noted),
        selected sport, locality, and match statistics you choose to record or publish.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">2. Public Pages &amp; Phone Number Protection</h2>
      <p>
        Public match scorecards, shareable posters, tournament brackets, athlete passports, and single-purpose invite links
        (<code>/invite/:token</code>) <strong>never display personal phone numbers</strong>. Player lookups require exact
        authenticated matches and mask contact details.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">3. Payments &amp; Financial Privacy</h2>
      <p>
        Sports Ghuru currently uses direct UPI payments (QR / <code>upi://pay</code> link) with manual UTR verification.
        We do not collect or store credit/debit card numbers, CVVs, or UPI PINs on our servers.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">4. Minor &amp; Guardian Consent</h2>
      <p>
        Trial bookings and public profiles for athletes under 18 require guardian consent. Talent discovery and contact
        requests remain disabled unless explicitly opted in with guardian approval.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">5. Data Deletion &amp; Corrections</h2>
      <p>
        To update, hide, or delete your account or athlete profile data, email{' '}
        <a href="mailto:support@sportsghuru.in" className="text-emerald-500 font-semibold underline">
          support@sportsghuru.in
        </a>{' '}
        or visit our <Link to="/contact" className="text-emerald-500 font-semibold underline">Contact page</Link>.
      </p>
    </section>
  </LegalLayout>
);

export const TermsOfServicePage: React.FC = () => (
  <LegalLayout badge="Terms" title="Terms of Service" icon={<FileText className="w-3.5 h-3.5" />}>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">1. Platform Purpose</h2>
      <p>
        Sports Ghuru provides multi-sport live scoring, tournament management, verified athlete passports, academy discovery,
        free trial requests, coach/official/scorer directories, and sports news (English &amp; Tamil).
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">2. Verified vs Self-Scored Records</h2>
      <p>
        Matches scored directly by community users are labelled self-scored unless verified by an assigned official,
        tournament organiser, or platform moderator. Misleading stats, spam invites, or impersonation may result in suspension.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">3. Editorial &amp; Partner News Content</h2>
      <p>
        Sports news articles are published manually by the Sports Ghuru editorial team alongside attributed features shared
        with permission from <strong>News Ghuru</strong> and <strong>Amaze Times</strong>. Source credit is displayed on articles.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">4. Fair Play &amp; Non-Betting Rule</h2>
      <p>
        Sports Ghuru is strictly a grassroots and competitive sports platform. Real-money betting, gambling, or wagering is
        prohibited across all polls, leagues, and auctions.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">5. AI Explanations &amp; Rule Authority</h2>
      <p>
        AI summaries, commentary drafts, and planning suggestions are assistive only. Official sport rule engines, match
        officials, and human editors hold final authority.
      </p>
    </section>
  </LegalLayout>
);

export const RefundPolicyPage: React.FC = () => (
  <LegalLayout badge="UPI & Refunds" title="UPI Payment &amp; Refund Policy" icon={<CreditCard className="w-3.5 h-3.5" />}>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">1. How Direct UPI Payments Work</h2>
      <p>
        Payments for academy subscription plans and tournament entry fees are currently accepted via direct UPI (QR code or
        UPI app deep link). After paying, users submit their 8–24 character UTR / Transaction Reference ID.
      </p>
      <p>
        <strong>Status remains Pending Verification</strong> until our team or the tournament organiser confirms the credit
        in the receiving bank account. No payment is marked successful automatically without verification.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">2. Free Trial Bookings</h2>
      <p>
        Trial session requests submitted on Sports Ghuru are <strong>100% free</strong> unless an academy clearly notes
        otherwise before your visit.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">3. Refund Eligibility</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Duplicate / Incorrect UPI Transfer:</strong> Eligible for full refund after UTR verification (5–7 business days to source UPI account).</li>
        <li><strong>Cancelled Tournament:</strong> Tournament organiser handles refunds for collected entry fees upon cancellation notice.</li>
        <li><strong>Academy Subscriptions:</strong> Contact support within 7 days of activation for billing disputes before the cycle ends.</li>
      </ul>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">4. How to Request a Refund</h2>
      <p>
        Send your UTR number, payment date, amount, and purpose to{' '}
        <a href="mailto:support@sportsghuru.in" className="text-emerald-500 font-semibold underline">
          support@sportsghuru.in
        </a>{' '}
        or via WhatsApp on our <Link to="/contact" className="text-emerald-500 font-semibold underline">Contact page</Link>.
      </p>
    </section>
  </LegalLayout>
);

export const ChildSafetyPage: React.FC = () => (
  <LegalLayout badge="Safeguarding" title="Child Safety Standards" icon={<HeartHandshake className="w-3.5 h-3.5" />}>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">1. Guardian-First Youth Sports</h2>
      <p>
        Sports Ghuru supports school, academy, and youth tournaments across Tamil Nadu. Free trial bookings for minors require
        explicit guardian consent inside the booking form.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">2. Privacy Controls for Minors</h2>
      <p>
        Profiles flagged as minors (<code>isMinor: true</code>) support guardian-controlled visibility, restricted public contact
        details, and opt-in-only talent discovery. Personal phone numbers are never exposed on public passports or share posters.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">3. Zero-Tolerance Reporting</h2>
      <p>
        Any impersonation, inappropriate media, harassment, or unsafe academy/coach behaviour can be reported immediately via
        the profile <strong>Claim / Report</strong> button or directly to{' '}
        <a href="mailto:support@sportsghuru.in" className="text-emerald-500 font-semibold underline">
          support@sportsghuru.in
        </a>
        . Reports enter the moderator verification queue for priority review.
      </p>
    </section>
  </LegalLayout>
);

export const AboutPage: React.FC = () => (
  <LegalLayout badge="About Us" title="About Sports Ghuru" icon={<Info className="w-3.5 h-3.5" />}>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold">Chennai&apos;s Multi-Sport Identity — Play. Celebrate. Showcase.</h2>
      <p>
        Sports Ghuru connects grassroots and competitive athletes, parents, academies, coaches, match officials, scorers, and
        tournament organisers across <strong>12 sports</strong> — in both <strong>English and Tamil</strong>.
      </p>
      <p>
        Unlike single-sport apps or app-only funnels, every scorecard, tournament bracket, academy listing, invite link, and
        verified athlete passport opens directly on the web with no install wall and no login wall.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold flex items-center gap-2">
        <Newspaper className="w-4 h-4 text-emerald-500" /> Editorial Partners
      </h2>
      <p>
        Our sports newsroom combines original <strong>Sports Ghuru Desk</strong> stories (tournament heroes, MVPs, academy
        spotlights) with curated sports coverage shared by our partner teams at <strong>News Ghuru</strong> and{' '}
        <strong>Amaze Times</strong>.
      </p>
    </section>
  </LegalLayout>
);

export const ContactPage: React.FC = () => (
  <LegalLayout badge="Support" title="Contact Sports Ghuru" icon={<Mail className="w-3.5 h-3.5" />}>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="p-4 rounded-2xl border border-[var(--border)] space-y-1.5">
        <MapPin className="w-5 h-5 text-emerald-500" />
        <div className="text-xs font-extrabold uppercase tracking-wider sg-muted-text">Location</div>
        <div className="font-bold">Anna Nagar, Chennai</div>
        <div className="text-xs sg-muted-text">Tamil Nadu 600040, India</div>
      </div>
      <div className="p-4 rounded-2xl border border-[var(--border)] space-y-1.5">
        <Phone className="w-5 h-5 text-blue-500" />
        <div className="text-xs font-extrabold uppercase tracking-wider sg-muted-text">Phone / WhatsApp</div>
        <a href="tel:+919840112233" className="font-bold hover:text-emerald-500 block">+91 98401 12233</a>
        <a
          href="https://wa.me/919840112233?text=Hi%20Sports%20Ghuru%2C%20I%20have%20an%20enquiry."
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-emerald-500 hover:underline block"
        >
          Message on WhatsApp →
        </a>
      </div>
      <div className="p-4 rounded-2xl border border-[var(--border)] space-y-1.5">
        <Mail className="w-5 h-5 text-amber-500" />
        <div className="text-xs font-extrabold uppercase tracking-wider sg-muted-text">Email</div>
        <a href="mailto:support@sportsghuru.in" className="font-bold hover:text-emerald-500 block">
          support@sportsghuru.in
        </a>
        <div className="text-xs sg-muted-text">Grievance, academies &amp; UPI support</div>
      </div>
    </div>
    <section className="space-y-2 pt-2">
      <h2 className="text-base font-extrabold">Partner Enquiries</h2>
      <p>
        Academies, turf owners, coaches, scorers, and tournament organisers can onboard directly via{' '}
        <Link to="/list-your-academy" className="text-emerald-500 font-semibold underline">List Your Academy</Link>,{' '}
        <Link to="/organiser-portal" className="text-emerald-500 font-semibold underline">Host a Tournament</Link>, or{' '}
        <Link to="/scorers" className="text-emerald-500 font-semibold underline">Scorer Marketplace</Link>.
      </p>
    </section>
  </LegalLayout>
);
