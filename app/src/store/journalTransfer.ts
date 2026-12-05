import type { CoinFace, DivinationRecord, LineCast, Scenario, YaoValue } from '../types';

export interface JournalExportPayload {
  app: 'yarrow';
  schemaVersion: 1;
  exportedAt: string;
  journal: DivinationRecord[];
}

export type JournalImportParseResult =
  | { ok: true; records: DivinationRecord[] }
  | { ok: false; error: 'invalid_json' | 'invalid_schema' };

const VALID_METHODS = new Set(['coins', 'yarrow', 'manual']);
const VALID_CATEGORIES = new Set<NonNullable<Scenario['category']>>([
  'study_ai',
  'career',
  'relationship',
  'inner_calm',
]);
const VALID_YAO = new Set<YaoValue>([6, 7, 8, 9]);
const VALID_COIN_FACES = new Set<CoinFace>(['inscribed', 'reverse']);
const VALID_ECHO_STATUS = new Set(['pending', 'due', 'done']);

function isValidIsoDate(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && !Number.isNaN(Date.parse(value));
}

function isValidLineCast(raw: unknown): raw is LineCast {
  if (!raw || typeof raw !== 'object') return false;
  const item = raw as Record<string, unknown>;
  if (!VALID_YAO.has(item.value as YaoValue)) return false;
  if (item.coins !== undefined) {
    if (!Array.isArray(item.coins) || item.coins.length !== 3) return false;
    if (!item.coins.every((c) => VALID_COIN_FACES.has(c as CoinFace))) return false;
  }
  return true;
}

function isValidRecord(raw: unknown): raw is DivinationRecord {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;

  if (typeof r.id !== 'string' || r.id.trim().length === 0) return false;
  if (!isValidIsoDate(r.createdAt)) return false;
  if (r.updatedAt !== undefined && !isValidIsoDate(r.updatedAt)) return false;
  if (!VALID_METHODS.has(String(r.method))) return false;
  if (
    r.category !== undefined &&
    !VALID_CATEGORIES.has(r.category as NonNullable<Scenario['category']>)
  ) {
    return false;
  }
  if (typeof r.question !== 'string') return false;
  if (!Array.isArray(r.lines) || r.lines.length !== 6 || !r.lines.every(isValidLineCast)) {
    return false;
  }
  if (
    typeof r.primaryHexagramId !== 'number' ||
    !Number.isInteger(r.primaryHexagramId) ||
    r.primaryHexagramId < 1 ||
    r.primaryHexagramId > 64
  ) {
    return false;
  }
  if (
    !Array.isArray(r.changingLines) ||
    !r.changingLines.every(
      (n) => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 6,
    )
  ) {
    return false;
  }
  if (
    r.relatingHexagramId !== undefined &&
    (typeof r.relatingHexagramId !== 'number' ||
      !Number.isInteger(r.relatingHexagramId) ||
      r.relatingHexagramId < 1 ||
      r.relatingHexagramId > 64)
  ) {
    return false;
  }
  if (r.echo !== undefined) {
    if (!r.echo || typeof r.echo !== 'object') return false;
    const echo = r.echo as Record<string, unknown>;
    if (!isValidIsoDate(echo.remindAt)) return false;
    if (!VALID_ECHO_STATUS.has(String(echo.status))) return false;
    if (echo.decision !== undefined && typeof echo.decision !== 'string') return false;
    if (echo.outcome !== undefined && typeof echo.outcome !== 'string') return false;
  }
  return true;
}

export function serializeJournalExport(
  journal: DivinationRecord[],
  now = new Date(),
): string {
  const payload: JournalExportPayload = {
    app: 'yarrow',
    schemaVersion: 1,
    exportedAt: now.toISOString(),
    journal,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseJournalImport(raw: string): JournalImportParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'invalid_json' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'invalid_schema' };
  }

  const root = parsed as Record<string, unknown>;
  if (
    root.app !== 'yarrow' ||
    root.schemaVersion !== 1 ||
    !Array.isArray(root.journal) ||
    !root.journal.every(isValidRecord)
  ) {
    return { ok: false, error: 'invalid_schema' };
  }

  return { ok: true, records: root.journal };
}

function recordFreshnessMs(record: DivinationRecord): number {
  return Date.parse(record.updatedAt ?? record.createdAt) || 0;
}

function hasCompletedEcho(record: DivinationRecord): boolean {
  return Boolean(
    record.echo &&
      (record.echo.status === 'done' || (record.echo.decision && record.echo.outcome)),
  );
}

export function mergeJournalRecords(
  existing: DivinationRecord[],
  incoming: DivinationRecord[],
): {
  merged: DivinationRecord[];
  added: number;
  updated: number;
  kept: number;
} {
  const byId = new Map<string, DivinationRecord>();
  for (const rec of existing) {
    byId.set(rec.id, rec);
  }

  let added = 0;
  let updated = 0;
  let kept = 0;

  for (const candidate of incoming) {
    const current = byId.get(candidate.id);
    if (!current) {
      byId.set(candidate.id, candidate);
      added += 1;
      continue;
    }

    const currTs = recordFreshnessMs(current);
    const nextTs = recordFreshnessMs(candidate);
    const takeIncoming =
      nextTs > currTs ||
      (nextTs === currTs && hasCompletedEcho(candidate) && !hasCompletedEcho(current));

    if (takeIncoming) {
      byId.set(candidate.id, candidate);
      updated += 1;
    } else {
      kept += 1;
    }
  }

  const merged = Array.from(byId.values()).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );

  return { merged, added, updated, kept };
}
