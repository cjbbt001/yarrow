import type { ReactNode } from 'react';
import { useEntitlement, type Feature } from '../../entitlements';
import { useT } from '../../i18n';
import { Card } from './Card';

export interface GateProps {
  feature: Feature;
  children: ReactNode;
  className?: string;
}

export function Gate({ feature, children, className = '' }: GateProps) {
  const { unlocked } = useEntitlement(feature);
  const { t } = useT();

  if (unlocked) {
    return <div className={className}>{children}</div>;
  }

  return (
    <Card surface="paper-2" className={`p-5 ${className}`}>
      <p className="type-body text-ink-2">{t.gate.unavailable}</p>
    </Card>
  );
}
