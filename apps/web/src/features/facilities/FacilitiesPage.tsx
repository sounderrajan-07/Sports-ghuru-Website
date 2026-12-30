import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api.js';
import { Badge } from '../../components/common/Badge.js';
import { Modal } from '../../components/common/Modal.js';
import {
  MapPin,
  Phone,
  CheckCircle2,
  Star,
  MessageCircle,
  Calendar,
  Building2,
} from 'lucide-react';
import { CHENNAI_LOCALITIES } from '@sports-ghuru/shared';

const SUPPORT_WA =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPPORT_WHATSAPP) ||
  '919840112233';

export const FacilitiesPage: React.FC = () => {
  const [facilities, setFacilities] = useState<any[]>([]);
  const [locality, setLocality] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [enquiryFacility, setEnquiryFacility] = useState<any | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [slot, setSlot] = useState('06:00 PM - 07:00 PM');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const fetchFacilities = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (locality) params.set('locality', locality);
        const res = await api.get(`/facilities?${params.toString()}`);
        if (res.data.success) {
          setFacilities(res.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load facilities', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFacilities();
  }, [locality]);

  const cleanPhone = (raw?: string) => {
    const digits = String(raw || '').replace(/[^\d]/g, '');
    if (!digits) return SUPPORT_WA;
    return digits.length === 10 ? `91${digits}` : digits;
  };

  const buildWaHref = (fac: any, custom?: { name: string; phone: string; date: string; slot: string }) => {
    const text = custom
      ? `Hi, I'd like to enquire about booking ${fac.name} (${fac.locality}).\nName: ${custom.name}\nMobile: ${custom.phone}\nDate: ${custom.date}\nPreferred Slot: ${custom.slot}\n(Via Sports Ghuru)`
      : `Hi, I'd like to check slot availability for ${fac.name} (${fac.locality}). (Via Sports Ghuru)`;
    return `https://wa.me/${cleanPhone(fac.contactPhone)}?text=${encodeURIComponent(text)}`;
  };

  const handleSubmitEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryFacility) return;
    setSent(true);
  };

  return (
    <div
      className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 pb-28 sg-text-ink"
      style={{ background: 'var(--sg-bg-main)' }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Badge variant="verified" className="mb-2">Chennai Turfs &amp; Arenas</Badge>
          <h1 className="text-3xl sm:text-4xl font-black sg-text-ink">
            Sports Grounds &amp; Turfs in Chennai
          </h1>
          <p className="text-sm sg-muted-text mt-1">
            Discover football astroturfs, badminton courts, cricket nets, and multi-sport complexes.
            Send a direct WhatsApp enquiry or call the venue to confirm live slots (pay at venue / direct UPI).
          </p>
        </div>

        {/* Filter */}
        <div className="sg-card border border-[var(--border)] rounded-2xl p-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <select
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            aria-label="Filter by Chennai locality"
            className="w-full sm:w-72 rounded-xl px-3 py-2.5 text-xs font-semibold border border-[var(--border)] sg-text-ink"
            style={{ background: 'var(--sg-bg-main)' }}
          >
            <option value="">All Chennai Localities</option>
            {CHENNAI_LOCALITIES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          <a
            href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(
              'Hi Sports Ghuru, I own a turf/ground in Chennai and would like to list it on Sports Ghuru.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors shrink-0"
          >
            <Building2 className="w-3.5 h-3.5" /> List Your Turf / Ground
          </a>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-2xl sg-card border border-[var(--border)] animate-pulse" />
            ))}
          </div>
        ) : facilities.length === 0 ? (
          <div className="sg-card border border-[var(--border)] rounded-3xl p-10 text-center space-y-3 max-w-xl mx-auto">
            <MapPin className="w-8 h-8 text-emerald-500 mx-auto" />
            <h2 className="text-lg font-black sg-text-ink">
              {locality ? `No turfs listed in ${locality} yet` : 'No turfs listed yet'}
            </h2>
            <p className="text-xs sg-muted-text leading-relaxed">
              We only show real verified Chennai venues — no fake slots. Own a turf, court, or cricket net?
              Message us on WhatsApp to get listed free.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {locality && (
                <button
                  type="button"
                  onClick={() => setLocality('')}
                  className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-bold sg-text-ink"
                >
                  Show All Areas
                </button>
              )}
              <a
                href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(
                  'Hi Sports Ghuru, I would like to list my turf/ground.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp to List Venue
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map((fac) => (
              <div
                key={fac.id}
                className="sg-card border border-[var(--border)] rounded-2xl p-6 hover:border-emerald-500/40 transition-all shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="sport">{fac.sport}</Badge>
                    {Number(fac.rating || 0) > 0 && (
                      <span className="text-xs font-bold text-amber-500 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {fac.rating}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-lg sg-text-ink mb-1">{fac.name}</h3>
                  <span className="text-xs text-emerald-500 font-semibold block mb-3">{fac.facilityType}</span>

                  <p className="text-xs sg-muted-text flex items-center gap-2 mb-4">
                    <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{fac.addressLine1}, {fac.locality}</span>
                  </p>

                  {Array.isArray(fac.amenities) && fac.amenities.length > 0 && (
                    <div className="space-y-1.5 pt-3 border-t border-[var(--border)] text-xs sg-text-ink">
                      {fac.amenities.map((amenity: string) => (
                        <div key={amenity} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] sg-muted-text block uppercase font-bold">Rate From</span>
                      <span className="text-sm font-black sg-text-ink">
                        {fac.hourlyRateInr ? `₹${fac.hourlyRateInr}/hr` : 'Confirm with venue'}
                      </span>
                    </div>
                    <a
                      href={`tel:${fac.contactPhone}`}
                      className="px-3 py-2 border border-[var(--border)] hover:border-emerald-500/50 sg-text-ink font-bold text-xs rounded-xl transition-colors inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSent(false);
                        setEnquiryFacility(fac);
                      }}
                      className="py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Enquire Slot
                    </button>
                    <a
                      href={buildWaHref(fac)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={!!enquiryFacility}
        onClose={() => {
          setSent(false);
          setEnquiryFacility(null);
        }}
        title="Slot Availability Enquiry"
        subtitle={enquiryFacility ? `${enquiryFacility.name} · ${enquiryFacility.locality}` : undefined}
      >
        {enquiryFacility && sent ? (
          <div className="space-y-4 text-center py-2 text-xs text-slate-300">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h4 className="text-base font-black text-white">Ready to Send to Venue</h4>
            <p className="leading-relaxed">
              Live slot availability is confirmed directly with the turf owner (no fake slots or online fee charged here).
              Tap below to send your request straight on WhatsApp.
            </p>
            <a
              href={buildWaHref(enquiryFacility, { name, phone, date, slot })}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Send Slot Request on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setEnquiryFacility(null);
              }}
              className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitEnquiry} className="space-y-3 text-xs text-slate-300">
            <div>
              <label className="block font-bold mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Karthik"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9840112233"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold mb-1">Preferred Date *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Preferred Time</label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  <option>06:00 AM - 07:00 AM</option>
                  <option>07:00 AM - 08:00 AM</option>
                  <option>05:00 PM - 06:00 PM</option>
                  <option>06:00 PM - 07:00 PM</option>
                  <option>07:00 PM - 08:00 PM</option>
                  <option>08:00 PM - 09:00 PM</option>
                </select>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              No login needed. Venue confirms slot &amp; accepts direct UPI or pay-at-venue.
            </p>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black"
            >
              Continue to WhatsApp Confirmation
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};
