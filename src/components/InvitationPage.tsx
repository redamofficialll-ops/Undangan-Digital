import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  type Variants,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarHeart,
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  ExternalLink,
  Gift,
  Heart,
  Image as ImageIcon,
  MailOpen,
  MapPin,
  MessageSquareHeart,
  Music,
  Package,
  Send,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';

const OPENING_PETALS = [
  { id: 1, left: '6%', delay: 0.1, duration: 3.2, size: 24, rotate: 180, xDrift: 24, color: '#FFFDF7' },
  { id: 2, left: '20%', delay: 0.35, duration: 3.4, size: 18, rotate: -220, xDrift: -28, color: '#D4AF37' },
  { id: 3, left: '34%', delay: 0.15, duration: 3.1, size: 22, rotate: 140, xDrift: 22, color: '#D97757' },
  { id: 4, left: '48%', delay: 0.45, duration: 3.5, size: 20, rotate: -180, xDrift: -22, color: '#FFFDF7' },
  { id: 5, left: '62%', delay: 0.25, duration: 3.3, size: 26, rotate: 240, xDrift: 32, color: '#D4AF37' },
  { id: 6, left: '76%', delay: 0.4, duration: 3.6, size: 19, rotate: -160, xDrift: -18, color: '#E5CEBA' },
  { id: 7, left: '90%', delay: 0.2, duration: 3.2, size: 23, rotate: 190, xDrift: 16, color: '#D97757' },
  { id: 8, left: '14%', delay: 0.55, duration: 3.5, size: 21, rotate: -200, xDrift: 28, color: '#EAD7C5' },
  { id: 9, left: '42%', delay: 0.5, duration: 3.4, size: 25, rotate: 210, xDrift: -32, color: '#D4AF37' },
  { id: 10, left: '84%', delay: 0.6, duration: 3.3, size: 20, rotate: -150, xDrift: 22, color: '#FFFDF7' },
];

const OPENING_SPARKLES = [
  { id: 1, top: '22%', left: '28%', delay: 0.25, scale: 1.4 },
  { id: 2, top: '32%', left: '72%', delay: 0.45, scale: 1.2 },
  { id: 3, top: '62%', left: '22%', delay: 0.3, scale: 1.5 },
  { id: 4, top: '58%', left: '78%', delay: 0.5, scale: 1.3 },
  { id: 5, top: '48%', left: '50%', delay: 0.15, scale: 1.8 },
];

const AMBIENT_MELATI_DRIFT = [
  { id: 1, left: '7%', duration: 15, delay: 0, size: 13, color: '#D4AF37', xDrift: 22 },
  { id: 2, left: '22%', duration: 18, delay: 3, size: 11, color: '#D97757', xDrift: -18 },
  { id: 3, left: '41%', duration: 16.5, delay: 6, size: 12, color: '#8A6A3E', xDrift: 20 },
  { id: 4, left: '63%', duration: 19, delay: 2, size: 14, color: '#D4AF37', xDrift: -22 },
  { id: 5, left: '79%', duration: 15.5, delay: 5, size: 11, color: '#D97757', xDrift: 16 },
  { id: 6, left: '91%', duration: 17.5, delay: 8, size: 13, color: '#D4AF37', xDrift: -16 },
];

const COVER_GOLDEN_MOTES = [
  { id: 1, left: '14%', top: '78%', size: 7, duration: 6.5, delay: 0 },
  { id: 2, left: '28%', top: '24%', size: 5, duration: 7.2, delay: 1.2 },
  { id: 3, left: '74%', top: '22%', size: 6, duration: 6.8, delay: 0.6 },
  { id: 4, left: '84%', top: '76%', size: 7, duration: 7.4, delay: 1.8 },
  { id: 5, left: '52%', top: '14%', size: 5, duration: 6.2, delay: 2.1 },
  { id: 6, left: '10%', top: '44%', size: 5, duration: 7.8, delay: 0.9 },
];
import {
  GiftAccount,
  GiftType,
  Guest,
  GuestbookEntry,
  GuestStats,
  GalleryItem,
  LoveStoryItem,
  RsvpStatus,
  WeddingSettings,
} from '../types';
import { ResilientImage } from './ResilientImage';
import { CinematicVideoHero } from './CinematicVideoHero';
import {
  BetawiJawaBatikBackdrop,
  BetawiJawaCornerFiligree,
  BetawiJawaGigiBalangStrip,
  BetawiJawaKembangKelapa,
  BetawiJawaOndelPair,
  BetawiJawaPortraitFrame,
  BetawiJawaSectionDivider,
} from './BetawiOrnaments';
import { downloadCalendarIcs } from '../services/exportData';
import { weddingAudio } from '../services/audioEngine';
import { computeCountdownParts, parseEventTargetTimestamp } from '../utils/eventDate';

type InvitationSection = 'mempelai' | 'cerita' | 'acara' | 'lokasi' | 'galeri' | 'hadiah' | 'rsvp';

const DEFAULT_STORIES: LoveStoryItem[] = [
  {
    id: 1,
    date_label: 'Perjalanan Cinta Kami · 2021 – 2026',
    title: 'Menyatukan Dua Hati, Mengarungi Bahtera Bahagia',
    story: 'Berawal dari perjumpaan sederhana di bawah teduhnya kota Jakarta, tumbuh dalam keselarasan budaya Betawi & Jawa, hingga kini melangkah bersama menuju ikatan suci pernikahan yang diridhai Allah SWT.',
    image_url: '/src/assets/images/gallery_prewed_garden_1795534646462.jpg',
    sort_order: 1,
  },
];

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
const EASE_FOLD = [0.4, 0, 0.2, 1] as const;

const SCROLL_VIEWPORT = {
  once: false,
  amount: 0.14,
  margin: '0px 0px -68px 0px',
} as const;

const SCROLL_VIEWPORT_TALL = {
  once: false,
  amount: 'some',
  margin: '0px 0px -56px 0px',
} as const;

const headerStaggerVariants: Variants = {
  hidden: {
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.03,
      staggerDirection: 1,
    },
  },
};

type HeaderPreset = 'arch' | 'curtain' | 'ribbon' | 'crest' | 'seal';

const headerPresetMap: Record<
  HeaderPreset,
  { eyebrow: Variants; title: Variants; subtitle: Variants }
> = {
  // Section 1: Silk arch focus pull + horizontal curtain quote
  arch: {
    eyebrow: {
      hidden: { opacity: 0, y: -10, filter: 'blur(2px)', transition: { duration: 0.38, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.72, ease: EASE_EDITORIAL } },
    },
    title: {
      hidden: { opacity: 0, y: 16, scale: 0.985, filter: 'blur(5px)', transition: { duration: 0.44, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE_EDITORIAL } },
    },
    subtitle: {
      hidden: {
        opacity: 0,
        clipPath: 'inset(0% 18% 0% 18%)',
        transition: { duration: 0.42, ease: EASE_FOLD },
      },
      visible: {
        opacity: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        transition: { duration: 0.92, ease: EASE_EDITORIAL },
      },
    },
  },
  // Section 2: Crisp editorial riser curtain
  curtain: {
    eyebrow: {
      hidden: { opacity: 0, y: 12, transition: { duration: 0.36, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, transition: { duration: 0.68, ease: EASE_EDITORIAL } },
    },
    title: {
      hidden: {
        opacity: 0,
        y: 20,
        clipPath: 'inset(0% 0% 100% 0%)',
        transition: { duration: 0.42, ease: EASE_FOLD },
      },
      visible: {
        opacity: 1,
        y: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
        transition: { duration: 0.85, ease: EASE_EDITORIAL },
      },
    },
    subtitle: {
      hidden: { opacity: 0, y: 12, transition: { duration: 0.36, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, transition: { duration: 0.72, ease: EASE_EDITORIAL } },
    },
  },
  // Section 4: Mirror calligraphy glide meeting at center
  ribbon: {
    eyebrow: {
      hidden: { opacity: 0, x: -20, filter: 'blur(2px)', transition: { duration: 0.38, ease: EASE_FOLD } },
      visible: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.74, ease: EASE_EDITORIAL } },
    },
    title: {
      hidden: { opacity: 0, x: 22, filter: 'blur(4px)', transition: { duration: 0.42, ease: EASE_FOLD } },
      visible: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.84, ease: EASE_EDITORIAL } },
    },
    subtitle: {
      hidden: { opacity: 0, y: 12, transition: { duration: 0.35, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, transition: { duration: 0.68, ease: EASE_EDITORIAL } },
    },
  },
  // Section 5: Soft crest zoom-in settle
  crest: {
    eyebrow: {
      hidden: { opacity: 0, y: -10, transition: { duration: 0.36, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, transition: { duration: 0.68, ease: EASE_EDITORIAL } },
    },
    title: {
      hidden: { opacity: 0, scale: 0.94, filter: 'blur(5px)', y: 12, transition: { duration: 0.42, ease: EASE_FOLD } },
      visible: { opacity: 1, scale: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.88, ease: EASE_EDITORIAL } },
    },
    subtitle: {
      hidden: { opacity: 0, y: 12, transition: { duration: 0.38, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, transition: { duration: 0.74, ease: EASE_EDITORIAL } },
    },
  },
  // Section 6: Royal parchment settle
  seal: {
    eyebrow: {
      hidden: { opacity: 0, y: -8, filter: 'blur(2px)', transition: { duration: 0.36, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.68, ease: EASE_EDITORIAL } },
    },
    title: {
      hidden: { opacity: 0, scale: 1.03, y: -10, filter: 'blur(4px)', transition: { duration: 0.42, ease: EASE_FOLD } },
      visible: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.84, ease: EASE_EDITORIAL } },
    },
    subtitle: {
      hidden: { opacity: 0, y: 10, transition: { duration: 0.34, ease: EASE_FOLD } },
      visible: { opacity: 1, y: 0, transition: { duration: 0.68, ease: EASE_EDITORIAL } },
    },
  },
};

const ornamentLineVariants: Variants = {
  hidden: {
    opacity: 0,
    scaleX: 0,
    transition: { duration: 0.42, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    scaleX: 1,
    transition: { duration: 0.85, ease: EASE_EDITORIAL },
  },
};

const pillPopVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
    scale: 0.97,
    transition: { duration: 0.38, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.72, ease: EASE_EDITORIAL },
  },
};

// SECTION 1: Mempelai — Silk Keraton Gate Parting + Arched Portrait Veil
const coupleWingVariants: Variants = {
  hidden: (side: 'left' | 'right' = 'left') => ({
    opacity: 0,
    x: side === 'left' ? 22 : -22,
    y: 18,
    scale: 0.975,
    transition: {
      duration: 0.48,
      delay: side === 'left' ? 0.05 : 0,
      ease: EASE_FOLD,
      staggerChildren: 0.04,
      staggerDirection: -1,
    },
  }),
  visible: (side: 'left' | 'right' = 'left') => ({
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.9,
      delay: side === 'left' ? 0.04 : 0.16,
      ease: EASE_EDITORIAL,
      staggerChildren: 0.08,
      delayChildren: side === 'left' ? 0.14 : 0.24,
      staggerDirection: 1,
    },
  }),
};

const couplePortraitCurtainVariants: Variants = {
  hidden: {
    opacity: 0.25,
    scale: 1.06,
    clipPath: 'inset(0% 0% 24% 0%)',
    transition: { duration: 0.48, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    scale: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: { duration: 1.05, ease: EASE_EDITORIAL },
  },
};

const cardItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
    transition: { duration: 0.34, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.64, ease: EASE_EDITORIAL },
  },
};

// SECTION 2A: Countdown — Champagne Veil Focus Cascade
const countdownGridContainer: Variants = {
  hidden: {
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
  visible: {
    transition: {
      staggerChildren: 0.085,
      delayChildren: 0.04,
      staggerDirection: 1,
    },
  },
};

const countdownDigitItem: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
    scale: 0.95,
    filter: 'blur(3px)',
    transition: { duration: 0.38, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.72, ease: EASE_EDITORIAL },
  },
};

// SECTION 2B: Jadwal Akad & Resepsi — Opposing Satin Curtain Unroll (top-down & bottom-up)
const ceremonyRollVariants: Variants = {
  hidden: (dir: 'down' | 'up' = 'down') => ({
    opacity: 0,
    y: dir === 'down' ? -14 : 14,
    scale: 0.985,
    clipPath: dir === 'down' ? 'inset(0% 0% 38% 0%)' : 'inset(38% 0% 0% 0%)',
    transition: {
      duration: 0.46,
      delay: dir === 'down' ? 0.05 : 0,
      ease: EASE_FOLD,
      staggerChildren: 0.04,
      staggerDirection: -1,
    },
  }),
  visible: (dir: 'down' | 'up' = 'down') => ({
    opacity: 1,
    y: 0,
    scale: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: {
      duration: 0.88,
      delay: dir === 'down' ? 0.04 : 0.16,
      ease: EASE_EDITORIAL,
      staggerChildren: 0.08,
      delayChildren: dir === 'down' ? 0.12 : 0.24,
      staggerDirection: 1,
    },
  }),
};

// SECTION 3: Peta Lokasi — Editorial Baseline Glide + Architectural Aperture Iris
const letterpressContainerVariants: Variants = {
  hidden: {
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.04,
      staggerDirection: 1,
    },
  },
};

const letterpressItemVariants: Variants = {
  hidden: {
    opacity: 0,
    x: -20,
    filter: 'blur(3px)',
    transition: { duration: 0.38, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.74, ease: EASE_EDITORIAL },
  },
};

const mapIrisRevealVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.965,
    clipPath: 'inset(8% 8% 8% 8% round 16px)',
    transition: { duration: 0.48, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    scale: 1,
    clipPath: 'inset(0% 0% 0% 0% round 12px)',
    transition: { duration: 0.95, delay: 0.12, ease: EASE_EDITORIAL },
  },
};

// SECTION 4: Galeri Foto — Fine-Art Museum Frame Cascade
const galleryTileVariants: Variants = {
  hidden: ({ colIdx, colCount, rowIdx }: { colIdx: number; colCount: number; rowIdx: number }) => {
    const isLeft = colCount > 1 && colIdx === 0;
    const isRight = colCount > 1 && colIdx === colCount - 1;
    return {
      opacity: 0,
      x: isLeft ? 16 : isRight ? -16 : 0,
      y: isLeft || isRight ? 22 : 28,
      scale: isLeft || isRight ? 0.96 : 0.94,
      filter: 'blur(3px)',
      transition: {
        duration: 0.44,
        delay: Math.min(rowIdx, 3) * 0.04,
        ease: EASE_FOLD,
      },
    };
  },
  visible: ({ colIdx, rowIdx }: { colIdx: number; colCount: number; rowIdx: number }) => ({
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.84,
      delay: Math.min(rowIdx, 3) * 0.07 + colIdx * 0.09,
      ease: EASE_EDITORIAL,
    },
  }),
};

// SECTION 5: Kirim Hadiah — Triptych Stationery Unfold
const giftDeckVariants: Variants = {
  hidden: (mod: number = 0) => {
    const xOffset = mod === 0 ? 18 : mod === 2 ? -18 : 0;
    return {
      opacity: 0,
      x: xOffset,
      y: mod === 1 ? 24 : 18,
      scale: 0.97,
      clipPath: 'inset(0% 0% 16% 0%)',
      transition: {
        duration: 0.44,
        delay: (2 - mod) * 0.05,
        ease: EASE_FOLD,
        staggerChildren: 0.04,
        staggerDirection: -1,
      },
    };
  },
  visible: (mod: number = 0) => ({
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: {
      duration: 0.86,
      delay: mod * 0.12,
      ease: EASE_EDITORIAL,
      staggerChildren: 0.075,
      delayChildren: mod * 0.12 + 0.1,
      staggerDirection: 1,
    },
  }),
};

// SECTION 6: RSVP & Buku Tamu — Velvet Folio Parting + Whisper Alternating Wishes
const bookSpreadVariants: Variants = {
  hidden: (side: 'left' | 'right' = 'left') => ({
    opacity: 0,
    x: side === 'left' ? 16 : -16,
    y: 16,
    scale: 0.975,
    filter: 'blur(3px)',
    transition: {
      duration: 0.46,
      delay: side === 'left' ? 0.04 : 0,
      ease: EASE_FOLD,
    },
  }),
  visible: (side: 'left' | 'right' = 'left') => ({
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.88,
      delay: side === 'left' ? 0.04 : 0.16,
      ease: EASE_EDITORIAL,
    },
  }),
};

const wishDominoVariants: Variants = {
  hidden: (idx: number = 0) => ({
    opacity: 0,
    x: idx % 2 === 0 ? -14 : 14,
    y: 8,
    filter: 'blur(2px)',
    transition: { duration: 0.36, ease: EASE_FOLD },
  }),
  visible: (idx: number = 0) => ({
    opacity: 1,
    x: 0,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.66,
      delay: 0.05 * Math.min(idx, 4),
      ease: EASE_EDITORIAL,
    },
  }),
};

// FOOTER: Unhurried Royal Crest Focus Pull + Pantun Settle
const ondelSpringVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.92,
    y: 18,
    filter: 'blur(4px)',
    transition: { duration: 0.44, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.92, ease: EASE_EDITORIAL },
  },
};

const footerVerseVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
    transition: { duration: 0.4, ease: EASE_FOLD },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.78, ease: EASE_EDITORIAL },
  },
};

function AnimatedSectionHeader({
  eyebrow,
  title,
  subtitle,
  variantStyle = 'arch',
}: {
  eyebrow: string;
  title: string;
  subtitle?: React.ReactNode;
  variantStyle?: HeaderPreset;
}) {
  const preset = headerPresetMap[variantStyle];
  return (
    <motion.div
      variants={headerStaggerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={SCROLL_VIEWPORT}
      className="text-center max-w-2xl mx-auto space-y-2.5"
    >
      <motion.p
        variants={preset.eyebrow}
        className="text-[11px] uppercase tracking-[0.22em] text-[#8A6A3E] font-medium"
      >
        {eyebrow}
      </motion.p>
      <motion.h2
        variants={preset.title}
        className="font-serif text-2xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight"
      >
        {title}
      </motion.h2>
      <motion.div
        variants={ornamentLineVariants}
        className="origin-center pt-0.5"
        aria-hidden="true"
      >
        <BetawiJawaSectionDivider />
      </motion.div>
      {subtitle && (
        <motion.div variants={preset.subtitle} className="pt-1">
          {subtitle}
        </motion.div>
      )}
    </motion.div>
  );
}

interface InvitationPageProps {
  settings: WeddingSettings;
  gallery: GalleryItem[];
  stories?: LoveStoryItem[];
  guestbook: GuestbookEntry[];
  giftAccounts: GiftAccount[];
  stats: GuestStats;
  initialGuest: Guest | null;
  adHocGuestName: string;
  onRsvpSuccess: (guest: Guest, stats: GuestStats) => void;
  onWishCreated: (entry: GuestbookEntry) => void;
  onOpenAdmin: () => void;
}

function getSafeMapEmbedUrl(settings: WeddingSettings): string {
  const custom = settings.map_embed_url?.trim();
  if (custom) {
    const iframeMatch = custom.match(/src=["']([^"']+)["']/i);
    const candidate = iframeMatch ? iframeMatch[1] : custom;
    try {
      const u = new URL(candidate);
      if (
        u.protocol === 'https:' &&
        (u.pathname.includes('/embed') ||
          u.hostname.includes('google.com') ||
          u.hostname.includes('openstreetmap.org'))
      ) {
        return candidate;
      }
    } catch {
      // fall through
    }
  }

  // If directions URL has coordinates
  if (settings.map_directions_url) {
    const coordMatch =
      settings.map_directions_url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
      settings.map_directions_url.match(/q=(-?\d+\.\d+),(-?\d+\.\d+)/) ||
      settings.map_directions_url.match(/ll=(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch) {
      return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }
  }

  const query = settings.venue_address?.trim() || settings.resepsi_venue?.trim();
  if (query) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }
  const rawLat = Number(settings.map_lat);
  const rawLng = Number(settings.map_lng);
  const lat = Number.isFinite(rawLat) && rawLat !== 0 ? rawLat : -6.1994;
  const lng = Number.isFinite(rawLng) && rawLng !== 0 ? rawLng : 106.8326;
  return `https://maps.google.com/maps?q=${lat},${lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

function getSafeExternalUrl(
  url: string,
  lat: number,
  lng: number,
  address?: string
): string {
  const trimmed = url?.trim();
  if (trimmed) {
    try {
      const u = new URL(trimmed);
      if (u.protocol === 'https:' || u.protocol === 'http:') return trimmed;
    } catch {
      // fallback
    }
  }
  if (address?.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
  }
  const safeLat = Number.isFinite(Number(lat)) ? Number(lat) : -6.1994;
  const safeLng = Number.isFinite(Number(lng)) ? Number(lng) : 106.8326;
  return `https://www.google.com/maps/search/?api=1&query=${safeLat},${safeLng}`;
}

function formatStatusLabel(status: RsvpStatus): string {
  if (status === 'attending') return 'Hadir';
  if (status === 'not_attending') return 'Berhalangan';
  return 'Menunggu';
}

function formatSafeDate(value: string): string {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function InvitationPage({
  settings,
  gallery,
  stories,
  guestbook,
  giftAccounts,
  stats: _stats,
  initialGuest,
  adHocGuestName,
  onRsvpSuccess,
  onWishCreated,
  onOpenAdmin,
}: InvitationPageProps) {
  const activeStories = useMemo(() => {
    return stories && stories.length > 0 ? stories : DEFAULT_STORIES;
  }, [stories]);
  const shouldReduceMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [sealBroken, setSealBroken] = useState(false);
  const [showScrollPrompt, setShowScrollPrompt] = useState(true);
  const autoBreakTimerRef = useRef<number | null>(null);
  const openSwitchTimerRef = useRef<number | null>(null);
  const openFinishTimerRef = useRef<number | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });
  const [activeSection, setActiveSection] = useState<InvitationSection>('mempelai');
  const tapCountRef = useRef(0);
  const tapResetRef = useRef<number | null>(null);

  const coupleInitials = useMemo(() => {
    const bride = settings.bride_name?.trim()?.charAt(0) || 'A';
    const groom = settings.groom_name?.trim()?.charAt(0) || 'P';
    return `${bride} & ${groom}`;
  }, [settings.bride_name, settings.groom_name]);

  const handleSecretCoupleTap = () => {
    if (!onOpenAdmin) return;
    tapCountRef.current += 1;
    if (tapResetRef.current !== null) window.clearTimeout(tapResetRef.current);
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onOpenAdmin();
      return;
    }
    tapResetRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1000);
  };
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [isDesktopGallery, setIsDesktopGallery] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktopGallery(e.matches);
    setIsDesktopGallery(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const galleryColCount =
    gallery.length <= 1
      ? 1
      : gallery.length === 2 || gallery.length === 4
      ? 2
      : isDesktopGallery
      ? 3
      : 2;

  const galleryColumns = useMemo(() => {
    const cols: Array<Array<{ item: GalleryItem; idx: number }>> = Array.from(
      { length: galleryColCount },
      () => []
    );
    gallery.forEach((item, idx) => {
      cols[idx % galleryColCount].push({ item, idx });
    });
    return cols;
  }, [gallery, galleryColCount]);

  // Countdown state
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  // RSVP & Guestbook Form state
  const displayGuestName = initialGuest?.name || adHocGuestName || '';
  const [guestName, setGuestName] = useState(displayGuestName);
  const [phone, setPhone] = useState(initialGuest?.phone || '');
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>(
    initialGuest?.rsvp_status && initialGuest.rsvp_status !== 'pending'
      ? initialGuest.rsvp_status
      : 'attending'
  );
  const [paxCount, setPaxCount] = useState(initialGuest?.pax_count || 1);
  const [notes, setNotes] = useState(initialGuest?.notes || '');
  const [wishMessage, setWishMessage] = useState('');
  const [submittingRsvp, setSubmittingRsvp] = useState(false);
  const [rsvpFeedback, setRsvpFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Separate quick wish form
  const [quickWishName, setQuickWishName] = useState(displayGuestName);
  const [quickWishMsg, setQuickWishMsg] = useState('');
  const [submittingWish, setSubmittingWish] = useState(false);
  const [wishFeedback, setWishFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showAllWishes, setShowAllWishes] = useState(false);

  // Kirim Hadiah state
  const [copiedGiftId, setCopiedGiftId] = useState<number | null>(null);
  const [showGiftForm, setShowGiftForm] = useState(false);
  const [giftSenderName, setGiftSenderName] = useState(displayGuestName);
  const [giftType, setGiftType] = useState<GiftType>('transfer');
  const [giftTargetAccount, setGiftTargetAccount] = useState('');
  const [giftAmount, setGiftAmount] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [submittingGift, setSubmittingGift] = useState(false);
  const [giftFeedback, setGiftFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Address copy state
  const [addressCopied, setAddressCopied] = useState(false);
  const handleCopyAddress = async () => {
    if (!settings.venue_address) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(settings.venue_address);
      } else {
        const el = document.createElement('textarea');
        el.value = settings.venue_address;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setAddressCopied(true);
      setTimeout(() => setAddressCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (initialGuest) {
      setGuestName(initialGuest.name);
      setQuickWishName(initialGuest.name);
      setGiftSenderName(initialGuest.name);
      if (initialGuest.phone) setPhone(initialGuest.phone);
      if (initialGuest.rsvp_status !== 'pending') setRsvpStatus(initialGuest.rsvp_status);
      if (initialGuest.pax_count) setPaxCount(initialGuest.pax_count);
      if (initialGuest.notes) setNotes(initialGuest.notes);
    } else if (adHocGuestName) {
      setGuestName(adHocGuestName);
      setQuickWishName(adHocGuestName);
      setGiftSenderName(adHocGuestName);
    }
  }, [initialGuest, adHocGuestName]);

  useEffect(() => {
    if (giftAccounts.length > 0 && !giftTargetAccount) {
      const first = giftAccounts[0];
      setGiftTargetAccount(`${first.provider} — ${first.account_holder}`);
    }
  }, [giftAccounts, giftTargetAccount]);

  useEffect(() => {
    weddingAudio.configure(settings.music_mode, settings.music_url);
  }, [settings.music_mode, settings.music_url]);

  useEffect(() => {
    const updateCountdown = () => {
      const target = parseEventTargetTimestamp(
        settings.event_date_iso,
        settings.akad_date_label,
        settings.akad_time
      );
      const { days, hours, mins, secs } = computeCountdownParts(target);
      setCountdown({ days, hours, mins, secs });
    };
    updateCountdown();
    const id = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(id);
  }, [settings.event_date_iso, settings.akad_date_label, settings.akad_time]);

  useEffect(() => {
    return () => {
      if (tapResetRef.current !== null) window.clearTimeout(tapResetRef.current);
      if (autoBreakTimerRef.current !== null) window.clearTimeout(autoBreakTimerRef.current);
      if (openSwitchTimerRef.current !== null) window.clearTimeout(openSwitchTimerRef.current);
      if (openFinishTimerRef.current !== null) window.clearTimeout(openFinishTimerRef.current);
      weddingAudio.stop();
    };
  }, []);

  const sections = useMemo(() => {
    const list: { id: InvitationSection; label: string; shortLabel: string; icon: React.ReactNode }[] = [
      { id: 'mempelai', label: 'Mempelai', shortLabel: 'Mempelai', icon: <Users className="w-4 h-4" /> },
      { id: 'cerita', label: 'Cerita Cinta', shortLabel: 'Kisah', icon: <Heart className="w-4 h-4" /> },
      { id: 'acara', label: 'Rincian Acara', shortLabel: 'Acara', icon: <CalendarHeart className="w-4 h-4" /> },
      { id: 'lokasi', label: 'Peta Lokasi', shortLabel: 'Lokasi', icon: <MapPin className="w-4 h-4" /> },
      { id: 'galeri', label: 'Galeri Foto', shortLabel: 'Galeri', icon: <ImageIcon className="w-4 h-4" /> },
    ];
    if (giftAccounts.length > 0) {
      list.push({ id: 'hadiah', label: 'Kirim Hadiah', shortLabel: 'Hadiah', icon: <Gift className="w-4 h-4" /> });
    }
    list.push({
      id: 'rsvp',
      label: 'RSVP & Doa',
      shortLabel: 'RSVP & Doa',
      icon: <MessageSquareHeart className="w-4 h-4" />,
    });
    return list;
  }, [giftAccounts.length]);

  useEffect(() => {
    if (!sections.some((s) => s.id === activeSection)) {
      setActiveSection('mempelai');
    }
  }, [sections, activeSection]);

  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeSection)
  );
  const prevSection = activeIndex > 0 ? sections[activeIndex - 1] : null;
  const nextSection = activeIndex < sections.length - 1 ? sections[activeIndex + 1] : null;

  const handleOpenInvitation = async () => {
    if (isOpening) return;
    setIsOpening(true);
    setSealBroken(true);
    setShowScrollPrompt(true);

    if (autoBreakTimerRef.current !== null) {
      window.clearTimeout(autoBreakTimerRef.current);
      autoBreakTimerRef.current = null;
    }

    try {
      const ok = await weddingAudio.play();
      setIsPlaying(ok);
      setIsMuted(false);
    } catch {
      setIsPlaying(false);
    }

    // Switch view as gates glide open so invitation emerges smoothly
    openSwitchTimerRef.current = window.setTimeout(() => {
      setOpened(true);
      setActiveSection('mempelai');
    }, 500);

    // Conclude the stately 2.6s royal door parting sequence
    openFinishTimerRef.current = window.setTimeout(() => {
      setIsOpening(false);
    }, 2650);
  };

  useEffect(() => {
    if (!opened) return;
    window.scrollTo({ top: 0 });
    const onScroll = () => {
      if (window.scrollY > 80) {
        setShowScrollPrompt(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [opened]);

  const handleScrollDown = () => {
    window.scrollTo({
      top: window.innerHeight * 0.88,
      behavior: 'smooth',
    });
    setShowScrollPrompt(false);
  };

  const handleToggleMusic = async () => {
    try {
      if (!isPlaying) {
        const ok = await weddingAudio.play();
        setIsPlaying(ok);
        setIsMuted(false);
        weddingAudio.setMuted(false);
      } else {
        const nextMuted = !isMuted;
        setIsMuted(nextMuted);
        weddingAudio.setMuted(nextMuted);
      }
    } catch {
      setIsPlaying(false);
    }
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setRsvpFeedback({ type: 'err', text: 'Mohon masukkan nama lengkap Anda.' });
      return;
    }
    setSubmittingRsvp(true);
    setRsvpFeedback(null);
    try {
      const res = await fetch('/api/public/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: initialGuest?.slug || '',
          name: guestName.trim(),
          phone: phone.trim(),
          group_name: initialGuest?.group_name || 'Tamu Umum',
          rsvp_status: rsvpStatus,
          pax_count: rsvpStatus === 'attending' ? paxCount : 0,
          notes: notes.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim konfirmasi.');
      onRsvpSuccess(data.guest, data.stats);

      if (wishMessage.trim()) {
        const wishRes = await fetch('/api/public/guestbook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            guest_slug: data.guest.slug,
            sender_name: guestName.trim(),
            attendance_status: rsvpStatus,
            message: wishMessage.trim(),
          }),
        });
        if (wishRes.ok) {
          const entry = await wishRes.json();
          onWishCreated(entry);
          setWishMessage('');
        }
      }

      setRsvpFeedback({
        type: 'ok',
        text: 'Terima kasih! Konfirmasi kehadiran Anda telah tersimpan.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan.';
      setRsvpFeedback({ type: 'err', text: msg });
    } finally {
      setSubmittingRsvp(false);
    }
  };

  const handleSubmitQuickWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickWishName.trim() || !quickWishMsg.trim()) return;
    setSubmittingWish(true);
    setWishFeedback(null);
    try {
      const res = await fetch('/api/public/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_slug: initialGuest?.slug || '',
          sender_name: quickWishName.trim(),
          attendance_status: rsvpStatus,
          message: quickWishMsg.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim ucapan doa.');
      onWishCreated(data);
      setQuickWishMsg('');
      setWishFeedback({ type: 'ok', text: 'Doa restu Anda berhasil ditambahkan.' });
    } catch (err: unknown) {
      setWishFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal terhubung ke server.',
      });
    } finally {
      setSubmittingWish(false);
    }
  };

  const handleCopyGiftAccount = async (account: GiftAccount) => {
    const value = account.account_number;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        ok = true;
      }
    } catch {
      // fallback below
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopiedGiftId(account.id);
      window.setTimeout(() => setCopiedGiftId(null), 2000);
    }
  };

  const handleSubmitGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftSenderName.trim()) {
      setGiftFeedback({ type: 'err', text: 'Mohon masukkan nama pengirim.' });
      return;
    }
    setSubmittingGift(true);
    setGiftFeedback(null);
    try {
      const numericAmount = Number(giftAmount.replace(/[^0-9]/g, '')) || 0;
      const res = await fetch('/api/public/gifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_slug: initialGuest?.slug || '',
          sender_name: giftSenderName.trim(),
          gift_type: giftType,
          target_account: giftTargetAccount.trim(),
          amount: giftType === 'transfer' ? numericAmount : 0,
          message: giftMessage.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim konfirmasi hadiah.');
      setGiftAmount('');
      setGiftMessage('');
      setGiftFeedback({
        type: 'ok',
        text: 'Terima kasih banyak! Konfirmasi tanda kasih Anda telah diterima oleh mempelai.',
      });
    } catch (err: unknown) {
      setGiftFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal terhubung ke server.',
      });
    } finally {
      setSubmittingGift(false);
    }
  };

  const safeMapSrc = useMemo(() => getSafeMapEmbedUrl(settings), [settings]);
  const safeDirectionsHref = useMemo(
    () =>
      getSafeExternalUrl(
        settings.map_directions_url,
        settings.map_lat,
        settings.map_lng,
        settings.venue_address
      ),
    [settings]
  );

  return (
    <div
      className={
        !opened
          ? 'h-[100dvh] w-full overflow-hidden bg-[#FBF9F5] text-[#1C1917] flex flex-col relative'
          : 'min-h-[100dvh] w-full overflow-x-clip bg-[#FBF9F5] text-[#1C1917] relative'
      }
    >
      {/* MAGNIFICENT ROYAL GATE & GOLD SEAL OPENING ANIMATION OVERLAY */}
      {/* MAGNIFICENT ROYAL GATE & GOLDEN PETALS OPENING ANIMATION OVERLAY */}
      <AnimatePresence>
        {isOpening && (
          <div
            className="fixed inset-0 z-50 overflow-hidden select-none pointer-events-none"
            aria-hidden="true"
          >
            {/* Left Translucent White Gate with Betawi Krepyak & Gigi Balang */}
            <motion.div
              initial={{ x: 0 }}
              animate={sealBroken ? { x: '-102%' } : { x: 0 }}
              transition={{ duration: 2.6, delay: 0.1, ease: [0.65, 0, 0.25, 1] }}
              className="w-1/2 h-full absolute left-0 top-0 bg-gradient-to-r from-[#FBF9F5]/95 via-white/85 to-white/65 backdrop-blur-md border-r border-[#D4AF37]/55 shadow-[14px_0_40px_rgba(28,25,23,0.12)] flex flex-col justify-between p-4 sm:p-6 overflow-hidden z-40"
            >
              <BetawiJawaCornerFiligree className="w-16 h-16 sm:w-24 sm:h-24 text-[#8A6A3E]/45 shrink-0" />
              <div className="absolute right-3.5 top-1/4 bottom-1/4 w-px bg-gradient-to-b from-transparent via-[#D4AF37]/50 to-transparent" />
              <BetawiJawaCornerFiligree className="w-16 h-16 sm:w-24 sm:h-24 text-[#8A6A3E]/45 shrink-0 -rotate-90" />
            </motion.div>

            {/* Right Translucent White Gate with Betawi Krepyak & Gigi Balang */}
            <motion.div
              initial={{ x: 0 }}
              animate={sealBroken ? { x: '102%' } : { x: 0 }}
              transition={{ duration: 2.6, delay: 0.1, ease: [0.65, 0, 0.25, 1] }}
              className="w-1/2 h-full absolute right-0 top-0 bg-gradient-to-l from-[#FBF9F5]/95 via-white/85 to-white/65 backdrop-blur-md border-l border-[#D4AF37]/55 shadow-[-14px_0_40px_rgba(28,25,23,0.12)] flex flex-col justify-between p-4 sm:p-6 items-end overflow-hidden z-40"
            >
              <BetawiJawaCornerFiligree className="w-16 h-16 sm:w-24 sm:h-24 text-[#8A6A3E]/45 shrink-0 scale-x-[-1]" />
              <div className="absolute left-3.5 top-1/4 bottom-1/4 w-px bg-gradient-to-b from-transparent via-[#D4AF37]/50 to-transparent" />
              <BetawiJawaCornerFiligree className="w-16 h-16 sm:w-24 sm:h-24 text-[#8A6A3E]/45 shrink-0 rotate-180" />
            </motion.div>

            {/* Falling Petals & Twinkling Golden Dust */}
            <div className="absolute inset-0 pointer-events-none z-45 overflow-hidden">
              {OPENING_PETALS.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{
                    top: '-10%',
                    left: p.left,
                    opacity: 0,
                    rotate: 0,
                    scale: 0.6,
                  }}
                  animate={
                    sealBroken
                      ? {
                          top: '110%',
                          opacity: [0, 1, 1, 0],
                          rotate: p.rotate,
                          x: [0, p.xDrift, -p.xDrift * 0.5],
                          scale: [0.6, 1, 0.8],
                        }
                      : {}
                  }
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    ease: 'easeOut',
                  }}
                  className="absolute"
                  style={{ width: p.size, height: p.size }}
                >
                  <svg viewBox="0 0 24 24" fill={p.color} className="w-full h-full drop-shadow-sm opacity-85">
                    <path d="M12 2C8 7 4 14 4 19C4 23 7.5 26 12 26C16.5 26 20 23 20 19C20 14 16 7 12 2Z" />
                  </svg>
                </motion.div>
              ))}

              {OPENING_SPARKLES.map((s) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={
                    sealBroken
                      ? { opacity: [0, 1, 0], scale: [0, s.scale, 0] }
                      : { opacity: [0.3, 0.8, 0.3], scale: s.scale * 0.8 }
                  }
                  transition={
                    sealBroken
                      ? { duration: 1.5, delay: s.delay, ease: 'easeInOut' }
                      : { repeat: Infinity, duration: 2, delay: s.delay, ease: 'easeInOut' }
                  }
                  className="absolute text-[#F5D77F] drop-shadow-[0_0_8px_rgba(245,215,127,0.8)]"
                  style={{ top: s.top, left: s.left }}
                >
                  <Sparkles className="w-5 h-5" />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!opened ? (
          /* FULL-SCREEN NON-SCROLLING COVER ENVELOPE GATE */
          <motion.section
            key="cover-gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative h-full w-full flex items-center justify-center overflow-hidden p-4 sm:p-6"
          >
            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : { scale: [1.04, 1.11, 1.04], x: [0, -10, 8, 0] }
              }
              transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 pointer-events-none"
            >
              <ResilientImage
                src={settings.hero_image}
                alt={`Pernikahan ${settings.couple_title}`}
                className="w-full h-full object-cover"
                fallbackLabel={settings.couple_title}
              />
            </motion.div>
            <div
              className="absolute inset-0 bg-gradient-to-b from-black/32 via-black/18 to-black/48"
              aria-hidden="true"
            />

            {/* Floating Warm Gold & Melati Motes on Cover */}
            {!shouldReduceMotion && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                {COVER_GOLDEN_MOTES.map((m) => (
                  <motion.span
                    key={m.id}
                    animate={{
                      y: [0, -32, 0],
                      opacity: [0.25, 0.85, 0.25],
                      scale: [0.8, 1.3, 0.8],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: m.duration,
                      delay: m.delay,
                      ease: 'easeInOut',
                    }}
                    className="absolute rounded-full bg-[#FFE5A3] blur-[1px]"
                    style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
                  />
                ))}
              </div>
            )}

            <div className="relative z-10 w-full max-w-sm sm:max-w-md mx-auto text-center px-3">
              {/* Elevated Architectural Betawi Cover Card */}
              <motion.div
                animate={
                  isOpening
                    ? { scale: 0.94, opacity: 0.25, y: -20, filter: 'blur(3px)' }
                    : { scale: 1, opacity: 1, y: 0, filter: 'blur(0px)' }
                }
                transition={{ duration: 0.45 }}
                className="bg-transparent rounded-2xl p-4 sm:p-6 overflow-hidden relative"
              >
                <div className="border border-[#D4AF37]/50 rounded-xl overflow-hidden bg-black/28 backdrop-blur-[3px] shadow-2xl">
                  <BetawiJawaGigiBalangStrip shimmer opacityClass="opacity-85" />
                  <div className="px-3.5 py-4 sm:px-6 sm:py-5 space-y-4">
                    <div className="flex flex-col items-center space-y-2">
                      <BetawiJawaOndelPair className="w-24 h-12 text-[#F5D77F] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                      {settings.header_badge ? (
                        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/40 border border-[#D4AF37]/35">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F5D77F]" />
                          <p className="text-[10px] tracking-[0.24em] uppercase text-[#F5D77F] font-bold drop-shadow-sm">
                            {settings.header_badge}
                          </p>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F5D77F]" />
                        </div>
                      ) : null}

                      <h1
                        onClick={handleSecretCoupleTap}
                        className={`font-serif font-bold tracking-tight leading-[1.08] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] select-none ${
                          (settings.couple_title || '').length > 26
                            ? 'text-xl sm:text-3xl text-balance'
                            : 'text-[clamp(1.3rem,5.5vw,2.25rem)] whitespace-nowrap'
                        }`}
                      >
                        {settings.couple_title}
                      </h1>
                      <p className="text-xs font-semibold text-white/90 tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                        {settings.akad_date_label}
                      </p>
                    </div>

                    {/* Personalized Guest Frame */}
                    <div className="pt-3 border-t border-white/20">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#F5D77F] font-bold mb-1 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                        Kepada Yth. Bapak/Ibu/Saudara/i
                      </p>
                      <p className="font-serif text-xl sm:text-2xl font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] break-words">
                        {displayGuestName || 'Tamu Undangan Terhormat'}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isOpening}
                      onClick={handleOpenInvitation}
                      className="w-full min-h-[46px] px-5 py-3 bg-gradient-to-r from-[#1F4E3D] via-[#163A2D] to-[#1F4E3D] hover:from-[#163A2D] hover:to-[#112E23] active:scale-[0.99] disabled:opacity-95 text-white text-xs sm:text-sm font-semibold tracking-wide rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/25 border border-emerald-400/30 overflow-hidden group"
                    >
                      {isOpening ? (
                        <>
                          <Sparkles className="w-4 h-4 text-[#F5D77F] animate-spin" />
                          <span className="font-serif italic tracking-wide text-white">Membuka...</span>
                        </>
                      ) : (
                        <>
                          <MailOpen className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                          <span>Buka Undangan</span>
                        </>
                      )}
                    </button>
                  </div>
                  <BetawiJawaGigiBalangStrip flip shimmer opacityClass="opacity-75" />
                </div>
              </motion.div>
            </div>
          </motion.section>
        ) : (
          /* OPENED CONTINUOUS-SCROLL INTERACTIVE WORKSPACE */
          <MotionConfig reducedMotion="user">
            <motion.div
              key="opened-workspace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
              className="w-full relative"
            >
            {/* Subtle Betawi Batik Tumpal & Bunga Tanjung Canvas Across Whole Page */}
            <BetawiJawaBatikBackdrop />

            {/* Sparse Ambient Floating Melati & Gold Motes Across Opened Page */}
            {!shouldReduceMotion && (
              <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden" aria-hidden="true">
                {AMBIENT_MELATI_DRIFT.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ top: '-5%', left: p.left, opacity: 0, rotate: 0 }}
                    animate={{
                      top: '105%',
                      opacity: [0, 0.35, 0.35, 0],
                      rotate: 260,
                      x: [0, p.xDrift, -p.xDrift * 0.4],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: p.duration,
                      delay: p.delay,
                      ease: 'linear',
                    }}
                    className="absolute"
                    style={{ width: p.size, height: p.size }}
                  >
                    <svg viewBox="0 0 24 24" fill={p.color} className="w-full h-full">
                      <path d="M12 2C8 7 4 14 4 19C4 23 7.5 26 12 26C16.5 26 20 23 20 19C20 14 16 7 12 2Z" />
                    </svg>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Thin Golden Scroll Progress Ribbon */}
            <motion.div
              style={{ scaleX: smoothScrollProgress }}
              className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#D4AF37] via-[#FFE7A3] to-[#D4AF37] origin-left z-40 pointer-events-none"
              aria-hidden="true"
            />

            {/* Minimal Floating Music Control (No Top White Header or Title) */}
            <div className="fixed top-4 right-4 z-30">
              <button
                type="button"
                onClick={handleToggleMusic}
                aria-label={isPlaying && !isMuted ? 'Matikan suara musik' : 'Nyalakan musik latar'}
                title={settings.music_title}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] sm:min-w-0 px-2.5 sm:px-3 bg-[#1C1917]/80 hover:bg-[#1C1917] backdrop-blur-md border border-[#D4AF37]/40 text-white rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shadow-lg"
              >
                {isPlaying && !isMuted ? (
                  <Volume2 className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0 text-[#F5D77F]" />
                ) : isPlaying && isMuted ? (
                  <VolumeX className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                ) : (
                  <Music className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0 text-[#F5D77F]" />
                )}
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {isPlaying && !isMuted
                    ? settings.music_title || 'Musik Aktif'
                    : isPlaying && isMuted
                    ? 'Suara Mati'
                    : 'Putar Musik'}
                </span>
              </button>
            </div>

            {/* Continuous Scroll Invitation Feed */}
            <main className="w-full relative z-10">
              {/* FULL-SCREEN ANIMATED OPENING HERO (DI ATAS MEMPELAI BERBAHAGIA) */}
              <CinematicVideoHero
                settings={settings}
                displayGuestName={displayGuestName}
              />

              <div className="max-w-4xl mx-auto px-3.5 sm:px-6 pt-14 pb-6 sm:pt-24 sm:pb-10 space-y-24 sm:space-y-32">
                {/* SECTION 1: MEMPELAI & DOA PEMBUKA */}
                <section className="space-y-10 sm:space-y-12 bg-[#FFFDF9]/80 border border-[#D4AF37]/30 rounded-[2.5rem] p-6 sm:p-10 shadow-[0_10px_35px_rgba(28,25,23,0.04)] relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none opacity-15">
                    <BetawiJawaCornerFiligree className="w-full h-full text-[#7A5623]" />
                  </div>
                  <AnimatedSectionHeader
                    variantStyle="arch"
                    eyebrow="Bismillahirrahmanirrahim"
                    title="Mempelai Berbahagia"
                    subtitle={
                      <p className="font-serif italic text-sm sm:text-base text-[#57534E] leading-relaxed">
                        “{settings.opening_quote}” —{' '}
                        <span className="not-italic font-sans text-xs">{settings.quote_source}</span>
                      </p>
                    }
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 items-stretch">
                    <motion.article
                      custom="left"
                      variants={coupleWingVariants}
                      initial="hidden"
                      whileInView="visible"
                      viewport={SCROLL_VIEWPORT_TALL}
                      whileHover={{ y: -6, transition: { duration: 0.3, ease: 'easeOut' } }}
                      className="flex flex-col bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F3ECE0] border-2 border-[#D4AF37]/60 rounded-[2.5rem] p-4 sm:p-5 shadow-[0_20px_48px_rgba(28,25,23,0.08)] relative overflow-hidden group"
                    >
                      {/* Frame Foto Tradisional Kolaborasi Jawa & Betawi */}
                      <BetawiJawaPortraitFrame type="bride">
                        <ResilientImage
                          src={settings.bride_photo}
                          alt={settings.bride_name}
                          className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                      </BetawiJawaPortraitFrame>

                      {/* Info & Nama Mempelai */}
                      <div className="pt-4 sm:pt-5 pb-2 text-center flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] mb-2 tracking-tight">
                            {settings.bride_name}
                          </h3>
                          <div className="flex items-center justify-center gap-2 mb-2.5">
                            <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#D4AF37]" />
                            <span className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37]" />
                            <span className="w-8 h-px bg-gradient-to-l from-transparent to-[#D4AF37]" />
                          </div>
                          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                            {settings.bride_parents}
                          </p>
                        </div>
                      </div>
                    </motion.article>

                    <motion.article
                      custom="right"
                      variants={coupleWingVariants}
                      initial="hidden"
                      whileInView="visible"
                      viewport={SCROLL_VIEWPORT_TALL}
                      whileHover={{ y: -6, transition: { duration: 0.3, ease: 'easeOut' } }}
                      className="flex flex-col bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F3ECE0] border-2 border-[#D4AF37]/60 rounded-[2.5rem] p-4 sm:p-5 shadow-[0_20px_48px_rgba(28,25,23,0.08)] relative overflow-hidden group"
                    >
                      {/* Frame Foto Tradisional Kolaborasi Jawa & Betawi */}
                      <BetawiJawaPortraitFrame type="groom">
                        <ResilientImage
                          src={settings.groom_photo}
                          alt={settings.groom_name}
                          className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                      </BetawiJawaPortraitFrame>

                      {/* Info & Nama Mempelai */}
                      <div className="pt-4 sm:pt-5 pb-2 text-center flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] mb-2 tracking-tight">
                            {settings.groom_name}
                          </h3>
                          <div className="flex items-center justify-center gap-2 mb-2.5">
                            <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#D4AF37]" />
                            <span className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37]" />
                            <span className="w-8 h-px bg-gradient-to-l from-transparent to-[#D4AF37]" />
                          </div>
                          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                            {settings.groom_parents}
                          </p>
                        </div>
                      </div>
                    </motion.article>
                  </div>
                </section>

                {/* SECTION 2: COUNTDOWN & JADWAL ACARA */}
                <section className="space-y-10 sm:space-y-12">
                  <AnimatedSectionHeader
                    variantStyle="curtain"
                    eyebrow="Menuju Hari Bahagia · Palang Pintu & Akad"
                    title="Rangkaian Acara Pernikahan"
                  />

                  <motion.div
                    variants={countdownGridContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={SCROLL_VIEWPORT}
                    className="grid grid-cols-4 gap-2.5 sm:gap-5 max-w-xl mx-auto"
                  >
                    {[
                      { label: 'Hari', value: countdown.days, liveTick: false },
                      { label: 'Jam', value: countdown.hours, liveTick: false },
                      { label: 'Menit', value: countdown.mins, liveTick: false },
                      { label: 'Detik', value: countdown.secs, liveTick: true },
                    ].map((item) => (
                      <motion.div
                        key={item.label}
                        variants={countdownDigitItem}
                        className="bg-[#F3EFE7] border border-[#E6DFD3] rounded-xl pt-1 pb-3.5 px-2 text-center shadow-2xs relative overflow-hidden"
                      >
                        <BetawiJawaGigiBalangStrip shimmer opacityClass="opacity-45" className="mb-1.5" />
                        <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#1F4E3D] overflow-hidden">
                          {item.liveTick && !shouldReduceMotion ? (
                            <motion.span
                              key={item.value}
                              initial={{ opacity: 0.55, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.25, ease: 'easeOut' }}
                              className="inline-block"
                            >
                              {String(item.value).padStart(2, '0')}
                            </motion.span>
                          ) : (
                            <span>{String(item.value).padStart(2, '0')}</span>
                          )}
                        </div>
                        <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[#57534E] mt-1">
                          {item.label}
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    <motion.div
                      custom="down"
                      variants={ceremonyRollVariants}
                      initial="hidden"
                      whileInView="visible"
                      viewport={SCROLL_VIEWPORT_TALL}
                      whileHover={{ y: -3, transition: { duration: 0.22, ease: 'easeOut' } }}
                      className="origin-top bg-[#F3EFE7]/75 border border-[#E6DFD3] rounded-xl overflow-hidden shadow-xs"
                    >
                      <BetawiJawaGigiBalangStrip shimmer opacityClass="opacity-45" />
                      <div className="p-4 sm:p-6">
                        <motion.p
                          variants={cardItemVariants}
                          className="text-xs uppercase tracking-[0.18em] text-[#8A6A3E] mb-1.5"
                        >
                          01 · Prosesi Sakral &amp; Palang Pintu
                        </motion.p>
                        <motion.h3
                          variants={cardItemVariants}
                          className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] mb-3"
                        >
                          {settings.akad_title || 'Akad Nikah'}
                        </motion.h3>
                        <dl className="space-y-2.5 text-xs sm:text-sm text-[#57534E] border-t border-[#E6DFD3] pt-3">
                          <motion.div variants={cardItemVariants} className="flex items-baseline justify-between gap-4">
                            <dt className="font-medium text-[#1C1917] shrink-0">Tanggal</dt>
                            <dd className="text-right min-w-0 break-words">{settings.akad_date_label}</dd>
                          </motion.div>
                          <motion.div variants={cardItemVariants} className="flex items-baseline justify-between gap-4">
                            <dt className="font-medium text-[#1C1917] shrink-0">Waktu</dt>
                            <dd className="text-right font-mono tabular-nums min-w-0 break-words">{settings.akad_time}</dd>
                          </motion.div>
                          <motion.div variants={cardItemVariants} className="flex items-baseline justify-between gap-4">
                            <dt className="font-medium text-[#1C1917] shrink-0">Tempat</dt>
                            <dd className="text-right min-w-0 break-words">{settings.akad_venue}</dd>
                          </motion.div>
                        </dl>
                      </div>
                    </motion.div>

                    <motion.div
                      custom="up"
                      variants={ceremonyRollVariants}
                      initial="hidden"
                      whileInView="visible"
                      viewport={SCROLL_VIEWPORT_TALL}
                      whileHover={{ y: -3, transition: { duration: 0.22, ease: 'easeOut' } }}
                      className="origin-bottom bg-[#F3EFE7]/75 border border-[#E6DFD3] rounded-xl overflow-hidden shadow-xs"
                    >
                      <BetawiJawaGigiBalangStrip shimmer opacityClass="opacity-45" />
                      <div className="p-4 sm:p-6">
                        <motion.p
                          variants={cardItemVariants}
                          className="text-xs uppercase tracking-[0.18em] text-[#8A6A3E] mb-1.5"
                        >
                          02 · Jamuan &amp; Silaturahmi
                        </motion.p>
                        <motion.h3
                          variants={cardItemVariants}
                          className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] mb-3"
                        >
                          {settings.resepsi_title || 'Resepsi Pernikahan'}
                        </motion.h3>
                        <dl className="space-y-2.5 text-xs sm:text-sm text-[#57534E] border-t border-[#E6DFD3] pt-3">
                          <motion.div variants={cardItemVariants} className="flex items-baseline justify-between gap-4">
                            <dt className="font-medium text-[#1C1917] shrink-0">Tanggal</dt>
                            <dd className="text-right min-w-0 break-words">{settings.resepsi_date_label}</dd>
                          </motion.div>
                          <motion.div variants={cardItemVariants} className="flex items-baseline justify-between gap-4">
                            <dt className="font-medium text-[#1C1917] shrink-0">Waktu</dt>
                            <dd className="text-right font-mono tabular-nums min-w-0 break-words">{settings.resepsi_time}</dd>
                          </motion.div>
                          <motion.div variants={cardItemVariants} className="flex items-baseline justify-between gap-4">
                            <dt className="font-medium text-[#1C1917] shrink-0">Tempat</dt>
                            <dd className="text-right min-w-0 break-words">{settings.resepsi_venue}</dd>
                          </motion.div>
                        </dl>
                      </div>
                    </motion.div>
                  </div>

                  <motion.div
                    variants={pillPopVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={SCROLL_VIEWPORT}
                    className="text-center"
                  >
                    <button
                      type="button"
                      onClick={() => downloadCalendarIcs(settings)}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#F3EFE7] border border-[#1C1917]/20 hover:border-[#1F4E3D] text-xs sm:text-sm font-medium text-[#1C1917] rounded-lg transition-colors cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-[#1F4E3D]" />
                      <span>Simpan Tanggal ke Kalender (.ics)</span>
                    </button>
                  </motion.div>
                </section>

                {/* SECTION 3: PETA LOKASI */}
                <section className="max-w-2xl mx-auto text-center space-y-5">
                  <motion.div
                    variants={letterpressContainerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={SCROLL_VIEWPORT}
                    className="space-y-4"
                  >
                    <motion.p
                      variants={letterpressItemVariants}
                      className="text-[11px] uppercase tracking-[0.22em] text-[#8A6A3E] font-medium"
                    >
                      Peta Lokasi Majelis
                    </motion.p>
                    <motion.h2
                      variants={letterpressItemVariants}
                      className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] text-balance"
                    >
                      {settings.resepsi_venue}
                    </motion.h2>
                    <motion.div
                      variants={ornamentLineVariants}
                      className="flex items-center justify-center gap-2.5 w-36 mx-auto origin-center"
                      aria-hidden="true"
                    >
                      <BetawiJawaSectionDivider className="mx-0 w-36" />
                    </motion.div>
                    <motion.p
                      variants={letterpressItemVariants}
                      className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-lg mx-auto"
                    >
                      {settings.venue_address}
                    </motion.p>

                    {/* Interactive Embedded Map */}
                    <motion.div
                      variants={letterpressItemVariants}
                      className="pt-2"
                    >
                      <div className="relative rounded-2xl overflow-hidden border-2 border-[#D4AF37]/40 shadow-lg bg-[#FAF6EE] p-1 sm:p-1.5 max-w-xl mx-auto">
                        <div className="relative w-full h-64 sm:h-76 rounded-xl overflow-hidden bg-stone-200">
                          <iframe
                            src={safeMapSrc}
                            title="Peta Lokasi Acara"
                            className="w-full h-full border-0"
                            loading="lazy"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                          />
                        </div>
                      </div>
                    </motion.div>

                    {/* Action Buttons: Google Maps link & Salin Alamat */}
                    <motion.div
                      variants={letterpressItemVariants}
                      className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3"
                    >
                      <a
                        href={safeDirectionsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer"
                      >
                        <MapPin className="w-4 h-4 shrink-0 text-[#F5D77F]" />
                        <span>Buka Petunjuk Arah Google Maps</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
                      </a>
                      {settings.venue_address && (
                        <button
                          type="button"
                          onClick={handleCopyAddress}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 bg-[#FAF6EE] hover:bg-[#F3EFE7] border border-[#D4AF37]/50 text-xs sm:text-sm font-medium text-[#1C1917] rounded-xl transition-all shadow-xs cursor-pointer"
                        >
                          {addressCopied ? (
                            <>
                              <Check className="w-4 h-4 text-[#1F4E3D] shrink-0" />
                              <span className="text-[#1F4E3D] font-semibold">Alamat Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-[#8A6A3E] shrink-0" />
                              <span>Salin Alamat</span>
                            </>
                          )}
                        </button>
                      )}
                    </motion.div>
                  </motion.div>
                </section>

                {/* SECTION 4: GALERI FOTO */}
                <section className="space-y-10 sm:space-y-12">
                  <AnimatedSectionHeader
                    variantStyle="ribbon"
                    eyebrow="Arsip Kenangan"
                    title="Galeri Momen Kebersamaan"
                  />

                  {gallery.length === 0 ? (
                    <p className="text-center text-sm text-[#57534E] py-12">
                      Galeri foto belum ditambahkan.
                    </p>
                  ) : (
                    <div className="relative rounded-2xl border border-[#D4AF37]/40 bg-[#F3EFE7]/90 shadow-sm overflow-hidden">
                      <BetawiJawaGigiBalangStrip shimmer opacityClass="opacity-55" />
                      <div className="p-2.5 sm:p-4">
                        <div
                          className={
                            galleryColCount === 1
                              ? 'max-w-xl mx-auto'
                              : galleryColCount === 2
                              ? 'grid grid-cols-2 gap-2.5 sm:gap-3.5 items-start'
                              : 'grid grid-cols-3 gap-2.5 sm:gap-3.5 items-start'
                          }
                        >
                          {galleryColumns.map((colItems, colIdx) => (
                            <div key={colIdx} className="flex flex-col gap-2.5 sm:gap-3.5 min-w-0">
                              {colItems.map(({ item, idx }, rowIdx) => (
                                <motion.figure
                                  key={item.id}
                                  custom={{ colIdx, colCount: galleryColCount, rowIdx }}
                                  variants={galleryTileVariants}
                                  initial="hidden"
                                  whileInView="visible"
                                  viewport={SCROLL_VIEWPORT_TALL}
                                  className="group relative w-full min-h-[90px] overflow-hidden rounded-xl border border-[#E6DFD3] bg-[#EAE3D5] shadow-2xs"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setLightboxItem(item)}
                                    aria-label={`Lihat foto galeri ${idx + 1}`}
                                    className="relative w-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1F4E3D]"
                                  >
                                    <ResilientImage
                                      src={item.image_url}
                                      alt={`Foto galeri ${idx + 1}`}
                                      loading="eager"
                                      className="w-full h-auto block transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                    />
                                    <div className="absolute inset-0 ring-1 ring-inset ring-white/20 rounded-xl pointer-events-none" />
                                  </button>
                                </motion.figure>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                      <BetawiJawaGigiBalangStrip flip shimmer opacityClass="opacity-55" />
                    </div>
                  )}
                </section>

                {/* SECTION: CERITA CINTA (KISAH PERJALANAN DUA HATI) */}
                {activeStories && activeStories.length > 0 && (
                  <section className="space-y-10 sm:space-y-14 relative" id="cerita">
                    <AnimatedSectionHeader
                      variantStyle="curtain"
                      eyebrow="Titian Takdir & Jejak Kasih"
                      title="Cerita Cinta Kami"
                      subtitle={
                        <p className="font-serif italic text-sm sm:text-base text-[#57534E] leading-relaxed max-w-lg mx-auto">
                          “Setiap pertemuan telah digariskan, setiap langkah saling menguatkan, hingga dua hati bersatu dalam ridha Ilahi.”
                        </p>
                      }
                    />

                    {/* Single Featured Story Card */}
                    <div className="max-w-2xl mx-auto px-2 sm:px-4">
                      {activeStories.slice(0, 1).map((item) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 30 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={SCROLL_VIEWPORT}
                          transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
                          className="bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F3ECE0] border-2 border-[#D4AF37]/60 rounded-[2.5rem] p-5 sm:p-8 shadow-[0_20px_48px_rgba(28,25,23,0.08)] relative overflow-hidden group"
                        >
                          {/* Corner Filigree */}
                          <div className="absolute top-2 right-2 w-16 h-16 pointer-events-none opacity-25">
                            <BetawiJawaCornerFiligree className="w-full h-full text-[#7A5623]" />
                          </div>

                          {/* Single Adaptive Photo */}
                          {item.image_url?.trim() && (
                            <div className="relative rounded-[2rem] p-2 sm:p-2.5 bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F3ECE0] border border-[#D4AF37]/70 shadow-[0_12px_32px_rgba(28,25,23,0.08)] mb-6 overflow-hidden w-fit max-w-full mx-auto">
                              <div className="relative rounded-[1.6rem] overflow-hidden bg-[#EAE3D5] border border-[#8A6A3E]/30 shadow-inner flex items-center justify-center">
                                <ResilientImage
                                  src={item.image_url}
                                  alt={item.title || 'Foto Cerita Cinta'}
                                  className="w-auto max-w-full h-auto max-h-[540px] object-contain block transition-transform duration-700 group-hover:scale-[1.02]"
                                />
                              </div>
                            </div>
                          )}

                          {/* Narrative Content */}
                          <div className="text-center space-y-4">
                            {item.date_label?.trim() && (
                              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1F4E3D]/10 border border-[#1F4E3D]/25 text-[#1F4E3D] text-xs font-semibold tracking-wider uppercase mx-auto">
                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                                <span>{item.date_label}</span>
                              </div>
                            )}

                            {item.title?.trim() && (
                              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] tracking-tight leading-snug">
                                {item.title}
                              </h3>
                            )}

                            <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent mx-auto" />

                            {item.story?.trim() && (
                              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed font-sans max-w-xl mx-auto whitespace-pre-line">
                                {item.story}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                )}

                {/* SECTION 5: KIRIM HADIAH */}
                {giftAccounts.length > 0 && (
                  <section className="space-y-10 sm:space-y-12">
                    <AnimatedSectionHeader
                      variantStyle="crest"
                      eyebrow="Tanda Kasih"
                      title="Kirim Hadiah Pernikahan"
                      subtitle={
                        <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                          Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami.
                          Apabila berkenan memberikan tanda kasih, dapat disalurkan melalui tujuan berikut.
                        </p>
                      }
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                      {giftAccounts.map((acc, idx) => {
                        const mod = idx % 3;
                        return (
                        <motion.div
                          key={acc.id}
                          custom={mod}
                          variants={giftDeckVariants}
                          initial="hidden"
                          whileInView="visible"
                          viewport={SCROLL_VIEWPORT_TALL}
                          whileHover={{ y: -3, transition: { duration: 0.22, ease: 'easeOut' } }}
                          className="bg-[#F3EFE7]/80 border border-[#E6DFD3] rounded-xl overflow-hidden flex flex-col justify-between shadow-2xs"
                        >
                          <BetawiJawaGigiBalangStrip shimmer opacityClass="opacity-35" />
                          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2.5">
                            <motion.div
                              variants={cardItemVariants}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A6A3E] font-medium">
                                {acc.type === 'bank'
                                  ? 'Transfer Bank'
                                  : acc.type === 'ewallet'
                                  ? 'Dompet Digital'
                                  : 'Kirim Kado Fisik'}
                              </span>
                              {acc.type === 'bank' ? (
                                <CreditCard className="w-4 h-4 text-[#1F4E3D]" />
                              ) : acc.type === 'ewallet' ? (
                                <Wallet className="w-4 h-4 text-[#1F4E3D]" />
                              ) : (
                                <Package className="w-4 h-4 text-[#1F4E3D]" />
                              )}
                            </motion.div>

                            <motion.div variants={cardItemVariants}>
                              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                                {acc.provider}
                              </h3>
                              {acc.notes && <p className="text-xs text-[#57534E]">{acc.notes}</p>}
                            </motion.div>

                            <motion.div variants={cardItemVariants} className="pt-2 border-t border-[#E6DFD3]">
                              <p
                                className={`${
                                  acc.type === 'address'
                                    ? 'text-xs leading-relaxed text-[#1C1917]'
                                    : 'font-mono text-base font-semibold tracking-wide text-[#1C1917]'
                                } break-words`}
                              >
                                {acc.account_number}
                              </p>
                              <p className="text-xs text-[#57534E] mt-1">
                                a.n. <span className="font-medium text-[#1C1917]">{acc.account_holder}</span>
                              </p>
                            </motion.div>
                          </div>

                          <motion.button
                            variants={cardItemVariants}
                            type="button"
                            onClick={() => handleCopyGiftAccount(acc)}
                            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-3 py-2 bg-[#FBF9F5] border border-[#1C1917]/15 hover:border-[#1F4E3D] text-xs font-medium text-[#1C1917] rounded-lg transition-colors cursor-pointer"
                          >
                            {copiedGiftId === acc.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#1F4E3D]" />
                                <span className="text-[#1F4E3D] font-semibold">Berhasil Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#57534E]" />
                                <span>
                                  {acc.type === 'address' ? 'Salin Alamat' : 'Salin Nomor'}
                                </span>
                              </>
                            )}
                          </motion.button>
                          </div>
                        </motion.div>
                        );
                      })}
                    </div>

                    <motion.div
                      variants={pillPopVariants}
                      initial="hidden"
                      whileInView="visible"
                      viewport={SCROLL_VIEWPORT}
                      className="text-center"
                    >
                      <button
                        type="button"
                        onClick={() => setShowGiftForm((v) => !v)}
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        <Gift className="w-4 h-4" />
                        <span>
                          {showGiftForm ? 'Tutup Form Konfirmasi' : 'Konfirmasi Pengiriman Hadiah'}
                        </span>
                      </button>
                    </motion.div>

                    {showGiftForm && (
                      <motion.form
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          onSubmit={handleSubmitGift}
                          className="max-w-xl mx-auto bg-[#F3EFE7]/70 border border-[#E6DFD3] rounded-xl p-5 space-y-3.5 text-left"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                                Nama Pengirim
                              </label>
                              <input
                                type="text"
                                required
                                value={giftSenderName}
                                onChange={(e) => setGiftSenderName(e.target.value)}
                                placeholder="Nama lengkap Anda"
                                className="w-full min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                                Jenis Tanda Kasih
                              </label>
                              <select
                                value={giftType}
                                onChange={(e) => setGiftType(e.target.value as GiftType)}
                                className="w-full min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                              >
                                <option value="transfer">Transfer / Dompet Digital</option>
                                <option value="kado">Kado Fisik / Paket</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                                Tujuan Rekening / Alamat
                              </label>
                              <select
                                value={giftTargetAccount}
                                onChange={(e) => setGiftTargetAccount(e.target.value)}
                                className="w-full min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                              >
                                {giftAccounts.map((acc) => {
                                  const label = `${acc.provider} — ${acc.account_holder}`;
                                  return (
                                    <option key={acc.id} value={label}>
                                      {label}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>
                            {giftType === 'transfer' && (
                              <div>
                                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                                  Nominal Transfer (Rp, Opsional)
                                </label>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={giftAmount}
                                  onChange={(e) => setGiftAmount(e.target.value)}
                                  placeholder="Contoh: 500000"
                                  className="w-full min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm font-mono focus:outline-none focus:border-[#1F4E3D]"
                                />
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-[#1C1917] mb-1">
                              {giftType === 'kado' ? 'Keterangan Kado / No. Resi' : 'Pesan Singkat (Opsional)'}
                            </label>
                            <input
                              type="text"
                              value={giftMessage}
                              onChange={(e) => setGiftMessage(e.target.value)}
                              placeholder={
                                giftType === 'kado'
                                  ? 'Contoh: Set peralatan kopi via JNE...'
                                  : 'Semoga menjadi keluarga sakinah mawaddah warahmah...'
                              }
                              className="w-full min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                            />
                          </div>

                          {giftFeedback && (
                            <div
                              className={`p-3 rounded-lg text-xs font-medium flex items-start gap-2 ${
                                giftFeedback.type === 'ok'
                                  ? 'bg-[#1F4E3D]/10 text-[#1F4E3D]'
                                  : 'bg-red-50 text-red-700'
                              }`}
                            >
                              <Check className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{giftFeedback.text}</span>
                            </div>
                          )}

                          <button
                            type="submit"
                            disabled={submittingGift}
                            className="w-full min-h-[42px] px-5 py-2.5 bg-[#1F4E3D] hover:bg-[#163A2D] disabled:opacity-60 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer"
                          >
                            {submittingGift ? 'Mengirim...' : 'Kirim Konfirmasi Hadiah'}
                          </button>
                      </motion.form>
                    )}
                  </section>
                )}

                {/* SECTION 6: RSVP & BUKU TAMU REAL-TIME */}
                <section className="space-y-10 sm:space-y-12 pb-8">
                  <AnimatedSectionHeader
                    variantStyle="seal"
                    eyebrow="Konfirmasi & Doa Restu"
                    title="Kehadiran & Buku Tamu"
                    subtitle={
                      <p className="text-xs sm:text-sm text-[#57534E]">
                        {guestbook.length} doa restu telah dibagikan oleh tamu undangan.
                      </p>
                    }
                  />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* RSVP Form */}
                    <motion.form
                      custom="left"
                      variants={bookSpreadVariants}
                      initial="hidden"
                      whileInView="visible"
                      viewport={SCROLL_VIEWPORT_TALL}
                      onSubmit={handleSubmitRsvp}
                      className="origin-right lg:col-span-5 bg-[#F3EFE7]/75 border border-[#E6DFD3] rounded-xl overflow-hidden shadow-2xs"
                    >
                      <BetawiJawaGigiBalangStrip shimmer opacityClass="opacity-40" />
                      <div className="p-5 space-y-3.5">
                          <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                            Konfirmasi Kehadiran
                          </h3>

                          <div>
                            <label className="block text-xs font-medium text-[#1C1917] mb-1">
                              Nama Lengkap
                            </label>
                            <input
                              type="text"
                              required
                              value={guestName}
                              onChange={(e) => setGuestName(e.target.value)}
                              placeholder="Contoh: Bapak Ahmad Fauzi"
                              className="w-full min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                                No. WhatsApp
                              </label>
                              <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="0812..."
                                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                              />
                            </div>
                            {rsvpStatus === 'attending' && (
                              <div>
                                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                                  Jumlah Tamu
                                </label>
                                <select
                                  value={paxCount}
                                  onChange={(e) => setPaxCount(Number(e.target.value))}
                                  className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                                >
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <option key={n} value={n}>
                                      {n} Orang
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>

                          <div>
                            <span className="block text-xs font-medium text-[#1C1917] mb-1">
                              Status Kehadiran
                            </span>
                            <div className="grid grid-cols-2 gap-2 p-1 bg-[#E6DFD3]/60 rounded-lg">
                              <button
                                type="button"
                                onClick={() => setRsvpStatus('attending')}
                                className={`min-h-[44px] sm:min-h-[38px] py-1.5 px-2 sm:px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                                  rsvpStatus === 'attending'
                                    ? 'bg-[#1F4E3D] text-white'
                                    : 'text-[#57534E] hover:text-[#1C1917]'
                                }`}
                              >
                                Ya, Saya Hadir
                              </button>
                              <button
                                type="button"
                                onClick={() => setRsvpStatus('not_attending')}
                                className={`min-h-[44px] sm:min-h-[38px] py-1.5 px-2 sm:px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                                  rsvpStatus === 'not_attending'
                                    ? 'bg-[#1C1917] text-white'
                                    : 'text-[#57534E] hover:text-[#1C1917]'
                                }`}
                              >
                                Berhalangan
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-[#1C1917] mb-1">
                              Ucapan & Doa Restu (Opsional)
                            </label>
                            <textarea
                              rows={2}
                              value={wishMessage}
                              onChange={(e) => setWishMessage(e.target.value)}
                              placeholder="Tuliskan doa restu untuk kedua mempelai..."
                              className="w-full px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-[#1C1917] mb-1">
                              Catatan Tambahan (Opsional)
                            </label>
                            <input
                              type="text"
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Contoh: Hadir saat akad"
                              className="w-full min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                            />
                          </div>

                          {rsvpFeedback && (
                            <div
                              className={`p-3 rounded-lg text-xs font-medium flex items-start gap-2 ${
                                rsvpFeedback.type === 'ok'
                                  ? 'bg-[#1F4E3D]/10 text-[#1F4E3D]'
                                  : 'bg-red-50 text-red-700'
                              }`}
                            >
                              <Check className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{rsvpFeedback.text}</span>
                            </div>
                          )}

                          <button
                            type="submit"
                            disabled={submittingRsvp}
                            className="w-full min-h-[42px] px-5 py-2.5 bg-[#1F4E3D] hover:bg-[#163A2D] disabled:opacity-60 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer"
                          >
                            {submittingRsvp ? 'Menyimpan...' : 'Kirim Konfirmasi Kehadiran'}
                          </button>
                      </div>
                    </motion.form>

                        {/* Real-Time Guestbook */}
                        <motion.div
                          custom="right"
                          variants={bookSpreadVariants}
                          initial="hidden"
                          whileInView="visible"
                          viewport={SCROLL_VIEWPORT_TALL}
                          className="origin-left lg:col-span-7 space-y-4"
                        >
                          <form
                            onSubmit={handleSubmitQuickWish}
                            className="bg-[#F3EFE7]/50 border border-[#E6DFD3] rounded-xl p-4 space-y-3"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <input
                                type="text"
                                required
                                value={quickWishName}
                                onChange={(e) => setQuickWishName(e.target.value)}
                                placeholder="Nama Anda"
                                className="min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                              />
                              <input
                                type="text"
                                required
                                value={quickWishMsg}
                                onChange={(e) => setQuickWishMsg(e.target.value)}
                                placeholder="Kirim doa restu langsung..."
                                className="sm:col-span-2 min-h-[40px] px-3 py-2 bg-[#FBF9F5] border border-[#E6DFD3] rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                              />
                            </div>
                            {wishFeedback && (
                              <p
                                className={`text-xs font-medium px-3 py-2 rounded-lg ${
                                  wishFeedback.type === 'ok'
                                    ? 'bg-[#1F4E3D]/10 text-[#1F4E3D]'
                                    : 'bg-red-50 text-red-700'
                                }`}
                              >
                                {wishFeedback.text}
                              </p>
                            )}
                            <div className="flex justify-end">
                              <button
                                type="submit"
                                disabled={submittingWish}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[38px] px-4 py-2 bg-[#1C1917] hover:bg-[#332E2A] disabled:opacity-60 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5 shrink-0" />
                                <span>{submittingWish ? 'Mengirim...' : 'Kirim Doa'}</span>
                              </button>
                            </div>
                          </form>

                          <div className="space-y-3">
                            {guestbook.length === 0 ? (
                              <div className="py-10 text-center border border-dashed border-[#E6DFD3] rounded-xl text-sm text-[#57534E]">
                                Jadilah yang pertama mengirimkan doa restu.
                              </div>
                            ) : (
                              <>
                                {(showAllWishes ? guestbook : guestbook.slice(0, 5)).map((item, idx) => (
                                  <motion.article
                                    key={item.id}
                                    custom={idx}
                                    variants={wishDominoVariants}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: false, amount: 'some', margin: '0px 0px -36px 0px' }}
                                    className="pb-3 border-b border-[#E6DFD3] last:border-b-0"
                                  >
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E] mb-1">
                                      <span className="font-semibold text-sm text-[#1C1917]">
                                        {item.sender_name}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span>{formatStatusLabel(item.attendance_status)}</span>
                                      <span aria-hidden="true">·</span>
                                      <time className="font-mono tabular-nums">
                                        {formatSafeDate(item.created_at)}
                                      </time>
                                    </div>
                                    <p className="text-sm text-[#1C1917]/90 leading-relaxed">
                                      {item.message}
                                    </p>
                                  </motion.article>
                                ))}
                                {guestbook.length > 5 && (
                                  <button
                                    type="button"
                                    onClick={() => setShowAllWishes((v) => !v)}
                                    className="w-full py-2.5 text-xs font-medium text-[#1F4E3D] hover:bg-[#1F4E3D]/5 border border-[#E6DFD3] rounded-lg transition-colors cursor-pointer"
                                  >
                                    {showAllWishes
                                      ? 'Tampilkan Lebih Sedikit'
                                      : `Lihat Semua Ucapan (${guestbook.length})`}
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </motion.div>
                      </div>
                    </section>

                    {/* Editorial Betawi Closing Footer */}
                    <motion.footer
                      variants={headerStaggerVariants}
                      initial="hidden"
                      whileInView="visible"
                      viewport={SCROLL_VIEWPORT}
                      className="pt-12 pb-8 border-t border-[#E6DFD3] text-center space-y-4 bg-[#FBF9F5] relative overflow-hidden"
                    >
                      <motion.div variants={ondelSpringVariants} className="flex justify-center">
                        <BetawiJawaOndelPair className="w-32 h-16 text-[#8A6A3E]" />
                      </motion.div>
                      <motion.p
                        variants={footerVerseVariants}
                        className="text-[11px] uppercase tracking-[0.22em] text-[#8A6A3E]"
                      >
                        Terima Kasih Atas Doa &amp; Kehadiran Anda
                      </motion.p>
                      <motion.p
                        variants={ondelSpringVariants}
                        className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]"
                      >
                        {settings.couple_title}
                      </motion.p>
                      <motion.p
                        variants={footerVerseVariants}
                        className="max-w-lg mx-auto font-serif italic text-xs sm:text-sm text-[#57534E] leading-relaxed px-4 pb-2"
                      >
                        “Bunga melati harum di taman, mekar berseri di tanah Betawi · Doa restu tuan dan puan, jadi berkah langkah kami berdua nanti.”
                      </motion.p>
                      <motion.div
                        variants={footerVerseVariants}
                        className="pt-3 pb-7 flex flex-col items-center justify-center gap-2"
                      >
                        <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/55 to-transparent" aria-hidden="true" />
                        <p className="text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#8A6A3E] select-none">
                          YouthCreative
                        </p>
                      </motion.div>
                      <div className="absolute inset-x-0 bottom-0 pointer-events-none block leading-none m-0 p-0">
                        <BetawiJawaGigiBalangStrip flip shimmer opacityClass="opacity-75" className="w-full block m-0 p-0" />
                      </div>
                    </motion.footer>
                  </div>
                </main>

                {/* Floating Scroll Indicator */}
                <AnimatePresence>
                  {showScrollPrompt && (
                    <motion.button
                      type="button"
                      onClick={handleScrollDown}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      aria-label="Gulir ke rincian acara pernikahan"
                      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2 bg-[#1C1917]/90 hover:bg-[#1C1917] active:scale-95 backdrop-blur-md text-white border border-[#D4AF37]/40 rounded-full text-xs font-medium shadow-2xl flex items-center gap-2 cursor-pointer transition-transform"
                    >
                      <span className="font-serif tracking-wide text-xs">Gulir ke Bawah</span>
                      <ChevronDown className="w-3.5 h-3.5 text-[#F5D77F] animate-bounce" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            </MotionConfig>
        )}
      </AnimatePresence>

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[92dvh] overflow-y-auto no-scrollbar bg-[#FBF9F5] rounded-xl border border-[#E6DFD3]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Tutup galeri"
              className="absolute top-2.5 right-2.5 z-20 w-10 h-10 rounded-lg bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative max-h-[68dvh] overflow-hidden bg-black flex items-center justify-center">
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto sebelumnya"
                    onClick={() => {
                      const idx = gallery.findIndex((g) => g.id === lightboxItem.id);
                      const prevIdx = (idx - 1 + gallery.length) % gallery.length;
                      setLightboxItem(gallery[prevIdx]);
                    }}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Foto berikutnya"
                    onClick={() => {
                      const idx = gallery.findIndex((g) => g.id === lightboxItem.id);
                      const nextIdx = (idx + 1) % gallery.length;
                      setLightboxItem(gallery[nextIdx]);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
              <ResilientImage
                src={lightboxItem.image_url}
                alt={`Foto galeri ${gallery.findIndex((g) => g.id === lightboxItem.id) + 1}`}
                className="max-h-[78dvh] w-auto object-contain"
              />
            </div>
            {gallery.length > 1 && (
              <div className="px-4 py-2.5 flex items-center justify-center border-t border-[#E6DFD3]">
                <span className="text-xs font-mono text-[#8A6A3E]">
                  {gallery.findIndex((g) => g.id === lightboxItem.id) + 1} / {gallery.length}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
