import { Briefcase, Download, Mail, MapPin } from 'lucide-react';
import type { Language, PortfolioPayload } from '../types/portfolio.ts';
import { getCopy } from '../lib/i18n.ts';
import { sanitizeHref } from '../lib/validation.ts';
import { StudioMascot } from '../components/StudioMascot.tsx';

interface AboutPageProps {
  data: PortfolioPayload;
  lang: Language;
}

export function AboutPage({ data, lang }: AboutPageProps) {
  const t = getCopy(lang);
  const { profile, skills, experiences } = data;
  const bioText = lang === 'id' ? profile.bioId || profile.bioEn : profile.bioEn || profile.bioId;
  const activeCount = experiences.filter((exp) => exp.is_present).length;

  return (
    <div className="px-5 py-10 sm:px-8 lg:py-12">
      {/* Intro Split */}
      <section className="grid items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-7 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] lg:col-span-8">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t.about.title}
            </h1>
            <p className="mt-3 text-base font-semibold text-[#7B2CBF] dark:text-[#B5FF3B]">
              {t.about.subtitle}
            </p>
            <p className="mt-5 max-w-[66ch] text-base leading-relaxed text-[#3F3F54] dark:text-[#C5C5D8]">
              {bioText}
            </p>
          </div>

          <div className="mt-8 grid gap-4 border-t-2 border-[#0B0B0F]/10 pt-5 dark:border-[#2D2D40] sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7B2CBF] dark:text-[#B5FF3B]" />
              <div>
                <div className="text-xs font-semibold text-[#66667A] dark:text-[#A6A6BD]">
                  {t.about.locationLabel}
                </div>
                <div className="text-sm font-bold">{profile.location}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[#7B2CBF] dark:text-[#B5FF3B]" />
              <div>
                <div className="text-xs font-semibold text-[#66667A] dark:text-[#A6A6BD]">
                  {t.about.availabilityLabel}
                </div>
                <div className="text-sm font-bold">{profile.availability}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#7B2CBF] dark:text-[#B5FF3B]" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#66667A] dark:text-[#A6A6BD]">
                  {t.about.emailLabel}
                </div>
                <a
                  href={`mailto:${profile.email}`}
                  className="block truncate text-sm font-bold hover:underline"
                >
                  {profile.email}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={sanitizeHref(profile.cvCreative)}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn glossy-sheen inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
            >
              <Download className="h-4 w-4" />
              <span>{t.hero.cvCreative}</span>
            </a>
            <a
              href={sanitizeHref(profile.cvAts)}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-white px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
            >
              <Download className="h-4 w-4" />
              <span>{t.hero.cvAts}</span>
            </a>
          </div>
        </div>

        <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0B0B0F] bg-gradient-to-br from-[#9D4EDD] to-[#3C096C] p-6 studio-shadow dark:border-[#2D2D40] lg:col-span-4">
          <StudioMascot
            src={profile.heroPurpleUrl}
            alt={profile.name}
            variant="purple"
            className="h-60 w-60 animate-studio-float"
          />
        </div>
      </section>

      {/* Skills Grouped Cards */}
      <section className="mt-14">
        <div className="mb-7">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t.about.skillsTitle}
          </h2>
          <p className="mt-2 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">
            {t.about.skillsSubtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {skills.map((skill, idx) => {
            const bg = ['bg-[#B5FF3B]', 'bg-[#FF7A2F]', 'bg-[#FFA6C9]', 'bg-[#ABE7FF]'][idx % 4];
            const items = skill.items
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            return (
              <div
                key={skill.id}
                className="flex flex-col justify-between rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
              >
                <div>
                  <div className={`mb-4 inline-flex rounded-xl border-2 border-[#0B0B0F] px-3 py-1 text-xs font-extrabold text-[#0B0B0F] ${bg}`}>
                    0{idx + 1}
                  </div>
                  <h3 className="font-display text-2xl font-extrabold">{skill.category}</h3>
                  <p className="mt-2 text-sm text-[#4A4A5E] dark:text-[#B4B4C7]">
                    {skill.description}
                  </p>
                </div>
                <p className="mt-5 border-t-2 border-[#0B0B0F]/10 pt-4 font-mono text-xs font-semibold leading-relaxed text-[#2D2D40] dark:border-[#2D2D40] dark:text-[#D1D1E0]">
                  {items.join(' · ')}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Work Experience Timeline */}
      <section className="mt-14">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.about.expTitle}
            </h2>
            <p className="mt-2 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">
              {t.about.expSubtitle}
            </p>
          </div>
          {activeCount > 0 && (
            <div className="inline-flex items-center gap-2 self-start rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-4 py-2 text-xs font-extrabold text-[#0B0B0F] tabular-nums">
              <span>{activeCount}</span>
              <span>
                {activeCount > 1 ? t.about.concurrentNote : t.about.singleActiveNote}
              </span>
            </div>
          )}
        </div>

        <div className="relative flex flex-col gap-5">
          {experiences.map((exp) => {
            const rangeText = exp.is_present
              ? `${exp.start_month} ${exp.start_year} – ${t.about.presentBadge}`
              : `${exp.start_month} ${exp.start_year} – ${exp.end_month || ''} ${exp.end_year || ''}`.trim();
            const tags = exp.tags
              .split(',')
              .map((tag) => tag.trim())
              .filter(Boolean);

            return (
              <article
                key={exp.id}
                className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] sm:p-7"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD] tabular-nums">
                      <span>{rangeText}</span>
                      {exp.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{exp.location}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-2xl font-extrabold">{exp.role}</h3>
                    <div className="mt-0.5 text-sm font-bold text-[#7B2CBF] dark:text-[#B5FF3B]">
                      {exp.company}
                    </div>
                  </div>

                  {exp.is_present && (
                    <span className="self-start rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-3.5 py-1 text-xs font-extrabold text-[#0B0B0F] whitespace-nowrap shrink-0">
                      {t.about.presentBadge}
                    </span>
                  )}
                </div>

                <p className="mt-4 max-w-[75ch] text-sm leading-relaxed text-[#3F3F54] dark:text-[#C5C5D8] sm:text-[0.95rem]">
                  {exp.description}
                </p>

                {tags.length > 0 && (
                  <p className="mt-4 border-t border-[#0B0B0F]/10 pt-3 font-mono text-xs font-semibold text-[#55556B] dark:border-[#2D2D40] dark:text-[#A6A6BD]">
                    {tags.join(' · ')}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
