import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';

interface ModerationItem {
  id: string;
  userId: string;
  displayName: string;
  sport: string;
  jerseyNumber?: string | null;
  area?: string | null;
  framedDataUrl?: string | null;
  isPrivate: boolean;
  publicOptIn: boolean;
  isUnder18: boolean;
  guardianName?: string | null;
  guardianConsentAt?: string | null;
  moderationStatus: string;
  moderationReason?: string | null;
  reportCount: number;
  lastReportReason?: string | null;
  updatedAt: string;
}

const STATUS_TABS = [
  { id: 'PENDING_REVIEW', label: 'Pending Review' },
  { id: 'REPORTED', label: 'Reported' },
  { id: 'APPROVED', label: 'Approved' },
  { id: 'REJECTED', label: 'Rejected' },
  { id: 'ALL', label: 'All' },
] as const;

export const AvatarModerationPanel: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>('PENDING_REVIEW');
  const [items, setItems] = useState<ModerationItem[]>([]);
  const [counts, setCounts] = useState({
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    reportedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = async (filter = statusFilter) => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await api.get(`/admin/avatars?status=${encodeURIComponent(filter)}`);
      if (res.data?.success) {
        setItems(res.data.data.items || []);
        setCounts(res.data.data.counts || counts);
      }
    } catch (err: any) {
      setMsg({
        type: 'err',
        text: err?.response?.data?.error?.message || 'Could not load avatar moderation queue.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const moderate = async (item: ModerationItem, action: 'APPROVED' | 'REJECTED') => {
    const reason = (rejectReason[item.id] || '').trim();
    if (action === 'REJECTED' && reason.length < 4) {
      setMsg({ type: 'err', text: 'Enter a rejection reason (at least 4 characters) first.' });
      return;
    }
    setBusyId(item.id);
    setMsg(null);
    try {
      await api.patch(`/admin/avatars/${item.id}/moderate`, {
        action,
        reason: reason || undefined,
      });
      setMsg({
        type: 'ok',
        text: `Avatar ${action === 'APPROVED' ? 'approved for public profile display' : 'rejected with reason'} (audit-logged).`,
      });
      await load(statusFilter);
    } catch (err: any) {
      setMsg({
        type: 'err',
        text: err?.response?.data?.error?.message || 'Moderation update failed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const forceDelete = async (item: ModerationItem) => {
    if (!window.confirm(`Delete all stored avatar versions for "${item.displayName || 'this user'}"? This cannot be undone.`)) {
      return;
    }
    setBusyId(item.id);
    setMsg(null);
    try {
      await api.delete(`/admin/avatars/${item.id}`);
      setMsg({ type: 'ok', text: 'All avatar versions deleted and audit-logged (no image retained).' });
      await load(statusFilter);
    } catch (err: any) {
      setMsg({ type: 'err', text: err?.response?.data?.error?.message || 'Delete failed.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 text-[15px] text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            Avatar Moderation Queue
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Private by default. Public display requires explicit user opt-in, minor guardian consent (under-18), and admin approval.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load(statusFilter)}
          className="min-h-[44px] px-4 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-sm font-bold text-slate-200 inline-flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Pending Review', val: counts.pendingCount, tone: 'text-amber-300 border-amber-500/40' },
          { label: 'Reported', val: counts.reportedCount, tone: 'text-rose-300 border-rose-500/40' },
          { label: 'Approved', val: counts.approvedCount, tone: 'text-emerald-300 border-emerald-500/40' },
          { label: 'Rejected', val: counts.rejectedCount, tone: 'text-slate-300 border-slate-700' },
        ].map((k) => (
          <div key={k.label} className={`rounded-2xl bg-slate-900 border p-4 ${k.tone}`}>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{k.label}</div>
            <div className="text-3xl font-black tabular-nums mt-1">{k.val}</div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStatusFilter(t.id)}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-bold border transition-colors ${
              statusFilter === t.id
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-cyan-400/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg && (
        <div
          role="status"
          className={`px-4 py-3 rounded-xl border text-sm font-semibold ${
            msg.type === 'ok'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Queue List */}
      {loading ? (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center text-slate-400">
          Loading moderation queue…
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center space-y-1">
          <div className="text-lg font-bold text-white">No avatars in “{statusFilter}”</div>
          <p className="text-sm text-slate-400">
            Zero pending items — user photos stay private by default until opted in for review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {items.map((item) => {
            const minorBlocked = item.isUnder18 && (!item.guardianName || !item.guardianConsentAt);
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-900 border border-slate-700 p-5 flex flex-col sm:flex-row gap-4"
              >
                <img
                  src={item.framedDataUrl || ORIGINAL_SAMPLE_CREST_URL}
                  alt={item.displayName || 'Submitted avatar'}
                  className="w-24 h-24 rounded-2xl object-cover border border-slate-600 shrink-0 bg-slate-950"
                />
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-lg text-white truncate">
                      {item.displayName || 'Unnamed Athlete'}
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-xs font-extrabold text-slate-200">
                      {item.moderationStatus}
                    </span>
                  </div>

                  <div className="text-sm text-slate-300">
                    {item.sport}
                    {item.jerseyNumber ? ` · #${item.jerseyNumber}` : ''}
                    {item.area ? ` · ${item.area}` : ''}
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    {item.isUnder18 && (
                      <span
                        className={`px-2.5 py-1 rounded-lg border ${
                          minorBlocked
                            ? 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                            : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                        }`}
                      >
                        {minorBlocked
                          ? 'UNDER-18: MISSING GUARDIAN'
                          : `UNDER-18: Guardian ${item.guardianName}`}
                      </span>
                    )}
                    {item.reportCount > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-200 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> {item.reportCount} report(s)
                      </span>
                    )}
                  </div>

                  {item.lastReportReason && (
                    <div className="text-xs text-rose-200 bg-rose-950/40 border border-rose-500/30 rounded-lg px-3 py-2">
                      Last report: {item.lastReportReason}
                    </div>
                  )}

                  <input
                    type="text"
                    value={rejectReason[item.id] || ''}
                    onChange={(e) =>
                      setRejectReason((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="Reason (required to reject)"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id || minorBlocked}
                      onClick={() => void moderate(item, 'APPROVED')}
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-extrabold text-sm inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void moderate(item, 'REJECTED')}
                      className="min-h-[44px] px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-bold text-sm inline-flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void forceDelete(item)}
                      className="min-h-[44px] px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/40 text-rose-200 font-bold text-sm inline-flex items-center gap-1.5 ml-auto"
                    >
                      <Trash2 className="w-4 h-4" /> Delete All
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
