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

