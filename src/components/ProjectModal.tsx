import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { Language, Project } from '../types/portfolio.ts';
import { getCopy } from '../lib/i18n.ts';
import { sanitizeHref } from '../lib/validation.ts';
import { ProjectArtwork } from './ProjectArtwork.tsx';

interface ProjectModalProps {
  project: Project | null;
  lang: Language;
  onClose: () => void;
}

export function ProjectModal({ project, lang, onClose }: ProjectModalProps) {
  const t = getCopy(lang);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const techItems = project.tech
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const demoHref = sanitizeHref(project.demo_url);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 text-[#0B0B0F] studio-shadow-lg dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD]">
              <span>{project.sector}</span>
              <span aria-hidden="true">·</span>
              <span>{project.platform}</span>
              <span aria-hidden="true">·</span>
              <span>{project.country}</span>
            </div>
            <h3
              id="project-modal-title"
              className="font-display text-2xl font-extrabold leading-tight sm:text-3xl"
            >
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] text-[#0B0B0F] hover:bg-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8] dark:hover:bg-[#B5FF3B] dark:hover:text-[#0B0B0F]"
            aria-label={t.projects.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ProjectArtwork
          src={project.image}
          title={project.title}
          sector={project.sector}
          platform={project.platform}
          className="mb-5 aspect-[16/9] w-full rounded-2xl border-2 border-[#0B0B0F] dark:border-[#2D2D40]"
        />

        <p className="mb-6 text-base leading-relaxed text-[#2D2D40] dark:text-[#D1D1E0]">
          {project.description}
        </p>

        <div className="mb-6 grid grid-cols-1 gap-3 border-y-2 border-[#0B0B0F]/15 py-4 dark:border-[#2D2D40] sm:grid-cols-3">
          <div>
            <div className="text-xs font-medium text-[#66667A] dark:text-[#A6A6BD]">
              {t.projects.platformLabel}
            </div>
            <div className="font-semibold">{project.platform}</div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#66667A] dark:text-[#A6A6BD]">
              {t.projects.sectorLabel}
            </div>
            <div className="font-semibold">{project.sector}</div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#66667A] dark:text-[#A6A6BD]">
              {t.projects.countryLabel}
            </div>
            <div className="font-semibold">{project.country}</div>
          </div>
        </div>

        {techItems.length > 0 && (
          <div className="mb-6">
            <div className="mb-1.5 text-xs font-medium text-[#66667A] dark:text-[#A6A6BD]">
              {t.projects.techLabel}
            </div>
            <p className="font-mono text-sm font-semibold">{techItems.join(' · ')}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="studio-btn rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-5 py-2.5 text-sm font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
          >
            {t.projects.close}
          </button>
          {demoHref !== '#' && (
            <a
              href={demoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn glossy-sheen inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
            >
              <span>{t.projects.openDemo}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
