import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  Banknote,
  Zap,
  TrendingDown,
  TrendingUp,
  CalendarClock,
  Upload,
  FileText,
  BarChart3,
  Calculator,
  MessageSquareText,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { getCopy } from '../../i18n/translations';
import { formatCurrency, formatNumber } from '../../data/sampleData';
import type { CurrencyFormat, Language, NavSection, SampleBillRecord } from '../../types';

interface DashboardViewProps {
  language: Language;
  useSampleData: boolean;
  bills: SampleBillRecord[];
  currencyFormat: CurrencyFormat;
  onNavigate: (section: NavSection) => void;
  onLoadSampleData: () => void;
}

type ChartMetric = 'units' | 'amount';
type ChartRange = '6m' | '12m';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SampleBillRecord }>;
  metric: ChartMetric;
  language: Language;
  currencyFormat: CurrencyFormat;
}

function ConsumptionTooltip({
  active,
  payload,
  metric,
  language,
  currencyFormat,
}: CustomTooltipProps) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const copy = getCopy(language);
  const record = payload[0].payload;
  const monthLabel = language === 'ur' ? record.monthLabelUr : record.monthLabelEn;
  const slabLabel = language === 'ur' ? record.slabLabelUr : record.slabLabelEn;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-start shadow-md">
      <p className="text-xs font-semibold text-[#0B1F3A]">{monthLabel}</p>
      <div className="mt-1.5 space-y-1 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">
            {metric === 'units' ? copy.dashboard.chart.unitsTooltip : copy.dashboard.chart.amountTooltip}
          </span>
          <span className="font-mono font-semibold text-emerald-700 tabular-nums">
            {metric === 'units'
              ? `${formatNumber(record.unitsKwh)} kWh`
              : formatCurrency(record.amountPkr, currencyFormat)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">
            {metric === 'units' ? copy.dashboard.chart.amountTooltip : copy.dashboard.chart.unitsTooltip}
          </span>
          <span className="font-mono text-[#0B1F3A] tabular-nums">
            {metric === 'units'
              ? formatCurrency(record.amountPkr, currencyFormat)
              : `${formatNumber(record.unitsKwh)} kWh`}
          </span>
        </div>
        <p className="border-t border-slate-100 pt-1 text-[11px] text-slate-500">
          {slabLabel}
        </p>
      </div>
    </div>
  );
}

export function DashboardView({
  language,
  useSampleData,
  bills,
  currencyFormat,
  onNavigate,
  onLoadSampleData,
}: DashboardViewProps) {
  const copy = getCopy(language);
  const isRtl = language === 'ur';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [chartMetric, setChartMetric] = useState<ChartMetric>('units');
  const [chartRange, setChartRange] = useState<ChartRange>('6m');

  const latestBill = useSampleData && bills.length > 0 ? bills[bills.length - 1] : null;
  const previousBill = useSampleData && bills.length > 1 ? bills[bills.length - 2] : null;

  const comparison = useMemo(() => {
    if (!latestBill || !previousBill) return null;
    const diffAmount = latestBill.amountPkr - previousBill.amountPkr;
    const diffPercent = (diffAmount / previousBill.amountPkr) * 100;
    const diffUnits = latestBill.unitsKwh - previousBill.unitsKwh;
    return {
      diffAmount,
      diffPercent,
      diffUnits,
      isLower: diffAmount <= 0,
    };
  }, [latestBill, previousBill]);

  const chartData = useMemo(() => {
    if (!useSampleData) return [];
    const sliceCount = chartRange === '6m' ? 6 : 12;
    return bills.slice(-sliceCount).map((bill) => ({
      ...bill,
      axisLabel: language === 'ur' ? bill.shortMonthUr : bill.shortMonthEn,
    }));
  }, [bills, chartRange, language, useSampleData]);

  const recentBills = useMemo(() => {
    if (!useSampleData) return [];
    return [...bills].reverse().slice(0, 4);
  }, [bills, useSampleData]);

  const quickItems: Array<{
    id: NavSection;
    icon: typeof Upload;
    title: string;
    desc: string;
  }> = [
    {
      id: 'upload',
      icon: Upload,
      title: copy.dashboard.quickAccess.items.upload.title,
      desc: copy.dashboard.quickAccess.items.upload.desc,
    },
    {
      id: 'history',
      icon: FileText,
      title: copy.dashboard.quickAccess.items.history.title,
      desc: copy.dashboard.quickAccess.items.history.desc,
    },
    {
      id: 'analytics',
      icon: BarChart3,
      title: copy.dashboard.quickAccess.items.analytics.title,
      desc: copy.dashboard.quickAccess.items.analytics.desc,
    },
    {
      id: 'calculator',
      icon: Calculator,
      title: copy.dashboard.quickAccess.items.calculator.title,
      desc: copy.dashboard.quickAccess.items.calculator.desc,
    },
    {
      id: 'assistant',
      icon: MessageSquareText,
      title: copy.dashboard.quickAccess.items.assistant.title,
      desc: copy.dashboard.quickAccess.items.assistant.desc,
    },
  ];

  // Calculate breakdown proportions for visual bar
  const breakdownItems = latestBill
    ? [
        {
          key: 'energy',
          label: copy.dashboard.breakdown.energyCharges,
          value: latestBill.breakdown.energyCharges,
          colorClass: 'bg-emerald-600',
        },
        {
          key: 'taxes',
          label: copy.dashboard.breakdown.taxes,
          value: latestBill.breakdown.electricityDutyAndGst,
          colorClass: 'bg-[#0B1F3A]',
        },
        {
          key: 'fpa',
          label: copy.dashboard.breakdown.fuelAdjustment,
          value: latestBill.breakdown.fuelPriceAdjustment,
          colorClass: 'bg-emerald-300',
        },
        {
          key: 'tv',
          label: copy.dashboard.breakdown.tvAndOther,
          value: latestBill.breakdown.tvAndOtherFees,
          colorClass: 'bg-slate-300',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Welcome Row */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A] text-balance sm:text-[26px]">
            {copy.dashboard.welcomeHeading}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {useSampleData
              ? copy.dashboard.meterSummarySample
              : copy.dashboard.meterSummaryEmpty}
          </p>
        </div>

        <p className="text-xs font-medium text-emerald-700 sm:text-end max-w-xs">
          {copy.tagline}
        </p>
      </section>

      {/* Empty Hero Panel when no sample data loaded */}
      {!useSampleData && (
        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center sm:px-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Zap className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-[#0B1F3A]">
            {copy.dashboard.emptyState.heading}
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
            {copy.dashboard.emptyState.body}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              <span>{copy.dashboard.emptyState.primaryAction}</span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
            >
              <span>{copy.dashboard.emptyState.secondaryAction}</span>
            </button>
          </div>
        </section>
      )}

      {/* 4-Column KPI Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Current Bill */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-colors hover:border-emerald-200">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">
              {copy.dashboard.kpi.currentBill}
            </p>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Banknote className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 font-mono text-[26px] font-semibold tracking-tight text-[#0B1F3A] tabular-nums">
            {latestBill
              ? formatCurrency(latestBill.amountPkr, currencyFormat)
              : copy.dashboard.kpi.noData}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {latestBill
              ? `${language === 'ur' ? latestBill.monthLabelUr : latestBill.monthLabelEn} · ${copy.dashboard.kpi.currentBillNote}`
              : copy.dashboard.kpi.noBillYet}
          </p>
        </div>

        {/* Card 2: Units Consumed */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-colors hover:border-emerald-200">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">
              {copy.dashboard.kpi.unitsConsumed}
            </p>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Zap className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 font-mono text-[26px] font-semibold tracking-tight text-[#0B1F3A] tabular-nums">
            {latestBill
              ? `${formatNumber(latestBill.unitsKwh)} kWh`
              : copy.dashboard.kpi.noData}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {latestBill
              ? `${copy.dashboard.kpi.unitsNotePrefix}: ${latestBill.peakUnitsKwh} · ${copy.dashboard.kpi.unitsOffPeakPrefix}: ${latestBill.offPeakUnitsKwh}`
              : copy.dashboard.kpi.noUnitsYet}
          </p>
        </div>

        {/* Card 3: Previous Bill Comparison */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-colors hover:border-emerald-200">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">
              {copy.dashboard.kpi.comparison}
            </p>
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                !comparison
                  ? 'bg-slate-100 text-slate-500'
                  : comparison.isLower
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
              }`}
            >
              {comparison && !comparison.isLower ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
            </div>
          </div>
          <p
            className={`mt-4 font-mono text-[26px] font-semibold tracking-tight tabular-nums ${
              !comparison
                ? 'text-[#0B1F3A]'
                : comparison.isLower
                  ? 'text-emerald-700'
                  : 'text-amber-700'
            }`}
          >
            {comparison
              ? `${comparison.diffPercent > 0 ? '+' : ''}${comparison.diffPercent.toFixed(1)}%`
              : copy.dashboard.kpi.noData}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {comparison && previousBill
              ? `${formatCurrency(Math.abs(comparison.diffAmount), currencyFormat)} ${
                  comparison.isLower
                    ? copy.dashboard.kpi.comparisonLower
                    : copy.dashboard.kpi.comparisonHigher
                } ${language === 'ur' ? previousBill.shortMonthUr : previousBill.shortMonthEn}`
              : copy.dashboard.kpi.noComparisonYet}
          </p>
        </div>

        {/* Card 4: Upcoming Due Date */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-colors hover:border-emerald-200">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">
              {copy.dashboard.kpi.dueDate}
            </p>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0FDF7] text-emerald-700">
              <CalendarClock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 font-mono text-[24px] font-semibold tracking-tight text-[#0B1F3A] tabular-nums">
            {latestBill
              ? language === 'ur'
                ? latestBill.dueDateUr
                : latestBill.dueDateEn
              : copy.dashboard.kpi.noData}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {latestBill
              ? `${copy.dashboard.kpi.dueSurchargePrefix} ${formatCurrency(
                  latestBill.amountPkr + latestBill.lateSurchargePkr,
                  currencyFormat
                )}`
              : copy.dashboard.kpi.noDueDateYet}
          </p>
        </div>
      </section>

      {/* Main Chart + Bill Breakdown */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Monthly Consumption Chart */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 xl:col-span-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#0B1F3A]">
                {copy.dashboard.chart.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {useSampleData
                  ? copy.dashboard.chart.subtitleSample
                  : copy.dashboard.chart.subtitleEmpty}
              </p>
            </div>

            {useSampleData && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Units / Amount Toggle */}
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setChartMetric('units')}
                    className={`rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      chartMetric === 'units'
                        ? 'bg-white text-[#0B1F3A] shadow-xs'
                        : 'text-slate-500 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {copy.dashboard.chart.unitsMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('amount')}
                    className={`rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      chartMetric === 'amount'
                        ? 'bg-white text-[#0B1F3A] shadow-xs'
                        : 'text-slate-500 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {copy.dashboard.chart.amountMode}
                  </button>
                </div>

                {/* 6m / 12m Toggle */}
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setChartRange('6m')}
                    className={`rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      chartRange === '6m'
                        ? 'bg-white text-[#0B1F3A] shadow-xs'
                        : 'text-slate-500 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {copy.dashboard.chart.range6m}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartRange('12m')}
                    className={`rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      chartRange === '12m'
                        ? 'bg-white text-[#0B1F3A] shadow-xs'
                        : 'text-slate-500 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {copy.dashboard.chart.range12m}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 h-[290px] w-full" dir="ltr">
            {useSampleData && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                  barCategoryGap="24%"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="axisLabel"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={chartMetric === 'amount' ? 60 : 44}
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                    tickFormatter={(val: number) =>
                      chartMetric === 'amount' ? `${Math.round(val / 1000)}k` : `${val}`
                    }
                  />
                  <Tooltip
                    cursor={{ fill: '#F0FDF7' }}
                    content={
                      <ConsumptionTooltip
                        metric={chartMetric}
                        language={language}
                        currencyFormat={currencyFormat}
                      />
                    }
                  />
                  <Bar
                    dataKey={chartMetric === 'units' ? 'unitsKwh' : 'amountPkr'}
                    radius={[8, 8, 2, 2]}
                    maxBarSize={48}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={entry.id}
                        fill={idx === chartData.length - 1 ? '#059669' : '#A7DFC5'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center">
                <p className="text-sm text-slate-500">{copy.dashboard.chart.subtitleEmpty}</p>
              </div>
            )}
          </div>

          {useSampleData && (
            <p className="mt-3 text-xs text-slate-400">
              {copy.dashboard.chart.sampleFootnote}
            </p>
          )}
        </div>

        {/* Bill Cost Breakdown */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 xl:col-span-4">
          <div>
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              {copy.dashboard.breakdown.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {latestBill ? copy.dashboard.breakdown.subtitle : copy.dashboard.kpi.noBillYet}
            </p>

            {latestBill ? (
              <>
                {/* Stacked proportional bar */}
                <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  {breakdownItems.map((item) => (
                    <div
                      key={item.key}
                      className={`${item.colorClass} h-full transition-all duration-300`}
                      style={{
                        width: `${(item.value / latestBill.amountPkr) * 100}%`,
                      }}
                      title={`${item.label}: ${formatCurrency(item.value, currencyFormat)}`}
                    />
                  ))}
                </div>

                {/* Itemized lines */}
                <div className="mt-6 divide-y divide-slate-100">
                  {breakdownItems.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-[3px] ${item.colorClass}`}
                          aria-hidden="true"
                        />
                        <span className="truncate text-slate-600">{item.label}</span>
                      </div>
                      <span className="shrink-0 font-mono text-[13px] font-medium text-[#0B1F3A] tabular-nums">
                        {formatCurrency(item.value, currencyFormat)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
                <p className="text-xs leading-relaxed text-slate-500">
                  {copy.dashboard.breakdown.emptyMessage}
                </p>
              </div>
            )}
          </div>

          {latestBill && (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#ECFDF5] px-4 py-3.5">
              <span className="text-xs font-semibold text-[#0B1F3A]">
                {copy.dashboard.breakdown.total}
              </span>
              <span className="font-mono text-base font-semibold text-emerald-800 tabular-nums">
                {formatCurrency(latestBill.amountPkr, currencyFormat)}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Quick Access Grid */}
      <section>
        <div className="mb-3">
          <h3 className="text-base font-semibold text-[#0B1F3A]">
            {copy.dashboard.quickAccess.title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {copy.dashboard.quickAccess.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {quickItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-start transition-colors hover:border-emerald-300 hover:bg-[#F7FCF9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#0B1F3A]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <span>{language === 'ur' ? 'کھولیں' : 'Open'}</span>
                  <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Statements Table Preview */}
      <section className="rounded-2xl border border-slate-200/80 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              {copy.dashboard.recent.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {useSampleData
                ? copy.dashboard.recent.subtitleSample
                : copy.dashboard.recent.subtitleEmpty}
            </p>
          </div>
          {useSampleData && (
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-1 self-start text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-800 sm:self-center whitespace-nowrap"
            >
              <span>{copy.dashboard.recent.viewAll}</span>
              <ArrowIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {useSampleData && recentBills.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="px-6 py-3 text-start">{copy.dashboard.recent.columns.month}</th>
                  <th className="px-4 py-3 text-end">{copy.dashboard.recent.columns.units}</th>
                  <th className="px-4 py-3 text-end">{copy.dashboard.recent.columns.amount}</th>
                  <th className="px-4 py-3 text-start">{copy.dashboard.recent.columns.dueDate}</th>
                  <th className="px-6 py-3 text-end">{copy.dashboard.recent.columns.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBills.map((bill) => (
                  <tr
                    key={bill.id}
                    className="transition-colors hover:bg-[#F7FCF9]"
                  >
                    <td className="px-6 py-3.5 font-medium text-[#0B1F3A]">
                      {language === 'ur' ? bill.monthLabelUr : bill.monthLabelEn}
                    </td>
                    <td className="px-4 py-3.5 text-end font-mono text-[13px] text-slate-700 tabular-nums">
                      {formatNumber(bill.unitsKwh)}
                    </td>
                    <td className="px-4 py-3.5 text-end font-mono text-[13px] font-semibold text-[#0B1F3A] tabular-nums">
                      {formatCurrency(bill.amountPkr, currencyFormat)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[13px] text-slate-600 tabular-nums">
                      {language === 'ur' ? bill.dueDateUr : bill.dueDateEn}
                    </td>
                    <td className="px-6 py-3.5 text-end text-xs font-medium">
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
        ) : (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-slate-500">{copy.dashboard.recent.subtitleEmpty}</p>
          </div>
        )}
      </section>
    </div>
  );
}
