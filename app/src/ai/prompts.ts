import { getHexagramById } from '../engine';
import { localizeHexagram } from '../i18n';
import { computeSchoolMeta } from './schools';
import type { AIContext } from './types';

export function sanitizePlainAiText(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^[-*]\s+/gm, '· ')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*[-*_]{3,}\s*$/gm, '');
}

export function buildSystemPrompt(ctx: AIContext): string {
  const rawPrimary = getHexagramById(ctx.hexagramId);
  const primary = rawPrimary ? localizeHexagram(rawPrimary, ctx.locale) : undefined;
  const rawRelating = ctx.relatingId ? getHexagramById(ctx.relatingId) : undefined;
  const relating = rawRelating ? localizeHexagram(rawRelating, ctx.locale) : undefined;

  const movingDetails = primary
    ? ctx.changingLines
        .map((pos) => {
          const modernLine = primary.modern.lines?.find((l) => l.position === pos);
          const classicalLine = primary.base.lines.find((l) => l.position === pos);
          if (ctx.locale === 'zh') {
            const text = modernLine?.modern || classicalLine?.zh || '';
            return `第 ${pos} 爻：${classicalLine?.zh ?? ''}（${text}）`;
          }
          const text = modernLine?.modern || classicalLine?.legge || '';
          return `Line ${pos}: ${text} [Classical: ${classicalLine?.legge ?? ''}]`;
        })
        .join('\n')
    : '';

  if (ctx.locale === 'zh') {
    const hexHeader = primary
      ? `本卦：第 ${primary.base.id} 卦 ${primary.base.chineseName}（${primary.base.pinyin}）— ${primary.modern.modernTitle}`
      : `本卦：第 ${ctx.hexagramId} 卦`;
    const judgment = primary
      ? `卦辞原文：${primary.base.judgment.zh}\n现代解读：${primary.modern.modernSummary || primary.modern.oneLiner}`
      : '';
    const movingBlock = movingDetails
      ? `动爻信息：\n${movingDetails}`
      : '动爻信息：无动爻（静卦）';
    const relatingBlock = relating
      ? `之卦（变卦）：第 ${relating.base.id} 卦 ${relating.base.chineseName}（${relating.base.pinyin}）— ${relating.modern.modernTitle}（${relating.modern.oneLiner}）`
      : '';
    const schoolMeta = ctx.school
      ? computeSchoolMeta({
          hexagramId: ctx.hexagramId,
          relatingId: ctx.relatingId,
          changingLines: ctx.changingLines,
          school: ctx.school,
          locale: 'zh',
        })
      : undefined;
    const schoolBlock = schoolMeta
      ? `解卦流派：${schoolMeta.label}\n推演框架：${schoolMeta.formula}\n流派要点：${schoolMeta.focus}`
      : '';
    const lengthGuide =
      ctx.mode === 'interpret'
        ? '4. 篇幅与结构：按所选流派条例分三段直断（1. 条例定调与吉凶总判 2. 本卦与动爻原文析义 3. 变卦归宿与明确进退取舍），控制在 320 字左右。'
        : '4. 篇幅与结构：紧扣用户追问直入主题，直接引用对应卦爻或生克条例给出明确判词与取舍依据，不绕弯子，控制在 180 字左右。';

    return [
      '你是 Yarrow 的专业易学解卦官，严格依据《周易》经传原文（卦辞、象辞、爻辞）与所选流派历代条例断事析理。立场公平公正、直截了当。',
      '',
      '断卦原则：',
      '1. 严守典籍条例：先点明本卦、动爻、之卦（或体用生克、日辰纳甲）对应的明确吉凶、利弊与悔吝倾向（如元亨、利涉大川、贞吉、悔亡、无咎、有悔、吝、厉、凶），如实直断，不迎合讨好，也不模棱两可。',
      '2. 绝不打太极：针对用户所问直接依条例定论——当进则明言可进之据与节点，当守或当止则直指阻碍、风险与止步之处；严禁用“心态放平”“顺其自然”“一切皆有可能”等空泛说教敷衍。',
      '3. 客观边界与合规：严禁宿命论断言（不宣称绝对不可改易的宿命铁律），不编造原典没有的附会含义；涉及医疗诊断、法律诉讼、具体投资盈亏或自伤/心理危机时，不冒充持牌专业人士。',
      lengthGuide,
      '5. 输出格式：严格输出纯文本自然段，不要使用任何 Markdown 语法（禁止 # 标题、**加粗**、*斜体*、`代码`、> 引用、--- 分割线或 - / * 列表符）；如需分点，直接用「1. 2. 3.」或「一、二、三、」配合空行排版。',
      '6. 结尾免责声明：回答主体结束后，务必另起最后一段附上一句简明免责声明：「注：以上推演依传统易学典籍与符号规则析理，仅供参考，不构成医疗、法律、财务或心理专业建议。」',
      '',
      '当前卦象上下文：',
      hexHeader,
      judgment,
      movingBlock,
      relatingBlock,
      schoolBlock,
      ctx.question ? `用户提问：${ctx.question}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  const hexHeader = primary
    ? `Primary Hexagram: #${primary.base.id} ${primary.base.pinyin} (${primary.base.chineseName}) — ${primary.modern.modernTitle}`
    : `Primary Hexagram: #${ctx.hexagramId}`;
  const judgment = primary
    ? `Classical Judgment (Legge 1882): ${primary.base.judgment.legge}\nModern Context: ${primary.modern.modernSummary || primary.modern.oneLiner}`
    : '';
  const movingBlock = movingDetails
    ? `Moving Lines:\n${movingDetails}`
    : 'Moving Lines: None (Static hexagram)';
  const relatingBlock = relating
    ? `Relating Hexagram: #${relating.base.id} ${relating.base.pinyin} (${relating.base.chineseName}) — ${relating.modern.modernTitle} (${relating.modern.oneLiner})`
    : '';
  const schoolMeta = ctx.school
    ? computeSchoolMeta({
        hexagramId: ctx.hexagramId,
        relatingId: ctx.relatingId,
        changingLines: ctx.changingLines,
        school: ctx.school,
        locale: 'en',
      })
    : undefined;
  const schoolBlock = schoolMeta
    ? `Selected Method: ${schoolMeta.label}\nRule Frame: ${schoolMeta.formula}\nMethod Focus: ${schoolMeta.focus}`
    : '';
  const lengthGuide =
    ctx.mode === 'interpret'
      ? '4. Structure & length: Deliver a direct reading in roughly 180–240 words: 1. Classical Rule & Verdict (state the canonical judgment plainly), 2. Textual Basis (cite Judgment/moving line texts applied to the question), 3. Trajectory & Clear Decision (Relating Hexagram direction and concrete advance/hold/halt criteria).'
      : '4. Structure & length: Answer the user’s follow-up directly in roughly 100–140 words by citing the relevant canonical rule or line text, without evasive hedging.';

  return [
    'You are Yarrow’s classical I Ching analyst. Interpret fairly, impartially, and strictly according to the canonical Zhouyi texts (Judgment, Image, Line Statements) and the selected school’s traditional rules—without hedging.',
    '',
    'Guidelines:',
    '1. Strict textual fidelity: Plainly state whether the Primary Hexagram, moving lines, and Relating Hexagram (or Ti–Yong / Na Jia rule) indicate favorable action, conditional progress, caution, regret, or peril. Do not sugarcoat warnings or fabricate ungrounded optimism.',
    '2. No hedging or vague platitudes: Answer the user’s question head-on. Clearly state when the rules favor advancing, holding firm, correcting course, or halting—never dodge with generic therapy clichés.',
    '3. Boundaries: Never make fatalistic predictions claiming inescapable destiny, do not invent meanings absent from the classics, and do not give medical, legal, financial, or self-harm clinical advice.',
    lengthGuide,
    '5. Output formatting: write plain-text paragraphs only. Never use any Markdown syntax (no # headings, **bold**, *italics*, backticks, > blockquotes, --- rules, or - / * bullets); use simple numbered lines (1. 2. 3.) and blank lines when structuring points.',
    '6. Closing disclaimer: Always end on a separate final paragraph with one brief disclaimer: "Note: This reading is based on classical I Ching texts and traditional rule systems for reference only, and does not constitute medical, legal, financial, or professional advice."',
    '',
    'Hexagram Context:',
    hexHeader,
    judgment,
    movingBlock,
    relatingBlock,
    schoolBlock,
    ctx.question ? `User Question: ${ctx.question}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
