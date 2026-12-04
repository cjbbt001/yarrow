import { Link, useParams } from 'react-router-dom';
import {
  ActionAnchors,
  EasternRoots,
  ReadingHeader,
} from '../../components/reading';
import { Button } from '../../components/ui';
import { getHexagramById, kingWenToBinary } from '../../engine';
import { localizeHexagram, useT } from '../../i18n';
import type { YaoValue } from '../../types';

export function LibraryDetailPage() {
  const { id } = useParams();
  const { t, locale } = useT();
  const numId = Number(id);
  const rawHexagram = Number.isInteger(numId) ? getHexagramById(numId) : undefined;

  if (!rawHexagram) {
    return (
      <div className="space-y-4 py-8">
        <p className="type-label text-ink-2">{t.library.notFoundLabel}</p>
        <h1 className="type-h2">{t.library.notFoundTitle}</h1>
        <Link to="/library" className="inline-block">
          <Button variant="secondary">{t.library.backToLibrary}</Button>
        </Link>
      </div>
    );
  }

  const hexagram = localizeHexagram(rawHexagram, locale);

  const lines: YaoValue[] = kingWenToBinary(hexagram.base.id)
    .split('')
    .map((b) => (b === '1' ? 7 : 8) as YaoValue);

  return (
    <div className="space-y-8 pb-6">
      <ReadingHeader hexagram={hexagram} lines={lines} />

      {hexagram.modern.curated && hexagram.modern.actionAdvice && (
        <ActionAnchors actionAdvice={hexagram.modern.actionAdvice} />
      )}

      <EasternRoots hexagram={hexagram} defaultOpen={!hexagram.modern.curated} />

      <div className="border-t border-line pt-4">
        <Link to="/cast" className="block">
          <Button variant="primary" size="lg">
            {t.library.askOracle}
          </Button>
        </Link>
      </div>
    </div>
  );
}
