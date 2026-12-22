import type { ButtonHTMLAttributes } from 'react';

const paths = {
  layers: 'm12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
  heart:
    'M12 21C10 19 2.5 14.2 2.5 8.8 2.5 3.4 9 1.7 12 6.5c3-4.8 9.5-3.1 9.5 2.3 0 5.4-7.5 10.2-9.5 12.2Z',
  work: 'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2Zm3-1V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1M3 11q9 4 18 0m-9 1v3',
  leaf: 'M5 18C1 7 12 7 20 3c0 11-4 19-15 15Zm-2 3 12-11',

  back: 'M15 5 8 12l7 7',
  next: 'm9 5 7 7-7 7',
  drop: 'm6 9 6 6 6-6',
  history: 'M3 12a9 9 0 1 0 2.55-6.26L3 8m0-5v5h5m4-1v5l3.5 2',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3M6.5 10h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2M12 14v3',
  eye: 'M2 12q10-15.4 20 0Q12 27.4 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  hidden:
    'm3 3 18 18M6 6.6Q3.7 8.1 2 12q5.6 9.1 14.3 5.1M9.5 5.4Q17 3.8 22 12q-1.2 2.2-2.7 3.5M9.8 9.8a3.1 3.1 0 0 0 4.4 4.4',
  share:
    'M12 15V2m-4 4 4-4 4 4M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2',
  loud: 'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  pen: 'M4 15.5 16.8 2.7a1.3 1.3 0 0 1 1.8 0l2.7 2.7a1.3 1.3 0 0 1 0 1.8L8.5 20 3 21Zm10-10 4.5 4.5M14 21h7',
  book: 'M12 6c-2-2-6-2.5-10-1v14c4-1.5 8-1 10 1 2-2 6-2.5 10-1V5c-4-1.5-8-1-10 1v14',
  trash: 'M3 6h18m-12 0V3h6v3M6 7l1 14h10l1-14m-8 3v7m4-7v7',
  ai: 'M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM19 3v4m-2-2h4',
  check: 'm4 12 5 5L20 6',
  download: 'M12 3v12m-4-4 4 4 4-4M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  date: 'M7 3v4m10-4v4M3 10h18M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Z',
  redo: 'M3 10a9 9 0 1 1 .4 6M3 4v6h6',
};
type Name = keyof typeof paths;
export function Icon({ name, size = 19 }: { name: Name; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'dots' ? 3.5 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Tool({
  icon,
  label,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: Name; label: string }) {
  return (
    <button
      {...props}
      type="button"
      aria-label={label}
      className={children ? 'tool pill' : 'tool circle'}
    >
      <Icon name={icon} size={children ? 17 : 20} />
      {children}
    </button>
  );
}
export function Back({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return <Tool icon="back" label="返回" onClick={onClick} disabled={disabled} />;
}
