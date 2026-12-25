import { type FormEvent, useState } from 'react';
import { Lock } from 'lucide-react';
import { api } from '../../lib/api';
import { useStore } from '../../context/StoreContext';

interface AdminAuthCardProps {
  needsSetup: boolean;
  onAuthenticated: (token: string, email: string) => void;
}

export function AdminAuthCard({ needsSetup, onAuthenticated }: AdminAuthCardProps) {
  const { locale, t } = useStore();
  const [email, setEmail] = useState('admin@dorea.dz');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = needsSetup
        ? await api.setupAdmin(email.trim(), password)
        : await api.loginAdmin(email.trim(), password);
      onAuthenticated(res.token, res.admin.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-20 lg:py-28">
      <div className="bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-8">
        <div className="flex items-center gap-3">
          <span className="h-12 w-12 rounded-full overflow-hidden border border-[#C8A252]/70 bg-[#121011] shrink-0 block">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-24_at_17.35.35_6c2c4c85.jpeg"
              alt="DORÉA logo"
              className="h-full w-full object-cover scale-[1.06]"
            />
          </span>
          <div className="flex items-center gap-1.5 text-[#C8A252]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.1em]">DORÉA</span>
          </div>
        </div>

        <h1
          className="mt-3 text-2xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
          style={{
            fontFamily:
              locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
          }}
        >
          {needsSetup ? t.adminSetupTitle : t.adminLogin}
        </h1>

        {needsSetup && (
          <p className="mt-2 text-sm text-[#6E6053] dark:text-[#B5A592] leading-relaxed">
            {t.adminSetupLead}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="border border-[#5B1A26] bg-[#5B1A26]/5 dark:bg-[#5B1A26]/25 px-3.5 py-2.5 text-xs text-[#5B1A26] dark:text-[#F4B6C2]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold mb-1.5">
              {t.adminEmail}
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold mb-1.5">
              {t.adminPassword}
            </label>
            <input
              id="admin-password"
              type="password"
              required
              minLength={needsSetup ? 8 : 1}
              autoComplete={needsSetup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={needsSetup ? 'Min. 8 characters' : ''}
              dir="ltr"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] py-3 text-sm font-semibold hover:bg-[#5B1A26] dark:hover:bg-[#B48D3D] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? '…'
              : needsSetup
                ? t.adminCreateAccount
                : t.adminSignIn}
          </button>
        </form>
      </div>
    </main>
  );
}
