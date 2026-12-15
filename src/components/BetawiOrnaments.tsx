import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * Kombinasi Ornamen Gigi Balang (Betawi) & Parang / Kawung (Jawa) - High Visibility & Rich Gold/Bronze.
 */
export const BetawiJawaGigiBalangStrip: React.FC<{
  flip?: boolean;
  className?: string;
  opacityClass?: string;
  shimmer?: boolean;
}> = ({ flip = false, className = '', opacityClass = 'opacity-90', shimmer = true }) => {
  const patternId = useId();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={`relative w-full overflow-hidden pointer-events-none select-none ${opacityClass} ${className}`}
      aria-hidden="true"
    >
      <svg
        className={`w-full h-5 sm:h-7 ${flip ? 'rotate-180' : ''}`}
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={patternId}
            width="40"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <line x1="0" y1="2" x2="40" y2="2" stroke="#7A5623" strokeWidth="1.5" />
            <path
              d="M0 2 L10 2 L20 18 L30 2 L40 2"
              fill="#D4AF37"
              fillOpacity="0.25"
              stroke="#7A5623"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Motif Kawung / Cecek Jawa di Tengah Gigi Balang */}
            <circle cx="20" cy="10" r="3" fill="#7A5623" fillOpacity="0.75" />
            <path
              d="M13 2 L20 10 L27 2"
              fill="#D4AF37"
              fillOpacity="0.55"
              stroke="#D4AF37"
              strokeWidth="1.2"
            />
            <circle cx="20" cy="17.5" r="1.8" fill="#1F4E3D" fillOpacity="0.9" />
            <circle cx="0" cy="6" r="1.5" fill="#D97757" fillOpacity="0.85" />
            <circle cx="40" cy="6" r="1.5" fill="#D97757" fillOpacity="0.85" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      {shimmer && !shouldReduceMotion && (
        <motion.div
          initial={{ x: '-40%' }}
          animate={{ x: ['-40%', '140%'] }}
          transition={{
            repeat: Infinity,
            repeatDelay: 3.0,
            duration: 2.2,
            ease: 'easeInOut',
          }}
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFE7A3]/85 to-transparent pointer-events-none"
        />
      )}
    </div>
  );
};

/**
 * Kembang Kelapa Betawi berpadu dengan Gunungan / Kelir Wayang Jawa (High Prominence).
 */
export const BetawiJawaKembangKelapa: React.FC<{
  className?: string;
  animated?: boolean;
}> = ({ className = 'w-16 h-12 text-[#7A5623]', animated = true }) => {
  const shouldReduceMotion = useReducedMotion();
  const runMotion = animated && !shouldReduceMotion;

  return (
    <svg
      viewBox="0 0 130 78"
      fill="none"
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      {/* Siluet Gunungan / Kayon Jawa di Tengah */}
      <path
        d="M60 74 C58 50, 50 30, 60 10 C70 30, 62 50, 60 74 Z"
        fill="#D4AF37"
        fillOpacity="0.32"
        stroke="#7A5623"
        strokeWidth="1.6"
      />
      <path d="M60 74 V20" strokeWidth="2" strokeLinecap="round" />

      {/* Pucuk Manggar Betawi */}
      <motion.path
        animate={runMotion ? { scaleY: [1, 1.12, 1], opacity: [0.9, 1, 0.9] } : undefined}
        transition={{ repeat: Infinity, duration: 3.0, ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 20px' }}
        d="M60 20 C57 10, 55 6, 60 2 C65 6, 63 10, 60 20 Z"
        fill="#D4AF37"
        fillOpacity="0.6"
        stroke="#7A5623"
        strokeWidth="1.5"
      />

      {/* Rumpun Kiri Melambai */}
      <motion.g
        animate={runMotion ? { rotate: [-3.5, 3, -3.5] } : undefined}
        transition={{ repeat: Infinity, duration: 4.0, ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 34px' }}
      >
        <path d="M60 26 C50 12, 32 8, 14 16" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M60 34 C44 20, 24 22, 8 32" strokeWidth="1.6" strokeLinecap="round" />
        <motion.circle
          animate={runMotion ? { scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] } : undefined}
          transition={{ repeat: Infinity, duration: 2.4, delay: 0.2, ease: 'easeInOut' }}
          cx="14"
          cy="16"
          r="3.5"
          fill="#D4AF37"
          stroke="#7A5623"
          strokeWidth="1"
        />
        <motion.circle
          animate={runMotion ? { scale: [1, 1.3, 1], opacity: [0.85, 1, 0.85] } : undefined}
          transition={{ repeat: Infinity, duration: 2.7, delay: 0.5, ease: 'easeInOut' }}
          cx="8"
          cy="32"
          r="3"
          fill="#1F4E3D"
          fillOpacity="0.95"
          stroke="#7A5623"
          strokeWidth="1"
        />
        <circle cx="20" cy="46" r="2.8" fill="#D97757" fillOpacity="0.9" stroke="#7A5623" strokeWidth="0.9" />
      </motion.g>

      {/* Rumpun Kanan Melambai */}
      <motion.g
        animate={runMotion ? { rotate: [3.5, -3, 3.5] } : undefined}
        transition={{ repeat: Infinity, duration: 4.0, ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 34px' }}
      >
        <path d="M60 26 C70 12, 88 8, 106 16" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M60 34 C76 20, 96 22, 112 32" strokeWidth="1.6" strokeLinecap="round" />
        <motion.circle
          animate={runMotion ? { scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] } : undefined}
          transition={{ repeat: Infinity, duration: 2.4, delay: 0.4, ease: 'easeInOut' }}
          cx="106"
          cy="16"
          r="3.5"
          fill="#D4AF37"
          stroke="#7A5623"
          strokeWidth="1"
        />
        <motion.circle
          animate={runMotion ? { scale: [1, 1.3, 1], opacity: [0.85, 1, 0.85] } : undefined}
          transition={{ repeat: Infinity, duration: 2.7, delay: 0.8, ease: 'easeInOut' }}
          cx="112"
          cy="32"
          r="3"
          fill="#1F4E3D"
          fillOpacity="0.95"
          stroke="#7A5623"
          strokeWidth="1"
        />
        <circle cx="100" cy="46" r="2.8" fill="#D97757" fillOpacity="0.9" stroke="#7A5623" strokeWidth="0.9" />
      </motion.g>
    </svg>
  );
};

/**
 * Pembatas Seksi Kolaborasi Motif Bunga Tanjung (Betawi) & Sekar Melati/Kawung (Jawa) - High Visibility.
 */
export const BetawiJawaSectionDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={`flex items-center justify-center gap-3 mx-auto w-56 sm:w-64 ${className}`}
      aria-hidden="true"
    >
      <span className="h-0.5 flex-1 bg-gradient-to-r from-transparent via-[#7A5623]/80 to-[#7A5623]" />
      <svg viewBox="0 0 80 24" className="w-20 h-6 text-[#7A5623] shrink-0" fill="none">
        <path d="M4 12 L14 6 L18 12 L14 18 Z" stroke="currentColor" strokeWidth="1.4" fill="#D4AF37" fillOpacity="0.38" />
        <path d="M76 12 L66 6 L62 12 L66 18 Z" stroke="currentColor" strokeWidth="1.4" fill="#D4AF37" fillOpacity="0.38" />
        {/* Motif Sekar / Kawung Jawa di Tengah */}
        <motion.g
          animate={!shouldReduceMotion ? { rotate: [0, 15, 0, -15, 0], scale: [1, 1.12, 1] } : undefined}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
          style={{ transformOrigin: '40px 12px' }}
        >
          <circle cx="40" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.4" fill="#D4AF37" fillOpacity="0.42" />
          <path
            d="M40 3.5 C37 8, 37 16, 40 20.5 C43 16, 43 8, 40 3.5 Z"
            fill="#D4AF37"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="40" cy="12" r="2.2" fill="#1F4E3D" />
        </motion.g>
      </svg>
      <span className="h-0.5 flex-1 bg-gradient-to-l from-transparent via-[#7A5623]/80 to-[#7A5623]" />
    </div>
  );
};

/**
 * Ornamen Sudut Kerawang Betawi Berpadu Motif Kawung Jawa - High Prominence.
 */
export const BetawiJawaCornerFiligree: React.FC<{ className?: string }> = ({
  className = 'w-20 h-20 text-[#7A5623]/85',
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    stroke="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M6 6 H78 M6 6 V78" strokeWidth="2" />
    <path d="M14 14 H62 M14 14 V62" strokeWidth="1.4" strokeDasharray="3 3" />
    <circle cx="28" cy="28" r="12" stroke="#D4AF37" strokeWidth="1.4" fill="#D4AF37" fillOpacity="0.25" />
    <path
      d="M20 6 L26 14 L32 6 L38 14 L44 6"
      strokeWidth="1.5"
      fill="#D4AF37"
      fillOpacity="0.32"
    />
    <path
      d="M6 20 L14 26 L6 32 L14 38 L6 44"
      strokeWidth="1.5"
      fill="#D4AF37"
      fillOpacity="0.32"
    />
    <circle cx="14" cy="14" r="3.5" fill="#1F4E3D" fillOpacity="0.9" />
    <circle cx="28" cy="28" r="2.8" fill="#D4AF37" fillOpacity="0.95" />
  </svg>
);

/**
 * Latar Tekstur Batik Kolaborasi: Pucuk Rebung Betawi & Parang/Kawung Jawa - Clear & Noticeable.
 */
export const BetawiJawaBatikBackdrop: React.FC = () => {
  const patternId = useId();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={
        !shouldReduceMotion
          ? { opacity: [0.08, 0.13, 0.08] }
          : undefined
      }
      transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
      className="fixed inset-0 pointer-events-none z-0 opacity-[0.11]"
      aria-hidden="true"
    >
      <svg className="w-full h-full">
        <defs>
          <pattern
            id={patternId}
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            {/* Parang / Kawung Grid Jawa */}
            <path
              d="M40 4 L76 40 L40 76 L4 40 Z"
              fill="none"
              stroke="#7A5623"
              strokeWidth="1.2"
            />
            <circle cx="40" cy="40" r="14" fill="none" stroke="#1F4E3D" strokeWidth="1" strokeDasharray="3 3" />
            <path
              d="M40 22 C30 30, 30 50, 40 58 C50 50, 50 30, 40 22 Z"
              fill="#D4AF37"
              fillOpacity="0.28"
              stroke="#7A5623"
              strokeWidth="1.1"
            />
            <circle cx="40" cy="40" r="2.8" fill="#7A5623" />
            <circle cx="4" cy="4" r="2" fill="#7A5623" />
            <circle cx="76" cy="4" r="2" fill="#7A5623" />
            <circle cx="4" cy="76" r="2" fill="#7A5623" />
            <circle cx="76" cy="76" r="2" fill="#7A5623" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </motion.div>
  );
};

/**
 * Sepasang Ondel-Ondel Adat Betawi (Proporsi Rangka Bambu Asli, Tajuk & Kembang Kelapa Penuh) berpadu Gunungan Wayang Jawa.
 */
export const BetawiJawaOndelPair: React.FC<{
  className?: string;
  animated?: boolean;
}> = ({ className = 'w-36 h-20 text-[#7A5623]', animated = true }) => {
  const shouldReduceMotion = useReducedMotion();
  const runMotion = animated && !shouldReduceMotion;

  return (
    <svg
      viewBox="0 0 220 104"
      fill="none"
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      {/* Siluet Gunungan / Kayon Jawa Berukir di Tengah */}
      <g>
        <path
          d="M110 96 C98 70, 86 44, 110 14 C134 44, 122 70, 110 96 Z"
          fill="#D4AF37"
          fillOpacity="0.22"
          stroke="#7A5623"
          strokeWidth="1.4"
        />
        <path
          d="M110 90 C102 68, 95 48, 110 24 C125 48, 118 68, 110 90 Z"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1"
          strokeOpacity="0.8"
        />
        <path d="M110 96 V22" stroke="#7A5623" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M99 66 Q110 56 121 66 M102 52 Q110 44 118 52" stroke="#7A5623" strokeWidth="1" strokeOpacity="0.7" />
        <circle cx="110" cy="60" r="2.6" fill="#1F4E3D" fillOpacity="0.9" stroke="none" />
      </g>

      {/* Ondel-Ondel Laki-laki (Kiri — Topeng Merah Gagah, Jamang Emas, Selendang Songket & Sarung Tumpal) */}
      <motion.g
        animate={runMotion ? { rotate: [-1.4, 1.4, -1.4] } : undefined}
        transition={{ repeat: Infinity, duration: 4.4, ease: 'easeInOut' }}
        style={{ transformOrigin: '48px 96px' }}
      >
        {/* Halo Mahkota Kembang Kelapa Rimbun */}
        {[
          { x: 26, y: 17, c: '#D97757' },
          { x: 30, y: 11, c: '#D4AF37' },
          { x: 36, y: 7, c: '#1F4E3D' },
          { x: 42, y: 4.5, c: '#D4AF37' },
          { x: 48, y: 3.5, c: '#D97757' },
          { x: 54, y: 4.5, c: '#D4AF37' },
          { x: 60, y: 7, c: '#1F4E3D' },
          { x: 66, y: 11, c: '#D4AF37' },
          { x: 70, y: 17, c: '#D97757' },
        ].map((stick, idx) => (
          <g key={idx}>
            <line x1="48" y1="24" x2={stick.x} y2={stick.y} stroke="#D4AF37" strokeWidth="1.25" strokeLinecap="round" />
            <circle cx={stick.x} cy={stick.y} r="1.65" fill={stick.c} stroke="#7A5623" strokeWidth="0.45" />
          </g>
        ))}

        {/* Jamang / Mahkota Ukir Emas */}
        <path
          d="M37 26 Q48 18 59 26 L57.5 30 H38.5 Z"
          fill="#D4AF37"
          fillOpacity="0.85"
          stroke="#7A5623"
          strokeWidth="1.1"
        />
        <circle cx="48" cy="24.5" r="1.4" fill="#D97757" stroke="none" />

        {/* Telinga & Wajah Topeng Merah Klasik */}
        <circle cx="38.5" cy="36.5" r="1.8" fill="#B84A32" fillOpacity="0.65" stroke="#7A5623" strokeWidth="0.9" />
        <circle cx="57.5" cy="36.5" r="1.8" fill="#B84A32" fillOpacity="0.65" stroke="#7A5623" strokeWidth="0.9" />
        <path
          d="M40 30 H56 V39 C56 44 52 46.5 48 46.5 C44 46.5 40 44 40 39 Z"
          fill="#C2412D"
          fillOpacity="0.45"
          stroke="#7A5623"
          strokeWidth="1.3"
        />
        {/* Alis Tegas, Mata & Kumis Gagah */}
        <path d="M42.2 34 Q44.5 32.5 46.8 34 M49.2 34 Q51.5 32.5 53.8 34" stroke="#1C1917" strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="44.5" cy="36.2" r="0.95" fill="#1C1917" stroke="none" />
        <circle cx="51.5" cy="36.2" r="0.95" fill="#1C1917" stroke="none" />
        <path d="M43.5 41 Q48 39 52.5 41" stroke="#1C1917" strokeWidth="1.25" strokeLinecap="round" />

        {/* Rangka Tubuh Silinder Baju Sadariah + Selendang Songket + Sarung Batik Lebar */}
        <path
          d="M36 48 Q48 45 60 48 L64 70 H32 Z"
          fill="#1F4E3D"
          fillOpacity="0.26"
          stroke="#7A5623"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Lengan Kiri-Kanan Berjuntai Anggun */}
        <path d="M36 48 L30 68 L34 69 L37 56 M60 48 L66 68 L62 69 L59 56" stroke="#7A5623" strokeWidth="1.15" strokeLinejoin="round" />
        {/* Selendang Songket Diagonal & Sabuk Emas */}
        <path d="M38 48 L59 69 M41 47.5 L61 67.5" stroke="#D4AF37" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="33.5" y="66" width="29" height="4" rx="1" fill="#D4AF37" fillOpacity="0.65" stroke="#7A5623" strokeWidth="0.9" />
        {/* Rok / Kain Sarung Rangka Bambu Melebar ke Lantai */}
        <path
          d="M33 70 H63 L67 95 Q48 96.5 29 95 Z"
          fill="#D4AF37"
          fillOpacity="0.28"
          stroke="#7A5623"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path d="M38 72 L36 94 M48 72 V95 M58 72 L60 94" stroke="#7A5623" strokeWidth="0.85" strokeOpacity="0.55" />
      </motion.g>

      {/* Ondel-Ondel Perempuan (Kanan — Topeng Putih Anggun, Kebaya Encim & Kain Batik Tumpal) */}
      <motion.g
        animate={runMotion ? { rotate: [1.4, -1.4, 1.4] } : undefined}
        transition={{ repeat: Infinity, duration: 4.4, ease: 'easeInOut' }}
        style={{ transformOrigin: '172px 96px' }}
      >
        {/* Halo Mahkota Kembang Kelapa Rimbun */}
        {[
          { x: 150, y: 17, c: '#D4AF37' },
          { x: 154, y: 11, c: '#1F4E3D' },
          { x: 160, y: 7, c: '#D4AF37' },
          { x: 166, y: 4.5, c: '#D97757' },
          { x: 172, y: 3.5, c: '#D4AF37' },
          { x: 178, y: 4.5, c: '#D97757' },
          { x: 184, y: 7, c: '#D4AF37' },
          { x: 190, y: 11, c: '#1F4E3D' },
          { x: 194, y: 17, c: '#D4AF37' },
        ].map((stick, idx) => (
          <g key={idx}>
            <line x1="172" y1="24" x2={stick.x} y2={stick.y} stroke="#D4AF37" strokeWidth="1.25" strokeLinecap="round" />
            <circle cx={stick.x} cy={stick.y} r="1.65" fill={stick.c} stroke="#7A5623" strokeWidth="0.45" />
          </g>
        ))}

        {/* Mahkota / Sanggul & Kembang Goyang */}
        <path
          d="M161 26 Q172 18 183 26 L181.5 30 H162.5 Z"
          fill="#D4AF37"
          fillOpacity="0.85"
          stroke="#7A5623"
          strokeWidth="1.1"
        />
        <circle cx="172" cy="24.5" r="1.4" fill="#FFFDF7" stroke="#7A5623" strokeWidth="0.6" />

        {/* Telinga & Wajah Topeng Putih Anggun */}
        <circle cx="162.5" cy="36.5" r="1.8" fill="#FFFDF7" stroke="#7A5623" strokeWidth="0.9" />
        <circle cx="181.5" cy="36.5" r="1.8" fill="#FFFDF7" stroke="#7A5623" strokeWidth="0.9" />
        <path
          d="M164 30 H180 V39 C180 44 176 46.5 172 46.5 C168 46.5 164 44 164 39 Z"
          fill="#FFFDF7"
          fillOpacity="0.95"
          stroke="#7A5623"
          strokeWidth="1.3"
        />
        {/* Alis Lentik, Mata & Bibir Merah */}
        <path d="M166.2 34.2 Q168.5 32.8 170.5 34 M173.5 34 Q175.5 32.8 177.8 34.2" stroke="#1C1917" strokeWidth="0.95" strokeLinecap="round" />
        <circle cx="168.5" cy="36.2" r="0.9" fill="#1C1917" stroke="none" />
        <circle cx="175.5" cy="36.2" r="0.9" fill="#1C1917" stroke="none" />
        <path d="M169.8 41.2 Q172 42.6 174.2 41.2" stroke="#C2412D" strokeWidth="1.2" strokeLinecap="round" />

        {/* Kebaya Encim & Selendang Bahu */}
        <path
          d="M160 48 Q172 45 184 48 L188 70 H156 Z"
          fill="#D4AF37"
          fillOpacity="0.22"
          stroke="#7A5623"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M160 48 L154 68 L158 69 L161 56 M184 48 L190 68 L186 69 L183 56" stroke="#7A5623" strokeWidth="1.15" strokeLinejoin="round" />
        <path d="M182 48 L161 69 M179 47.5 L159 67.5" stroke="#1F4E3D" strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.75" />
        <rect x="157.5" y="66" width="29" height="4" rx="1" fill="#D4AF37" fillOpacity="0.65" stroke="#7A5623" strokeWidth="0.9" />
        {/* Kain Batik Melebar ke Lantai */}
        <path
          d="M157 70 H187 L191 95 Q172 96.5 153 95 Z"
          fill="#1F4E3D"
          fillOpacity="0.2"
          stroke="#7A5623"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path d="M162 72 L160 94 M172 72 V95 M182 72 L184 94" stroke="#7A5623" strokeWidth="0.85" strokeOpacity="0.55" />
      </motion.g>

      {/* Garis Pijakan Gigi Balang Halus */}
      <line x1="16" y1="96" x2="204" y2="96" stroke="#7A5623" strokeWidth="1.2" strokeOpacity="0.65" />
    </svg>
  );
};

/**
 * Mahkota Pelengkung Kolaborasi Jawa & Betawi:
 * - Puncak Gunungan / Kayon Wayang Jawa berukir Kawung di tengah
 * - Rumpun Kembang Kelapa Betawi mekar ke kiri dan kanan
 * - Sulur ukir Lung-Lungan Jepara & lisplang Gigi Balang di dasar mahkota
 */
export const BetawiJawaCrownCrest: React.FC<{
  className?: string;
  variant?: 'gold' | 'bronze';
}> = ({ className = 'w-full h-12 sm:h-14', variant = 'gold' }) => {
  const isGold = variant === 'gold';
  const primaryColor = isGold ? '#D4AF37' : '#8A6A3E';
  const strokeColor = '#7A5623';

  return (
    <svg
      viewBox="0 0 320 64"
      fill="none"
      className={`pointer-events-none select-none drop-shadow-xs ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="crestGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF2B2" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6A3E" />
        </linearGradient>
      </defs>

      {/* Garis Dasar Gigi Balang Melengkung Lembut */}
      <path
        d="M20 54 Q160 48 300 54"
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M28 58 Q160 52 292 58"
        stroke={primaryColor}
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* Gigi Balang Mini di Bawah Mahkota (Kiri) */}
      <path
        d="M40 54 L46 60 L52 54 L58 60 L64 54 L70 60 L76 54 L82 60 L88 54 L94 60 L100 54 L106 60 L112 54"
        stroke={strokeColor}
        strokeWidth="1.2"
        fill="#D4AF37"
        fillOpacity="0.4"
      />
      {/* Gigi Balang Mini di Bawah Mahkota (Kanan) */}
      <path
        d="M208 54 L214 60 L220 54 L226 60 L232 54 L238 60 L244 54 L250 60 L256 54 L262 60 L268 54 L274 60 L280 54"
        stroke={strokeColor}
        strokeWidth="1.2"
        fill="#D4AF37"
        fillOpacity="0.4"
      />

      {/* Kembang Kelapa Betawi - Cabang Kiri Melengkung */}
      <g>
        <path
          d="M136 44 C110 36, 80 32, 44 38"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Batang & Manik-Manik Kembang Kelapa Kiri */}
        <line x1="120" y1="41" x2="108" y2="24" stroke={primaryColor} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="108" cy="24" r="2.8" fill="#D4AF37" stroke={strokeColor} strokeWidth="0.8" />

        <line x1="98" y1="38" x2="82" y2="18" stroke={primaryColor} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="82" cy="18" r="3.2" fill="#1F4E3D" stroke={strokeColor} strokeWidth="0.8" />

        <line x1="78" y1="37" x2="60" y2="20" stroke={primaryColor} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="60" cy="20" r="3" fill="#D97757" stroke={strokeColor} strokeWidth="0.8" />

        <line x1="58" y1="38" x2="38" y2="26" stroke={primaryColor} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="38" cy="26" r="2.8" fill="#D4AF37" stroke={strokeColor} strokeWidth="0.8" />

        {/* Sulur Lung-Lungan Jawa Kiri */}
        <path
          d="M130 46 C115 42, 105 48, 95 44 C85 40, 80 46, 70 44"
          stroke={primaryColor}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>

      {/* Kembang Kelapa Betawi - Cabang Kanan Melengkung */}
      <g>
        <path
          d="M184 44 C210 36, 240 32, 276 38"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Batang & Manik-Manik Kembang Kelapa Kanan */}
        <line x1="200" y1="41" x2="212" y2="24" stroke={primaryColor} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="212" cy="24" r="2.8" fill="#D4AF37" stroke={strokeColor} strokeWidth="0.8" />

        <line x1="222" y1="38" x2="238" y2="18" stroke={primaryColor} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="238" cy="18" r="3.2" fill="#1F4E3D" stroke={strokeColor} strokeWidth="0.8" />

        <line x1="242" y1="37" x2="260" y2="20" stroke={primaryColor} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="260" cy="20" r="3" fill="#D97757" stroke={strokeColor} strokeWidth="0.8" />

        <line x1="262" y1="38" x2="282" y2="26" stroke={primaryColor} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="282" cy="26" r="2.8" fill="#D4AF37" stroke={strokeColor} strokeWidth="0.8" />

        {/* Sulur Lung-Lungan Jawa Kanan */}
        <path
          d="M190 46 C205 42, 215 48, 225 44 C235 40, 240 46, 250 44"
          stroke={primaryColor}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>

      {/* Puncak Gunungan / Kayon Wayang Jawa di Bagian Tengah */}
      <g>
        {/* Bayangan Siluet Luar Gunungan */}
        <path
          d="M160 4 C152 14, 142 28, 138 46 C143 50, 154 52, 160 52 C166 52, 177 50, 182 46 C178 28, 168 14, 160 4 Z"
          fill="url(#crestGoldGrad)"
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Bingkai Dalam Siluet */}
        <path
          d="M160 10 C154 18, 146 28, 143 44 C148 46, 156 48, 160 48 C164 48, 172 46, 177 44 C174 28, 166 18, 160 10 Z"
          fill="#FFFDF7"
          fillOpacity="0.85"
          stroke={primaryColor}
          strokeWidth="1.1"
        />

        {/* Motif Kawung Suci di Tengah Gunungan */}
        <circle cx="160" cy="32" r="7.5" fill="#D4AF37" fillOpacity="0.3" stroke={strokeColor} strokeWidth="1" />
        {/* 4 Daun Kawung */}
        <path
          d="M160 25 C157 28 157 36 160 39 C163 36 163 28 160 25 Z"
          fill="#D4AF37"
          stroke={strokeColor}
          strokeWidth="0.8"
        />
        <path
          d="M153 32 C156 29 164 29 167 32 C164 35 156 35 153 32 Z"
          fill="#D4AF37"
          stroke={strokeColor}
          strokeWidth="0.8"
        />
        {/* Permata Pusat Kawung */}
        <circle cx="160" cy="32" r="2.2" fill="#1F4E3D" stroke="#D4AF37" strokeWidth="0.7" />

        {/* Puncak Mustaka Emas */}
        <path
          d="M160 2 L162.5 7 L160 9 L157.5 7 Z"
          fill="#D4AF37"
          stroke={strokeColor}
          strokeWidth="0.8"
        />
        <circle cx="160" cy="2" r="1.5" fill="#D97757" />
      </g>
    </svg>
  );
};

/**
 * Ornamen Sudut Kerawang Kombinasi Gigi Balang Betawi + Bunga Kawung Jawa
 */
export const BetawiJawaFrameCorner: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}> = ({ position, className = 'w-10 h-10' }) => {
  const rotationClass = {
    'top-left': '',
    'top-right': 'rotate-90',
    'bottom-right': 'rotate-180',
    'bottom-left': '-rotate-90',
  }[position];

  return (
    <div
      className={`absolute pointer-events-none select-none z-10 ${rotationClass} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
        {/* Siku Luar Emas */}
        <path d="M4 4 H36 M4 4 V36" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 8 H28 M8 8 V28" stroke="#8A6A3E" strokeWidth="1" strokeDasharray="2 2" />

        {/* Gerigi Gigi Balang Sudut */}
        <path
          d="M12 4 L16 10 L20 4 L24 10 L28 4"
          stroke="#7A5623"
          strokeWidth="1.2"
          fill="#D4AF37"
          fillOpacity="0.4"
        />
        <path
          d="M4 12 L10 16 L4 20 L10 24 L4 28"
          stroke="#7A5623"
          strokeWidth="1.2"
          fill="#D4AF37"
          fillOpacity="0.4"
        />

        {/* Kelopak Bunga Kawung di Titik Temu Sudut */}
        <circle cx="18" cy="18" r="6" stroke="#7A5623" strokeWidth="1.1" fill="#D4AF37" fillOpacity="0.35" />
        <path
          d="M18 13 C16.5 15 16.5 21 18 23 C19.5 21 19.5 15 18 13 Z"
          fill="#D4AF37"
          stroke="#7A5623"
          strokeWidth="0.7"
        />
        <path
          d="M13 18 C15 16.5 21 16.5 23 18 C21 19.5 15 19.5 13 18 Z"
          fill="#D4AF37"
          stroke="#7A5623"
          strokeWidth="0.7"
        />
        <circle cx="18" cy="18" r="1.8" fill="#1F4E3D" />
        <circle cx="7" cy="7" r="1.8" fill="#D4AF37" stroke="#7A5623" strokeWidth="0.6" />
      </svg>
    </div>
  );
};

/**
 * Bingkai Foto Mempelai Kolaborasi Adat Jawa & Betawi (Royal Heritage Frame).
 * - Mahkota Gunungan Wayang Jawa & Kembang Kelapa Betawi di puncak bingkai
 * - Lisplang ukir Gigi Balang mengelilingi tepian bingkai foto
 * - Sudut Kerawang bertatahkan Kawung Jawa & Gigi Balang
 * - Pelat Prasasti Emas bertuliskan gelar mempelai dengan ornamen sayap gunungan
 */
export const BetawiJawaPortraitFrame: React.FC<{
  children: React.ReactNode;
  badgeLabel?: string;
  type?: 'bride' | 'groom';
  className?: string;
}> = ({ children, badgeLabel, type, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();
  const patternId = useId();

  return (
    <div className={`relative flex flex-col items-center w-full ${className}`}>
      {/* 1. Mahkota Puncak: Gunungan Jawa + Kembang Kelapa Betawi */}
      <div className="w-full max-w-[280px] sm:max-w-[320px] -mb-3 sm:-mb-3.5 z-20">
        <BetawiJawaCrownCrest />
      </div>

      {/* 2. Badan Bingkai Utama (Outer Royal Frame) */}
      <div className="relative w-full rounded-[2.25rem] p-2.5 sm:p-3.5 bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F3ECE0] border-2 border-[#D4AF37] shadow-[0_18px_45px_rgba(138,106,62,0.18),0_4px_16px_rgba(28,25,23,0.06)] overflow-hidden group/frame">
        {/* Latar Tekstur Emas Halus di Sekitar Lisplang */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none" aria-hidden="true">
          <svg className="w-full h-full">
            <defs>
              <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M0 12 L12 0 L24 12 L12 24 Z" fill="none" stroke="#7A5623" strokeWidth="0.8" />
                <circle cx="12" cy="12" r="2.5" fill="#D4AF37" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>
        </div>

        {/* Kilau Emas Bergerak Halus pada Bingkai */}
        {!shouldReduceMotion && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            transition={{
              repeat: Infinity,
              repeatDelay: 5.5,
              duration: 2.6,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFE7A3]/35 to-transparent pointer-events-none -skew-x-12 z-10"
          />
        )}

        {/* 4 Sudut Kerawang Tradisional Betawi & Jawa */}
        <BetawiJawaFrameCorner position="top-left" className="top-1 left-1 sm:top-2 sm:left-2 w-9 h-9 sm:w-11 sm:h-11" />
        <BetawiJawaFrameCorner position="top-right" className="top-1 right-1 sm:top-2 sm:right-2 w-9 h-9 sm:w-11 sm:h-11" />
        <BetawiJawaFrameCorner position="bottom-left" className="bottom-1 left-1 sm:bottom-2 sm:left-2 w-9 h-9 sm:w-11 sm:h-11" />
        <BetawiJawaFrameCorner position="bottom-right" className="bottom-1 right-1 sm:bottom-2 sm:right-2 w-9 h-9 sm:w-11 sm:h-11" />

        {/* Garis Border Ganda Bagian Dalam (Inner Golden Filigree Inlay) */}
        <div className="absolute inset-2 sm:inset-3 rounded-[1.85rem] border border-[#8A6A3E]/35 pointer-events-none" />
        <div className="absolute inset-[11px] sm:inset-[15px] rounded-[1.7rem] border border-[#D4AF37]/45 pointer-events-none" />

        {/* 3. Jendela Foto Mempelai (Arched Photo Viewport) */}
        <div className="relative rounded-[1.75rem] overflow-hidden border-2 border-[#D4AF37]/90 aspect-[4/5] sm:aspect-[4/4] bg-[#EAE3D5] shadow-[inset_0_4px_16px_rgba(28,25,23,0.25)] z-0">
          {/* Konten Foto */}
          {children}

          {/* Lisplang Gigi Balang Halus di Puncak Foto */}
          <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-b from-black/30 to-transparent pointer-events-none flex items-center justify-center opacity-75">
            <svg viewBox="0 0 200 8" className="w-full h-2 text-[#FFE5A3]" preserveAspectRatio="none">
              <path
                d="M0 0 L10 8 L20 0 L30 8 L40 0 L50 8 L60 0 L70 8 L80 0 L90 8 L100 0 L110 8 L120 0 L130 8 L140 0 L150 8 L160 0 L170 8 L180 0 L190 8 L200 0"
                fill="currentColor"
                opacity="0.65"
              />
            </svg>
          </div>

          {/* 4. Prasasti Gelar Emas (Hanya Ditampilkan Jika badgeLabel Diberikan) */}
          {badgeLabel && (
            <>
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/75 via-[#1C1917]/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 sm:bottom-3.5 inset-x-3 sm:inset-x-4 text-center z-20">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#2A2318]/95 via-[#3D3220]/95 to-[#2A2318]/95 backdrop-blur-md border border-[#D4AF37] shadow-[0_4px_14px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,229,163,0.5)]">
                  {/* Sayap Ornamen Kiri (Mini Gunungan / Kawung) */}
                  <svg viewBox="0 0 16 12" className="w-3.5 h-3 text-[#D4AF37]" fill="none">
                    <path d="M16 6 L8 1 L2 6 L8 11 Z" fill="#D4AF37" fillOpacity="0.4" stroke="currentColor" strokeWidth="1" />
                    <circle cx="8" cy="6" r="1.5" fill="#FFE5A3" />
                  </svg>

                  <span className="text-[11px] sm:text-xs font-serif font-bold tracking-[0.22em] uppercase text-[#FFF3CC] drop-shadow-xs">
                    {badgeLabel}
                  </span>

                  {/* Sayap Ornamen Kanan (Mini Gunungan / Kawung) */}
                  <svg viewBox="0 0 16 12" className="w-3.5 h-3 text-[#D4AF37]" fill="none">
                    <path d="M0 6 L8 1 L14 6 L8 11 Z" fill="#D4AF37" fillOpacity="0.4" stroke="currentColor" strokeWidth="1" />
                    <circle cx="8" cy="6" r="1.5" fill="#FFE5A3" />
                  </svg>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 5. Lisplang Gigi Balang di Bawah Bingkai Foto */}
        <div className="mt-2.5 sm:mt-3 pt-1.5 border-t border-[#D4AF37]/35 flex items-center justify-between px-2 text-[#7A5623]">
          {/* Gigi Balang Strip Mini */}
          <div className="flex-1 h-2 overflow-hidden opacity-75">
            <svg viewBox="0 0 160 8" className="w-full h-full" preserveAspectRatio="none">
              <path
                d="M0 8 L8 1 L16 8 L24 1 L32 8 L40 1 L48 8 L56 1 L64 8 L72 1 L80 8 L88 1 L96 8 L104 1 L112 8 L120 1 L128 8 L136 1 L144 8 L152 1 L160 8"
                fill="none"
                stroke="#D4AF37"
                strokeWidth="1.2"
              />
            </svg>
          </div>
          {/* Lambang Kawung Sekar di Titik Tengah */}
          <div className="mx-2 shrink-0 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1F4E3D]" />
            <svg viewBox="0 0 14 14" className="w-3.5 h-3.5 text-[#D4AF37]" fill="none">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1" fill="#D4AF37" fillOpacity="0.3" />
              <circle cx="7" cy="7" r="1.5" fill="#7A5623" />
            </svg>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D97757]" />
          </div>
          {/* Gigi Balang Strip Mini */}
          <div className="flex-1 h-2 overflow-hidden opacity-75">
            <svg viewBox="0 0 160 8" className="w-full h-full" preserveAspectRatio="none">
              <path
                d="M0 8 L8 1 L16 8 L24 1 L32 8 L40 1 L48 8 L56 1 L64 8 L72 1 L80 8 L88 1 L96 8 L104 1 L112 8 L120 1 L128 8 L136 1 L144 8 L152 1 L160 8"
                fill="none"
                stroke="#D4AF37"
                strokeWidth="1.2"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};


