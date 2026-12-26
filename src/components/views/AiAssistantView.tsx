import { useState } from 'react';
import { MessageSquareText, Server, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { getCopy } from '../../i18n/translations';
import type { HealthResponse, Language } from '../../types';

interface AiAssistantViewProps {
  language: Language;
}

export function AiAssistantView({ language }: AiAssistantViewProps) {
  const copy = getCopy(language);
  const [checking, setChecking] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkBackend = async () => {
    setChecking(true);
    setError(null);
    try {
      const res = await fetch('/api/health');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as HealthResponse;
      setHealth(data);
    } catch {
      setError(copy.assistant.serverUnreachableLabel);
      setHealth(null);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
          {copy.assistant.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{copy.assistant.subtitle}</p>
      </div>

      {/* Honest Stage Banner */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <MessageSquareText className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-[#0B1F3A]">
                {copy.assistant.honestBannerTitle}
              </p>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-700 sm:text-[13px]">
                {copy.assistant.honestBannerBody}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={checkBackend}
            disabled={checking}
            className="inline-flex min-h-[38px] shrink-0 self-start items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-amber-50 disabled:opacity-60 whitespace-nowrap"
          >
            <Server className="h-3.5 w-3.5 text-emerald-700" />
            <span>
              {checking ? copy.assistant.checkingServer : copy.assistant.checkServerButton}
            </span>
          </button>
        </div>

        {/* Live Health Response Result */}
        {health && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs text-slate-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold text-emerald-800">
                {copy.assistant.serverReadyLabel}
              </p>
              <p className="mt-0.5 text-slate-600">
                {health.aiConfigured ? copy.assistant.aiEnvPresent : copy.assistant.aiEnvMissing}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-red-200 bg-white px-4 py-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Planned Capabilities Grid */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
        <h3 className="text-base font-semibold text-[#0B1F3A]">
          {copy.assistant.plannedTitle}
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {copy.assistant.plannedItems.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-100 bg-[#F8FAF9] p-4"
            >
              <p className="text-sm font-semibold text-[#0B1F3A]">{item.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Honest Disabled Preview Composer */}
        <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-2">
          <input
            type="text"
            disabled
            placeholder={copy.assistant.previewInputPlaceholder}
            className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-500 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            disabled
            className="inline-flex min-h-[38px] cursor-not-allowed items-center gap-1.5 rounded-xl bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{copy.assistant.previewSendButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
