import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useT } from '../../i18n';
import { useEffectiveReducedMotion } from '../../store/useAppStore';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

export function Sheet({ open, onClose, title, children }: SheetProps) {
  const { t } = useT();
  const reducedMotion = useEffectiveReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/30"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title ?? t.a11y.dialog}
            initial={reducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0.9 }}
            animate={reducedMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0.9 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.28, ease: EASE_QUINT }}
            className="relative z-10 max-h-[90dvh] w-full max-w-[430px] overflow-y-auto border-t border-line bg-paper px-6 pb-8 pt-5 shadow-[0_-12px_36px_rgba(28,27,25,0.12)]"
            style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <span className="type-label text-ink-2">{title ?? ''}</span>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.a11y.close}
                className="-mr-2 flex h-11 w-11 items-center justify-center text-ink-2 hover:text-ink"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <line x1="2" y1="2" x2="12" y2="12" />
                  <line x1="12" y1="2" x2="2" y2="12" />
                </svg>
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
