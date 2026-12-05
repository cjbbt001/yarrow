import type { DivinationRecord } from '../types';

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function groupJournalByDate(
  journal: DivinationRecord[],
): Map<string, DivinationRecord[]> {
  const grouped = new Map<string, DivinationRecord[]>();
  for (const record of journal) {
    const parsed = new Date(record.createdAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = toLocalDateKey(parsed);
    const list = grouped.get(key) ?? [];
    list.push(record);
    grouped.set(key, list);
  }
  for (const [, list] of grouped) {
    list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
  }
  return grouped;
}
