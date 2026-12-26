import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { getCopy } from '../../i18n/translations';
import { DISCO_PROVIDERS } from '../../data/sampleData';
import type { AppSettings, CurrencyFormat, DiscoProvider, Language } from '../../types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetSettings: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetSettings,
}: SettingsViewProps) {
  const copy = getCopy(settings.language);
  const [savedNotice, setSavedNotice] = useState(false);

  const updateWithNotice = (patch: Partial<AppSettings>) => {
    onUpdateSettings(patch);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
            {copy.settings.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{copy.settings.subtitle}</p>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <Check className="h-3.5 w-3.5" />
            <span>{copy.settings.savedToast}</span>
          </span>
        )}
      </div>

      {/* Language & Direction */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
        <h3 className="text-base font-semibold text-[#0B1F3A]">
          {copy.settings.languageSection}
        </h3>
        <p className="mt-1 text-xs text-slate-500">{copy.settings.languageHelp}</p>

        <div className="mt-4 flex flex-wrap gap-3">
          {(['en', 'ur'] as Language[]).map((lang) => {
            const active = settings.language === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => updateWithNotice({ language: lang })}
                className={`min-h-[44px] rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-200'
                }`}
              >
                {lang === 'en' ? copy.settings.englishOption : copy.settings.urduOption}
              </button>
            );
          })}
        </div>
      </section>

      {/* Sample Demo Data Toggle */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
        <h3 className="text-base font-semibold text-[#0B1F3A]">
          {copy.settings.demoSection}
        </h3>
        <p className="mt-1 text-xs text-slate-500">{copy.settings.demoHelp}</p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => updateWithNotice({ useSampleData: true })}
            className={`min-h-[42px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              settings.useSampleData
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-200'
            }`}
          >
            {copy.settings.demoOn}
          </button>
          <button
            type="button"
            onClick={() => updateWithNotice({ useSampleData: false })}
            className={`min-h-[42px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              !settings.useSampleData
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-200'
            }`}
          >
            {copy.settings.demoOff}
          </button>
        </div>
      </section>

      {/* Household Utility Preferences */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 space-y-5">
        <h3 className="text-base font-semibold text-[#0B1F3A]">
          {copy.settings.utilitySection}
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="disco-select" className="mb-1.5 block text-xs font-medium text-slate-600">
              {copy.settings.discoLabel}
            </label>
            <select
              id="disco-select"
              value={settings.discoProvider}
              onChange={(e) =>
                updateWithNotice({ discoProvider: e.target.value as DiscoProvider })
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-[#0B1F3A] focus:border-emerald-500 focus:bg-white focus:outline-none"
            >
              {DISCO_PROVIDERS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="currency-select" className="mb-1.5 block text-xs font-medium text-slate-600">
              {copy.settings.currencyLabel}
            </label>
            <select
              id="currency-select"
              value={settings.currencyFormat}
              onChange={(e) =>
                updateWithNotice({ currencyFormat: e.target.value as CurrencyFormat })
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-[#0B1F3A] focus:border-emerald-500 focus:bg-white focus:outline-none"
            >
              <option value="Rs.">Rs. (e.g., Rs. 18,420)</option>
              <option value="PKR">PKR (e.g., PKR 18,420)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="budget-input" className="mb-1.5 block text-xs font-medium text-slate-600">
            {copy.settings.budgetLabel}
          </label>
          <input
            id="budget-input"
            type="number"
            min="50"
            max="5000"
            step="10"
            value={settings.monthlyBudgetUnits}
            onChange={(e) =>
              updateWithNotice({ monthlyBudgetUnits: Number(e.target.value) || 300 })
            }
            className="h-10 w-full max-w-[200px] rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-[#0B1F3A] tabular-nums focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-slate-500">{copy.settings.budgetHelp}</p>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">{copy.settings.storageNote}</p>
          <button
            type="button"
            onClick={() => {
              onResetSettings();
              setSavedNotice(true);
              window.setTimeout(() => setSavedNotice(false), 1800);
            }}
            className="inline-flex min-h-[38px] shrink-0 self-start items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-center"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{copy.settings.resetButton}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
