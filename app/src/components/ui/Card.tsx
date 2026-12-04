import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: 'paper' | 'paper-2';
  children: ReactNode;
}

export function Card({
  surface = 'paper-2',
  className = '',
  children,
  ...rest
}: CardProps) {
  const bg = surface === 'paper' ? 'bg-paper' : 'surface-silk';
  return (
    <div
      className={`border border-line rounded-card p-5 ${bg} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
