import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SampleDataBanner } from './components/SampleDataBanner';
import { DashboardView } from './components/views/DashboardView';
import { UploadBillView } from './components/views/UploadBillView';
import { BillHistoryView } from './components/views/BillHistoryView';
import { UsageAnalyticsView } from './components/views/UsageAnalyticsView';
import { ApplianceCalculatorView } from './components/views/ApplianceCalculatorView';
import { AiAssistantView } from './components/views/AiAssistantView';
import { SettingsView } from './components/views/SettingsView';
import { SAMPLE_BILLS } from './data/sampleData';
import { getCopy } from './i18n/translations';
import type { AppSettings, Language, NavSection } from './types';

const STORAGE_KEY = 'bijlisahulat_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  useSampleData: true,
  discoProvider: 'LESCO',
  currencyFormat: 'Rs.',
  monthlyBudgetUnits: 350,
};

function loadInitialSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      language: parsed.language === 'ur' ? 'ur' : 'en',
      useSampleData:
        typeof parsed.useSampleData === 'boolean'
          ? parsed.useSampleData
          : DEFAULT_SETTINGS.useSampleData,
      discoProvider: parsed.discoProvider || DEFAULT_SETTINGS.discoProvider,
      currencyFormat: parsed.currencyFormat === 'PKR' ? 'PKR' : 'Rs.',
      monthlyBudgetUnits:
        typeof parsed.monthlyBudgetUnits === 'number' && parsed.monthlyBudgetUnits >= 50
          ? parsed.monthlyBudgetUnits
          : DEFAULT_SETTINGS.monthlyBudgetUnits,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync HTML language & RTL direction whenever user switches English / Urdu
  useEffect(() => {
    const html = document.documentElement;
    html.lang = settings.language;
    html.dir = settings.language === 'ur' ? 'rtl' : 'ltr';
  }, [settings.language]);

  // Persist local preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [settings]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const handleLanguageChange = (language: Language) => {
    updateSettings({ language });
  };

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copy = getCopy(settings.language);
  const showSampleBanner =
    activeSection === 'dashboard' ||
    activeSection === 'history' ||
    activeSection === 'analytics';

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#0B1F3A]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleNavigate}
        language={settings.language}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area offset cleanly for desktop sidebar in both LTR & RTL */}
      <div className="flex min-h-screen flex-col lg:ps-[264px]">
        <Header
          activeSection={activeSection}
          language={settings.language}
          onChangeLanguage={handleLanguageChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateUpload={() => handleNavigate('upload')}
        />

        <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {showSampleBanner && (
            <SampleDataBanner
              language={settings.language}
              useSampleData={settings.useSampleData}
              onToggleSampleData={(useSampleData) => updateSettings({ useSampleData })}
            />
          )}

          {activeSection === 'dashboard' && (
            <DashboardView
              language={settings.language}
              useSampleData={settings.useSampleData}
              bills={SAMPLE_BILLS}
              currencyFormat={settings.currencyFormat}
              onNavigate={handleNavigate}
              onLoadSampleData={() => updateSettings({ useSampleData: true })}
            />
          )}

          {activeSection === 'upload' && (
            <UploadBillView language={settings.language} />
          )}

          {activeSection === 'history' && (
            <BillHistoryView
              language={settings.language}
              useSampleData={settings.useSampleData}
              bills={SAMPLE_BILLS}
              currencyFormat={settings.currencyFormat}
              onLoadSampleData={() => updateSettings({ useSampleData: true })}
            />
          )}

          {activeSection === 'analytics' && (
            <UsageAnalyticsView
              language={settings.language}
              useSampleData={settings.useSampleData}
              bills={SAMPLE_BILLS}
              onLoadSampleData={() => updateSettings({ useSampleData: true })}
            />
          )}

          {activeSection === 'calculator' && (
            <ApplianceCalculatorView language={settings.language} />
          )}

          {activeSection === 'assistant' && (
            <AiAssistantView language={settings.language} />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={updateSettings}
              onResetSettings={resetSettings}
            />
          )}
        </main>

        <footer className="mt-auto border-t border-slate-200/80 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>{copy.footer.line1}</span>
            <span>{copy.footer.line2}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
