import { useEffect, useState } from 'react';
import { isSafeUrl } from '../lib/validation.ts';

type MascotVariant = 'purple' | 'lime' | 'nova' | 'pixel';

interface StudioMascotProps {
  src: string;
  alt: string;
  variant: MascotVariant;
  className?: string;
}

const VARIANT_STYLES: Record<
  MascotVariant,
  { bg: string; emoji: string; accent: string; secondary: string }
> = {
  purple: {
    bg: 'from-[#9D4EDD] via-[#7B2CBF] to-[#3C096C]',
    emoji: '👾',
    accent: '#B5FF3B',
    secondary: '#ABE7FF',
  },
  lime: {
    bg: 'from-[#D4FF70] via-[#B5FF3B] to-[#7ACC00]',
    emoji: '🫧',
    accent: '#0B0B0F',
    secondary: '#FFFFFF',
  },
  nova: {
    bg: 'from-[#FF9F5A] via-[#FF7A2F] to-[#D94F04]',
    emoji: '🦊',
    accent: '#0B0B0F',
    secondary: '#FFF3E0',
  },
  pixel: {
    bg: 'from-[#FFC4DB] via-[#FFA6C9] to-[#FF6FA5]',
    emoji: '🤖',
    accent: '#0B0B0F',
    secondary: '#ABE7FF',
  },
};

function FallbackCharacterSvg({ variant }: { variant: MascotVariant }) {
  if (variant === 'purple') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <defs>
          <radialGradient id="mpBody" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#D896FF" />
            <stop offset="55%" stopColor="#9D4EDD" />
            <stop offset="100%" stopColor="#4A1278" />
          </radialGradient>
          <radialGradient id="mpHighlight" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="212" rx="64" ry="12" fill="#0B0B0F" fillOpacity="0.32" />
        {/* Antennae */}
        <path d="M90 62 C78 32, 62 32, 60 44" stroke="#240046" strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="58" cy="40" r="11" fill="#B5FF3B" stroke="#0B0B0F" strokeWidth="4" />
        <path d="M150 62 C162 32, 178 32, 180 44" stroke="#240046" strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="182" cy="40" r="11" fill="#ABE7FF" stroke="#0B0B0F" strokeWidth="4" />
        {/* Floating Body */}
        <rect x="46" y="60" width="148" height="132" rx="64" fill="url(#mpBody)" stroke="#0B0B0F" strokeWidth="6" />
        <ellipse cx="92" cy="90" rx="28" ry="14" fill="url(#mpHighlight)" transform="rotate(-18 92 90)" />
        {/* Visor Eyes */}
        <rect x="70" y="96" width="100" height="44" rx="22" fill="#14141D" stroke="#0B0B0F" strokeWidth="4" />
        <ellipse cx="98" cy="118" rx="11" ry="13" fill="#B5FF3B" />
        <ellipse cx="142" cy="118" rx="11" ry="13" fill="#B5FF3B" />
        <circle cx="95" cy="113" r="4" fill="#FFFFFF" />
        <circle cx="139" cy="113" r="4" fill="#FFFFFF" />
        {/* Smile */}
        <path d="M104 156 Q120 170 136 156" stroke="#0B0B0F" strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* Floating hands */}
        <circle cx="34" cy="144" r="14" fill="#C77DFF" stroke="#0B0B0F" strokeWidth="5" />
        <circle cx="206" cy="126" r="14" fill="#C77DFF" stroke="#0B0B0F" strokeWidth="5" />
      </svg>
    );
  }
  if (variant === 'lime') {
    return (
      <svg viewBox="0 0 200 180" className="w-full h-full max-w-[180px]" aria-hidden="true">
        <defs>
          <radialGradient id="mlBody" cx="35%" cy="25%" r="72%">
            <stop offset="0%" stopColor="#ECFFB8" />
            <stop offset="50%" stopColor="#B5FF3B" />
            <stop offset="100%" stopColor="#65B800" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="156" rx="64" ry="11" fill="#0B0B0F" fillOpacity="0.22" />
        <path
          d="M36 122 C30 62, 62 28, 100 28 C138 28, 170 62, 164 122 C162 145, 138 152, 100 152 C62 152, 38 145, 36 122 Z"
          fill="url(#mlBody)"
          stroke="#0B0B0F"
          strokeWidth="6"
        />
        <ellipse cx="76" cy="56" rx="18" ry="9" fill="#FFFFFF" fillOpacity="0.65" transform="rotate(-22 76 56)" />
        <circle cx="78" cy="96" r="11" fill="#0B0B0F" />
        <circle cx="122" cy="96" r="11" fill="#0B0B0F" />
        <circle cx="75" cy="92" r="4" fill="#FFFFFF" />
        <circle cx="119" cy="92" r="4" fill="#FFFFFF" />
        <path d="M88 118 Q100 128 112 118" stroke="#0B0B0F" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="146" cy="40" r="10" fill="#D9FF91" stroke="#0B0B0F" strokeWidth="4" />
        <circle cx="164" cy="24" r="6" fill="#FFFFFF" stroke="#0B0B0F" strokeWidth="3" />
      </svg>
    );
  }
  if (variant === 'nova') {
    return (
      <svg viewBox="0 0 200 180" className="w-full h-full max-w-[180px]" aria-hidden="true">
        <defs>
          <radialGradient id="mnBody" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFC08A" />
            <stop offset="55%" stopColor="#FF7A2F" />
            <stop offset="100%" stopColor="#C94500" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="156" rx="60" ry="10" fill="#0B0B0F" fillOpacity="0.22" />
        {/* Ears */}
        <path d="M44 82 L50 22 L92 60 Z" fill="#FF7A2F" stroke="#0B0B0F" strokeWidth="6" strokeLinejoin="round" />
        <path d="M156 82 L150 22 L108 60 Z" fill="#FF7A2F" stroke="#0B0B0F" strokeWidth="6" strokeLinejoin="round" />
        {/* Head */}
        <path d="M36 96 C36 62, 66 52, 100 52 C134 52, 164 62, 164 96 C164 134, 134 150, 100 150 C66 150, 36 134, 36 96 Z" fill="url(#mnBody)" stroke="#0B0B0F" strokeWidth="6" />
        {/* Cyber Visor */}
        <rect x="52" y="84" width="96" height="34" rx="14" fill="#14141D" stroke="#0B0B0F" strokeWidth="5" />
        <rect x="66" y="96" width="22" height="10" rx="5" fill="#ABE7FF" />
        <rect x="112" y="96" width="22" height="10" rx="5" fill="#ABE7FF" />
        {/* Snout */}
        <polygon points="92,126 108,126 100,136" fill="#0B0B0F" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 180" className="w-full h-full max-w-[180px]" aria-hidden="true">
      <ellipse cx="100" cy="158" rx="58" ry="10" fill="#0B0B0F" fillOpacity="0.22" />
      <rect x="94" y="18" width="12" height="24" rx="4" fill="#0B0B0F" />
      <circle cx="100" cy="18" r="9" fill="#ABE7FF" stroke="#0B0B0F" strokeWidth="4" />
      {/* Voxel Bot Head */}
      <rect x="44" y="42" width="112" height="98" rx="22" fill="#FFA6C9" stroke="#0B0B0F" strokeWidth="6" />
      <rect x="58" y="54" width="44" height="12" rx="6" fill="#FFFFFF" fillOpacity="0.55" />
      {/* Screen */}
      <rect x="60" y="72" width="80" height="44" rx="10" fill="#1B1B26" stroke="#0B0B0F" strokeWidth="4" />
      {/* Pixel Eyes */}
      <rect x="74" y="84" width="14" height="14" rx="3" fill="#B5FF3B" />
      <rect x="112" y="84" width="14" height="14" rx="3" fill="#B5FF3B" />
      <rect x="90" y="102" width="20" height="6" rx="3" fill="#FFA6C9" />
      {/* Side ears */}
      <rect x="28" y="80" width="16" height="32" rx="6" fill="#ABE7FF" stroke="#0B0B0F" strokeWidth="5" />
      <rect x="156" y="80" width="16" height="32" rx="6" fill="#ABE7FF" stroke="#0B0B0F" strokeWidth="5" />
      {/* Base */}
      <rect x="72" y="140" width="56" height="14" rx="6" fill="#FF6FA5" stroke="#0B0B0F" strokeWidth="4" />
    </svg>
  );
}

export function StudioMascot({ src, alt, variant, className = '' }: StudioMascotProps) {
  const [failed, setFailed] = useState(false);
  const meta = VARIANT_STYLES[variant];
  const validSrc = src && isSafeUrl(src) ? src.trim() : '';

  useEffect(() => {
    setFailed(false);
  }, [validSrc]);

  if (!validSrc || failed) {
    return (
      <div
        className={`relative flex items-center justify-center rounded-2xl bg-gradient-to-br ${meta.bg} p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <FallbackCharacterSvg variant={variant} />
        <span
          className="absolute bottom-2 right-2 text-lg leading-none select-none"
          aria-hidden="true"
        >
          {meta.emoji}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center overflow-hidden rounded-2xl ${className}`}>
      <img
        src={validSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.35)]"
      />
    </div>
  );
}
