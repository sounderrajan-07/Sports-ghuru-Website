import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { GhuruFullLogo } from './GhuruEyeLogo.js';

export const Footer: React.FC = () => {
  return (
    <footer className="sg-footer-band sg-on-dark relative pt-16 pb-28 lg:pb-20 safe-bottom-bar overflow-hidden">
      {/* Crisp Diamond Spark top gradient accent border */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-96 h-48 rounded-full blur-3xl opacity-15"
        style={{ background: 'radial-gradient(circle, #06b6d4, #10b981, transparent)' }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center group" aria-label="Sports Ghuru Home">
              <GhuruFullLogo className="h-12 sm:h-14 group-hover:scale-[1.02] transition-transform" />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Play. Celebrate. Showcase. Chennai&apos;s multi-sport platform for live scoring across 12 sports, verified
              athlete passports, free academy trials, tournaments, and English &amp; Tamil sports news.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-950/40 border border-emerald-800/40 px-3 py-1.5 rounded-lg w-fit">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              Verified Academies &amp; Guardian-First Child Safety
            </div>
            <div>
              <Link
                to="/app"
                className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/35 px-3.5 py-2 rounded-xl transition-colors"
              >
                Sports Ghuru App — Coming Soon on Google Play →
              </Link>
            </div>
            <div className="text-xs text-slate-500 pt-1">
              Editorial partners:{' '}
              <span className="text-slate-300 font-semibold">News Ghuru</span> &amp;{' '}
              <span className="text-slate-300 font-semibold">Amaze Times</span>
            </div>
          </div>

          {/* Sports Categories */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Top Sports</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/academies?sport=Cricket" className="hover:text-white transition-colors">Cricket Academies</Link></li>
              <li><Link to="/academies?sport=Kabaddi" className="hover:text-white transition-colors">Kabaddi Training</Link></li>
              <li><Link to="/academies?sport=Football" className="hover:text-white transition-colors">Football Academies</Link></li>
              <li><Link to="/academies?sport=Badminton" className="hover:text-white transition-colors">Badminton Arenas</Link></li>
              <li><Link to="/academies?sport=Basketball" className="hover:text-white transition-colors">Basketball Courts</Link></li>
              <li><Link to="/academies?sport=Swimming" className="hover:text-white transition-colors">Swimming &amp; Chess</Link></li>
            </ul>
          </div>

          {/* Explore & Chennai Areas */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/scores" className="hover:text-white transition-colors">Live Scores</Link></li>
              <li><Link to="/facilities" className="hover:text-white transition-colors">Turfs &amp; Grounds</Link></li>
              <li><Link to="/tournaments" className="hover:text-white transition-colors">Tournaments</Link></li>
              <li><Link to="/news" className="hover:text-white transition-colors">Sports News (EN/TA)</Link></li>
              <li><Link to="/academies?locality=Anna+Nagar" className="hover:text-white transition-colors">Anna Nagar &amp; Velachery</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Sports Ghuru</Link></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Get in Touch</h4>
            <div className="space-y-3 text-sm text-slate-400">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                Anna Nagar, Chennai, TN 600040
              </p>
              <a href="tel:+919840112233" className="flex items-center gap-2 hover:text-white transition-colors">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                +91 98401 12233
              </a>
              <a href="mailto:support@sportsghuru.in" className="flex items-center gap-2 hover:text-white transition-colors">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                support@sportsghuru.in
              </a>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/list-your-academy"
                className="sg-footer-btn inline-block text-xs font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-lg transition-colors border border-slate-700"
              >
                List Academy
              </Link>
              <Link
                to="/contact"
                className="inline-block text-xs font-bold text-emerald-400 bg-emerald-950/40 hover:bg-emerald-900/50 px-3.5 py-2 rounded-lg transition-colors border border-emerald-800/50"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Sports Ghuru. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/refund" className="hover:text-white transition-colors">UPI &amp; Refund Policy</Link>
            <Link to="/child-safety" className="hover:text-white transition-colors">Child Safety</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
