import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Search, Smartphone, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';

export const AppLaunchSubscribersPanel: React.FC = () => {
  const [data, setData] = useState<{ total: number; byRole: Record<string, number>; byStatus: Record<string, number>; items: any[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('ALL');
  const [status, setStatus] = useState('ALL');

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (role !== 'ALL') params.set('role', role);
      if (status !== 'ALL') params.set('status', status);
      const res = await api.get(`/admin/app-launch?${params.toString()}`);
      if (res.data?.success) setData(res.data.data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, role, status]);

  const updateStatus = async (id: string, nextStatus: string) => {
    await api.patch(`/admin/app-launch/${id}/status`, { status: nextStatus });
    load();
  };

  const remove = async (id: string) => {
    if (!window.confirm('Remove this subscriber from the app launch list?')) return;
    await api.delete(`/admin/app-launch/${id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[var(--sg-accent)]" /> App Launch Notify List
          </h2>
          <p className="text-[13px] text-[var(--text-muted)]">
            Masked PII by default. Personal data — handle per privacy policy, delete local CSV copies after launch send.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="min-h-[40px] px-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[13px] font-bold text-[var(--text)] inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <a
            href="/api/v1/admin/app-launch/export"
            className="min-h-[40px] px-4 rounded-xl bg-[var(--sg-accent)] text-slate-950 text-[13px] font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV
          </a>
        </div>
      </div>

      {/* Summary KPIs (Admin-only, never shown publicly!) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4">
          <div className="text-[13px] font-semibold text-[var(--text-muted)] uppercase">Total Signups</div>
          <div className="text-[28px] font-bold text-[var(--text)] tabular-nums mt-1">{data?.total ?? 0}</div>
        </div>
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4">
          <div className="text-[13px] font-semibold text-[var(--text-muted)] uppercase">Subscribed</div>
          <div className="text-[28px] font-bold text-[var(--success)] tabular-nums mt-1">{data?.byStatus?.subscribed ?? 0}</div>
        </div>
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4">
          <div className="text-[13px] font-semibold text-[var(--text-muted)] uppercase">Notified</div>
          <div className="text-[28px] font-bold text-cyan-300 tabular-nums mt-1">{data?.byStatus?.notified ?? 0}</div>
        </div>
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4">
          <div className="text-[13px] font-semibold text-[var(--text-muted)] uppercase">Opted Out</div>
          <div className="text-[28px] font-bold text-[var(--warning)] tabular-nums mt-1">{data?.byStatus?.unsubscribed ?? 0}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone tail, email, city..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-xl bg-[var(--sg-bg-inset)] border border-[var(--border)] text-[15px] text-[var(--text)]"
          />
        </div>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="min-h-[42px] px-3 rounded-xl bg-[var(--sg-bg-inset)] border border-[var(--border)] text-[14px] text-[var(--text)]"
        >
          <option value="ALL">All Roles</option>
          <option value="player">Player</option>
          <option value="parent">Parent</option>
          <option value="coach">Coach</option>
          <option value="academy_owner">Academy Owner</option>
          <option value="tournament_organiser">Organiser</option>
          <option value="scorer">Scorer</option>
          <option value="fan">Fan</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="min-h-[42px] px-3 rounded-xl bg-[var(--sg-bg-inset)] border border-[var(--border)] text-[14px] text-[var(--text)]"
        >
          <option value="ALL">All Statuses</option>
          <option value="subscribed">Subscribed</option>
          <option value="notified">Notified</option>
          <option value="unsubscribed">Unsubscribed</option>
          <option value="bounced">Bounced</option>
        </select>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] text-[13px] text-[var(--text-muted)] uppercase">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Contact (Masked)</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading subscribers…</td></tr>
            ) : !data?.items?.length ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">No launch subscribers yet. Share /app to collect leads!</td></tr>
            ) : (
              data.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold text-[var(--text)]">{item.name || '—'}</td>
                  <td className="px-4 py-3 text-[14px] text-[var(--text)] tabular-nums">
                    <div>{item.mobileMasked || '—'}</div>
                    {item.emailMasked && <div className="text-xs text-[var(--text-muted)]">{item.emailMasked}</div>}
                  </td>
                  <td className="px-4 py-3 text-[14px] text-slate-200 capitalize">{String(item.role).replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 text-[13px] text-cyan-300 uppercase font-bold">{item.channel}</td>
                  <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{item.sourceCta}</td>
                  <td className="px-4 py-3">
                    <select
                      value={item.status}
                      onChange={(e) => updateStatus(item.id, e.target.value)}
                      className="bg-[var(--sg-bg-inset)] border border-[var(--border)] rounded-lg px-2 py-1 text-[13px] text-[var(--text)]"
                    >
                      <option value="subscribed">Subscribed</option>
                      <option value="notified">Notified</option>
                      <option value="unsubscribed">Unsubscribed</option>
                      <option value="bounced">Bounced</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="p-2 rounded-lg bg-red-500/15 text-red-300 hover:bg-red-500/25"
                      title="Delete subscriber"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
