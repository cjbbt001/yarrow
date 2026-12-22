import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { sameQuestion, begin, dateIn, empty, finish, type Draft, type Entry } from './model';
import { connect, restore, store } from './platform';
import { Ritual, Glyph } from './Ritual';
import { Timeline, ReadingPage } from './Echo';
import { Card, Prompt } from './Takeaway';
import { Back, Icon, Tool } from './Controls';
import { TopicMenu } from './Topics';
import './styles.css';
import './motion.css';

type Screen = 'home' | 'coins' | 'list' | 'reading' | 'echo' | 'card' | 'ai';
type Item = Draft | Entry;

function App() {
  const [screen, show] = useState<Screen>('home');
  const [ask, edit] = useState(empty);
  const [list, listSet] = useState<Item[]>([]);
  const [opened, select] = useState<Item>();
  const [page, paginate] = useState(12);
  const [fromList, from] = useState(false);
  const [loading, busy] = useState(true);
  const [loadError, offline] = useState(false);
  const [writes, track] = useState<Record<string, 'pending' | 'error' | 'ok'>>({});
  const [warn, error] = useState('');
  const [modal, confirm] = useState<{
    type?: 'repeat' | 'menu' | 'delete';
    message: string;
    action: string;
    run: () => void;
    other?: () => void;
  }>();
  useEffect(() => {
    if (!modal) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') confirm(undefined);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [modal]);
  const queue = useRef(Promise.resolve());
  const [day, today] = useState(dateIn());
  function go(to: Screen) {
    show(to);
    window.scrollTo(0, 0);
    error('');
  }
  async function load() {
    busy(true);
    try {
      const latest = await restore();
      listSet((prev) =>
        [...prev, ...latest.filter((e) => !prev.some((p) => p.id === e.id))].sort(
          (a, b) => b.created - a.created,
        ),
      );
      offline(false);
    } catch {
      offline(true);
    } finally {
      busy(false);
    }
  }
  useEffect(() => {
    void load();
    const refresh = () => today(dateIn());
    document.addEventListener('visibilitychange', refresh);
    const clock = window.setInterval(refresh, 60000);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      clearInterval(clock);
    };
  }, []);
  function persist(item: Item, remove = false) {
    if (item.temporary) return;
    if (!remove)
      listSet((prev) =>
        [item, ...prev.filter((p) => p.id !== item.id)].sort((a, b) => b.created - a.created),
      );
    const mark = (state: 'pending' | 'error' | 'ok') => track((prev) => ({ ...prev, [item.id]: state }));
    mark('pending');
    queue.current = queue.current.then(async () => {
      try {
        if (loadError) await connect();
        await store(item, remove);
        if (remove) {
          listSet((prev) => prev.filter((p) => p.id !== item.id));
          error('');
        }
        mark('ok');
      } catch {
        mark(remove ? 'ok' : 'error');
        if (remove) error('删除未完成，原记录还在，请重试。');
      }
    });
  }
  function commit(d: Draft) {
    try {
      const v = d.lines.length === 6 ? finish(d) : d;
      select(v);
      persist(v);
    } catch {
      error('未能成卦，请返回后续投。');
    }
  }
  function update(v: Entry) {
    select(v);
    persist(v);
  }
  function home() {
    go('home');
    select(undefined);
    edit(empty);
    from(false);
  }
  function open(v: Item) {
    select(v);
    from(true);
    go('reading' in v ? 'reading' : 'coins');
  }
  function repeat(d: Draft, last: Entry) {
    confirm({
      type: 'repeat',
      message: '同一件事，不建议反复问。',
      action: '仍要起卦',
      other: () => open(last),
      run: () => {
        select(d);
        from(false);
        go('coins');
      },
    });
  }
  function start() {
    const d = begin(ask);
    const same = sameQuestion(ask, list);
    if (same) return repeat(d, same);
    select(d);
    from(false);
    go('coins');
  }
  function remove(item: Item) {
    confirm({
      type: 'delete',
      message: '这一卦和所有回响都将删除。',
      action: '确认删除',
      run: () => {
        persist(item, true);
        select(undefined);
        go('list');
      },
    });
  }
  function back() {
    if (screen === 'reading' || screen === 'coins') {
      if (opened?.temporary && opened.lines.length > 0) {
        confirm({ message: '退出后，这次临时起卦将无法找回。', action: '退出并清除', run: home });
        return;
      }
      if (screen === 'reading' || opened?.lines.length) {
        if (fromList) {
          select(undefined);
          go('list');
        } else home();
      } else go('home');
    } else if (screen === 'list') home();
    else go('reading');
  }
  const due = (v: Item) => 'due' in v && !!v.due && v.due <= day;
  const count = list.filter(due).length;
  const draft = list.find((item) => !('reading' in item));
  const entry = opened && 'reading' in opened ? opened : null;
  const failed = list.filter((s) => writes[s.id] === 'error');
  const titles = {
    home: '',
    coins: '',
    reading: '',
    list: '回响',
    ai: '问 AI',
    card: '卦笺',
    echo: '回响',
  };
  const warnings = (
    <>
      {loadError && screen !== 'coins' && (
        <aside role="alert">
          暂时无法读取回响。
          <button onClick={load} disabled={loading}>
            重试
          </button>
        </aside>
      )}
      {failed.length > 0 && (
        <aside role="alert">
          {failed.length} 条记录未保存，退出可能丢失。
          <button onClick={() => failed.forEach((v) => persist(v))}>重新保存</button>
        </aside>
      )}
      {warn && <aside role="alert">{warn}</aside>}
    </>
  );
  return (
    <main className={screen}>
      {screen === 'home' ? (
        <>
          <header className="top">
            <b className="brand">听爻</b>
            <Tool icon="history" label="回响" onClick={() => go('list')}>
              回响{count > 0 && <em />}
            </Tool>
          </header>
          {warnings}
          {count > 0 && (
            <button className="resume" onClick={() => go('list')}>
              <Icon name="date" />
              {count} 件事待回看
              <Icon name="next" size={16} />
            </button>
          )}
          {draft && (
            <button className="resume" onClick={() => open(draft)}>
              <Icon name="redo" />
              继续上次起卦　{draft.lines.length} / 6<Icon name="next" size={16} />
            </button>
          )}
          <div className="intro">
            <h1>想问点什么？</h1>
            <div className="field">
              <textarea
                aria-label="你的问题"
                rows={ask.question.length > 16 ? 2 : 1}
                maxLength={500}
                placeholder="写下问题（选填）"
                value={ask.question}
                onChange={(ev) => edit({ ...ask, question: ev.target.value })}
              />
              <TopicMenu value={ask.topic} choose={(topic) => edit({ ...ask, topic })} />
            </div>
          </div>
          <div className="hero" aria-hidden="true" />
          <div className="start">
            <button className="primary startcast" disabled={loading} onClick={start}>
              开始起卦
            </button>
            <div className="privacy">
              <button aria-pressed={ask.hidden} onClick={() => edit({ ...ask, hidden: !ask.hidden })}>
                <Icon name={ask.hidden ? 'check' : 'hidden'} size={16} />
                隐藏原问
              </button>
              <button
                aria-pressed={ask.temporary}
                onClick={() => edit({ ...ask, temporary: !ask.temporary })}
              >
                <Icon name={ask.temporary ? 'check' : 'lock'} size={16} />
                临时起卦
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          {screen !== 'coins' && (
            <header className="top">
              <Back onClick={back} />
              {titles[screen] && <b className="navTitle">{titles[screen]}</b>}
              {screen === 'reading' && entry && (
                <div className="tools">
                  {!entry.temporary && (
                    <Tool label="生成卦笺" icon="share" onClick={() => go('card')}>
                      卦笺
                    </Tool>
                  )}
                  <Tool
                    label="更多"
                    icon="dots"
                    onClick={() =>
                      confirm({
                        type: 'menu',
                        message: entry.reading.name,
                        action: '再问一次',
                        run: () => repeat(begin(entry), entry),
                      })
                    }
                  />
                </div>
              )}
            </header>
          )}
          {warnings}
        </>
      )}
      {screen === 'coins' && opened && (
        <Ritual
          initial={opened}
          commit={commit}
          reveal={() => go('reading')}
          name={entry?.reading.name}
          leave={back}
        />
      )}
      {screen === 'list' && (
        <>
          {!list.length && !loading && !loadError && (
            <div className="empty">
              <div className="hero" />
              <h2>还没有回响</h2>
              <button className="primary" onClick={home}>
                问一卦
              </button>
            </div>
          )}
          {[...list]
            .sort((a, b) => Number(due(b)) - Number(due(a)))
            .slice(0, page)
            .map((v) => {
              const complete = 'reading' in v;
              const q = v.hidden ? '' : v.question;
              return (
                <article key={v.id}>
                  <button className="item" onClick={() => open(v)}>
                    <Glyph lines={v.lines} />
                    <span className="eventInfo">
                      <small>
                        {v.at?.slice(0, 10)}
                        {due(v) && <strong>待回看</strong>}
                      </small>
                      <b>{q || (complete ? v.reading.name : '继续起卦')}</b>
                      <small>
                        {complete
                          ? [
                              q ? v.reading.name : '',
                              v.events.length ? v.events.length + ' 次记录' : '',
                              v.due ? '回看 ' + v.due : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')
                          : '续投 ' + v.lines.length + ' / 6'}
                      </small>
                    </span>
                  </button>
                  <Tool icon="trash" label="删除记录" onClick={() => remove(v)} />
                </article>
              );
            })}
          {list.length > page && (
            <button className="outline wide" onClick={() => paginate(page + 12)}>
              查看更多
            </button>
          )}
        </>
      )}
      {entry && screen === 'reading' && <ReadingPage entry={entry} open={go} update={update} />}
      {entry && screen === 'echo' && <Timeline entry={entry} update={update} />}
      {entry && screen === 'ai' && <Prompt entry={entry} update={update} />}
      {entry && screen === 'card' && <Card entry={entry} />}
      {modal && (
        <div
          className="shade"
          role="dialog"
          aria-modal="true"
          aria-label={modal.message}
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) confirm(undefined);
          }}
        >
          <section>
            {modal.type === 'repeat' && <h2>再三渎，渎则不告。</h2>}
            <p>{modal.message}</p>
            {modal.other && (
              <button
                className="primary"
                onClick={() => {
                  modal.other?.();
                  confirm(undefined);
                }}
              >
                回看上一卦
              </button>
            )}
            <button
              className={modal.type === 'delete' ? 'outline danger' : 'outline'}
              onClick={() => {
                confirm(undefined);
                modal.run();
              }}
            >
              {modal.type === 'menu' && <Icon name="redo" />}
              {modal.action}
            </button>
            {modal.type === 'menu' && entry && !entry.temporary && (
              <button className="outline danger" onClick={() => remove(entry)}>
                <Icon name="trash" />
                删除这一卦
              </button>
            )}
            <button className="outline" autoFocus onClick={() => confirm(undefined)}>
              取消
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
