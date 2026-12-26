import { useState, type FormEvent } from 'react';
import { BookOpen, CheckCircle2, Github, Linkedin, Mail, MapPin, Send, Sparkles } from 'lucide-react';
import type { Language, ProfileData } from '../types/portfolio.ts';
import { getCopy } from '../lib/i18n.ts';
import { sanitizeHref } from '../lib/validation.ts';
import { useToast } from '../components/ToastProvider.tsx';

interface ContactPageProps {
  profile: ProfileData;
  lang: Language;
}

export function ContactPage({ profile, lang }: ContactPageProps) {
  const t = getCopy(lang);
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Failed to send message.');
      }
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
      showToast(t.contact.sentTitle, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-5 py-10 sm:px-8 lg:py-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
          {t.contact.title}
        </h1>
        <p className="mt-3 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">{t.contact.subtitle}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Info Cards */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="glossy-sheen rounded-3xl border-[3px] border-[#0B0B0F] bg-[#B5FF3B] p-6 text-[#0B0B0F] studio-shadow">
            <Mail className="h-6 w-6" strokeWidth={2.4} />
            <div className="mt-3 text-xs font-bold uppercase opacity-75">Email</div>
            <a
              href={`mailto:${profile.email}`}
              className="mt-1 block break-all font-display text-xl font-extrabold hover:underline"
            >
              {profile.email}
            </a>
          </div>

          <div className="glossy-sheen rounded-3xl border-[3px] border-[#0B0B0F] bg-[#ABE7FF] p-6 text-[#0B0B0F] studio-shadow">
            <MapPin className="h-6 w-6" strokeWidth={2.4} />
            <div className="mt-3 text-xs font-bold uppercase opacity-75">
              {t.about.locationLabel}
            </div>
            <div className="mt-1 font-display text-xl font-extrabold">{profile.location}</div>
          </div>

          <div className="glossy-sheen rounded-3xl border-[3px] border-[#0B0B0F] bg-[#FFA6C9] p-6 text-[#0B0B0F] studio-shadow">
            <Sparkles className="h-6 w-6" strokeWidth={2.4} />
            <div className="mt-3 text-xs font-bold uppercase opacity-75">
              {t.about.availabilityLabel}
            </div>
            <div className="mt-1 font-display text-xl font-extrabold">{profile.availability}</div>
          </div>

          <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]">
            <div className="mb-3 text-xs font-bold uppercase text-[#66667A] dark:text-[#A6A6BD]">
              {t.contact.directLinks}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={sanitizeHref(profile.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-2 text-xs font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
              >
                <Linkedin className="h-3.5 w-3.5" />
                <span>LinkedIn</span>
              </a>
              <a
                href={sanitizeHref(profile.github)}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-2 text-xs font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
              <a
                href={sanitizeHref(profile.researchgate)}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-2 text-xs font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>ResearchGate</span>
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] sm:p-8 lg:col-span-7">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#0B0B0F] bg-[#B5FF3B] text-[#0B0B0F]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="font-display text-2xl font-extrabold">{t.contact.sentTitle}</h2>
              <p className="mt-2 max-w-md text-sm text-[#4A4A5E] dark:text-[#A6A6BD]">
                {t.contact.sentDesc}
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="studio-btn mt-6 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-6 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
              >
                {t.contact.sendAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <h2 className="font-display text-2xl font-extrabold">{t.contact.formTitle}</h2>

              {errorMsg && (
                <div className="rounded-2xl border-2 border-[#0B0B0F] bg-[#FF6B6B] px-4 py-3 text-sm font-bold text-[#0B0B0F]">
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-bold"
                >
                  {t.contact.nameLabel}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.contact.namePlaceholder}
                  className="w-full rounded-2xl border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-3 text-sm font-medium text-[#0B0B0F] outline-none focus:ring-2 focus:ring-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-sm font-bold"
                >
                  {t.contact.emailLabel}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.contact.emailPlaceholder}
                  className="w-full rounded-2xl border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-3 text-sm font-medium text-[#0B0B0F] outline-none focus:ring-2 focus:ring-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-bold"
                >
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="w-full rounded-2xl border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-3 text-sm font-medium text-[#0B0B0F] outline-none focus:ring-2 focus:ring-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="studio-btn glossy-sheen inline-flex items-center justify-center gap-2 self-start rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-7 py-3 text-sm font-extrabold text-[#0B0B0F] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? t.contact.sending : t.contact.submit}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
