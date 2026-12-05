import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'pill';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'border border-ink bg-ink text-paper hover:bg-ink/90 rounded-card',
  secondary: 'border border-line bg-paper-2 text-ink hover:border-ink rounded-card',
  ghost: 'border border-transparent bg-transparent text-ink-2 hover:text-ink rounded-card',
  pill: 'border border-line bg-paper text-ink hover:border-ink rounded-pill',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-[11px] tracking-[0.06em]',
  md: 'px-4 py-2.5 text-xs tracking-[0.08em]',
  lg: 'w-full px-5 py-3.5 text-xs tracking-[0.08em]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center font-medium uppercase transition-all duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-40 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
