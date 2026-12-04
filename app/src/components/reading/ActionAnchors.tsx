import { useT } from '../../i18n';
import type { HexagramModern } from '../../types';
import { Card } from '../ui';

export interface ActionAnchorsProps {
  actionAdvice: NonNullable<HexagramModern['actionAdvice']>;
}

export function ActionAnchors({ actionAdvice }: ActionAnchorsProps) {
  const { t } = useT();

  return (
    <section className="space-y-3">
      <h2 className="type-label text-ink-2">{t.reading.actionAnchors}</h2>

      <div className="grid grid-cols-1 gap-2.5">
        <Card surface="paper" className="space-y-1 p-4">
          <span className="type-label text-ink">{t.reading.leanInto}</span>
          <p className="type-body text-ink-2">{actionAdvice.leanInto}</p>
        </Card>

        <Card surface="paper" className="space-y-1 p-4">
          <span className="type-label text-ink-2">{t.reading.stepBackFrom}</span>
          <p className="type-body text-ink-2">{actionAdvice.stepBackFrom}</p>
        </Card>

        <Card surface="paper-2" className="space-y-1 p-4">
          <span className="type-label text-cinnabar">{t.reading.reflect}</span>
          <p className="font-serif text-lg leading-snug text-ink">
            {actionAdvice.reflectionPrompt}
          </p>
        </Card>
      </div>
    </section>
  );
}
