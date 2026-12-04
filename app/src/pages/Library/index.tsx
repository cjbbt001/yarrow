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
import type { YaoValue } from '../../types';

function binaryToYao(binary: string): YaoValue[] {
  return binary.split('').map((b) => (b === '1' ? 7 : 8) as YaoValue);
}

export function LibraryPage() {
  const navigate = useNavigate();
  const trigrams = useMemo(() => getTrigrams(), []);
  const allHexagrams = useMemo(() => getAllHexagrams(), []);

  const [upper, setUpper] = useState('111');
  const [lower, setLower] = useState('111');
  const [query, setQuery] = useState('');

  const matchedId = binaryToKingWen(`${lower}${upper}`);
  const matchedHex = getHexagramById(matchedId);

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
        <p className="type-label text-ink-2">Reference</p>
        <h1 className="type-display">64 Hexagrams</h1>
      </div>

      {/* Upper & Lower Trigram Lookup */}
      <Card surface="paper-2" className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="type-label text-ink-2">Trigram Lookup</span>
          {matchedHex && (
            <span className="type-label text-cinnabar">
              #{matchedHex.base.id} {matchedHex.base.chineseName} {matchedHex.base.pinyin}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="type-label text-ink-3">Upper (Above)</span>
            <select
              aria-label="Upper trigram"
              value={upper}
              onChange={(e) => setUpper(e.target.value)}
              className="w-full border border-line bg-paper px-2.5 py-2 text-xs text-ink focus:border-ink focus:outline-none rounded-card"
            >
              {trigrams.map((t) => (
                <option key={t.binary} value={t.binary}>
                  {t.chineseName} {t.pinyin} ({t.image})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="type-label text-ink-3">Lower (Below)</span>
            <select
              aria-label="Lower trigram"
              value={lower}
              onChange={(e) => setLower(e.target.value)}
              className="w-full border border-line bg-paper px-2.5 py-2 text-xs text-ink focus:border-ink focus:outline-none rounded-card"
            >
              {trigrams.map((t) => (
                <option key={t.binary} value={t.binary}>
                  {t.chineseName} {t.pinyin} ({t.image})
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
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {matchedHex.modern.modernTitle}
                </p>
                <p className="truncate text-xs text-ink-2">
                  {matchedHex.upperTrigram.image} over {matchedHex.lowerTrigram.image}
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/library/${matchedHex.base.id}`)}
            >
              Open
            </Button>
          </div>
        )}
      </Card>

      {/* Search */}
      <div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by #number, pinyin, title, or 卦名..."
          className="w-full border border-line bg-paper-2 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none rounded-card"
        />
      </div>

      {/* 64 Hexagram Grid */}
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
                <Tag>{modern.energyTag}</Tag>
                {modern.curated && (
                  <span className="h-1.5 w-1.5 rounded-full bg-cinnabar" title="Curated" />
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
