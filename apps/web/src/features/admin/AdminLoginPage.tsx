import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../lib/api.js';
import {
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Fingerprint,
} from 'lucide-react';
import { GhuruFullLogo } from '../../components/common/GhuruEyeLogo.js';

interface AdminLoginPageProps {
  onLoginSuccess?: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLoginSuccess }) => {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await api.post('/auth/admin-login', { email, password });
      if (res.data.success) {
        // httpOnly cookie is set by the API; nothing to store client-side.
        await refreshUser();
        if (onLoginSuccess) {
          onLoginSuccess();
        } else {
          navigate('/admin');
        }
      }
    } catch (err: any) {
      console.error('Admin login error', err);
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Authentication failed: Invalid credentials or insufficient clearance.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sg-admin min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Accent Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Official Brand Logo & Privacy Badge */}
        <div className="text-center flex flex-col items-center">
          <div className="mb-4">
            <GhuruFullLogo className="h-12 sm:h-14" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[13px] font-bold uppercase tracking-wider text-[var(--warning)] mb-3">
            <Lock className="w-3.5 h-3.5" />
            <span>High-Privacy Master Console</span>
          </div>

          <h1 className="text-2xl font-bold text-[var(--text)] tracking-tight">
            Administrative Gateway
          </h1>
          <p className="mt-1.5 text-[15px] text-[var(--text-muted)] max-w-sm mx-auto">
            Restricted access for Sports Ghuru System Administrators and Content Officers.
          </p>
        </div>

        {/* Login Box */}
        <div className="mt-8 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-2xl">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/60 border border-red-800/80 flex items-start gap-3 text-red-200 text-sm">
              <AlertCircle className="w-5 h-5 text-[var(--danger)] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-red-300">Authentication Rejected</p>
                <p className="mt-0.5 text-red-200/90 leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
                Admin Email Identifier
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter administrator email"
                  className="w-full min-h-[48px] bg-[var(--sg-bg-inset)] border border-[var(--border)] rounded-xl pl-10 pr-4 py-3 text-base text-[var(--text)] placeholder-slate-500 focus:outline-none focus:border-[var(--sg-accent)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
                Master Security Key / Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full min-h-[48px] bg-[var(--sg-bg-inset)] border border-[var(--border)] rounded-xl pl-10 pr-12 py-3 text-base text-[var(--text)] placeholder-slate-500 focus:outline-none focus:border-[var(--sg-accent)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] py-3 bg-[var(--sg-accent)] hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-[15px] transition-all shadow-lg active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <span>Verifying Credentials...</span>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Authorize &amp; Access Console</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Security & Audit Notice */}
        <div className="mt-6 text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
            <Fingerprint className="w-4 h-4" />
            <span>Encrypted Session • IP Address &amp; Activity Logged</span>
          </div>

          <div>
            <Link
              to="/login"
              className="text-[14px] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              Not an admin? Return to Athlete &amp; Academy Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

