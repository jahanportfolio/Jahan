import { Home, FolderKanban, Cpu, Building2, Mail } from 'lucide-react';

interface MobileBottomBarProps {
  activeSection: string;
  onSoundClick: () => void;
}

const TABS = [
  { id: 'hero', label: 'Home', icon: Home },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'automation', label: 'AI & Auto', icon: Cpu },
  { id: 'ventures', label: 'Ventures', icon: Building2 },
  { id: 'contact', label: 'Contact', icon: Mail },
];

export function MobileBottomBar({ activeSection, onSoundClick }: MobileBottomBarProps) {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--header-bg)] backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-5 h-14">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeSection === tab.id ||
            (tab.id === 'hero' && activeSection === 'about') ||
            (tab.id === 'automation' && activeSection === 'expertise') ||
            (tab.id === 'ventures' && activeSection === 'philosophy');

          return (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              onClick={onSoundClick}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
              <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
