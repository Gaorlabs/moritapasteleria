import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_LOGO_IMAGE } from '../data/menu';

interface LoadingScreenProps {
  isVisible: boolean;
  onComplete: () => void;
  durationMs?: number;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  isVisible,
  onComplete,
  durationMs = 2300,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  // Auto-dismiss after durationMs (or quickly if reduced motion is preferred)
  useEffect(() => {
    if (!isVisible) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 350 : durationMs;
    const timer = window.setTimeout(onComplete, delay);
    return () => window.clearTimeout(timer);
  }, [isVisible, durationMs, onComplete]);

  // Prevent background scroll while launch screen covers the viewport
  useEffect(() => {
    if (!isVisible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="morita-loading-screen"
          role="status"
          aria-live="polite"
          aria-label="Cargando Morita Pastelería Casera"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          onClick={onComplete}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#3a190d] via-[#7c3418] to-[#1e0e08] px-6 text-center cursor-pointer select-none"
        >
          {/* Warm radial spotlight bloom behind brand emblem */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.55, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 1 }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(242,169,59,0.28)_0%,rgba(180,83,42,0.12)_48%,transparent_72%)] blur-2xl"
          />

          {/* Subtle luminous golden arc tracing over the logo */}
          <svg
            viewBox="0 0 220 68"
            fill="none"
            aria-hidden="true"
            className="relative z-10 -mb-6 h-14 w-48 overflow-visible"
          >
            <defs>
              <linearGradient id="loadingArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f2a93b" stopOpacity="0" />
                <stop offset="55%" stopColor="#f2a93b" stopOpacity="1" />
                <stop offset="100%" stopColor="#fff4d6" stopOpacity="1" />
              </linearGradient>
            </defs>
            <motion.path
              d="M 18 60 Q 110 -8 202 48"
              stroke="url(#loadingArcGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.path
              d="M202 39 L204 46 L211 48 L204 50 L202 57 L200 50 L193 48 L200 46 Z"
              fill="#fff4d6"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.3, 1], opacity: [0, 1, 0.9] }}
              transition={{ delay: 1.25, duration: 0.5, ease: 'easeOut' }}
              style={{ transformOrigin: '202px 48px' }}
            />
          </svg>

          {/* Circular Morita Brand Emblem with gentle pulse settle */}
          <motion.div
            initial={{ scale: 0.65, opacity: 0 }}
            animate={{ scale: [0.65, 1.04, 1], opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 h-26 w-26 overflow-hidden rounded-full border-[3px] border-[#f2a93b] bg-[#b4532a] shadow-[0_18px_48px_rgba(0,0,0,0.45)]"
          >
            {!logoFailed ? (
              <img
                src={BRAND_LOGO_IMAGE}
                alt="Logo de Morita Pastelería"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-4xl font-extrabold text-[#fbf6ef]">
                M
              </div>
            )}
          </motion.div>

          {/* Brand wordmark */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mt-5 font-display text-3xl font-extrabold tracking-tight text-[#fbf6ef]"
          >
            Morita
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mt-1 text-sm font-medium tracking-wide text-[#f2a93b]"
          >
            Pastelería Casera
          </motion.p>

          {/* Native-style subtle horizontal progress bar */}
          <div
            aria-hidden="true"
            className="relative z-10 mt-5 h-[3px] w-32 overflow-hidden rounded-full bg-white/15"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.35, duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full origin-left rounded-full bg-[#f2a93b]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
