import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HexagramGlyph } from '../../components/hexagram';
import { Button, Card, Tag } from '../../components/ui';
import {
  binaryToKingWen,
  getAllHexagrams,
  getHexagramById,
  getTrigrams,
  kingWenToBinary,
} from '../../engine';
import { localizeEnergyTag, localizeHexagram, useT } from '../../i18n';
import { TRIGRAM_IMAGE_ZH } from '../../i18n/contentZh';
import type { YaoValue } from '../../types';

function binaryToYao(binary: string): YaoValue[] {
  return binary.split('').map((b) => (b === '1' ? 7 : 8) as YaoValue);
}

export function LibraryPage() {
  const navigate = useNavigate();
  const { t, locale } = useT();
  const trigrams = useMemo(() => getTrigrams(), []);
  const allHexagrams = useMemo(
    () => getAllHexagrams().map((h) => localizeHexagram(h, locale)),
    [locale],
  );

  const [upper, setUpper] = useState('111');
  const [lower, setLower] = useState('111');
  const [query, setQuery] = useState('');

  const matchedId = binaryToKingWen(`${lower}${upper}`);
  const rawMatchedHex = getHexagramById(matchedId);
  const matchedHex = rawMatchedHex ? localizeHexagram(rawMatchedHex, locale) : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allHexagrams;
    return allHexagrams.filter(
      ({ base, modern }) =>
        String(base.id) === q ||
        base.chineseName.includes(query.trim()) ||
        base.pinyin.toLowerCase().includes(q) ||
        modern.modernTitle.toLowerCase().includes(q),
    );
  }, [allHexagrams, query]);

  return (
    <div className="space-y-6 pb-4">
      <div className="space-y-1">
        <p className="type-label text-ink-2">{t.library.referenceLabel}</p>
        <h1 className="type-display">{t.library.title}</h1>
      </div>

      <Card surface="paper-2" className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="type-label text-ink-2">{t.library.trigramLookup}</span>
          {matchedHex && (
            <span className="type-label text-cinnabar">
              #{matchedHex.base.id} {matchedHex.base.chineseName} {matchedHex.base.pinyin}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="type-label text-ink-3">{t.library.upperLabel}</span>
            <select
              aria-label={t.library.upperLabel}
              value={upper}
              onChange={(e) => setUpper(e.target.value)}
              className="min-h-[44px] w-full rounded-card border border-line bg-paper px-2.5 py-2 text-base text-ink focus:border-ink focus:outline-none"
            >
              {trigrams.map((tr) => (
                <option key={tr.binary} value={tr.binary}>
                  {tr.chineseName} {tr.pinyin} (
                  {locale === 'zh' ? TRIGRAM_IMAGE_ZH[tr.binary] : tr.image})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="type-label text-ink-3">{t.library.lowerLabel}</span>
            <select
              aria-label={t.library.lowerLabel}
              value={lower}
              onChange={(e) => setLower(e.target.value)}
              className="min-h-[44px] w-full rounded-card border border-line bg-paper px-2.5 py-2 text-base text-ink focus:border-ink focus:outline-none"
            >
              {trigrams.map((tr) => (
                <option key={tr.binary} value={tr.binary}>
                  {tr.chineseName} {tr.pinyin} (
                  {locale === 'zh' ? TRIGRAM_IMAGE_ZH[tr.binary] : tr.image})
                </option>
              ))}
            </select>
          </label>
        </div>

        {matchedHex && (
          <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
            <div className="flex items-center gap-3 min-w-0">
              <HexagramGlyph
                lines={binaryToYao(matchedHex.base.binary)}
                size="sm"
                animated={false}
                showChangingDot={false}
                className="shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {matchedHex.modern.modernTitle}
                </p>
                <p className="truncate text-xs text-ink-2">
                  {t.library.overConnector(
                    matchedHex.upperTrigram.image,
                    matchedHex.lowerTrigram.image,
                  )}
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/library/${matchedHex.base.id}`)}
            >
              {t.library.openBtn}
            </Button>
          </div>
        )}
      </Card>

      <div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.library.searchPlaceholder}
          className="min-h-[44px] w-full rounded-card border border-line bg-paper-2 px-3.5 py-2.5 text-base text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {filtered.map(({ base, modern }) => (
          <Link key={base.id} to={`/library/${base.id}`} className="block">
            <Card
              surface="paper"
              className="flex h-full flex-col justify-between gap-3 p-3.5 transition-colors hover:border-ink"
            >
              <div className="flex items-start justify-between gap-2">
                <HexagramGlyph
                  lines={binaryToYao(kingWenToBinary(base.id))}
                  size="sm"
                  animated={false}
                  showChangingDot={false}
                  className="shrink-0"
                />
                <span className="type-label text-ink-3">#{base.id}</span>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="type-zh text-sm text-ink">{base.chineseName}</span>
                  <span className="text-[11px] text-ink-2">{base.pinyin}</span>
                </div>
                <p className="line-clamp-2 text-xs font-medium leading-snug text-ink">
                  {modern.modernTitle}
                </p>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <Tag>{localizeEnergyTag(modern.energyTag, locale)}</Tag>
                {modern.curated && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-cinnabar"
                    title={t.library.curatedBadge}
                  />
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
