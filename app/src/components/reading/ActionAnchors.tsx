import { Card } from '../ui';
import type { HexagramModern } from '../../types';

export interface ActionAnchorsProps {
  actionAdvice: NonNullable<HexagramModern['actionAdvice']>;
}

export function ActionAnchors({ actionAdvice }: ActionAnchorsProps) {
  return (
    <section className="space-y-3">
      <h2 className="type-label text-ink-2">Action Anchors</h2>

      <div className="grid grid-cols-1 gap-2.5">
        <Card surface="paper" className="space-y-1 p-4">
          <span className="type-label text-ink">Lean into</span>
          <p className="type-body text-ink-2">{actionAdvice.leanInto}</p>
        </Card>

        <Card surface="paper" className="space-y-1 p-4">
          <span className="type-label text-ink-2">Step back from</span>
          <p className="type-body text-ink-2">{actionAdvice.stepBackFrom}</p>
        </Card>

        <Card surface="paper-2" className="space-y-1 p-4">
          <span className="type-label text-cinnabar">Reflect</span>
          <p className="font-serif text-lg leading-snug text-ink">
            {actionAdvice.reflectionPrompt}
          </p>
        </Card>
      </div>
    </section>
  );
}
