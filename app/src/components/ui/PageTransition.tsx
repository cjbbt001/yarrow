import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useEffectiveReducedMotion } from '../../store/useAppStore';

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

export function PageTransition({
  routeKey,
  children,
}: {
  routeKey: string;
  children: ReactNode;
}) {
  const reducedMotion = useEffectiveReducedMotion();

  return (
    <motion.div
      key={routeKey}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={
        reducedMotion
          ? { duration: 0.16, ease: EASE_QUINT }
          : { type: 'spring', stiffness: 360, damping: 36, mass: 0.8 }
      }
    >
      {children}
    </motion.div>
  );
}
