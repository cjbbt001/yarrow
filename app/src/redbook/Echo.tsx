import { useEffect, useRef, useState } from 'react';
import { dateIn, beijing, type Entry } from './model';
import { Glyph } from './Ritual';
import { orderLabel } from './order';
import { readingDetails, type ReadingDetails } from './reading';
import { topics } from './Topics';
import { Icon, Tool } from './Controls';

function ChangeSection({ entry, detail }: { entry: Entry; detail: ReadingDetails }) {
  const [run, replay] = useState(0);
  const pair = useRef<HTMLDivElement>(null);
  const { name, changed } = entry.reading;
  const { moving, changedLines, transition, outcome } = detail;
  // Keep both diagrams visible even on clients without IntersectionObserver.
  useEffect(() => {
    const target = pair.current;
    if (
      !target ||
      !window.IntersectionObserver ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.7) {
          observer.disconnect();
          replay((n) => n || 1);
        }
      },
      { threshold: 0.7, rootMargin: '0px 0px -80px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  if (!changed || !moving.length || !outcome) return null;
  return (
    <section className="changes" aria-labelledby="changeTitle">
      <header>
        <h2 id="changeTitle">动爻与变卦</h2>
        <button
          type="button"
          className="tool replay"
          aria-label="重播卦变"
          onClick={() => replay((n) => n + 1)}
        >
          <Icon name="redo" size={16} />
          重播
        </button>
      </header>
      <div className="pair" ref={pair}>
        <div className="diagram present">
          <small>本卦</small>
          <Glyph lines={entry.lines} />
          <h3>{name}</h3>
        </div>
        <div className={'shift' + (run ? ' playing' : '')} key={'arrow' + run}>
          <svg
            aria-hidden="true"
            viewBox="0 0 68 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          >
            <path d="M4 7h59m-7-5 7 5-7 5" />
          </svg>
        </div>
        <div className={'diagram future' + (run ? ' playing' : '')} key={run}>
          <small>之卦</small>
          <Glyph lines={changedLines} changedFrom={entry.lines} />
          <h3>{changed}</h3>
        </div>
      </div>
      <ol className="lines" aria-label="动爻详解">
        {moving.map(({ position, label, original, text, judgment }) => (
          <li key={position}>
            <blockquote>
              <b>{label}</b>
              {original}
            </blockquote>
            <p>{text}</p>
            <strong>{judgment}</strong>
          </li>
        ))}
      </ol>
      <section className="outcome">
        <h3>
          <span>之卦</span>
          {changed}
        </h3>
        <p>{outcome.image}</p>
        <Judgment original={outcome.judgment} translation={outcome.translation} />
        {transition && <p>{transition}</p>}
        <strong>{outcome.advice}</strong>
      </section>
    </section>
  );
}

function Judgment({ original, translation }: { original: string; translation: string }) {
  return (
    <div className="judgment">
      <blockquote><b>卦辞</b>{original}</blockquote>
      <p>{translation}</p>
    </div>
  );
}

export function ReadingPage({
  entry: e,
  open,
  update,
}: {
  entry: Entry;
  open: (p: 'echo' | 'ai' | 'card') => void;
  update: (x: Entry) => void;
}) {
  const r = e.reading;
  const detail = readingDetails(e.lines.map((l) => l.value));
  const [focus, pick] = useState<'' | (typeof topics)[number]>(
    () => topics.find((t) => t === e.topic) || '',
  );
  const view = detail.topics[focus || '综合'];
  return (
    <div className="answer">
      <div className="result">
        <div className="medallion">
          <Glyph lines={e.lines} />
        </div>
        <div>
          <h1>{r.name}</h1>
          <p className="movement">
            {orderLabel(e.lines.map((l) => l.value % 2).join(''))}
          </p>
        </div>
      </div>
      {e.question && (
        <div className="original">
          <p>{e.hidden ? '••••••' : e.question}</p>
          <Tool
            icon={e.hidden ? 'hidden' : 'eye'}
            label={e.hidden ? '显示原问' : '隐藏原问'}
            onClick={() => update({ ...e, hidden: !e.hidden })}
          />
        </div>
      )}
      <section className="interpret">
        <h2>{detail.advice.match(/[^，]+，?/g)?.map((part, i) => <span key={i}>{part}</span>)}</h2>
      </section>
      <section className="meaning">
        <h3>卦意</h3>
        <p>{detail.image}</p>
      </section>
      <Judgment original={detail.judgment} translation={detail.translation} />
      <section className="perspective">
        <div role="group" aria-label="主题解读" className="segment">
          {(['', ...topics] as const).map((t) => (
            <button key={t} aria-pressed={focus === t} onClick={() => pick(t)}>
              {t || '综合'}
            </button>
          ))}
        </div>
        <div key={focus} className="counsel" aria-live="polite">
          <strong><span>宜</span>{view.suitable}</strong>
          <p>{view.text}</p>
        </div>
      </section>
      {r.changed && <ChangeSection entry={e} detail={detail} />}
      <details>
        <summary>
          <Icon name="book" />
          卦爻辞
          <Icon name="drop" size={17} />
        </summary>
        <div className="source">
          <p>{detail.overview}</p>
          {r.original
            .split('\n')
            .filter(Boolean)
            .map((s, i) =>
              s.startsWith('本卦') || s.startsWith('变卦') ? (
                <h3 key={i}>{s}</h3>
              ) : (
                <p key={i} className={s.includes('（动）') ? 'moving' : ''}>
                  {s}
                </p>
              ),
            )}
        </div>
      </details>
      <div className="row actions">
        <button className="outline" onClick={() => open('ai')}>
          <Icon name="ai" />问 AI
        </button>
        <button className="primary" onClick={() => open(e.temporary ? 'card' : 'echo')}>
          <Icon name={e.temporary ? 'share' : e.events.length ? 'history' : 'pen'} />
          {e.temporary ? '生成卦笺' : e.events.length ? '查看回响' : '写回响'}
        </button>
      </div>
    </div>
  );
}

export function Timeline({ entry: e, update }: { entry: Entry; update: (e: Entry) => void }) {
  const [note, write] = useState(''),
    [result, record] = useState(''),
    [accuracy, rate] = useState('');
  const [show, expand] = useState(false);
  const [due, schedule] = useState(e.due);
  const content = !!(note.trim() || result.trim() || accuracy);
  function save() {
    const events = content
      ? [...e.events, { date: beijing(), note: note.trim(), result: result.trim(), accuracy }]
      : e.events;
    update({ ...e, events, due });
    write('');
    record('');
    rate('');
    expand(false);
  }
  return (
    <>
      <h2>{e.reading.name}</h2>
      {!e.hidden && e.question && <p>{e.question}</p>}
      <small>{readingDetails(e.lines.map((l) => l.value)).advice}</small>
      <ol className="timeline">
        {e.events.map((v, i) => (
          <li key={i}>
            <small>{v.date.replace('T', ' ')}</small>
            {v.note && <p>{v.note}</p>}
            {v.result && <p>结果　{v.result}</p>}
            {v.accuracy && <small>{v.accuracy}</small>}
          </li>
        ))}
      </ol>
      <textarea
        maxLength={2000}
        rows={3}
        value={note}
        placeholder={e.events.length ? '后来怎么样了？' : '写下你的打算'}
        onChange={(ev) => write(ev.target.value)}
      />
      <button className="outline moreNote" onClick={() => expand(!show)}>
        {show ? '收起' : '结果与评价'}
      </button>
      {show && (
        <>
          <textarea
            value={result}
            rows={2}
            maxLength={2000}
            placeholder="实际结果"
            onChange={(ev) => record(ev.target.value)}
          />
          <div className="tabs">
            {['准', '部分准', '不准'].map((s) => (
              <button
                key={s}
                aria-pressed={accuracy === s}
                onClick={() => rate(s === accuracy ? '' : s)}
              >
                {s}
              </button>
            ))}
          </div>
        </>
      )}
      <hr />
      <label>
        下次回看
        <input type="date" value={due} onChange={(ev) => schedule(ev.target.value)} />
      </label>
      <div className="tabs">
        {[7, 30, 0].map((n) => (
          <button
            key={n}
            aria-pressed={due === (n ? dateIn(n) : '')}
            onClick={() => schedule(n ? dateIn(n) : '')}
          >
            {n ? n + ' 天后' : '不设置'}
          </button>
        ))}
      </div>

      <button className="primary wide" disabled={!content && due === e.due} onClick={save}>
        保存回响
      </button>
    </>
  );
}
