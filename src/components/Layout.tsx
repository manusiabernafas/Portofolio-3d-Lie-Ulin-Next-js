import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUp, Globe, Menu, Moon, Sun, X } from 'lucide-react';
import type { Language, ProfileData, RoutePath, ThemeMode } from '../types/portfolio.ts';
import { getCopy } from '../lib/i18n.ts';
import { sanitizeHref } from '../lib/validation.ts';

interface LayoutProps {
  route: RoutePath;
  onNavigate: (path: RoutePath) => void;
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  profile: ProfileData;
  children: ReactNode;
}

const NAV_ITEMS: { path: RoutePath; key: 'home' | 'about' | 'projects' | 'clients' | 'blog' | 'contact' }[] = [
  { path: '/', key: 'home' },
  { path: '/about', key: 'about' },
  { path: '/projects', key: 'projects' },
  { path: '/clients', key: 'clients' },
  { path: '/blog', key: 'blog' },
  { path: '/contact', key: 'contact' },
];

export function Layout({
  route,
  onNavigate,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  profile,
  children,
}: LayoutProps) {
  const t = getCopy(lang);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (path: RoutePath) => {
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen bg-[#ECECF2] p-2 text-[#0B0B0F] transition-colors dark:bg-[#0B0B0F] dark:text-[#F4F4F8] sm:p-4">
      {/* Dark Outer Studio Frame */}
      <div className="mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1440px] flex-col overflow-hidden rounded-[2rem] border-[3px] border-[#0B0B0F] bg-[#F4F4F8] dark:border-[#2D2D40] dark:bg-[#14141D] sm:min-h-[calc(100vh-2rem)]">
        {/* Top Bar */}
        <header className="sticky top-0 z-50 border-b-2 border-[#0B0B0F] bg-[#F4F4F8]/95 px-4 py-3.5 backdrop-blur-md dark:border-[#2D2D40] dark:bg-[#14141D]/95 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            {/* Zone 1: Wordmark */}
            <button
              type="button"
              onClick={() => handleNavClick('/')}
              className="font-display text-lg font-extrabold tracking-tight text-[#0B0B0F] whitespace-nowrap shrink-0 hover:opacity-80 dark:text-[#F4F4F8] sm:text-xl"
            >
              {profile.name || 'M Lie Ulin Nuha'}
            </button>

            {/* Zone 2: Primary navigation */}
            <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => {
                const active = route === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNavClick(item.path)}
                    className={`relative text-sm font-semibold whitespace-nowrap shrink-0 py-1 transition-colors ${
                      active
                        ? 'text-[#0B0B0F] dark:text-[#B5FF3B]'
                        : 'text-[#4A4A5E] hover:text-[#0B0B0F] dark:text-[#B4B4C7] dark:hover:text-[#F4F4F8]'
                    }`}
                  >
                    {t.nav[item.key]}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#0B0B0F] dark:bg-[#B5FF3B]" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Action + Mobile menu trigger */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleLang}
                className="hidden h-9 items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-white px-3 text-xs font-extrabold uppercase whitespace-nowrap shrink-0 text-[#0B0B0F] hover:bg-[#ABE7FF] dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8] dark:hover:border-[#ABE7FF] sm:inline-flex"
                aria-label="Toggle language"
                title="Switch EN / ID"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{lang.toUpperCase()}</span>
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                className="hidden h-9 w-9 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-white text-[#0B0B0F] shrink-0 hover:bg-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8] dark:hover:bg-[#B5FF3B] dark:hover:text-[#0B0B0F] sm:inline-flex"
                aria-label="Toggle dark or light theme"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('/cms')}
                className={`studio-btn glossy-sheen h-9 rounded-full border-2 border-[#0B0B0F] px-4 text-xs font-extrabold whitespace-nowrap shrink-0 ${
                  route === '/cms'
                    ? 'bg-[#9D4EDD] text-white'
                    : 'bg-[#B5FF3B] text-[#0B0B0F]'
                }`}
              >
                {t.nav.cms}
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-white text-[#0B0B0F] lg:hidden dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8]"
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {menuOpen && (
            <div className="mt-4 rounded-2xl border-2 border-[#0B0B0F] bg-white p-4 studio-shadow lg:hidden dark:border-[#2D2D40] dark:bg-[#1B1B26]">
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = route === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleNavClick(item.path)}
                      className={`rounded-xl px-4 py-2.5 text-left text-sm font-bold ${
                        active
                          ? 'bg-[#B5FF3B] text-[#0B0B0F]'
                          : 'text-[#0B0B0F] hover:bg-[#F4F4F8] dark:text-[#F4F4F8] dark:hover:bg-[#14141D]'
                      }`}
                    >
                      {t.nav[item.key]}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-2 border-t-2 border-[#0B0B0F]/10 pt-3 dark:border-[#2D2D40]">
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-3 py-2 text-xs font-extrabold uppercase text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{lang === 'en' ? 'English (EN)' : 'Indonesia (ID)'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-3 py-2 text-xs font-extrabold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                >
                  {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Main View */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="border-t-2 border-[#0B0B0F] bg-[#FFFFFF] px-5 py-8 dark:border-[#2D2D40] dark:bg-[#0B0B0F] sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="font-display text-lg font-extrabold">{profile.name}</div>
              <p className="mt-1 text-sm text-[#55556B] dark:text-[#A6A6BD]">
                {t.footer.tagline} · {profile.location}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
              <a
                href={sanitizeHref(profile.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#9D4EDD] dark:hover:text-[#B5FF3B]"
              >
                LinkedIn
              </a>
              <a
                href={sanitizeHref(profile.github)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#9D4EDD] dark:hover:text-[#B5FF3B]"
              >
                GitHub
              </a>
              <a
                href={sanitizeHref(profile.researchgate)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#9D4EDD] dark:hover:text-[#B5FF3B]"
              >
                ResearchGate
              </a>
              <button
                type="button"
                onClick={() => handleNavClick('/contact')}
                className="hover:text-[#9D4EDD] dark:hover:text-[#B5FF3B]"
              >
                {t.nav.contact}
              </button>
            </div>
          </div>
          <div className="mt-6 flex flex-col justify-between gap-2 border-t border-[#0B0B0F]/10 pt-4 text-xs text-[#66667A] dark:border-[#2D2D40] dark:text-[#8E8EA6] sm:flex-row">
            <span>
              © {new Date().getFullYear()} {profile.name}. {t.footer.rights}
            </span>
            <span>{profile.email}</span>
          </div>
        </footer>
      </div>

      {/* Scroll to Top */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="studio-btn fixed bottom-6 left-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] text-[#0B0B0F] studio-shadow"
          aria-label={t.footer.backToTop}
          title={t.footer.backToTop}
        >
          <ArrowUp className="h-5 w-5" strokeWidth={2.6} />
        </button>
      )}
    </div>
  );
}
