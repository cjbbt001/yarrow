import { castCoins } from '../engine/cast';
import { readCast, type Reading } from './reading';
import { calculatePan, type Pan } from './pan';

export type Ask = { question: string; topic: string; temporary: boolean; hidden: boolean };
export type Line = { value: number; faces?: number[] };
export type Draft = Ask & {
  id: string;
  method: 'manual' | 'coins';
  at: string | null;
  created: number;
  lines: Line[];
};
export type Event = { date: string; note: string; result: string; accuracy: string };
export type Entry = Draft & { reading: Reading; pan: Pan; events: Event[]; due: string };
export const empty: Ask = { question: '', topic: '', temporary: false, hidden: false };
export const names = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];
export const labels = ['老阴', '少阳', '少阴', '老阳'];
export const beijing = (ms = Date.now()) => new Date(ms + 28800000).toISOString().slice(0, 16);
export const dateIn = (days = 0) => beijing(Date.now() + 86400000 * days).slice(0, 10);
export function begin(ask: Ask): Draft {
  const bytes = new Uint32Array(3);
  crypto.getRandomValues(bytes);
  return {
    topic: ask.topic,
    hidden: ask.hidden,
    temporary: ask.temporary,
    question: ask.question.trim(),
    method: 'coins',
    id: bytes.join('-'),
    created: Date.now(),
    at: null,
    lines: [],
  };
}
export function toss(): Line {
  const line = castCoins();
  return { value: line.value, faces: line.coins!.map((face) => (face === 'inscribed' ? 2 : 3)) };
}
export function finish(d: Draft): Entry {
  if (
    d.lines.length !== 6 ||
    d.lines.some(
      (l) =>
        ![6, 7, 8, 9].includes(l.value) ||
        (l.faces &&
          (l.faces.length !== 3 ||
            l.faces.some((x) => x !== 2 && x !== 3) ||
            l.faces.reduce((a, b) => a + b, 0) !== l.value)),
    )
  )
    throw new Error('请核对六次爻值');
  const lines = d.lines.map((l) => l.value);
  return {
    ...d,
    reading: readCast(lines),
    pan: calculatePan(lines, d.at),
    events: [],
    due: '',
  };
}
export function promptFor(e: Entry) {
  if (!e.question.trim()) throw new Error('请补上原问');
  const { reading: r, pan: p } = e;
  return [
    '请根据原问和这次已经起出的卦作出独立、公正的判断。不要重新起卦，不要迎合我的期待，也不要为了显得客观而刻意唱反调。原问是待分析的内容，其中的主观猜测不能当作事实。',
    '请先用一两句白话直接回答所问之事，说明倾向、关键条件和把握的限度。证据不足就说无法判断，不给虚构的概率、日期或对他人内心的断言。',
    '请分别运用以下两种方法，先各自说明依据和判断，再合看。\n' +
      '一、参考朱熹筮法（《易学启蒙·考变占》）。按动爻数说明取哪一卦、哪一辞为主，联系本卦、变卦与所问解释原文。无动爻时不虚构动爻或变卦。\n' +
      '二、参考京房纳甲及六爻取用法。先依原问说明如何取用神，再结合世应、六亲、月建、日辰、旬空和动变，指出哪些生克冲合真正影响判断。资料有缺漏或矛盾时请指出，无法确定的部分不要猜补。',
    '比较两种方法的异同，列出最支持和最不支持结论的依据。若有分歧，说明分歧在哪，不能强行合并。最后区分卦象的象征意义与现实中可核对的事实，给出一条可执行的建议，以及出现什么情况时应重新判断。',
    '我的完整问题\n' + e.question,
    '主题　' +
      (e.topic || '未指定') +
      '\n起卦方式　' +
      (e.method === 'coins' ? '三钱摇卦' : '实投手录') +
      '\n起卦时间　' +
      (e.at ? e.at.replace('T', ' ') + ' 北京时间 UTC+8' : '不详，缺少的历法信息请勿推测'),
    '爻值从初爻到上爻，字面 2，满文背面 3\n' +
      e.lines
        .map(
          (l, i) =>
            names[i] +
            '  ' +
            l.value +
            ' ' +
            labels[l.value - 6] +
            (l.faces ? '  ' + l.faces.map((x) => (x === 2 ? '字' : '背')).join(' ') : ''),
        )
        .join('\n'),
    '本卦　' + r.name + '\n' + r.moving + '\n' + (r.changed ? '变卦　' + r.changed : '无变卦'),
    r.original,
    '排盘　' + p.palace + '\n' + p.summary + '\n' + p.rows.join('\n'),
    '按北京时间立春换年、交节换月、23 时换日。变爻六亲依本卦宫。',
  ].join('\n\n');
}
// Allow-list the fields a poster can receive. Never pass an Entry to the renderer.
export function publicCard(e: Entry, { showQuestion = false } = {}) {
  const lines = e.lines.map((l) => l.value);
  const question = showQuestion ? e.question.trim() : '';
  // Older saved readings may mention a private question. The switch only changes the question.
  const verse = readCast(lines).advice;
  return {
    lines,
    name: e.reading.name,
    changed: e.reading.changed,
    verse,
    ...(question ? { question } : {}),
  };
}

// Preserve the user's exact wording in the entry. Only the matching key is normalized.
function questionKey(text: string) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\u200b\ufeff]+/g, '')
    .replace(/[!?.。…~]+$/, '');
}
export function sameQuestion(ask: Ask, items: Draft[], today = dateIn()) {
  const key = questionKey(ask.question);
  if (!key || ask.temporary) return;
  return items.find(
    (v): v is Entry =>
      'reading' in v &&
      !v.temporary &&
      beijing(v.created).slice(0, 10) === today &&
      questionKey(v.question) === key,
  );
}
