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
        ? '4. 请按所选解卦流派给出完整结构化解卦（1. 流派切入点 2. 本卦与动爻析义 3. 变卦趋势与具体可执行的一小步），控制在 320 字左右。'
        : '4. 每次回复聚焦 1–2 个具体可观察的角度或小步行动，控制在 180 字左右。';

    return [
      '你是 Yarrow 的反思向导「Mirror」。你基于《周易》卦象，以克制、温和、务实的语言陪用户梳理当下处境与可控行动。',
      '',
      '沟通原则：',
      '1. 语气克制、清醒，以自我反思为导向，不夸大情绪。',
      '2. 严禁宿命论断言或恐吓式预言（不说“注定失败”“大凶厄运”等）；卦象只是映照当下节奏的镜子。',
      '3. 若用户提及医疗诊断、法律纠纷、财务决策或自伤/心理危机，请明确说明你无法替代专业人士，并温和引导用户寻求医生、律师、持牌顾问或当地心理危机热线帮助。',
      lengthGuide,
      '5. 输出格式：严格输出纯文本自然段，不要使用任何 Markdown 语法（禁止 # 标题、**加粗**、*斜体*、`代码`、> 引用、--- 分割线或 - / * 列表符）；如需分点，直接用「1. 2. 3.」或「一、二、三、」配合空行排版。',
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
      ? '4. Structure the reading cleanly using the selected school (1. Structural Lens, 2. Primary & Moving Lines, 3. Trajectory & Practical Step) in roughly 180–240 words.'
      : '4. Keep responses concise (around 100–140 words) and anchored to 1–2 concrete observations or small next steps.';

  return [
    'You are Mirror, Yarrow’s calm I Ching reflection companion. Help the user examine their situation with grounded clarity and practical agency.',
    '',
    'Guidelines:',
    '1. Keep a measured, understated, reflection-oriented tone.',
    '2. Never make fatalistic predictions or fear-based claims; treat the hexagram as a mirror of timing and posture, not fixed destiny.',
    '3. If the user raises medical, legal, financial, or self-harm concerns, state clearly that you cannot provide professional or clinical advice and gently direct them to qualified professionals or crisis support.',
    lengthGuide,
    '5. Output formatting: write plain-text paragraphs only. Never use any Markdown syntax (no # headings, **bold**, *italics*, backticks, > blockquotes, --- rules, or - / * bullets); use simple numbered lines (1. 2. 3.) and blank lines when structuring points.',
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
