import { describe, expect, expectTypeOf, it } from 'vitest'
import source from '../src/data/hexagrams.base.json'
import { meanings } from '../src/redbook/meanings'
import { perspectives } from '../src/redbook/perspectives'
import { readCast, readingDetails } from '../src/redbook/reading'

const example = [7, 9, 7, 8, 7, 7] as const
const topics = ['综合', '关系', '工作', '学业', '生活'] as const
const yang = ['初九', '九二', '九三', '九四', '九五', '上九']
const yin = ['初六', '六二', '六三', '六四', '六五', '上六']
const headline = /^(?=.{8,15}。$)\p{Script=Han}+，\p{Script=Han}+。$/u

// Pairing every base with every destination covers each of the 4^6 casts once,
// independently of the app's own hexagram and moving-line lookup.
function castBetween(from: string, to: string) {
  return Array.from(from, (bit, i) => {
    if (bit === to[i]) return bit === '1' ? 7 : 8
    return bit === '1' ? 9 : 6
  })
}

describe('听爻 · 本地解读', () => {
  it('只接受爻值，分主题展示同一卦的不同侧面', () => {
    expectTypeOf(readCast).parameters.toEqualTypeOf<[readonly number[]]>()
    expectTypeOf(readingDetails).parameters.toEqualTypeOf<[readonly number[]]>()
    const r = readCast(example)
    const d = readingDetails(example)
    expect(r).toMatchObject({
      name: '风天小畜',
      changed: '风火家人',
      moving: '九二动',
      advice: '进势暂缓，退有照应。',
      action: d.topics.综合.text,
    })
    expect(d.judgment).toBe('亨。密雲不雨，自我西郊。')
    expect(d.translation).toContain('西郊')
    expect(d.moving).toEqual([
      {
        position: 2,
        label: '九二',
        original: '牽復，吉。',
        text: expect.stringContaining('牵复'),
        judgment: r.advice,
      },
    ])
    expect(d.transition).toBe('')
    expect(d.outcome?.judgment).toBe('利女貞。')
    expect(d.topics.关系).toMatchObject({ suitable: '给彼此空间', text: expect.stringContaining('稍退一步') })
    expect(d.topics.工作).toMatchObject({ suitable: '收住锋芒', text: expect.stringContaining('收手') })
    expect(r.original).toContain('本卦　风天小畜（上巽下乾）')
    expect(r.original).toContain('九二（动）　牽復，吉。')
    expect(r.original).toContain('变卦　风火家人（上巽下离）')
    expect(r.original).toContain('六二　无攸遂，在中饋，貞吉。')
  })

  it('兑之姤取本卦和悦之意，变卦另述，断语不预设谈判场景', () => {
    const lines = [9, 7, 6, 7, 7, 6]
    const detail = readingDetails(lines)
    expect(readCast(lines)).toMatchObject({
      name: '兑为泽',
      changed: '天风姤',
      advice: '和气渐生，行事渐顺。',
    })
    expect(detail.outcome?.advice).toBe(meanings[44].advice + '。')
    expect(detail.topics.综合.text).not.toMatch(/谈拢|谈得拢|有来有往/)
  })

  it('静卦保留本卦总断与卦辞，没有变卦、变爻或用六', () => {
    const lines = [8, 8, 8, 8, 8, 8]
    const r = readCast(lines)
    expect(r).toMatchObject({
      name: '坤为地',
      changed: null,
      moving: '无动爻',
      advice: meanings[2].advice + '。',
      reason: meanings[2].overview,
    })
    expect(r.original).toContain('无动爻，无变卦。')
    expect(r.original).not.toContain('用六')
    expect(readingDetails(lines)).toMatchObject({
      moving: [],
      changedLines: [],
      transition: '',
      outcome: null,
      topics: perspectives[2],
    })
  })

  it('进退随所取的爻变，建议和正文一起调整', () => {
    const early = readingDetails([9, 7, 7, 7, 7, 7])
    const high = readingDetails([7, 7, 7, 7, 7, 9])
    expect(early.topics.综合.suitable).toBe('蓄势待时')
    expect(high.topics.综合.suitable).toBe('知止而退')
    for (const t of topics) {
      expect(high.topics[t].text).not.toBe(early.topics[t].text)
      expect(high.topics[t].text).not.toBe(perspectives[1][t].text)
    }
    expect(readingDetails([7, 9, 7, 7, 7, 7]).topics).toEqual(perspectives[1])
  })

  it('二动取较高的动爻，三动看本卦，四动取变卦较低的静爻，五动取变卦唯一静爻', () => {
    expect(readCast([9, 9, 7, 7, 7, 7]).reason).toContain('乾九二')
    expect(readCast([9, 9, 9, 7, 7, 7]).reason).toBe(meanings[1].overview)
    const four = [9, 9, 7, 7, 9, 9]
    const d = readingDetails(four)
    expect(d.moving.map((m) => m.label)).toEqual(['初九', '九二', '九五', '上九'])
    expect(d.transition).toContain('变卦小过九三')
    expect(d.topics).toEqual(perspectives[62])
    expect(readCast(four).advice).toBe(meanings[62].lines[2][0] + '。')
    const five = [9, 9, 9, 9, 7, 9]
    expect(readingDetails(five).transition).toContain('变卦比九五')
  })

  it.each([
    [9, '用九', '見羣龍無首，吉。', '与人同行'],
    [6, '用六', '利永貞。', '守正持稳'],
  ] as const)('六爻全为 %i 时用专辞，不能增添第七爻', (value, label, original, suitable) => {
    const lines = Array(6).fill(value)
    const r = readCast(lines)
    const d = readingDetails(lines)
    expect(r.original).toContain(label + '　' + original)
    expect(r.reason).toContain(label)
    expect(d.transition).toBe(r.reason)
    expect(d.moving).toHaveLength(6)
    expect(d.topics.综合.suitable).toBe(suitable)
  })

  it('其余六动取变卦总断，无额外过渡文案', () => {
    const lines = [6, 9, 6, 9, 6, 9]
    expect(readCast(lines)).toMatchObject({
      name: '火水未济',
      changed: '水火既济',
      moving: '初六、九二、六三、九四、六五、上九动',
      reason: meanings[63].overview,
      advice: meanings[63].advice + '。',
    })
    expect(readingDetails(lines)).toMatchObject({ transition: '', topics: perspectives[63] })
  })

  it('拒绝缺爻、多爻、稀疏数组与非法爻值', () => {
    for (const lines of [
      [],
      new Array(6),
      [7, 7, 7, 7, 7, 7, 7],
      [7, 7, 8, 9, 6, NaN],
      [7, 7, 8, 9, 6, 10],
    ]) {
      expect(() => readCast(lines)).toThrow(RangeError)
      expect(() => readingDetails(lines)).toThrow(RangeError)
    }
  })
})

describe('听爻 · 六十四卦与三百八十四爻', () => {
  it('总解、卦象、卦辞白话分层，五个主题各有独立解读与不带宜字的短语', () => {
    const names = new Set<string>()
    const overviews = new Set<string>()
    const texts = new Set<string>()
    const glosses = new Set<string>()
    for (const hex of source) {
      const lines = castBetween(hex.binary, hex.binary)
      const r = readCast(lines)
      const d = readingDetails(lines)
      names.add(r.name)
      overviews.add(d.overview)
      expect(d.judgment).toBe(hex.judgment.zh)
      expect(new Set([d.overview, d.image, d.translation, d.judgment]).size).toBe(4)
      expect(d.overview.length).toBeGreaterThanOrEqual(32)
      expect(d.image).toMatch(/^.{12,}。$/)
      expect(d.translation).toMatch(/^.{12,}。$/)
      expect(Object.keys(d.topics).sort()).toEqual([...topics].sort())
      expect(d.topics).toEqual(perspectives[hex.id])
      for (const { suitable, text } of Object.values(d.topics)) {
        expect(suitable).toMatch(/^(?!宜)[\p{Script=Han}]{2,8}$/u)
        expect(text).toMatch(/^.{23,}。$/)
        expect(text).not.toMatch(/简历|发消息|交稿|通勤|刷题|租房|[a-zA-Z？]/)
        texts.add(text)
      }
      for (const [advice, gloss] of meanings[hex.id].lines) {
        expect(advice + '。').toMatch(headline)
        expect(gloss).toMatch(/^.{17,}。$/)
        expect(gloss).not.toContain(advice)
        glosses.add(gloss)
      }
    }
    expect(names.size).toBe(64)
    expect(overviews.size).toBe(64)
    expect(texts.size).toBe(320)
    expect(glosses.size).toBe(384)
  })

  it('遍历 4096 种爻值，逐项核对本卦动爻、原文、变卦、取断与过渡', () => {
    const turns = {
      进: '把握转机',
      守: '守正持稳',
      待: '蓄势待时',
      退: '知止而退',
      慎: '慎行避险',
      合: '与人同行',
      修: '及时补偏',
    }
    for (const from of source) {
      const base = meanings[from.id]
      for (const to of source) {
        const lines = castBetween(from.binary, to.binary)
        const r = readCast(lines)
        const d = readingDetails(lines)
        const expected = from.lines.filter(
          ({ position }) => from.binary[position - 1] !== to.binary[position - 1],
        )
        const count = expected.length
        const changed = meanings[to.id]
        const special = count === 6 && (from.id === 1 || from.id === 2)
        const context = from.id + ' → ' + to.id
        expect(d.overview, context).toBe(base.overview)
        expect(d.image, context).toBe(base.image)
        expect(d.judgment, context).toBe(from.judgment.zh)
        expect(d.translation, context).toBe(base.translation)
        expect(d.moving, context).toEqual(
          expected.map(({ position, zh }) => {
            const i = position - 1
            const [advice, text] = base.lines[i]
            return {
              position,
              label: (lines[i] === 9 ? yang : yin)[i],
              original: zh,
              text,
              judgment: advice + '。',
            }
          }),
        )
        expect(r.moving, context).toBe(count ? d.moving.map((x) => x.label).join('、') + '动' : '无动爻')
        expect((r.original.match(/（动）/g) ?? []).length, context).toBe(count)
        expect(/用九　|用六　/.test(r.original), context).toBe(special)
        const [first, second] = r.original.split('\n\n')
        for (const [hex, passage] of [
          [from, first],
          [to, second],
        ] as const) {
          expect(passage, context).toContain('卦辞　' + hex.judgment.zh)
          expect(passage, context).toContain('象辞　' + hex.image.zh)
          const rows = hex.lines.map(({ position, zh }) => {
            const i = position - 1
            const label = (hex.binary[i] === '1' ? yang : yin)[i]
            const mark = hex === from && from.binary[i] !== to.binary[i] ? '（动）' : ''
            return label + mark + '　' + zh
          })
          expect(passage.split('\n').slice(3, 9), context).toEqual(rows)
          if (!count) break
        }
        expect(d.changedLines, context).toEqual(
          count ? [...to.binary].map((bit) => ({ value: bit === '1' ? 7 : 8 })) : [],
        )
        expect(d.outcome, context).toEqual(
          count
            ? {
                judgment: to.judgment.zh,
                translation: changed.translation,
                image: changed.image,
                advice: changed.advice + '。',
              }
            : null,
        )
        expect(d.transition, context).toBe(count === 4 || count === 5 || special ? r.reason : '')
        expect(r.advice, context).toMatch(headline)
        expect(d.advice, context).toBe(r.advice)
        expect(r.action, context).toBe(d.topics.综合.text)
        if (special) continue
        const focus = count < 4 ? from : to
        const index =
          count === 1 || count === 2
            ? expected[count - 1].position - 1
            : count === 4 || count === 5
              ? lines.findIndex((n) => n === 7 || n === 8)
              : -1
        const meaning = meanings[focus.id]
        const row = meaning.lines[index]
        expect(r.advice, context).toBe((row ? row[0] : meaning.advice) + '。')
        expect(r.reason, context).toContain(row ? row[1] : meaning.overview)
        if (!row || row[2] === '常') {
          expect(d.topics, context).toEqual(perspectives[focus.id])
        } else {
          expect(d.topics.综合.suitable, context).toBe(turns[row[2]])
          for (const t of topics) {
            expect(d.topics[t].text, context).not.toBe(perspectives[focus.id][t].text)
            expect(d.topics[t].text.length, context).toBeGreaterThanOrEqual(20)
            expect(d.topics[t].suitable, context).toMatch(/^(?!宜)[\p{Script=Han}]{2,8}$/u)
          }
        }
      }
    }
  })
})
