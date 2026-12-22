import { perspectives, type Topic, type Perspective, type Perspectives } from './perspectives'
import source from '../data/hexagrams.base.json'
import { buildHexagram } from '../engine/cast'
import type { YaoValue } from '../types'
import { meanings, type Turn } from './meanings'

export type Reading = {
  name: string
  changed: string | null
  moving: string
  advice: string
  reason: string
  action: string
  original: string
}

// Classical text follows the app's traditional-character edition. See src/data/SOURCES.md.
// Use simple names for the interface and keep the classical text unchanged.
const trigrams: Record<string, [name: string, image: string]> = {
  '111': ['乾', '天'],
  '000': ['坤', '地'],
  '010': ['坎', '水'],
  '101': ['离', '火'],
  '100': ['震', '雷'],
  '001': ['艮', '山'],
  '011': ['巽', '风'],
  '110': ['兑', '泽'],
}

function hexagram(id: number) {
  const entry = source.find((h) => h.id === id)!
  const [upper, sky] = trigrams[entry.upperTrigram]
  const [lower, earth] = trigrams[entry.lowerTrigram]
  const { title } = meanings[id]
  const name = upper === lower ? `${upper}为${sky}` : sky + earth + title
  const labels = entry.lines.map(({ position }) => {
    const value = entry.binary[position - 1] === '1' ? '九' : '六'
    if (position === 1) return '初' + value
    if (position === 6) return '上' + value
    return value + '一二三四五六'[position - 1]
  })
  return { ...meanings[id], entry, upper, lower, name, labels, topics: perspectives[id] }
}

type Hex = ReturnType<typeof hexagram>

// The base corpus has exactly six lines per hexagram. These two readings are
// additional passages for pure Qian / Kun, never a seventh line.
// https://zh.wikisource.org/wiki/周易/乾  https://zh.wikisource.org/wiki/周易/坤
function allMoving(id: number) {
  if (id === 1) return { label: '用九', text: '見羣龍無首，吉。', advice: '各有所长，合力则吉', turn: '合' as const }
  if (id === 2) return { label: '用六', text: '利永貞。', advice: '时势虽变，所守如一则吉', turn: '守' as const }
}

function passage(hex: Hex, moving?: number[]): string {
  const { entry, name, upper, lower, labels } = hex
  const extra = moving?.length === 6 && allMoving(entry.id)
  return [
    `${moving ? '本卦' : '变卦'}　${name}（上${upper}下${lower}）`,
    `卦辞　${entry.judgment.zh}`,
    `象辞　${entry.image.zh}`,
    ...entry.lines.map(
      ({ position, zh }) => `${labels[position - 1]}${moving?.includes(position) ? '（动）' : ''}　${zh}`,
    ),
    ...(extra ? [`${extra.label}　${extra.text}`] : []),
  ].join('\n')
}

function resolveCast(lines: readonly number[]) {
  const values = Array.from(lines)
  if (values.length !== 6 || !values.every((v): v is YaoValue => v === 6 || v === 7 || v === 8 || v === 9)) {
    throw new RangeError('请从初爻到上爻录入六个爻值，每爻只能是 6、7、8 或 9。')
  }
  const { primaryId, relatingId, changingLines } = buildHexagram(values)
  const primary = hexagram(primaryId)
  const changed = relatingId ? hexagram(relatingId) : null
  return { primary, changed, changingLines }
}

// Only the cast determines the reading. A topic selects a view of the same
// reading. The user's words never enter the selection or the displayed advice.
type Judgment = { advice: string; reason: string; turn: Turn; hex: Hex; reference?: string }

function focus(primary: Hex, changed: Hex | null, positions: number[]): Judgment {
  if (positions.length === 6) {
    const extra = allMoving(primary.entry.id)
    if (extra) {
      const reason = extra.label === '用九'
        ? '乾卦用九，群龙俱现而无一争先。各自都能尽其所长，合在一起更吉。'
        : '坤卦用六，柔顺之中能长守正道。时势虽变，所守不失，仍然有利。'
      return { hex: primary, advice: extra.advice, turn: extra.turn, reason, reference: extra.label }
    }
  }
  const relating = changed && positions.length >= 4
  const hex = relating ? changed : primary
  if (!changed || positions.length === 3 || positions.length === 6) {
    return { hex, advice: hex.advice, reason: hex.overview, turn: '常' }
  }
  // Of one or two changing lines read the higher. With four or five
  // changes read the lower unchanged line of the resulting hexagram.
  const index = relating
    ? hex.labels.findIndex((_, i) => !positions.includes(i + 1))
    : positions[positions.length - 1] - 1
  const [advice, gloss, turn] = hex.lines[index]
  const reference = (relating ? '变卦' : '') + hex.title + hex.labels[index]
  return { hex, advice, turn, reference, reason: reference + '，' + gloss }
}

// If a line reverses the broader trend, its caution must apply to both
// the short recommendation and the paragraph immediately below it.
const turns: Record<Exclude<Turn, '常'>, Record<Topic, [string, string]>> = {
  进: {
    综合: ['把握转机', '原先的限制已有松动。最有利的进展，往往从眼前已经走得通的地方开始。'],
    关系: ['主动示好', '心意有了相通的机会。坦诚表达容易带来靠近，也给彼此一个回应的余地。'],
    工作: ['主动争取', '眼下有施展的余地。把已经积累的本领用出来，争取到的机会才有望变成实际收获。'],
    学业: ['乘势精进', '先前零散的积累渐能相通。趁思路清楚时往深处多走一步，容易有所领悟。'],
    生活: ['顺势而动', '有利的变化刚露出头，顺着已有的条件向前，日子也容易打开新局面。'],
  },
  守: {
    综合: ['守正持稳', '眼下的好处在于已有所立。守得住原来的长处，外面的变化便不容易动摇根基。'],
    关系: ['守信相待', '长久的信任，靠的是前后如一。此刻能安下心来的关系，更经得起往后的变化。'],
    工作: ['巩固所得', '已有的成果值得守住。眼下求稳的好处，在于能把一时的进展变成长久的积累。'],
    学业: ['夯实根基', '已懂的道理能否融会贯通，比一时学得多快更要紧。根基稳了，后来才接得上。'],
    生活: ['安守常度', '日常里最能滋养自己的部分，此刻尤其值得珍惜。平稳之中，也有慢慢恢复的力量。'],
  },
  待: {
    综合: ['蓄势待时', '事情还在酝酿，潜力尚未显出来。眼下积得越厚，时机来时越有余力。'],
    关系: ['留些余地', '彼此的心意还需时间显明。留得出从容相处的余地，才看得见自然的亲疏。'],
    工作: ['积蓄实力', '眼下的收获多在本领和经验上，外在的回报还要等一等。时机未到，急着显露反而费力。'],
    学业: ['潜心积累', '用心和见效之间隔着一段时间。暂时看不出高下，积下的功夫仍在。'],
    生活: ['从容等待', '可用的条件还没凑齐。暂缓一步，能给后面的选择留下更多从容。'],
  },
  退: {
    综合: ['知止而退', '继续向前的代价正在变大。此刻肯收住脚步，先前所得才更容易保全。'],
    关系: ['给彼此空间', '越急着拉近距离，越容易让彼此感到为难。稍退一步，反而能留住相处的余地。'],
    工作: ['收住锋芒', '此时再多担一分，消耗容易多过收获。能在恰当的时候收手，已有的成果更容易保住。'],
    学业: ['回归基础', '强求进度容易让疑惑越积越多。退回到真正弄懂的地方，反而能看出难处在哪里。'],
    生活: ['减轻负担', '眼下再往日子里添东西，所得有限，负担却会增加。适当减省，也是一种收获。'],
  },
  慎: {
    综合: ['慎行避险', '眼前有可取之处，也有容易忽略的代价。进退之间，留得下一条退路更为有利。'],
    关系: ['慎言守信', '一时情切，容易让话走在心意前面。说得出也做得到，才能守住信任。'],
    工作: ['留有余地', '机会里还藏着风险。所得是否值得，要连同后面需要付出的时间和心力一并看。'],
    学业: ['细辨疑难', '越是看着熟悉的地方，越容易略过细微的分别。分清相似之处的不同，才算真的掌握。'],
    生活: ['量力而行', '眼前看似便利的选择，也会占用往后的余力。给自己留些周转的空间更稳妥。'],
  },
  合: {
    综合: ['与人同行', '一己之力有尽，彼此相应却能补上各自的不足。有同路人，眼前的难处便小了几分。'],
    关系: ['相互倾听', '两边都容得下对方的心意，才有真正的相合。谁先谁后，反倒是次要的。'],
    工作: ['借力合作', '这份收获更容易从合作中来。各自拿出擅长的部分，比独自承担更有成效。'],
    学业: ['交流切磋', '旁人的思路能照见自己的盲点。彼此印证，原来想不通的地方容易豁然开朗。'],
    生活: ['彼此照应', '有些分量落在一个人身上很重，彼此分担就轻了。往来有余地，情分也更长久。'],
  },
  修: {
    综合: ['及时补偏', '事情还有转圜的余地。越早看见偏差从哪里开始，回到正轨的代价就越小。'],
    关系: ['化解隔阂', '隔在彼此之间的结，仍有松开的机会。看清分歧的来处，比争一时的对错有用。'],
    工作: ['补足疏漏', '眼下的转机在于补足薄弱之处。把先前漏掉的部分补上，已有的付出才更容易见效。'],
    学业: ['回看错处', '反复不通的地方，常藏着更早的一处理解偏差。回头辨清这一点，往前就顺了。'],
    生活: ['调和失衡', '眼下的不顺有其来处。从最早失去平衡的地方慢慢调整，日子就有回稳的余地。'],
  },
}

function perspective(judgment: Judgment, topic: Topic): Perspective {
  if (judgment.turn === '常') return judgment.hex.topics[topic]
  const [suitable, text] = turns[judgment.turn][topic]
  return { suitable, text }
}

export function readCast(lines: readonly number[]): Reading {
  const { primary, changed, changingLines } = resolveCast(lines)
  const names = changingLines.map((pos) => primary.labels[pos - 1]).join('、')
  const judgment = focus(primary, changed, changingLines)
  return {
    name: primary.name,
    changed: changed?.name ?? null,
    moving: names ? names + '动' : '无动爻',
    advice: judgment.advice + '。',
    reason: judgment.reason,
    action: perspective(judgment, '综合').text,
    original: [passage(primary, changingLines), changed ? passage(changed) : '无动爻，无变卦。'].join('\n\n'),
  }
}

export type ReadingDetails = {
  advice: string
  overview: string
  image: string
  judgment: string
  translation: string
  moving: { position: number; label: string; original: string; text: string; judgment: string }[]
  changedLines: { value: 7 | 8 }[]
  transition: string
  outcome: { judgment: string; translation: string; advice: string; image: string } | null
  topics: Perspectives
}

export function readingDetails(lines: readonly number[]): ReadingDetails {
  const { primary, changed, changingLines } = resolveCast(lines)
  const judgment = focus(primary, changed, changingLines)
  const { reference } = judgment
  const transition = changed && reference && (judgment.hex === changed || changingLines.length === 6)
    ? judgment.reason : ''
  return {
    advice: judgment.advice + '。',
    overview: primary.overview,
    image: primary.image,
    judgment: primary.entry.judgment.zh,
    translation: primary.translation,
    moving: changingLines.map((position) => {
      const [advice, text] = primary.lines[position - 1]
      return {
        position,
        label: primary.labels[position - 1],
        original: primary.entry.lines.find((line) => line.position === position)!.zh,
        text,
        judgment: advice + '。',
      }
    }),
    changedLines: changed ? Array.from(changed.entry.binary, (bit) => ({ value: bit === '1' ? 7 : 8 })) : [],
    transition,
    outcome: changed && {
      judgment: changed.entry.judgment.zh,
      translation: changed.translation,
      image: changed.image,
      advice: changed.advice + '。',
    },
    topics: {
      综合: perspective(judgment, '综合'),
      关系: perspective(judgment, '关系'),
      工作: perspective(judgment, '工作'),
      学业: perspective(judgment, '学业'),
      生活: perspective(judgment, '生活'),
    },
  }
}
