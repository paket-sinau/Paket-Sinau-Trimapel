import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { isLowSpecHardware } from '../../utils/interactiveVideo';

const CONFETTI_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#38bdf8'];

/**
 * Brief (< 0.9s), lightweight (24 particles), transform/opacity-only confetti burst.
 * Automatically disabled when reduced motion is active or on low-concurrency devices.
 */
export function InteractiveConfetti({
  active,
  disabled = false,
}: {
  active: boolean;
  disabled?: boolean;
}) {
  const lowSpec = useMemo(
    () =>
      typeof navigator !== 'undefined' && isLowSpecHardware(navigator.hardwareConcurrency),
    []
  );

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => {
        const angle = (idx / 24) * Math.PI * 2;
        const spread = 56 + (idx % 4) * 26;
        return {
          id: idx,
          x: Math.cos(angle) * spread,
          y: Math.sin(angle) * spread - 24,
          rotate: (idx % 2 === 0 ? 1 : -1) * (90 + (idx % 5) * 45),
          color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
          size: idx % 3 === 0 ? 8 : 6,
          isCircle: idx % 2 === 0,
        };
      }),
    []
  );

  if (!active || disabled || lowSpec) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center"
    >
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 0.7, rotate: 0 }}
          animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.05, rotate: p.rotate }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute ${p.isCircle ? 'rounded-full' : 'rounded-sm'}`}
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
        />
      ))}
    </div>
  );
}
