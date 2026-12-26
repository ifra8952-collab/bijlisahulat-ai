import { Menu, Upload } from 'lucide-react';
import { getCopy } from '../i18n/translations';
import type { Language, NavSection } from '../types';

interface HeaderProps {
  activeSection: NavSection;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onOpenMobileMenu: () => void;
  onNavigateUpload: () => void;
}

export function Header({
  activeSection,
  language,
  onChangeLanguage,
  onOpenMobileMenu,
  onNavigateUpload,
}: HeaderProps) {
  const copy = getCopy(language);

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      {/* Start Zone: Mobile Menu + Active View Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0B1F3A] lg:hidden"
          aria-label={copy.header.openMenu}
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="truncate text-base font-semibold text-[#0B1F3A] sm:text-lg whitespace-nowrap">
          {copy.nav[activeSection]}
        </h1>
      </div>

      {/* End Zone: Language Switcher + Primary Action */}
      <div className="flex shrink-0 items-center gap-3">
        {/* Segmented English / Urdu Switcher */}
        <div
          role="group"
          aria-label="Language switcher"
          className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5"
        >
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            aria-pressed={language === 'en'}
            className={`min-h-[32px] rounded-[10px] px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
              language === 'en'
                ? 'bg-white text-[#0B1F3A] shadow-xs'
                : 'text-slate-500 hover:text-[#0B1F3A]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('ur')}
            aria-pressed={language === 'ur'}
            className={`min-h-[32px] rounded-[10px] px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
              language === 'ur'
                ? 'bg-white text-[#0B1F3A] shadow-xs'
                : 'text-slate-500 hover:text-[#0B1F3A]'
            }`}
            style={{ fontFamily: 'var(--font-urdu)' }}
          >
            اردو
          </button>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onNavigateUpload}
          className="hidden min-h-[38px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:inline-flex whitespace-nowrap shrink-0"
        >
          <Upload className="h-3.5 w-3.5 shrink-0" />
          <span>{copy.header.uploadCta}</span>
        </button>
      </div>
    </header>
  );
}
