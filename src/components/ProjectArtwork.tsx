import { useEffect, useState } from 'react';
import { BarChart3, Cloud, Layers, Megaphone } from 'lucide-react';
import { isSafeUrl } from '../lib/validation.ts';

interface ProjectArtworkProps {
  src?: string;
  title: string;
  sector: string;
  platform: string;
  className?: string;
}

function getSectorTheme(sector: string) {
  const s = sector.toLowerCase();
  if (s.includes('devops') || s.includes('cloud') || s.includes('infra')) {
    return {
      bg: 'bg-[#B5FF3B]',
      ink: 'text-[#0B0B0F]',
      accentShape: 'bg-[#0B0B0F]',
      secondaryShape: 'bg-[#FFFFFF]',
      Icon: Cloud,
    };
  }
  if (s.includes('market') || s.includes('growth') || s.includes('crm')) {
    return {
      bg: 'bg-[#FF7A2F]',
      ink: 'text-[#0B0B0F]',
      accentShape: 'bg-[#0B0B0F]',
      secondaryShape: 'bg-[#FFF3E0]',
      Icon: Megaphone,
    };
  }
  if (s.includes('fin') || s.includes('data') || s.includes('bi')) {
    return {
      bg: 'bg-[#FFA6C9]',
      ink: 'text-[#0B0B0F]',
      accentShape: 'bg-[#0B0B0F]',
      secondaryShape: 'bg-[#ABE7FF]',
      Icon: BarChart3,
    };
  }
  return {
    bg: 'bg-[#ABE7FF]',
    ink: 'text-[#0B0B0F]',
    accentShape: 'bg-[#0B0B0F]',
    secondaryShape: 'bg-[#B5FF3B]',
    Icon: Layers,
  };
}

export function ProjectArtwork({
  src,
  title,
  sector,
  platform,
  className = '',
}: ProjectArtworkProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = src && isSafeUrl(src) ? src.trim() : '';

  useEffect(() => {
    setFailed(false);
  }, [validSrc]);

  if (validSrc && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#14141D] ${className}`}>
        <img
          src={validSrc}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const theme = getSectorTheme(sector);
  const Icon = theme.Icon;

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-5 ${theme.bg} ${theme.ink} glossy-sheen ${className}`}
    >
      {/* Subtle geometric studio blocks */}
      <div
        className={`pointer-events-none absolute -right-7 -top-7 h-28 w-28 rounded-3xl rotate-12 opacity-15 ${theme.accentShape}`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -bottom-8 left-6 h-20 w-20 rounded-full opacity-55 ${theme.secondaryShape}`}
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-tight uppercase opacity-80">
          {sector}
        </span>
        <span className="text-xs font-semibold tabular-nums opacity-75">
          {platform}
        </span>
      </div>

      <div className="relative z-10 mt-6 flex items-end justify-between gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0B0B0F] bg-white/90 text-[#0B0B0F]">
          <Icon className="h-6 w-6" strokeWidth={2.2} />
        </div>
        <p className="text-right font-display text-sm font-extrabold leading-tight line-clamp-2">
          {title}
        </p>
      </div>
    </div>
  );
}
