import { useState } from 'react';
import type { Client, Language } from '../types/portfolio.ts';
import { getCopy } from '../lib/i18n.ts';
import { isSafeUrl } from '../lib/validation.ts';

interface ClientsPageProps {
  clients: Client[];
  lang: Language;
}

function ClientLogo({ client, accent }: { client: Client; accent: string }) {
  const [failed, setFailed] = useState(false);
  const validLogo = client.logo && isSafeUrl(client.logo) ? client.logo.trim() : '';

  if (validLogo && !failed) {
    return (
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#0B0B0F] bg-white p-1.5">
        <img
          src={validLogo}
          alt={client.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0B0B0F] font-display text-2xl font-extrabold text-[#0B0B0F] ${accent}`}
    >
      {client.name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export function ClientsPage({ clients, lang }: ClientsPageProps) {
  const t = getCopy(lang);
  const accents = ['bg-[#B5FF3B]', 'bg-[#ABE7FF]', 'bg-[#FFA6C9]', 'bg-[#FF7A2F]'];

  return (
    <div className="px-5 py-10 sm:px-8 lg:py-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
          {t.clientsPage.title}
        </h1>
        <p className="mt-3 text-base text-[#4A4A5E] dark:text-[#A6A6BD]">
          {t.clientsPage.subtitle}
        </p>
      </div>

      {clients.length === 0 ? (
        <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-12 text-center studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]">
          <p className="font-semibold text-[#55556B] dark:text-[#A6A6BD]">{t.clientsPage.empty}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client, idx) => (
            <article
              key={client.id}
              className="studio-card-hover flex flex-col justify-between rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
            >
              <div>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <ClientLogo client={client} accent={accents[idx % accents.length]} />
                  <div className="text-right text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD]">
                    <div>{client.category}</div>
                    <div>{client.country}</div>
                  </div>
                </div>
                <h2 className="font-display text-2xl font-extrabold">{client.name}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A4A5E] dark:text-[#B4B4C7]">
                  {client.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
