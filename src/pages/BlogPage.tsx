import { ExternalLink } from 'lucide-react';
import type { Blog, Language } from '../types/portfolio.ts';
import { getCopy } from '../lib/i18n.ts';
import { sanitizeHref } from '../lib/validation.ts';

interface BlogPageProps {
  blogs: Blog[];
  lang: Language;
}

export function BlogPage({ blogs, lang }: BlogPageProps) {
  const t = getCopy(lang);
  const topBands = ['bg-[#B5FF3B]', 'bg-[#FF7A2F]', 'bg-[#FFA6C9]', 'bg-[#ABE7FF]'];

  return (
    <div className="px-5 py-10 sm:px-8 lg:py-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
          {t.blogPage.title}
        </h1>
        <p className="mt-3 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">{t.blogPage.subtitle}</p>
      </div>

      {blogs.length === 0 ? (
        <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-12 text-center studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]">
          <p className="font-semibold text-[#55556B] dark:text-[#A6A6BD]">{t.blogPage.empty}</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog, idx) => {
            const href = sanitizeHref(blog.url);
            return (
              <article
                key={blog.id}
                className="studio-card-hover flex flex-col justify-between overflow-hidden rounded-3xl border-[3px] border-[#0B0B0F] bg-white studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
              >
                <div className={`h-3 w-full border-b-2 border-[#0B0B0F] ${topBands[idx % topBands.length]}`} />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD] tabular-nums">
                      <span>{blog.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{blog.date}</span>
                    </div>
                    <h2 className="font-display text-xl font-extrabold leading-snug">
                      {blog.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#4A4A5E] dark:text-[#B4B4C7]">
                      {blog.excerpt}
                    </p>
                  </div>
                  {href !== '#' && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-btn mt-6 inline-flex items-center gap-2 self-start rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-2 text-xs font-extrabold text-[#0B0B0F] hover:bg-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8] dark:hover:bg-[#B5FF3B] dark:hover:text-[#0B0B0F]"
                    >
                      <span>{t.blogPage.readMore}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
