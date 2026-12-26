import { useMemo, useState } from 'react';
import { Search, ArrowUpDown, FileText } from 'lucide-react';
import { getCopy } from '../../i18n/translations';
import { formatCurrency, formatNumber } from '../../data/sampleData';
import type { BillStatus, CurrencyFormat, Language, SampleBillRecord } from '../../types';

interface BillHistoryViewProps {
  language: Language;
  useSampleData: boolean;
  bills: SampleBillRecord[];
  currencyFormat: CurrencyFormat;
  onLoadSampleData: () => void;
}

type FilterStatus = 'all' | BillStatus;
type SortDirection = 'newest' | 'oldest';

export function BillHistoryView({
  language,
  useSampleData,
  bills,
  currencyFormat,
  onLoadSampleData,
}: BillHistoryViewProps) {
  const copy = getCopy(language);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [sortDir, setSortDir] = useState<SortDirection>('newest');

  const filteredBills = useMemo(() => {
    if (!useSampleData) return [];

    const query = search.trim().toLowerCase();
    const list = bills.filter((bill) => {
      if (statusFilter !== 'all' && bill.status !== statusFilter) return false;
      if (!query) return true;
      return (
        bill.monthLabelEn.toLowerCase().includes(query) ||
        bill.monthLabelUr.toLowerCase().includes(query) ||
        bill.slabLabelEn.toLowerCase().includes(query) ||
        bill.slabLabelUr.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) =>
      sortDir === 'newest'
        ? b.monthKey.localeCompare(a.monthKey)
        : a.monthKey.localeCompare(b.monthKey)
    );
  }, [bills, search, statusFilter, sortDir, useSampleData]);

  const totals = useMemo(() => {
    const units = filteredBills.reduce((sum, bill) => sum + bill.unitsKwh, 0);
    const amount = filteredBills.reduce((sum, bill) => sum + bill.amountPkr, 0);
    return { units, amount };
  }, [filteredBills]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
          {copy.history.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {useSampleData ? copy.history.subtitleSample : copy.history.subtitleEmpty}
        </p>
      </div>

      {!useSampleData ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <FileText className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm text-slate-600">{copy.history.subtitleEmpty}</p>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="mt-5 inline-flex min-h-[42px] items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            {copy.history.emptyAction}
          </button>
        </div>
      ) : (
        <>
          {/* Compact Summary Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4">
              <p className="text-xs font-medium text-slate-500">{copy.history.summaryBills}</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                {filteredBills.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4">
              <p className="text-xs font-medium text-slate-500">{copy.history.summaryUnits}</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                {formatNumber(totals.units)} kWh
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4">
              <p className="text-xs font-medium text-slate-500">{copy.history.summaryAmount}</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                {formatCurrency(totals.amount, currencyFormat)}
              </p>
            </div>
          </div>

          {/* Filter Toolbar + Table */}
          <div className="rounded-2xl border border-slate-200/80 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              {/* Search */}
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={copy.history.searchPlaceholder}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 ps-9 pe-3 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Status filter segmented control */}
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                  {(['all', 'paid', 'upcoming'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        statusFilter === st
                          ? 'bg-white text-[#0B1F3A] shadow-xs'
                          : 'text-slate-500 hover:text-[#0B1F3A]'
                      }`}
                    >
                      {st === 'all'
                        ? copy.history.filterAll
                        : st === 'paid'
                          ? copy.history.filterPaid
                          : copy.history.filterUpcoming}
                    </button>
                  ))}
                </div>

                {/* Sort toggle */}
                <button
                  type="button"
                  onClick={() => setSortDir((d) => (d === 'newest' ? 'oldest' : 'newest'))}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {sortDir === 'newest' ? copy.history.sortNewest : copy.history.sortOldest}
                  </span>
                </button>
              </div>
            </div>

            {filteredBills.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm text-slate-500">{copy.history.noMatches}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                  className="mt-3 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  {copy.history.resetFilters}
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                      <th className="px-5 py-3 text-start">{copy.history.columns.month}</th>
                      <th className="px-4 py-3 text-end">{copy.history.columns.units}</th>
                      <th className="px-4 py-3 text-end">{copy.history.columns.peakSplit}</th>
                      <th className="px-4 py-3 text-start">{copy.history.columns.slab}</th>
                      <th className="px-4 py-3 text-end">{copy.history.columns.amount}</th>
                      <th className="px-4 py-3 text-start">{copy.history.columns.dueDate}</th>
                      <th className="px-5 py-3 text-end">{copy.history.columns.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredBills.map((bill) => (
                      <tr key={bill.id} className="transition-colors hover:bg-[#F7FCF9]">
                        <td className="px-5 py-3.5 font-medium text-[#0B1F3A]">
                          {language === 'ur' ? bill.monthLabelUr : bill.monthLabelEn}
                        </td>
                        <td className="px-4 py-3.5 text-end font-mono text-[13px] text-slate-700 tabular-nums">
                          {formatNumber(bill.unitsKwh)}
                        </td>
                        <td className="px-4 py-3.5 text-end font-mono text-xs text-slate-500 tabular-nums">
                          {bill.peakUnitsKwh} / {bill.offPeakUnitsKwh}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {language === 'ur' ? bill.slabLabelUr : bill.slabLabelEn}
                        </td>
                        <td className="px-4 py-3.5 text-end font-mono text-[13px] font-semibold text-[#0B1F3A] tabular-nums">
                          {formatCurrency(bill.amountPkr, currencyFormat)}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                          {language === 'ur' ? bill.dueDateUr : bill.dueDateEn}
                        </td>
                        <td className="px-5 py-3.5 text-end text-xs font-medium">
                          <span
                            className={
                              bill.status === 'upcoming'
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }
                          >
                            {bill.status === 'upcoming'
                              ? copy.dashboard.recent.statusUpcoming
                              : copy.dashboard.recent.statusPaid}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
