import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  BookOpen,
} from 'lucide-react';
import type { Language, PortfolioPayload, Project, RoutePath } from '../types/portfolio.ts';
import { getCopy } from '../lib/i18n.ts';
import { sanitizeHref } from '../lib/validation.ts';
import { StudioMascot } from '../components/StudioMascot.tsx';
import { ProjectArtwork } from '../components/ProjectArtwork.tsx';

interface HomePageProps {
  data: PortfolioPayload;
  lang: Language;
  onNavigate: (path: RoutePath, sectorFilter?: string) => void;
  onSelectProject: (project: Project) => void;
}

function useTypingRole(roles: string[]) {
  const safeRoles = useMemo(
    () => (roles.length > 0 ? roles : ['Dev Ops', 'Marketer 6.0', 'Finance Data Analyst']),
    [roles],
  );
  const [roleIdx, setRoleIdx] = useState(0);
  const [charCount, setCharCount] = useState(safeRoles[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setCharCount(safeRoles[0].length);
      return;
    }

    const currentWord = safeRoles[roleIdx % safeRoles.length];
    let delay = deleting ? 42 : 75;

    if (!deleting && charCount === currentWord.length) {
      delay = 1800;
    } else if (deleting && charCount === 0) {
      delay = 320;
    }

    const timer = window.setTimeout(() => {
      if (!deleting && charCount < currentWord.length) {
        setCharCount((c) => c + 1);
      } else if (!deleting && charCount === currentWord.length) {
        setDeleting(true);
      } else if (deleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setRoleIdx((i) => (i + 1) % safeRoles.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, deleting, roleIdx, safeRoles]);

  const current = safeRoles[roleIdx % safeRoles.length];
  return current.slice(0, charCount);
}

const MARQUEE_ITEMS = [
  'DevOps Automation',
  'Marketer 6.0',
  'Finance Data Analyst',
  'Kubernetes & Terraform',
  'Omnichannel Funnels',
  'Executive BI Dashboards',
  'PostgreSQL Pipelines',
];

export function HomePage({ data, lang, onNavigate, onSelectProject }: HomePageProps) {
  const t = getCopy(lang);
  const { profile, projects, clients, blogs, stats } = data;
  const roleList = useMemo(
    () =>
      (profile.roles || 'Dev Ops, Marketer 6.0, Finance Data Analyst')
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
    [profile.roles],
  );
  const typedRole = useTypingRole(roleList);
  const [cvOpen, setCvOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const cvRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (cvRef.current && !cvRef.current.contains(e.target as Node)) {
        setCvOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const bioText = lang === 'id' ? profile.bioId || profile.bioEn : profile.bioEn || profile.bioId;
  const featuredProjects = projects.slice(0, 3);
  const previewClients = clients.slice(0, 6);
  const previewBlogs = blogs.slice(0, 3);

  const pillars = [
    {
      key: 'devops',
      title: t.pillars.devops.title,
      tag: t.pillars.devops.tag,
      desc: t.pillars.devops.desc,
      sector: t.pillars.devops.sector,
      bg: 'bg-[#B5FF3B]',
      img: profile.charLimeUrl,
      variant: 'lime' as const,
    },
    {
      key: 'marketing',
      title: t.pillars.marketing.title,
      tag: t.pillars.marketing.tag,
      desc: t.pillars.marketing.desc,
      sector: t.pillars.marketing.sector,
      bg: 'bg-[#FF7A2F]',
      img: profile.charNovaUrl,
      variant: 'nova' as const,
    },
    {
      key: 'finance',
      title: t.pillars.finance.title,
      tag: t.pillars.finance.tag,
      desc: t.pillars.finance.desc,
      sector: t.pillars.finance.sector,
      bg: 'bg-[#FFA6C9]',
      img: profile.charPixelUrl,
      variant: 'pixel' as const,
    },
  ];

  const statCards = [
    {
      label: t.stats.projects,
      value: stats.projects,
      bg: 'bg-[#B5FF3B]',
    },
    {
      label: t.stats.clients,
      value: stats.clients,
      bg: 'bg-[#ABE7FF]',
    },
    {
      label: t.stats.experiences,
      value: stats.experiences,
      sub: stats.activeRoles > 0 ? `${stats.activeRoles} ${t.stats.activeSuffix}` : undefined,
      bg: 'bg-[#FFA6C9]',
    },
    {
      label: t.stats.blogs,
      value: stats.blogs,
      bg: 'bg-[#FF7A2F]',
    },
  ];

  return (
    <div>
      {/* HERO SECTION */}
      <section className="px-5 py-10 sm:px-8 lg:py-14">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Hero Left */}
          <div className="flex flex-col justify-between rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] sm:p-9 lg:col-span-7">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-bold text-[#55556B] dark:text-[#A6A6BD]">
                <span>{t.hero.greeting}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.availability}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.location}</span>
              </div>

              <h1 className="font-display text-[clamp(2.35rem,5vw,4rem)] font-extrabold leading-[1.03] tracking-tight text-[#0B0B0F] dark:text-[#F4F4F8]">
                {profile.name}
              </h1>

              <div className="mt-4 flex min-h-[2.25rem] items-center font-display text-xl font-extrabold text-[#7B2CBF] dark:text-[#B5FF3B] sm:text-2xl">
                <span>{typedRole}</span>
                <span
                  className="ml-1 inline-block h-6 w-[3px] bg-[#7B2CBF] dark:bg-[#B5FF3B]"
                  aria-hidden="true"
                />
              </div>

              <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#3F3F54] dark:text-[#C5C5D8] sm:text-[1.05rem]">
                {bioText}
              </p>
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/projects')}
                  className="studio-btn glossy-sheen inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-6 py-3 text-sm font-extrabold text-[#0B0B0F]"
                >
                  <span>{t.hero.exploreProjects}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
                </button>

                {/* Download CV Dropdown */}
                <div className="relative" ref={cvRef}>
                  <button
                    type="button"
                    onClick={() => setCvOpen((o) => !o)}
                    className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#9D4EDD] px-5 py-3 text-sm font-extrabold text-white"
                    aria-expanded={cvOpen}
                    aria-haspopup="menu"
                  >
                    <Download className="h-4 w-4" />
                    <span>{t.hero.downloadCv}</span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${cvOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {cvOpen && (
                    <div
                      className="absolute left-0 top-[calc(100%+8px)] z-30 w-52 overflow-hidden rounded-2xl border-2 border-[#0B0B0F] bg-white p-1.5 studio-shadow dark:border-[#2D2D40] dark:bg-[#14141D]"
                      role="menu"
                    >
                      <a
                        href={sanitizeHref(profile.cvCreative)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setCvOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0B0B0F] hover:bg-[#B5FF3B] dark:text-[#F4F4F8] dark:hover:text-[#0B0B0F]"
                        role="menuitem"
                      >
                        <span>{t.hero.cvCreative}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={sanitizeHref(profile.cvAts)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setCvOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0B0B0F] hover:bg-[#ABE7FF] dark:text-[#F4F4F8] dark:hover:text-[#0B0B0F]"
                        role="menuitem"
                      >
                        <span>{t.hero.cvAts}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Social Links */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t-2 border-[#0B0B0F]/10 pt-5 dark:border-[#2D2D40]">
                <a
                  href={sanitizeHref(profile.linkedin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-3.5 py-2 text-xs font-bold text-[#0B0B0F] hover:bg-[#ABE7FF] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8] dark:hover:bg-[#ABE7FF] dark:hover:text-[#0B0B0F]"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={sanitizeHref(profile.github)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-3.5 py-2 text-xs font-bold text-[#0B0B0F] hover:bg-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8] dark:hover:bg-[#B5FF3B] dark:hover:text-[#0B0B0F]"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <a
                  href={sanitizeHref(profile.researchgate)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-3.5 py-2 text-xs font-bold text-[#0B0B0F] hover:bg-[#FFA6C9] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8] dark:hover:bg-[#FFA6C9] dark:hover:text-[#0B0B0F]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>ResearchGate</span>
                </a>
                <a
                  href={`mailto:${profile.email}`}
                  className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-3.5 py-2 text-xs font-bold text-[#0B0B0F] hover:bg-[#FF7A2F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8] dark:hover:bg-[#FF7A2F] dark:hover:text-[#0B0B0F]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>

          {/* Hero Right: 3D Purple Mascot Pedestal */}
          <div className="relative flex flex-col items-center justify-between overflow-hidden rounded-3xl border-[3px] border-[#0B0B0F] bg-gradient-to-br from-[#9D4EDD] via-[#7B2CBF] to-[#3C096C] p-6 text-white studio-shadow glossy-sheen dark:border-[#2D2D40] lg:col-span-5">
            <div className="flex w-full items-center justify-between text-xs font-bold text-white/90">
              <span>{t.hero.mascotCaption}</span>
              <span>{t.hero.mascotHint}</span>
            </div>

            <div className="my-4 flex flex-1 items-center justify-center animate-studio-float">
              <StudioMascot
                src={profile.heroPurpleUrl}
                alt={`${profile.name} 3D Mascot`}
                variant="purple"
                className="h-[260px] w-[260px] sm:h-[300px] sm:w-[300px]"
              />
            </div>

            <div className="flex w-full items-center justify-between border-t-2 border-white/20 pt-4 text-xs font-bold">
              <span>{roleList.join(' / ')}</span>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="whitespace-nowrap shrink-0 underline underline-offset-4 hover:text-[#B5FF3B]"
              >
                {t.hero.sayHello}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* INFINITE ACID-LIME MARQUEE */}
      <div
        className="overflow-hidden border-y-[3px] border-[#0B0B0F] bg-[#B5FF3B] py-3.5 text-[#0B0B0F]"
        aria-label="Specializations ticker"
      >
        <div className="animate-studio-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="mx-6 inline-flex items-center gap-6 font-display text-lg font-extrabold tracking-tight uppercase sm:text-xl"
            >
              <span>{item}</span>
              <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#0B0B0F]" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* 4 DYNAMIC STATS CARDS */}
      <section className="px-5 pt-10 sm:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className={`rounded-3xl border-[3px] border-[#0B0B0F] p-5 text-[#0B0B0F] studio-shadow glossy-sheen ${card.bg}`}
            >
              <div className="font-display text-4xl font-extrabold leading-none tabular-nums sm:text-5xl">
                {card.value}
              </div>
              <div className="mt-2.5 text-sm font-bold leading-tight">{card.label}</div>
              {card.sub && (
                <div className="mt-1 text-xs font-semibold opacity-75 tabular-nums">{card.sub}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 3 CHARACTER SHOWCASE CARDS */}
      <section className="px-5 py-12 sm:px-8">
        <div className="mb-7 max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t.pillars.title}
          </h2>
          <p className="mt-2 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">
            {t.pillars.subtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => (
            <button
              key={pillar.key}
              type="button"
              onClick={() => onNavigate('/projects', pillar.sector)}
              className={`studio-card-hover glossy-sheen group flex flex-col justify-between rounded-3xl border-[3px] border-[#0B0B0F] p-6 text-left text-[#0B0B0F] studio-shadow ${pillar.bg}`}
            >
              <div>
                <div className="mb-4 text-xs font-bold uppercase tracking-wide opacity-80">
                  {pillar.tag}
                </div>
                <div className="mb-5 flex h-44 items-center justify-center rounded-2xl border-2 border-[#0B0B0F] bg-black/5 p-3">
                  <StudioMascot
                    src={pillar.img}
                    alt={pillar.title}
                    variant={pillar.variant}
                    className="h-full w-full"
                  />
                </div>
                <h3 className="font-display text-2xl font-extrabold leading-tight">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm font-medium leading-relaxed opacity-85">
                  {pillar.desc}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold">
                <span>{t.pillars.explore}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="border-t-2 border-[#0B0B0F]/10 px-5 py-12 dark:border-[#2D2D40] sm:px-8">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.featured.title}
            </h2>
            <p className="mt-2 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">
              {t.featured.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="studio-btn inline-flex items-center gap-2 self-start rounded-full border-2 border-[#0B0B0F] bg-white px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F] whitespace-nowrap shrink-0 dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8]"
          >
            <span>{t.featured.viewAll}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {featuredProjects.map((project) => (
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
                  <h3 className="font-display text-xl font-extrabold leading-snug">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#4A4A5E] dark:text-[#B4B4C7]">
                    {project.description}
                  </p>
                </div>
                <div className="mt-4 text-xs font-extrabold text-[#7B2CBF] dark:text-[#B5FF3B]">
                  {t.featured.openDetail} →
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4-STEP WORKFLOW */}
      <section className="border-t-2 border-[#0B0B0F]/10 px-5 py-12 dark:border-[#2D2D40] sm:px-8">
        <div className="mb-7 max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t.workflow.title}
          </h2>
          <p className="mt-2 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">
            {t.workflow.subtitle}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.workflow.steps.map((step, i) => {
            const accentBg = [
              'bg-[#ABE7FF]',
              'bg-[#FFA6C9]',
              'bg-[#B5FF3B]',
              'bg-[#FF7A2F]',
            ][i % 4];
            return (
              <div
                key={step.num}
                className="flex flex-col justify-between rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
              >
                <div>
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#0B0B0F] font-mono text-sm font-extrabold text-[#0B0B0F] tabular-nums ${accentBg}`}
                  >
                    {step.num}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-extrabold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A4A5E] dark:text-[#B4B4C7]">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CLIENTS PREVIEW */}
      <section className="border-t-2 border-[#0B0B0F]/10 px-5 py-12 dark:border-[#2D2D40] sm:px-8">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.clientsPreview.title}
            </h2>
            <p className="mt-2 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">
              {t.clientsPreview.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/clients')}
            className="studio-btn inline-flex items-center gap-2 self-start rounded-full border-2 border-[#0B0B0F] bg-white px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F] whitespace-nowrap shrink-0 dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8]"
          >
            <span>{t.clientsPreview.viewAll}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {previewClients.map((client) => (
            <div
              key={client.id}
              className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
            >
              <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD]">
                <span>{client.category}</span>
                <span>{client.country}</span>
              </div>
              <h3 className="font-display text-xl font-extrabold">{client.name}</h3>
              <p className="mt-2 text-sm text-[#4A4A5E] dark:text-[#B4B4C7]">{client.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BLOG PREVIEW */}
      <section className="border-t-2 border-[#0B0B0F]/10 px-5 py-12 dark:border-[#2D2D40] sm:px-8">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.blogPreview.title}
            </h2>
            <p className="mt-2 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">
              {t.blogPreview.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/blog')}
            className="studio-btn inline-flex items-center gap-2 self-start rounded-full border-2 border-[#0B0B0F] bg-white px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F] whitespace-nowrap shrink-0 dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#F4F4F8]"
          >
            <span>{t.blogPreview.viewAll}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {previewBlogs.map((blog) => {
            const href = sanitizeHref(blog.url);
            return (
              <article
                key={blog.id}
                className="flex flex-col justify-between rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
              >
                <div>
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD] tabular-nums">
                    <span>{blog.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{blog.date}</span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold leading-snug">{blog.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4A4A5E] dark:text-[#B4B4C7]">
                    {blog.excerpt}
                  </p>
                </div>
                {href !== '#' && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#7B2CBF] hover:underline dark:text-[#B5FF3B]"
                  >
                    <span>{t.blogPreview.readExternal}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="border-t-2 border-[#0B0B0F]/10 px-5 py-12 dark:border-[#2D2D40] sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.faq.title}
            </h2>
            <p className="mt-3 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">{t.faq.subtitle}</p>
          </div>
          <div className="flex flex-col gap-3 lg:col-span-8">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-3xl border-[3px] border-[#0B0B0F] bg-white studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-display text-base font-extrabold sm:text-lg"
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t-2 border-[#0B0B0F]/10 px-6 pb-5 pt-3 text-sm leading-relaxed text-[#4A4A5E] dark:border-[#2D2D40] dark:text-[#C5C5D8]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA BANNER (ACID LIME) */}
      <section className="px-5 pb-12 pt-4 sm:px-8">
        <div className="glossy-sheen flex flex-col items-start justify-between gap-6 rounded-3xl border-[3px] border-[#0B0B0F] bg-[#B5FF3B] p-8 text-[#0B0B0F] studio-shadow-lg sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {t.cta.title}
            </h2>
            <p className="mt-2.5 text-base font-semibold opacity-85">{t.cta.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#0B0B0F] px-7 py-3.5 text-sm font-extrabold text-[#B5FF3B] whitespace-nowrap shrink-0"
          >
            <span>{t.cta.button}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
          </button>
        </div>
      </section>
    </div>
  );
}
