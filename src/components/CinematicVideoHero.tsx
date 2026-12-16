import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { WeddingSettings } from '../types';
import { ResilientImage } from './ResilientImage';
import {
  BetawiJawaCornerFiligree,
  BetawiJawaGigiBalangStrip,
  BetawiJawaKembangKelapa,
  BetawiJawaOndelPair,
} from './BetawiOrnaments';

interface CinematicVideoHeroProps {
  settings: WeddingSettings;
  displayGuestName: string;
}

const LOOP_PETALS = [
  { id: 1, left: '6%', delay: 0, duration: 8.2, size: 17, rotate: 220, xDrift: 28, color: '#FFFDF7' },
  { id: 2, left: '16%', delay: 1.5, duration: 8.8, size: 14, rotate: -190, xDrift: -22, color: '#D4AF37' },
  { id: 3, left: '28%', delay: 3.0, duration: 7.9, size: 16, rotate: 160, xDrift: 24, color: '#D97757' },
  { id: 4, left: '42%', delay: 0.8, duration: 9.0, size: 15, rotate: -210, xDrift: -26, color: '#FFFDF7' },
  { id: 5, left: '56%', delay: 2.3, duration: 8.4, size: 18, rotate: 240, xDrift: 30, color: '#D4AF37' },
  { id: 6, left: '68%', delay: 3.6, duration: 8.1, size: 15, rotate: -170, xDrift: -20, color: '#F3E5D8' },
  { id: 7, left: '80%', delay: 1.1, duration: 8.6, size: 16, rotate: 200, xDrift: 22, color: '#D97757' },
  { id: 8, left: '92%', delay: 2.7, duration: 7.8, size: 14, rotate: -180, xDrift: -24, color: '#D4AF37' },
];

export const CinematicVideoHero: React.FC<CinematicVideoHeroProps> = ({
  settings,
  displayGuestName,
}) => {
  const [videoFailed, setVideoFailed] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Ambient floating golden bokeh dust across the full-screen stage
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 38 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 3.0 + 1.2,
      speedY: Math.random() * 0.38 + 0.14,
      speedX: (Math.random() - 0.5) * 0.28,
      alpha: Math.random() * 0.5 + 0.18,
      alphaSpeed: Math.random() * 0.012 + 0.004,
      goldHue: Math.random() > 0.35 ? '212, 175, 55' : '184, 138, 45',
    }));

    let active = true;

    const render = () => {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y -= p.speedY;
        p.x += p.speedX;
        p.alpha += p.alphaSpeed;

        if (p.alpha > 0.72 || p.alpha < 0.12) {
          p.alphaSpeed = -p.alphaSpeed;
        }
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.save();
        ctx.beginPath();
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.2);
        gradient.addColorStop(0, `rgba(${p.goldHue}, ${p.alpha})`);
        gradient.addColorStop(1, `rgba(${p.goldHue}, 0)`);
        ctx.fillStyle = gradient;
        ctx.arc(p.x, p.y, p.radius * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      active = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const DEFAULT_ANIMATED_BG = '/src/assets/images/betawi_jawa_ondel_animasi_v3_1797183699970.jpg';
  const customBgUrl = (settings.hero_video_url || '').trim();
  const activeBgUrl = customBgUrl || DEFAULT_ANIMATED_BG;

  const isVideoFile = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(activeBgUrl);
  const isYouTube =
    activeBgUrl.includes('youtube.com') || activeBgUrl.includes('youtu.be');

  const getYouTubeEmbedUrl = (url: string) => {
    let videoId = '';
    if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    } else if (url.includes('v=')) {
      videoId = url.split('v=')[1]?.split('&')[0] || '';
    } else if (url.includes('embed/')) {
      videoId = url.split('embed/')[1]?.split('?')[0] || '';
    }
    return videoId
      ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&playsinline=1&showinfo=0&rel=0`
      : '';
  };

  const youtubeEmbedUrl = isYouTube ? getYouTubeEmbedUrl(activeBgUrl) : '';

  useEffect(() => {
    setVideoFailed(false);
  }, [activeBgUrl]);

  const baseDelay = 0.75;

  return (
    <section
      aria-label="Animasi Pembuka Undangan"
      className="w-full"
    >
      {/* Full-Bleed Full-Viewport Luminous Translucent White & Gold Animated Opener Stage */}
      <div
        className="relative w-full min-h-[100dvh] bg-[#FBF9F5] border-b border-[#E6DFD3] overflow-hidden flex flex-col items-center justify-center px-5 py-16 pb-20 sm:px-12 sm:py-20 text-center select-none"
      >
        {/* 1. Custom Background (Video / Photo) or Default Romantic Backdrop */}
        {isYouTube && youtubeEmbedUrl && !videoFailed ? (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <iframe
              src={youtubeEmbedUrl}
              title="Latar Animasi Pembuka"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full min-h-full h-[56.25vw] pointer-events-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        ) : isVideoFile && !videoFailed ? (
          <video
            key={activeBgUrl}
            src={activeBgUrl}
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        ) : (
          <motion.div
            animate={{
              scale: [1, 1.045, 1.02],
              x: [0, -6, 6],
              y: [0, -4, 4],
            }}
            transition={{
              repeat: Infinity,
              repeatType: 'mirror',
              duration: 24,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 pointer-events-none"
          >
            <ResilientImage
              src={videoFailed ? DEFAULT_ANIMATED_BG : activeBgUrl}
              alt={`Pernikahan ${settings.couple_title}`}
              className="w-full h-full object-cover object-center opacity-95"
            />
          </motion.div>
        )}

        {/* Soft Bottom Edge Blend Only (Keeps Ondel-Ondel & Joglo photo vibrant and clear) */}
        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-[#FBF9F5]/75"
          aria-hidden="true"
        />

        {/* Full-Screen Fine Betawi Krepyak Border Frame + Gigi Balang Top & Bottom Trim */}
        <div
          className="absolute inset-3.5 sm:inset-7 rounded-2xl border border-[#8A6A3E]/30 pointer-events-none"
          aria-hidden="true"
        />
        <div className="absolute top-3.5 sm:top-7 inset-x-6 sm:inset-x-10 pointer-events-none z-10">
          <BetawiJawaGigiBalangStrip shimmer opacityClass="opacity-55" />
        </div>
        <div className="absolute bottom-3.5 sm:bottom-7 inset-x-6 sm:inset-x-10 pointer-events-none z-10">
          <BetawiJawaGigiBalangStrip flip shimmer opacityClass="opacity-55" />
        </div>

        {/* 2. Continuous Diagonal Golden Light Ray Shimmer */}
        <motion.div
          initial={{ x: '-140%', opacity: 0 }}
          animate={{ x: ['-140%', '160%'], opacity: [0, 0.35, 0] }}
          transition={{
            repeat: Infinity,
            repeatDelay: 4.5,
            duration: 3.4,
            ease: 'easeInOut',
          }}
          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg] pointer-events-none"
          aria-hidden="true"
        />

        {/* 3. Ambient Golden Bokeh Particle Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />

        {/* 4. Continuous Gently Drifting Floral & Gold Petals */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {LOOP_PETALS.map((p) => (
            <motion.div
              key={p.id}
              initial={{ top: '-8%', left: p.left, opacity: 0, rotate: 0 }}
              animate={{
                top: '108%',
                opacity: [0, 0.78, 0.78, 0],
                rotate: p.rotate,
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
              <svg viewBox="0 0 24 24" fill={p.color} className="w-full h-full opacity-80">
                <path d="M12 2C8 7 4 14 4 19C4 23 7.5 26 12 26C16.5 26 20 23 20 19C20 14 16 7 12 2Z" />
              </svg>
            </motion.div>
          ))}
        </div>

        {/* 5. Betawi-Jawa Corner Filigree (All 4 Corners) */}
        <motion.div
          animate={{ rotate: [-1.5, 1.5, -1.5] }}
          transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
          className="absolute top-6 left-5 sm:top-10 sm:left-9 origin-top-left pointer-events-none"
          aria-hidden="true"
        >
          <BetawiJawaCornerFiligree className="w-16 h-16 sm:w-24 sm:h-24 text-[#8A6A3E]/55" />
        </motion.div>

        <motion.div
          animate={{ rotate: [1.5, -1.5, 1.5] }}
          transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
          className="absolute top-6 right-5 sm:top-10 sm:right-9 origin-top-right pointer-events-none scale-x-[-1]"
          aria-hidden="true"
        >
          <BetawiJawaCornerFiligree className="w-16 h-16 sm:w-24 sm:h-24 text-[#8A6A3E]/55" />
        </motion.div>

        <motion.div
          animate={{ rotate: [1.5, -1.5, 1.5] }}
          transition={{ repeat: Infinity, duration: 7.5, ease: 'easeInOut' }}
          className="absolute bottom-6 left-5 sm:bottom-10 sm:left-9 origin-bottom-left pointer-events-none -rotate-90"
          aria-hidden="true"
        >
          <BetawiJawaCornerFiligree className="w-16 h-16 sm:w-24 sm:h-24 text-[#8A6A3E]/50" />
        </motion.div>

        <motion.div
          animate={shouldReduceMotion ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
          transition={{ repeat: Infinity, duration: 7.5, ease: 'easeInOut' }}
          className="absolute bottom-6 right-5 sm:bottom-10 sm:right-9 origin-bottom-right pointer-events-none rotate-180"
          aria-hidden="true"
        >
          <BetawiJawaCornerFiligree className="w-16 h-16 sm:w-24 sm:h-24 text-[#8A6A3E]/50" />
        </motion.div>

        {/* Twin Festive Flanking Kembang Kelapa & Gunungan */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.9 }}
          animate={{ opacity: 0.72, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: baseDelay + 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="hidden sm:block absolute bottom-12 left-8 md:left-14 pointer-events-none z-10"
          aria-hidden="true"
        >
          <BetawiJawaKembangKelapa className="w-24 h-16 md:w-28 md:h-20 text-[#8A6A3E]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.9 }}
          animate={{ opacity: 0.72, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: baseDelay + 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="hidden sm:block absolute bottom-12 right-8 md:right-14 pointer-events-none z-10"
          aria-hidden="true"
        >
          <BetawiJawaKembangKelapa className="w-24 h-16 md:w-28 md:h-20 text-[#8A6A3E]" />
        </motion.div>

        {/* 6. Animated Translucent White Silk Panels Parting Across Full Hero */}
        <motion.div
          initial={{ x: 0, opacity: 0.92 }}
          animate={{ x: '-105%', opacity: 0 }}
          transition={{ duration: 1.9, delay: baseDelay, ease: [0.65, 0, 0.25, 1] }}
          className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#FBF9F5]/95 via-white/85 to-white/60 backdrop-blur-[2px] border-r border-[#D4AF37]/50 z-20 pointer-events-none"
          aria-hidden="true"
        />
        <motion.div
          initial={{ x: 0, opacity: 0.92 }}
          animate={{ x: '105%', opacity: 0 }}
          transition={{ duration: 1.9, delay: baseDelay, ease: [0.65, 0, 0.25, 1] }}
          className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#FBF9F5]/95 via-white/85 to-white/60 backdrop-blur-[2px] border-l border-[#D4AF37]/50 z-20 pointer-events-none"
          aria-hidden="true"
        />

        {/* 7. Center Choreographed Betawi-Jawa Wedding Intro Sequence (Transparent Gradient, Centered) */}
        <div className="relative z-10 flex flex-col items-center space-y-4 max-w-xl mx-auto px-6 py-6 sm:px-9 sm:py-7 rounded-3xl bg-gradient-to-b from-[#FBF9F5]/65 via-[#FBF9F5]/45 to-[#FBF9F5]/15 backdrop-blur-[2px]">
          {/* Betawi-Jawa Ondel-Ondel & Gunungan Crest */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: baseDelay + 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]"
          >
            <BetawiJawaOndelPair className="w-28 h-14 sm:w-32 sm:h-16 text-[#7A5623]" />
          </motion.div>

          {/* Animated Intro Calligraphy & Details */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: baseDelay + 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center justify-center gap-2 text-center"
            >
              <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-[#6B4A1B] font-semibold drop-shadow-[0_1px_10px_rgba(255,255,255,0.95)]">
                Assalamu&apos;alaikum
              </p>
              {settings.header_badge && (
                <div className="flex items-center justify-center gap-3">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, delay: baseDelay + 0.45, ease: 'easeOut' }}
                    className="h-px w-8 sm:w-12 bg-[#7A5623]/75 origin-right shrink-0"
                    aria-hidden="true"
                  />
                  <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#7A5623] font-bold drop-shadow-[0_1px_10px_rgba(255,255,255,0.95)]">
                    {settings.header_badge}
                  </p>
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, delay: baseDelay + 0.45, ease: 'easeOut' }}
                    className="h-px w-8 sm:w-12 bg-[#7A5623]/75 origin-left shrink-0"
                    aria-hidden="true"
                  />
                </div>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: baseDelay + 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif text-3xl sm:text-5xl md:text-6xl font-semibold text-[#1C1917] tracking-tight drop-shadow-[0_2px_16px_rgba(255,255,255,0.95)] text-balance"
            >
              {settings.couple_title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: baseDelay + 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-base text-[#292524] font-semibold tracking-wide drop-shadow-[0_1px_12px_rgba(255,255,255,0.95)]"
            >
              {settings.akad_date_label}
              <span aria-hidden="true" className="mx-2 text-[#7A5623]">·</span>
              {settings.resepsi_venue}
            </motion.p>

            {displayGuestName && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: baseDelay + 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="pt-2"
              >
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B4A1B] font-semibold drop-shadow-[0_1px_10px_rgba(255,255,255,0.95)]">
                  Kepada Yth.
                </p>
                <p className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917] mt-0.5 drop-shadow-[0_1px_12px_rgba(255,255,255,0.95)]">
                  {displayGuestName}
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
