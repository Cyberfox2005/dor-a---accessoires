import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import type { ShippingRate } from '../../../shared/types';
import { api } from '../../lib/api';

interface AdminShippingTabProps {
  token: string;
  rates: ShippingRate[];
  onRatesUpdated: () => Promise<void>;
}

export function AdminShippingTab({ token, rates, onRatesUpdated }: AdminShippingTabProps) {
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState<Record<number, { home: string; desk: string }>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rates;
    return rates.filter(
      (r) =>
        r.wilaya_code.includes(q) ||
        r.wilaya_name.toLowerCase().includes(q) ||
        r.wilaya_name_ar.includes(q),
    );
  }, [rates, search]);

  const getDraft = (rate: ShippingRate) =>
    drafts[rate.id] ?? { home: String(rate.home_price), desk: String(rate.desk_price) };

  const updateDraft = (rate: ShippingRate, field: 'home' | 'desk', value: string) => {
    const current = getDraft(rate);
    setDrafts((prev) => ({ ...prev, [rate.id]: { ...current, [field]: value } }));
  };

  const handleSave = async (rate: ShippingRate) => {
    const draft = getDraft(rate);
    setError(null);
    setSavingId(rate.id);
    try {
      await api.updateShippingRate(token, rate.id, Number(draft.home), Number(draft.desk));
      await onRatesUpdated();
      setSavedId(rate.id);
      window.setTimeout(() => setSavedId((curr) => (curr === rate.id ? null : curr)), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save shipping rate.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="border border-[#5B1A26] bg-[#5B1A26]/5 px-4 py-2.5 text-xs text-[#5B1A26] dark:text-[#F4B6C2]"
        >
          {error}
        </div>
      )}

      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-[#7D6E5D]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search wilaya (01-58)…"
          className="w-full ps-9 pe-4 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none"
        />
      </div>

      <div className="overflow-x-auto bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]">
        <table className="w-full text-start text-sm border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-[#E5D8C3] dark:border-[#2F282A] text-xs text-[#6E6053] dark:text-[#B5A592]">
              <th className="py-3 px-4 text-start font-semibold">Code</th>
              <th className="py-3 px-4 text-start font-semibold">Wilaya</th>
              <th className="py-3 px-4 text-end font-semibold">Home Fee (DZD)</th>
              <th className="py-3 px-4 text-end font-semibold">Stop-Desk Fee (DZD)</th>
              <th className="py-3 px-4 text-end font-semibold">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0E8DA] dark:divide-[#2A2324]">
            {filtered.map((rate) => {
              const draft = getDraft(rate);
              const dirty =
                Number(draft.home) !== rate.home_price || Number(draft.desk) !== rate.desk_price;
              return (
                <tr key={rate.id} className="hover:bg-[#FAF7F2]/50 dark:hover:bg-[#231D1F]/50">
                  <td className="py-2.5 px-4 tabular-nums font-semibold text-xs">
                    {rate.wilaya_code}
                  </td>
                  <td className="py-2.5 px-4">
                    <span className="font-medium">{rate.wilaya_name}</span>
                    <span className="ms-2 text-xs text-[#7D6E5D] dark:text-[#A89A87]">
                      {rate.wilaya_name_ar}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-end">
                    <input
                      type="number"
                      min={0}
                      max={20000}
                      aria-label={`Home fee for ${rate.wilaya_name}`}
                      value={draft.home}
                      onChange={(e) => updateDraft(rate, 'home', e.target.value)}
                      className="w-28 px-2.5 py-1 text-end text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] tabular-nums focus:border-[#C8A252] focus:outline-none"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-end">
                    <input
                      type="number"
                      min={0}
                      max={20000}
                      aria-label={`Stop-Desk fee for ${rate.wilaya_name}`}
                      value={draft.desk}
                      onChange={(e) => updateDraft(rate, 'desk', e.target.value)}
                      className="w-28 px-2.5 py-1 text-end text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] tabular-nums focus:border-[#C8A252] focus:outline-none"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-end">
                    <button
                      type="button"
                      disabled={savingId === rate.id || !dirty}
                      onClick={() => void handleSave(rate)}
                      className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold border border-[#121011] dark:border-[#C8A252] text-[#121011] dark:text-[#C8A252] hover:bg-[#121011] hover:text-[#FAF7F2] dark:hover:bg-[#C8A252] dark:hover:text-[#121011] disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      {savedId === rate.id ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Saved
                        </>
                      ) : (
                        'Save'
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
