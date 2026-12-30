import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Modal } from './Modal.js';
import {
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  QrCode,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

export interface UpiPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  amountInr: number;
  paymentNote: string;
  referenceCode?: string;
  upiId?: string;
  payeeName?: string;
  whatsappPhone?: string;
  onSubmitted?: (utr: string) => void;
}

const DEFAULT_UPI_ID =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_UPI_ID) || 'sportsghuru@upi';
const DEFAULT_PAYEE_NAME =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_UPI_PAYEE_NAME) ||
  'Sports Ghuru';
const DEFAULT_WHATSAPP =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPPORT_WHATSAPP) ||
  '919840112233';

export function buildUpiUri(opts: {
  upiId: string;
  payeeName: string;
  amountInr: number;
  note: string;
}): string {
  const params = new URLSearchParams({
    pa: opts.upiId,
    pn: opts.payeeName,
    am: String(Number(opts.amountInr || 0).toFixed(2)),
    cu: 'INR',
    tn: opts.note.slice(0, 60),
  });
  return `upi://pay?${params.toString()}`;
}

export const UpiPaymentModal: React.FC<UpiPaymentModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  amountInr,
  paymentNote,
  referenceCode,
  upiId = DEFAULT_UPI_ID,
  payeeName = DEFAULT_PAYEE_NAME,
  whatsappPhone = DEFAULT_WHATSAPP,
  onSubmitted,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utr, setUtr] = useState('');
  const [error, setError] = useState('');
  const [submittedUtr, setSubmittedUtr] = useState<string | null>(null);

  const upiUri = buildUpiUri({ upiId, payeeName, amountInr, note: paymentNote });

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    QRCode.toDataURL(upiUri, { width: 240, margin: 1, color: { dark: '#060B19', light: '#FFFFFF' } })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, upiUri]);

  const handleClose = () => {
    setError('');
    setSubmittedUtr(null);
    setUtr('');
    onClose();
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(upiId).catch(() => {});
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  const handleSubmitUtr = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = utr.trim().replace(/\s+/g, '');
    if (!/^[A-Za-z0-9]{8,24}$/.test(cleaned)) {
      setError('Enter the valid UPI Transaction ID / UTR (8–24 characters from your UPI app).');
      return;
    }
    setError('');
    setSubmittedUtr(cleaned);
    onSubmitted?.(cleaned);
  };

  const waMessage = encodeURIComponent(
    [
      `Sports Ghuru — UPI Payment Confirmation`,
      `Purpose: ${paymentNote}`,
      referenceCode ? `Ref: ${referenceCode}` : '',
      `Amount: ₹${amountInr}`,
      `UPI ID Paid To: ${upiId}`,
      submittedUtr ? `UTR / Txn ID: ${submittedUtr}` : '',
      `Please verify and confirm.`,
    ]
      .filter(Boolean)
      .join('\n')
  );

  const cleanWaPhone = whatsappPhone.replace(/[^\d]/g, '');
  const waHref = `https://wa.me/${cleanWaPhone}?text=${waMessage}`;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} subtitle={subtitle || 'Direct UPI Payment (No Gateway Fee)'}>
      {submittedUtr ? (
        <div className="space-y-4 text-center py-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-black text-white">UTR Submitted — Verification Pending</h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Your UPI reference <span className="font-mono font-bold text-emerald-300">{submittedUtr}</span> for{' '}
              <strong className="text-white">₹{amountInr}</strong> has been noted. Activation happens only after our
              team verifies the credit in the bank statement.
            </p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> Send Confirmation on WhatsApp
          </a>
          <button
            type="button"
            onClick={handleClose}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitUtr} className="space-y-4 text-xs text-slate-300">
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span>Payable Amount</span>
              <strong className="text-base text-white font-black">₹{amountInr}</strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>UPI ID</span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-emerald-300 select-all">{upiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-100"
                  title="Copy UPI ID"
                >
                  {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            {referenceCode && (
              <div className="flex items-center justify-between">
                <span>Reference</span>
                <span className="font-mono text-slate-200">{referenceCode}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-white text-slate-950">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt={`UPI QR code for ${payeeName}`} className="w-44 h-44 object-contain" />
            ) : (
              <div className="w-44 h-44 flex flex-col items-center justify-center text-slate-500 gap-2">
                <QrCode className="w-10 h-10" />
                <span className="text-[11px] font-semibold">Generating QR…</span>
              </div>
            )}
            <span className="text-[11px] font-bold text-slate-700 text-center">
              Scan with GPay, PhonePe, Paytm, or BHIM
            </span>
          </div>

          <a
            href={upiUri}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open UPI App &amp; Pay ₹{amountInr}
          </a>

          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <label htmlFor="sg-upi-utr" className="block text-[11px] font-bold text-slate-200">
              After paying, enter your 12-digit UTR / Transaction ID *
            </label>
            <input
              id="sg-upi-utr"
              type="text"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              placeholder="e.g. 436512345678"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-400 outline-none font-mono text-white text-xs"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Status stays Pending until bank credit is verified. No card details collected.</span>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs transition-all"
          >
            Submit UTR for Verification
          </button>
        </form>
      )}
    </Modal>
  );
};
