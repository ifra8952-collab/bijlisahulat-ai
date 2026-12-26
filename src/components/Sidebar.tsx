import {
  LayoutDashboard,
  Upload,
  FileText,
  BarChart3,
  Calculator,
  MessageSquareText,
  Settings,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { getCopy } from '../i18n/translations';
import type { Language, NavSection } from '../types';
import { Logo } from './Logo';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  language: Language;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  icon: ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'upload', icon: Upload },
  { id: 'history', icon: FileText },
  { id: 'analytics', icon: BarChart3 },
  { id: 'calculator', icon: Calculator },
  { id: 'assistant', icon: MessageSquareText },
  { id: 'settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  language,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const copy = getCopy(language);
  const isRtl = language === 'ur';

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header inside Sidebar */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 px-5">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded-lg"
        >
          <Logo size={34} className="shrink-0" />
          <span className="text-[17px] font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap">
            {copy.brandName}
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0B1F3A] lg:hidden"
          aria-label={copy.header.closeMenu}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex-1 overflow-y-auto px-3 py-5 scrollbar-subtle"
      >
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#0B1F3A]'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate whitespace-nowrap text-start">
                    {copy.nav[item.id]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Quiet Brand Tagline Footer */}
      <div className="shrink-0 border-t border-slate-200/80 bg-[#F4FAF6] px-5 py-4">
        <p className="text-xs leading-relaxed text-slate-600">{copy.tagline}</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:start-0 lg:z-30 lg:flex lg:w-[264px] lg:flex-col lg:border-e lg:border-slate-200/80">
        {navContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0B1F3A]/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-over Drawer */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 w-[280px] max-w-[85vw] border-e border-slate-200 bg-white shadow-xl transition-transform duration-200 ease-out lg:hidden ${
          mobileOpen
            ? 'translate-x-0'
            : isRtl
              ? 'translate-x-full'
              : '-translate-x-full'
        }`}
        aria-hidden={!mobileOpen}
      >
        {navContent}
      </aside>
    </>
  );
}
