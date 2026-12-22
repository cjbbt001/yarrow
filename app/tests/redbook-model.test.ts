import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  begin,
  sameQuestion,
  empty,
  finish,
  promptFor,
  publicCard,
  toss,
  type Draft,
} from '../src/redbook/model';
import { client, connect, restore, store } from '../src/redbook/platform';

function manual(values = [7, 9, 7, 8, 7, 7]): Draft {
  return {
    ...empty,
    id: 'test',
    created: 42,
    method: 'manual',
    at: '2026-12-18T09:15',
    question: '上次发的方案还没回复。\n这周要再问一次吗？',
    lines: values.map((value) => ({ value })),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('听爻 · 兼容历史手录和提示词', () => {
  it('字面为 2、背面为 3，同一组钱和手录爻值排盘一致', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.9).mockReturnValueOnce(0.2).mockReturnValueOnce(0.1);
    const first = toss();
    expect(first).toEqual({ value: 7, faces: [3, 2, 2] });
    const draft = manual();
    const byValue = finish(draft);
    const byFace = finish({ ...draft, lines: [first, ...draft.lines.slice(1)] });
    expect(byFace.pan).toEqual(byValue.pan);
    expect(promptFor(byFace)).toContain('背 字 字');
    expect(promptFor(byValue)).not.toMatch(/[字背] [字背] [字背]/);
    expect(byValue.lines.every((line) => !line.faces)).toBe(true);
  });

  it('拒绝不完整的六投、错配的爻值和伪造的币面', () => {
    const draft = manual();
    expect(() => finish({ ...draft, lines: draft.lines.slice(1) })).toThrow();
    for (const faces of [
      [2, 2, 2],
      [3, 4],
      [1, 3, 3],
    ]) {
      expect(() =>
        finish({ ...draft, lines: [{ value: 7, faces }, ...draft.lines.slice(1)] }),
      ).toThrow();
    }
  });

  it('默念可成卦，补全问题后隐藏模式也能带出完整原问、动爻原文和排盘', () => {
    const entry = finish({ ...manual([9, 9, 7, 7, 7, 7]), hidden: true, question: '  ' });
    expect(() => promptFor(entry)).toThrow(/原问/);
    const question = manual().question;
    const text = promptFor({ ...entry, question });
    for (const part of [
      question,
      '实投手录',
      '2026-12-18 09:15',
      'UTC+8',
      '初九',
      '九二',
      entry.reading.original,
      entry.pan.palace,
      entry.pan.summary,
      ...entry.pan.rows,
    ]) {
      expect(text).toContain(part);
    }
    for (const key of [
      '朱熹筮法',
      '京房纳甲',
      '不要迎合',
      '无法判断',
      '最不支持',
      '不要重新起卦',
      '用神',
    ])
      expect(text).toContain(key);
    expect(text).toMatch(/天山[遁遯]/);
    expect(text).toMatch(/[潛潜][龙龍]勿用/);
    expect(text).toMatch(/[見见][龙龍]在田/);
  });

  it('静卦与未知时间明确标缺，不用补录时刻代填', () => {
    const entry = finish({ ...manual([7, 7, 7, 7, 7, 7]), at: null });
    const text = promptFor(entry);
    expect(text).toContain('无动爻');
    expect(text).toContain('无变卦');
    expect(text).toContain('不详');
    expect(text).not.toContain('动化');
  });

  it('公开卦笺只取通用卦意，不带原问、私人解读或回响', () => {
    const entry = finish({ ...manual(), topic: '工作' });
    entry.reading.advice = '私人建议';
    entry.events.push({ date: '2026-12-19', note: '私人进展', result: '结果', accuracy: '准' });
    entry.due = '2026-12-30';
    const neutral = finish({ ...manual(), question: '' });
    expect(publicCard(entry)).toEqual({
      name: neutral.reading.name,
      lines: [7, 9, 7, 8, 7, 7],
      verse: neutral.reading.advice,
      changed: neutral.reading.changed,
    });
  });
});

describe('听爻 · 卦笺隐私', () => {
  it('开关只影响原问，断语始终取自卦象', () => {
    const e = finish({ ...manual(), topic: '关系', question: '今天再发一条消息吗？', hidden: true });
    e.reading.advice = '只在显示原问时分享的断语';
    e.events.push({ date: '2026-01-01', note: '私密进展', result: '已回', accuracy: '准' });
    const generic = finish({ ...manual(), topic: '', question: '' }).reading.advice;
    for (const showQuestion of [true, false]) {
      const out = publicCard(e, { showQuestion });
      expect(out.question).toBe(showQuestion ? e.question : undefined);
      expect(out.verse).toBe(generic);
      expect(out.verse.trim()).not.toBe('');
      expect(JSON.stringify(out)).not.toMatch(/私密进展|已回|accuracy|events|pan|hidden|topic/);
    }
    expect(publicCard(e)).not.toHaveProperty('question');
    expect(publicCard({ ...e, question: '   ' }, { showQuestion: true })).toEqual(publicCard(e));
  });

  it('历史断语为空时，显示原问仍会带上通用断语', () => {
    const e = finish(manual());
    e.reading.advice = '  ';
    const card = publicCard(e, { showQuestion: true });
    expect(card.question).toBe(e.question);
    expect(card.verse).toBe(publicCard(e).verse);
    expect(card.verse.trim()).not.toBe('');
  });
});

describe('听爻 · 同日重问', () => {
  const completed = finish({
    ...manual(),
    question: '周五要去Ｂ公司吗？',
    created: Date.parse('2026-12-17T16:01:00Z'),
  });
  const ask = { ...empty, question: ' 周五 要去 b 公司吗...  ' };
  it('按北京时间比较，忽略全半角、大小写、空格和结尾标点，保留原问', () => {
    expect(sameQuestion(ask, [completed], '2026-12-18')).toBe(completed);
    expect(sameQuestion(ask, [completed], '2026-12-17')).toBeUndefined();
    expect(
      sameQuestion({ ...ask, question: '周六要去Ｂ公司吗？' }, [completed], '2026-12-18'),
    ).toBeUndefined();
    expect(completed.question).toBe('周五要去Ｂ公司吗？');
  });
  it('跳过空问题、临时起卦和未完成的草稿', () => {
    const day = '2026-12-18';
    expect(
      sameQuestion({ ...ask, question: ' ？' }, [{ ...completed, question: '' }], day),
    ).toBeUndefined();
    expect(sameQuestion({ ...ask, temporary: true }, [completed], day)).toBeUndefined();
    expect(sameQuestion(ask, [{ ...completed, temporary: true }], day)).toBeUndefined();
    expect(
      sameQuestion(
        ask,
        [{ ...manual(), question: ask.question, created: completed.created, lines: [] }],
        day,
      ),
    ).toBeUndefined();
  });
  it('从历史手录再次起卦时新建三钱记录，不带出旧 ID、回响或排盘', () => {
    const fresh = begin(completed);
    expect(fresh.method).toBe('coins');
    expect(fresh.question).toBe(completed.question);
    expect(fresh.id).not.toBe(completed.id);
    expect(fresh.lines).toEqual([]);
    expect(fresh).not.toHaveProperty('events');
    expect(fresh).not.toHaveProperty('pan');
  });
});

function mockClient(buildVersion: unknown) {
  const miniTool = {
    getStorageInfo: vi.fn(),
    getStorage: vi.fn(),
    setStorage: vi.fn(),
    removeStorage: vi.fn(),
  };
  const localStorage = { setItem: vi.fn(), removeItem: vi.fn() };
  vi.stubGlobal('window', {
    localStorage,
    xhs: { launchOptions: { miniToolEnv: { buildVersion } }, miniTool },
  });
  return { miniTool, localStorage };
}

describe('听爻 · 小工具本机存储', () => {
  it('临时起卦不写不删，也不恢复误存的临时记录', async () => {
    const { miniTool, localStorage } = mockClient(9460000);
    const draft = { ...manual(), temporary: true };
    await connect();
    await store(draft);
    await store(finish(draft));
    await store(draft, true);
    expect(miniTool.setStorage).not.toHaveBeenCalled();
    expect(miniTool.removeStorage).not.toHaveBeenCalled();
    expect(localStorage.setItem).not.toHaveBeenCalled();
    expect(localStorage.removeItem).not.toHaveBeenCalled();
    miniTool.getStorageInfo.mockResolvedValue({ errMsg: 'getStorageInfo:ok', keys: ['ty1-test'] });
    miniTool.getStorage.mockResolvedValue({ errMsg: 'getStorage:ok', data: JSON.stringify(draft) });
    expect(await restore()).toEqual([]);
  });

  it('版本无效或过低时不复用之前的权限，不回退网页存储', async () => {
    mockClient(9460000);
    await connect();
    for (const version of [undefined, NaN, '9460', '09460000', '9460000x', 1e21]) {
      expect(client(version)).toBe(0);
    }
    for (const version of ['9.46.0', 9459999]) {
      const { miniTool, localStorage } = mockClient(version);
      await connect();
      await expect(store(manual())).rejects.toThrow(/不支持/);
      expect(miniTool.setStorage).not.toHaveBeenCalled();
      expect(localStorage.setItem).not.toHaveBeenCalled();
    }
  });

  it('写入失败保留原记录，重试只更新同一个键', async () => {
    const { miniTool, localStorage } = mockClient('9460000');
    const entry = finish(manual());
    const request = { key: 'ty1-test', data: JSON.stringify(entry) };
    await connect();
    miniTool.setStorage
      .mockResolvedValueOnce({ errMsg: 'setStorage:fail' })
      .mockRejectedValueOnce(new Error('容量不足'))
      .mockResolvedValueOnce({ errMsg: 'setStorage:ok' });
    await expect(store(entry)).rejects.toThrow();
    await expect(store(entry)).rejects.toThrow('容量不足');
    await store(entry);
    expect(miniTool.setStorage.mock.calls).toEqual([[request], [request], [request]]);
    expect(localStorage.setItem).not.toHaveBeenCalled();
  });
});
