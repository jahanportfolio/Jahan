import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { CustomCursor } from './components/CustomCursor';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { AutomationSection } from './components/AutomationSection';
import { ExpertiseSection } from './components/ExpertiseSection';
import { VenturesSection } from './components/VenturesSection';
import { PhilosophySection } from './components/PhilosophySection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { MobileBottomBar } from './components/MobileBottomBar';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OwnerDriveModal } from './components/OwnerDriveModal';
import { playSubtleTactileClick } from './utils/sound';
import { THEME_OPTIONS, type ThemeShade } from './types/theme';

const SECTION_IDS = [
  'hero',
  'about',
  'projects',
  'automation',
  'expertise',
  'ventures',
  'philosophy',
  'gallery',
  'contact',
];

const THEME_STORAGE_KEY = 'ja_portfolio_theme_v2';

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [theme, setTheme] = useState<ThemeShade>(() => {
    if (typeof window === 'undefined') return 'offwhite-blue';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'offwhite-blue' || saved === 'bright') {
      return saved;
    }
    return 'offwhite-blue';
  });
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [ownerDriveOpen, setOwnerDriveOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.hash === '#owner-drive' ||
      new URLSearchParams(window.location.search).get('owner') === 'drive'
    );
  });

  useEffect(() => {
    const syncOwnerHash = () => {
      if (
        window.location.hash === '#owner-drive' ||
        new URLSearchParams(window.location.search).get('owner') === 'drive'
      ) {
        setOwnerDriveOpen(true);
      }
    };
    window.addEventListener('hashchange', syncOwnerHash);
    return () => window.removeEventListener('hashchange', syncOwnerHash);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }

    const themeOption = THEME_OPTIONS.find((t) => t.id === theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && themeOption) {
      metaTheme.setAttribute('content', themeOption.metaThemeColor);
    }
  }, [theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0.05,
      }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleSoundClick = () => {
    playSubtleTactileClick(soundEnabled);
  };

  const handleChangeTheme = (next: ThemeShade) => {
    handleSoundClick();
    setTheme(next);
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] relative transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-md focus:bg-[var(--accent)] focus:text-[var(--accent-fg)] focus:font-semibold"
        >
          Skip to main content
        </a>

        <CustomCursor reducedMotion={reducedMotion} />
        <Navbar
          activeSection={activeSection}
          theme={theme}
          onChangeTheme={handleChangeTheme}
          onSoundClick={handleSoundClick}
        />

        <main id="main-content">
          <HeroSection
            reducedMotion={reducedMotion}
            theme={theme}
            onChangeTheme={handleChangeTheme}
            onSoundClick={handleSoundClick}
          />
          <AboutSection reducedMotion={reducedMotion} onSoundClick={handleSoundClick} />
          <ProjectsSection reducedMotion={reducedMotion} onSoundClick={handleSoundClick} />
          <AutomationSection reducedMotion={reducedMotion} onSoundClick={handleSoundClick} />
          <ExpertiseSection reducedMotion={reducedMotion} />
          <VenturesSection reducedMotion={reducedMotion} onSoundClick={handleSoundClick} />
          <PhilosophySection
            reducedMotion={reducedMotion}
            onToggleReducedMotion={() => {
              handleSoundClick();
              setReducedMotion((prev) => !prev);
            }}
            soundEnabled={soundEnabled}
            onToggleSound={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              playSubtleTactileClick(next);
            }}
          />
          <GallerySection reducedMotion={reducedMotion} onSoundClick={handleSoundClick} />
          <ContactSection reducedMotion={reducedMotion} onSoundClick={handleSoundClick} />
        </main>

        <Footer
          onSoundClick={handleSoundClick}
          onOpenOwnerConsole={() => {
            window.location.hash = '#owner-drive';
            setOwnerDriveOpen(true);
          }}
        />
        <MobileBottomBar activeSection={activeSection} onSoundClick={handleSoundClick} />
        <FloatingWhatsApp reducedMotion={reducedMotion} onSoundClick={handleSoundClick} />
        <OfflineIndicator />
        {ownerDriveOpen && (
          <OwnerDriveModal
            onSoundClick={handleSoundClick}
            onClose={() => {
              setOwnerDriveOpen(false);
              if (window.location.hash === '#owner-drive') {
                window.history.replaceState(null, '', window.location.pathname);
              } else if (new URLSearchParams(window.location.search).get('owner') === 'drive') {
                const url = new URL(window.location.href);
                url.searchParams.delete('owner');
                window.history.replaceState(null, '', url.pathname + url.search + url.hash);
              }
            }}
          />
        )}
      </div>
    </MotionConfig>
  );
}
