import { useCallback, useEffect, useState } from 'react';
import type { Language, PortfolioPayload, Project, RoutePath, ThemeMode } from './types/portfolio.ts';
import { getCopy } from './lib/i18n.ts';
import { Layout } from './components/Layout.tsx';
import { CustomCursor } from './components/CustomCursor.tsx';
import { ToastProvider } from './components/ToastProvider.tsx';
import { ProjectModal } from './components/ProjectModal.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { ClientsPage } from './pages/ClientsPage.tsx';
import { BlogPage } from './pages/BlogPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { CmsPage } from './pages/CmsPage.tsx';

const VALID_ROUTES: RoutePath[] = ['/', '/about', '/projects', '/clients', '/blog', '/contact', '/cms'];

function normalizeRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as RoutePath) ? (clean as RoutePath) : '/';
}

const FALLBACK_PROFILE = {
  name: 'M Lie Ulin Nuha',
  roles: 'Dev Ops, Marketer 6.0, Finance Data Analyst',
  email: 'liequenzoekamailani@gmail.com',
  location: 'Jombang, East Java, Indonesia',
  availability: 'Open to opportunities',
  linkedin: 'https://www.linkedin.com/in/lie-ulin-nuha-607601320/',
  github: 'https://github.com/manusiabernafas',
  researchgate: 'https://www.researchgate.net/profile/Mlie-Nuha',
  cvCreative: '/cv/cv-creative.pdf',
  cvAts: '/cv/cv-ats.pdf',
  heroPurpleUrl: '/images/hero-purple.png',
  charLimeUrl: '/images/char-lime.png',
  charNovaUrl: '/images/char-nova.png',
  charPixelUrl: '/images/char-pixel.png',
  bioEn: '',
  bioId: '',
};

function PortfolioApp() {
  const [route, setRoute] = useState<RoutePath>(() => normalizeRoute(window.location.pathname));
  const [lang, setLang] = useState<Language>(() => {
    const saved = window.localStorage.getItem('studio-lang');
    return saved === 'id' ? 'id' : 'en';
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = window.localStorage.getItem('studio-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [portfolio, setPortfolio] = useState<PortfolioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [projectSectorPreset, setProjectSectorPreset] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const t = getCopy(lang);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('studio-theme', theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem('studio-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onPop = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const fetchPortfolio = useCallback(async () => {
    setLoadError('');
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || 'Failed to load portfolio.');
      }
      const data = (await res.json()) as PortfolioPayload;
      setPortfolio(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPortfolio();
  }, [fetchPortfolio]);

  const navigate = useCallback((path: RoutePath, sectorFilter?: string) => {
    if (path === '/projects') {
      setProjectSectorPreset(sectorFilter || 'All');
    }
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeProfile = portfolio?.profile ?? FALLBACK_PROFILE;

  return (
    <>
      <CustomCursor />
      <Layout
        route={route}
        onNavigate={(p) => navigate(p)}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'id' : 'en'))}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        profile={activeProfile}
      >
        {route === '/cms' ? (
          <CmsPage lang={lang} onPortfolioChanged={fetchPortfolio} />
        ) : loading ? (
          <div className="flex min-h-[60vh] items-center justify-center px-5 py-16">
            <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white px-8 py-6 text-sm font-bold studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]">
              {t.common.loading}
            </div>
          </div>
        ) : loadError || !portfolio ? (
          <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 py-16 text-center">
            <div className="max-w-md rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-8 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]">
              <p className="font-display text-xl font-extrabold">{t.common.errorLoad}</p>
              {loadError && (
                <p className="mt-2 text-xs text-[#66667A] dark:text-[#A6A6BD]">{loadError}</p>
              )}
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void fetchPortfolio();
                }}
                className="studio-btn mt-5 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-6 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
              >
                {t.common.retry}
              </button>
            </div>
          </div>
        ) : (
          <>
            {route === '/' && (
              <HomePage
                data={portfolio}
                lang={lang}
                onNavigate={navigate}
                onSelectProject={setSelectedProject}
              />
            )}
            {route === '/about' && <AboutPage data={portfolio} lang={lang} />}
            {route === '/projects' && (
              <ProjectsPage
                projects={portfolio.projects}
                lang={lang}
                initialSector={projectSectorPreset}
                onSelectProject={setSelectedProject}
              />
            )}
            {route === '/clients' && <ClientsPage clients={portfolio.clients} lang={lang} />}
            {route === '/blog' && <BlogPage blogs={portfolio.blogs} lang={lang} />}
            {route === '/contact' && <ContactPage profile={portfolio.profile} lang={lang} />}
          </>
        )}
      </Layout>

      <ProjectModal
        project={selectedProject}
        lang={lang}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <PortfolioApp />
    </ToastProvider>
  );
}
