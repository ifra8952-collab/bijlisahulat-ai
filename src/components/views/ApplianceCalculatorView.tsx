import { useMemo, useState } from 'react';
import { Plus, Trash2, RotateCcw } from 'lucide-react';
import { getCopy } from '../../i18n/translations';
import {
  APPLIANCE_PRESETS,
  DEFAULT_APPLIANCES,
  getSlabBandForUnits,
} from '../../data/sampleData';
import type { ApplianceItem, Language } from '../../types';

interface ApplianceCalculatorViewProps {
  language: Language;
}

export function ApplianceCalculatorView({ language }: ApplianceCalculatorViewProps) {
  const copy = getCopy(language);
  const [items, setItems] = useState<ApplianceItem[]>(DEFAULT_APPLIANCES);
  const [name, setName] = useState('');
  const [watts, setWatts] = useState('1000');
  const [hours, setHours] = useState('2');
  const [quantity, setQuantity] = useState('1');

  const computed = useMemo(() => {
    const rows = items.map((item) => {
      const dailyKwh = (item.watts * item.hoursPerDay * item.quantity) / 1000;
      const monthlyKwh = dailyKwh * 30;
      return { ...item, dailyKwh, monthlyKwh };
    });

    const totalMonthlyKwh = rows.reduce((s, r) => s + r.monthlyKwh, 0);
    const totalDailyKwh = rows.reduce((s, r) => s + r.dailyKwh, 0);

    return { rows, totalMonthlyKwh, totalDailyKwh };
  }, [items]);

  const handlePresetSelect = (presetIndex: number) => {
    const preset = APPLIANCE_PRESETS[presetIndex];
    if (!preset) return;
    setName(language === 'ur' ? preset.nameUr : preset.nameEn);
    setWatts(String(preset.watts));
    setHours(String(preset.hoursPerDay));
    setQuantity(String(preset.quantity));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedWatts = Number(watts);
    const parsedHours = Number(hours);
    const parsedQty = Number(quantity);

    if (!name.trim() || parsedWatts <= 0 || parsedHours <= 0 || parsedQty <= 0) {
      return;
    }

    const next: ApplianceItem = {
      id: `app-${Date.now()}`,
      nameEn: name.trim(),
      nameUr: name.trim(),
      category: 'utility',
      watts: parsedWatts,
      hoursPerDay: Math.min(24, parsedHours),
      quantity: Math.round(parsedQty),
    };

    setItems((prev) => [next, ...prev]);
    setName('');
  };

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
            {copy.calculator.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{copy.calculator.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setItems(DEFAULT_APPLIANCES)}
          className="inline-flex min-h-[38px] shrink-0 self-start items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-center"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{copy.calculator.resetButton}</span>
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-5">
          <p className="text-xs font-medium text-emerald-900">
            {copy.calculator.totalMonthlyKwh}
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-emerald-800 tabular-nums">
            {Math.round(computed.totalMonthlyKwh).toLocaleString('en-PK')} kWh
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            {copy.calculator.totalDailyKwh}
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
            {computed.totalDailyKwh.toFixed(1)} kWh
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            {copy.calculator.estimatedSlabBand}
          </p>
          <p className="mt-2 font-mono text-xl font-semibold text-[#0B1F3A] tabular-nums">
            {getSlabBandForUnits(computed.totalMonthlyKwh)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            {copy.calculator.activeItems}
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
            {items.length}
          </p>
        </div>
      </div>

      {/* Add Appliance Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-semibold text-[#0B1F3A]">
            {copy.calculator.addTitle}
          </h3>
          <div className="flex items-center gap-2">
            <label htmlFor="preset-select" className="text-xs text-slate-500">
              {copy.calculator.presetLabel}:
            </label>
            <select
              id="preset-select"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value !== '') {
                  handlePresetSelect(Number(e.target.value));
                }
              }}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-[#0B1F3A] focus:border-emerald-500 focus:outline-none"
            >
              <option value="" disabled>
                {language === 'ur' ? 'منتخب کریں…' : 'Choose preset…'}
              </option>
              {APPLIANCE_PRESETS.map((p, idx) => (
                <option key={p.nameEn} value={idx}>
                  {language === 'ur' ? p.nameUr : p.nameEn} ({p.watts}W)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="app-name" className="mb-1 block text-xs font-medium text-slate-600">
              {copy.calculator.nameLabel}
            </label>
            <input
              id="app-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'ur' ? 'مثال: ڈیپ فریزر' : 'e.g., Deep Freezer'}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-[#0B1F3A] focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="app-watts" className="mb-1 block text-xs font-medium text-slate-600">
              {copy.calculator.wattsLabel}
            </label>
            <input
              id="app-watts"
              type="number"
              min="1"
              max="10000"
              value={watts}
              onChange={(e) => setWatts(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 font-mono text-sm text-[#0B1F3A] tabular-nums focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="app-hours" className="mb-1 block text-xs font-medium text-slate-600">
              {copy.calculator.hoursLabel}
            </label>
            <input
              id="app-hours"
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 font-mono text-sm text-[#0B1F3A] tabular-nums focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-1">
            <label htmlFor="app-qty" className="mb-1 block text-xs font-medium text-slate-600">
              {copy.calculator.qtyLabel}
            </label>
            <input
              id="app-qty"
              type="number"
              min="1"
              max="50"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 font-mono text-sm text-[#0B1F3A] tabular-nums focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>{copy.calculator.addButton}</span>
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">{copy.calculator.disclaimer}</p>
      </form>

      {/* Appliance Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
        {computed.rows.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            {copy.calculator.emptyList}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="px-5 py-3 text-start">{copy.calculator.columns.appliance}</th>
                  <th className="px-4 py-3 text-end">{copy.calculator.columns.watts}</th>
                  <th className="px-4 py-3 text-end">{copy.calculator.columns.hours}</th>
                  <th className="px-4 py-3 text-end">{copy.calculator.columns.qty}</th>
                  <th className="px-4 py-3 text-end">{copy.calculator.columns.monthly}</th>
                  <th className="px-4 py-3 text-end">{copy.calculator.columns.share}</th>
                  <th className="px-5 py-3 text-end">{copy.calculator.columns.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {computed.rows.map((row) => {
                  const share =
                    computed.totalMonthlyKwh > 0
                      ? (row.monthlyKwh / computed.totalMonthlyKwh) * 100
                      : 0;
                  return (
                    <tr key={row.id} className="hover:bg-[#F7FCF9]">
                      <td className="px-5 py-3.5 font-medium text-[#0B1F3A]">
                        {language === 'ur' ? row.nameUr : row.nameEn}
                      </td>
                      <td className="px-4 py-3.5 text-end font-mono text-[13px] text-slate-600 tabular-nums">
                        {row.watts} W
                      </td>
                      <td className="px-4 py-3.5 text-end font-mono text-[13px] text-slate-600 tabular-nums">
                        {row.hoursPerDay}
                      </td>
                      <td className="px-4 py-3.5 text-end font-mono text-[13px] text-slate-600 tabular-nums">
                        {row.quantity}
                      </td>
                      <td className="px-4 py-3.5 text-end font-mono text-[13px] font-semibold text-[#0B1F3A] tabular-nums">
                        {row.monthlyKwh.toFixed(1)}
                      </td>
                      <td className="px-4 py-3.5 text-end font-mono text-xs text-emerald-700 tabular-nums">
                        {share.toFixed(1)}%
                      </td>
                      <td className="px-5 py-3.5 text-end">
                        <button
                          type="button"
                          onClick={() => handleRemove(row.id)}
                          aria-label={`${copy.calculator.removeLabel} ${row.nameEn}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
