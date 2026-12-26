import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import type { Language, Platform, Project } from '../types/portfolio.ts';
import { getCopy } from '../lib/i18n.ts';
import { ProjectArtwork } from '../components/ProjectArtwork.tsx';

interface ProjectsPageProps {
  projects: Project[];
  lang: Language;
  initialSector?: string;
  onSelectProject: (project: Project) => void;
}

const ITEMS_PER_PAGE = 6;
const PLATFORM_OPTIONS: ('All' | Platform)[] = ['All', 'Website', 'Mobile', 'Desktop'];

export function ProjectsPage({
  projects,
  lang,
  initialSector = 'All',
  onSelectProject,
}: ProjectsPageProps) {
  const t = getCopy(lang);
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState(initialSector || 'All');
  const [platform, setPlatform] = useState<'All' | Platform>('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setSector(initialSector || 'All');
    setPage(1);
  }, [initialSector]);

  const sectors = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.sector).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (sector !== 'All' && p.sector.toLowerCase() !== sector.toLowerCase()) return false;
      if (platform !== 'All' && p.platform !== platform) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tech.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q)
      );
    });
  }, [projects, query, sector, platform]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const resetFilters = () => {
    setQuery('');
    setSector('All');
    setPlatform('All');
    setPage(1);
  };

  return (
    <div className="px-5 py-10 sm:px-8 lg:py-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
          {t.projects.title}
        </h1>
        <p className="mt-3 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">{t.projects.subtitle}</p>
      </div>

      {/* Filters Toolbar */}
      <div className="mb-8 rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66667A]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.projects.searchPlaceholder}
              className="w-full rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] py-2.5 pl-11 pr-10 text-sm font-medium text-[#0B0B0F] outline-none focus:ring-2 focus:ring-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-black/10"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-3">
            <select
              value={sector}
              onChange={(e) => {
                setSector(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-2.5 text-sm font-bold text-[#0B0B0F] outline-none focus:ring-2 focus:ring-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
              aria-label="Filter by sector"
            >
              {sectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === 'All' ? t.projects.allSectors : sec}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 lg:col-span-4 lg:justify-end">
            {PLATFORM_OPTIONS.map((plat) => {
              const active = platform === plat;
              return (
                <button
                  key={plat}
                  type="button"
                  onClick={() => {
                    setPlatform(plat);
                    setPage(1);
                  }}
                  className={`rounded-full border-2 px-3.5 py-2 text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-[#0B0B0F] bg-[#B5FF3B] text-[#0B0B0F]'
                      : 'border-[#0B0B0F]/20 bg-[#F4F4F8] text-[#0B0B0F] hover:border-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#D1D1E0]'
                  }`}
                >
                  {plat === 'All' ? t.projects.allPlatforms : plat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#0B0B0F]/10 pt-3 text-xs font-semibold text-[#55556B] dark:border-[#2D2D40] dark:text-[#A6A6BD] tabular-nums">
          <span>
            {t.projects.showing} {visible.length} {t.projects.of} {filtered.length}{' '}
            {t.projects.results}
          </span>
          {(query || sector !== 'All' || platform !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-bold text-[#7B2CBF] hover:underline dark:text-[#B5FF3B]"
            >
              {t.projects.resetFilters}
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {visible.length === 0 ? (
        <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-12 text-center studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]">
          <p className="font-display text-xl font-extrabold">{t.projects.empty}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="studio-btn mt-5 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
          >
            {t.projects.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="studio-card-hover flex flex-col overflow-hidden rounded-3xl border-[3px] border-[#0B0B0F] bg-white text-left studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
            >
              <ProjectArtwork
                src={project.image}
                title={project.title}
                sector={project.sector}
                platform={project.platform}
                className="aspect-[16/10] w-full border-b-2 border-[#0B0B0F] dark:border-[#2D2D40]"
              />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD]">
                    <span>{project.sector}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.country}</span>
                  </div>
                  <h2 className="font-display text-xl font-extrabold leading-snug">
                    {project.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-[#4A4A5E] dark:text-[#B4B4C7]">
                    {project.description}
                  </p>
                </div>
                <p className="mt-4 border-t border-[#0B0B0F]/10 pt-3 font-mono text-xs font-semibold text-[#55556B] dark:border-[#2D2D40] dark:text-[#A6A6BD]">
                  {project.tech}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-white px-4 py-2 text-sm font-bold text-[#0B0B0F] disabled:opacity-40 dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{t.projects.prev}</span>
          </button>
          <span className="font-mono text-sm font-bold tabular-nums">
            {t.projects.page} {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-white px-4 py-2 text-sm font-bold text-[#0B0B0F] disabled:opacity-40 dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8]"
          >
            <span>{t.projects.next}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
