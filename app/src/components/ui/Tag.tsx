import type { ReactNode } from 'react';

export interface TagProps {
  tone?: 'default' | 'cinnabar' | 'ink';
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<TagProps['tone']>, string> = {
  default: 'border border-line bg-paper text-ink-2',
  cinnabar: 'border border-cinnabar/40 bg-paper text-cinnabar',
  ink: 'border border-ink bg-ink text-paper',
};

export function Tag({ tone = 'default', children, className = '' }: TagProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-pill px-2.5 py-0.5 type-label ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
