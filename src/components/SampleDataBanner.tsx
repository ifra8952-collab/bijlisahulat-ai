import { Info } from 'lucide-react';
import { getCopy } from '../i18n/translations';
import type { Language } from '../types';

interface SampleDataBannerProps {
  language: Language;
  useSampleData: boolean;
  onToggleSampleData: (useSample: boolean) => void;
}

export function SampleDataBanner({
  language,
  useSampleData,
  onToggleSampleData,
}: SampleDataBannerProps) {
  const copy = getCopy(language);

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
        useSampleData
          ? 'border-emerald-200/90 bg-[#ECFDF5]'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            useSampleData
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          <Info className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0B1F3A]">
            {useSampleData
              ? copy.sampleBanner.title
              : copy.sampleBanner.emptyTitle}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
            {useSampleData
              ? copy.sampleBanner.description
              : copy.sampleBanner.emptyDescription}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onToggleSampleData(!useSampleData)}
        className={`min-h-[38px] shrink-0 self-start rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap sm:self-center ${
          useSampleData
            ? 'border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50'
            : 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
        }`}
      >
        {useSampleData
          ? copy.sampleBanner.switchToEmpty
          : copy.sampleBanner.switchToSample}
      </button>
    </div>
  );
}
