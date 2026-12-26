import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { getCopy } from '../../i18n/translations';
import { formatNumber } from '../../data/sampleData';
import type { Language, SampleBillRecord } from '../../types';

interface UsageAnalyticsViewProps {
  language: Language;
  useSampleData: boolean;
  bills: SampleBillRecord[];
  onLoadSampleData: () => void;
}

export function UsageAnalyticsView({
  language,
  useSampleData,
  bills,
  onLoadSampleData,
}: UsageAnalyticsViewProps) {
  const copy = getCopy(language);

  const stats = useMemo(() => {
    if (!useSampleData || bills.length === 0) return null;

    const summerKeys = ['05', '06', '07', '08', '09'];
    const summerBills = bills.filter((b) => summerKeys.includes(b.monthKey.slice(-2)));
    const winterBills = bills.filter((b) => !summerKeys.includes(b.monthKey.slice(-2)));

    const summerAvg = Math.round(
      summerBills.reduce((s, b) => s + b.unitsKwh, 0) / Math.max(1, summerBills.length)
    );
    const winterAvg = Math.round(
      winterBills.reduce((s, b) => s + b.unitsKwh, 0) / Math.max(1, winterBills.length)
    );

    const highest = bills.reduce((max, b) => (b.unitsKwh > max.unitsKwh ? b : max), bills[0]);
    const lowest = bills.reduce((min, b) => (b.unitsKwh < min.unitsKwh ? b : min), bills[0]);

    const bandCounts = [
      bills.filter((b) => b.unitsKwh <= 100).length,
      bills.filter((b) => b.unitsKwh >= 101 && b.unitsKwh <= 200).length,
      bills.filter((b) => b.unitsKwh >= 201 && b.unitsKwh <= 300).length,
      bills.filter((b) => b.unitsKwh >= 301 && b.unitsKwh <= 400).length,
      bills.filter((b) => b.unitsKwh >= 401 && b.unitsKwh <= 500).length,
      bills.filter((b) => b.unitsKwh >= 501).length,
    ];

    return { summerAvg, winterAvg, highest, lowest, bandCounts };
  }, [bills, useSampleData]);

  const chartData = useMemo(() => {
    if (!useSampleData) return [];
    return bills.map((b) => ({
      name: language === 'ur' ? b.shortMonthUr : b.shortMonthEn,
      peak: b.peakUnitsKwh,
      offPeak: b.offPeakUnitsKwh,
    }));
  }, [bills, language, useSampleData]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
          {copy.analytics.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {useSampleData ? copy.analytics.subtitleSample : copy.analytics.subtitleEmpty}
        </p>
      </div>

      {!useSampleData || !stats ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <BarChart3 className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm text-slate-600">{copy.analytics.subtitleEmpty}</p>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="mt-5 inline-flex min-h-[42px] items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            {copy.sampleBanner.switchToSample}
          </button>
        </div>
      ) : (
        <>
          {/* Seasonal Summary KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">{copy.analytics.summerAvg}</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                {formatNumber(stats.summerAvg)} kWh
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">{copy.analytics.winterAvg}</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                {formatNumber(stats.winterAvg)} kWh
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">{copy.analytics.highestMonth}</p>
              <p className="mt-2 font-mono text-xl font-semibold text-[#0B1F3A] tabular-nums">
                {formatNumber(stats.highest.unitsKwh)} kWh
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {language === 'ur' ? stats.highest.monthLabelUr : stats.highest.monthLabelEn}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">{copy.analytics.lowestMonth}</p>
              <p className="mt-2 font-mono text-xl font-semibold text-emerald-700 tabular-nums">
                {formatNumber(stats.lowest.unitsKwh)} kWh
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {language === 'ur' ? stats.lowest.monthLabelUr : stats.lowest.monthLabelEn}
              </p>
            </div>
          </div>

          {/* Stacked Peak vs Off-Peak Chart */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              {copy.analytics.peakCardTitle}
            </h3>
            <div className="mt-5 h-[300px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={44}
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                  />
                  <Tooltip
                    cursor={{ fill: '#F0FDF7' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="offPeak"
                    name={copy.analytics.offPeakLabel}
                    stackId="kwh"
                    fill="#6EE7B7"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={42}
                  />
                  <Bar
                    dataKey="peak"
                    name={copy.analytics.peakLabel}
                    stackId="kwh"
                    fill="#0B1F3A"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Residential Unit Slab Reference */}
          <div className="rounded-2xl border border-slate-200/80 bg-white">
            <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <h3 className="text-base font-semibold text-[#0B1F3A]">
                {copy.analytics.slabGuideTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {copy.analytics.slabGuideNote}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="px-6 py-3 text-start">{copy.analytics.slabColumns.band}</th>
                    <th className="px-4 py-3 text-start">{copy.analytics.slabColumns.category}</th>
                    <th className="px-6 py-3 text-end">{copy.analytics.slabColumns.sampleMonths}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {copy.analytics.slabBands.map((band, idx) => (
                    <tr key={band.band} className="hover:bg-[#F7FCF9]">
                      <td className="px-6 py-3 font-mono text-[13px] font-medium text-[#0B1F3A] tabular-nums">
                        {band.band} kWh
                      </td>
                      <td className="px-4 py-3 text-slate-600">{band.label}</td>
                      <td className="px-6 py-3 text-end font-mono text-[13px] font-semibold text-emerald-700 tabular-nums">
                        {stats.bandCounts[idx]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
