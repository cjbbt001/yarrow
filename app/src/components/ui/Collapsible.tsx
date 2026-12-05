import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffectiveReducedMotion } from '../../store/useAppStore';

export interface CollapsibleProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

export function Collapsible({
  title,
  subtitle,
  defaultOpen = false,
  children,
  className = '',
}: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const reducedMotion = useEffectiveReducedMotion();

  return (
    <div className={`border-y border-line ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[44px] w-full items-center justify-between py-4 text-left"
      >
        <div>
          <span className="type-label text-ink">{title}</span>
          {subtitle && (
            <span className="ml-2 text-xs text-ink-2">{subtitle}</span>
          )}
        </div>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.26, ease: EASE_QUINT }}
          className="inline-flex h-5 w-5 items-center justify-center text-ink-2"
          aria-hidden="true"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="7" y1="2" x2="7" y2="12" />
            <line x1="2" y1="7" x2="12" y2="7" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.26, ease: EASE_QUINT }}
            className="overflow-hidden"
          >
            <div className="pb-5 pt-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
