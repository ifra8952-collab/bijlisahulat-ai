import { useRef, useState } from 'react';
import { Upload, FileText, Trash2, Info, CheckCircle2 } from 'lucide-react';
import { getCopy } from '../../i18n/translations';
import type { Language } from '../../types';

interface UploadBillViewProps {
  language: Language;
}

interface SelectedFileInfo {
  name: string;
  sizeBytes: number;
  type: string;
  previewUrl: string | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadBillView({ language }: UploadBillViewProps) {
  const copy = getCopy(language);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<SelectedFileInfo | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setFileError(null);

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setFileError(
        language === 'ur'
          ? 'براہ کرم JPG، PNG، WebP یا PDF فائل منتخب کریں۔'
          : 'Please choose a JPG, PNG, WebP, or PDF file.'
      );
      return;
    }

    if (selectedFile?.previewUrl) {
      URL.revokeObjectURL(selectedFile.previewUrl);
    }

    const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : null;
    setSelectedFile({
      name: file.name,
      sizeBytes: file.size,
      type: file.type,
      previewUrl,
    });
  };

  const clearSelectedFile = () => {
    if (selectedFile?.previewUrl) {
      URL.revokeObjectURL(selectedFile.previewUrl);
    }
    setSelectedFile(null);
    setFileError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
          {copy.upload.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{copy.upload.subtitle}</p>
      </div>

      {/* Honest Stage Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-4 sm:px-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="text-sm font-semibold text-[#0B1F3A]">
            {copy.upload.honestNoticeTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
            {copy.upload.honestNoticeBody}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Dropzone Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-8">
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />

          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
                dragging
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-slate-200 bg-[#F8FAF9] hover:border-emerald-300'
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Upload className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[#0B1F3A]">
                {copy.upload.dropTitle}
              </p>
              <p className="mt-1 text-xs text-slate-500">{copy.upload.dropHint}</p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <Upload className="h-4 w-4" />
                <span>{copy.upload.browseButton}</span>
              </button>
              {fileError && (
                <p className="mt-3 text-xs font-medium text-red-700">{fileError}</p>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0B1F3A]">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {copy.upload.selectedFileLabel} ·{' '}
                      <span className="font-mono tabular-nums">
                        {formatBytes(selectedFile.sizeBytes)}
                      </span>{' '}
                      · {selectedFile.type}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={clearSelectedFile}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{copy.upload.clearFile}</span>
                </button>
              </div>

              {selectedFile.previewUrl && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={selectedFile.previewUrl}
                    alt={selectedFile.name}
                    className="max-h-[380px] w-full object-contain"
                  />
                </div>
              )}

              <button
                type="button"
                disabled
                className="w-full min-h-[44px] cursor-not-allowed rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-500"
              >
                {copy.upload.nextStageAction}
              </button>
            </div>
          )}
        </div>

        {/* Best Practices Sidebar Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[#0B1F3A]">
            {copy.upload.tipsTitle}
          </h3>
          <ul className="mt-4 space-y-3.5">
            {copy.upload.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
