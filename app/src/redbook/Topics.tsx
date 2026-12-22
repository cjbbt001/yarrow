import { useEffect, useRef, useState } from 'react';
import { Icon } from './Controls';

export const topics = ['关系', '工作', '学业', '生活'] as const;
const options = ['', ...topics];
const icons = ['layers', 'heart', 'work', 'book', 'leaf'] as const;

export function TopicMenu({ value, choose }: { value: string; choose: (topic: string) => void }) {
  const [opened, toggle] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const selected = Math.max(0, options.indexOf(value));
  function close() {
    toggle(false);
    button.current?.focus({ preventScroll: true });
  }
  function focus(i: number) {
    const list = menu.current;
    if (list)
      (list.children[(i + options.length) % options.length] as HTMLElement)?.focus({
        preventScroll: true,
      });
  }
  useEffect(() => {
    if (!opened) return;
    focus(selected);
    const outside = (e: Event) => {
      if (!wrap.current?.contains(e.target as Node)) toggle(false);
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('click', outside, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('click', outside, true);
    };
  }, [opened, selected]);
  return (
    <div
      className="topic"
      ref={wrap}
      onBlur={(ev) => {
        if (ev.relatedTarget && !ev.currentTarget.contains(ev.relatedTarget as Node)) toggle(false);
      }}
      onKeyDown={(ev) => {
        if (ev.key === 'Escape' && opened) {
          ev.preventDefault();
          close();
          return;
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(ev.key)) return;
        ev.preventDefault();
        if (!opened) {
          toggle(true);
          return;
        }
        const i = Array.from(menu.current!.children).indexOf(document.activeElement!);
        focus(
          ev.key === 'Home'
            ? 0
            : ev.key === 'End'
              ? options.length - 1
              : i + (ev.key === 'ArrowDown' ? 1 : -1),
        );
      }}
    >
      <button
        type="button"
        ref={button}
        className={'topicButton' + (value ? ' chosen' : '')}
        aria-label={value ? '主题，' + value : '主题'}
        aria-haspopup="listbox"
        aria-controls={opened ? 'topic-list' : undefined}
        aria-expanded={opened}
        onClick={() => toggle(!opened)}
      >
        {value || '主题'}
        <Icon name="drop" size={16} />
      </button>
      {opened && (
        <div className="topicList" ref={menu} id="topic-list" role="listbox" aria-label="选择主题">
          {options.map((s, i) => (
            <button
              key={s}
              role="option"
              tabIndex={i === selected ? 0 : -1}
              aria-selected={i === selected}
              type="button"
              onClick={() => {
                choose(s);
                close();
              }}
            >
              <Icon name={icons[i]} size={18} />
              {s || '不指定'}
              {selected === i && <Icon name="check" size={17} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
