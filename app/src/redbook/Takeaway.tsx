import { paintCard, printFor } from './poster';
import { Icon } from './Controls';
import { useEffect, useMemo, useState } from 'react';
import { invoke, preview, supports } from './platform';
import { promptFor, publicCard, type Entry } from './model';
import paper from './scene/paper.webp';

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let s = '';
    for (const c of paragraph) {
      if (ctx.measureText(s + c).width > width) {
        lines.push(s);
        s = '';
      }
      s += c;
    }
    lines.push(s);
  }
  return lines;
}

function privateImage(text: string) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  ctx.font = '30px sans-serif';
  const lines = wrap(ctx, text, 1030);
  canvas.width = 1150;
  canvas.height = 180 + lines.length * 45;
  ctx.fillStyle = '#fbf6ed';
  ctx.fillRect(0, 0, 1150, canvas.height);
  ctx.fillStyle = '#853e29';
  ctx.font = '32px serif';
  ctx.fillText('听爻   /   私人原问与排盘', 56, 76);
  ctx.fillStyle = '#163b2e';
  ctx.font = '30px sans-serif';
  lines.forEach((v, i) => ctx.fillText(v, 56, 150 + i * 45));
  return canvas.toDataURL('image/png');
}
function Save({ url, personal = false }: { url: string; personal?: boolean }) {
  const [notice, set] = useState('');
  async function go(api: string) {
    try {
      set('');
      if (api === 'share') await invoke('share', { type: 'image', image_resource: url }, 9530);
      else if (api === 'postNote')
        await invoke('postNote', {
          pageType: 'photo_publish',
          mediaInfo: { image_resources: [{ url }] },
        });
      else {
        await invoke('saveImageToPhotosAlbum', { filePath: url });
        set('已存入相册');
      }
    } catch {
      set('此处暂时无法完成，请保留预览或截图。');
    }
  }
  return (
    <>
      <div className="row save">
        {preview ? (
          <a className="primary" href={url} download={personal ? '听爻-私人排盘.png' : '听爻-卦笺.jpg'}>
            <Icon name="download" size={17} />
            保存{personal ? '私人长图' : '卦笺'}
          </a>
        ) : (
          <button className="primary" onClick={() => go('save')}>
            <Icon name="download" size={17} />
            保存{personal ? '私人长图' : '卦笺'}
          </button>
        )}
        {!personal && supports('share', 9530) && (
          <button className="outline" onClick={() => go('share')}>
            分享图片
          </button>
        )}
        {!personal && supports('postNote') && (
          <button className="outline" onClick={() => go('postNote')}>
            发笔记
          </button>
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
    </>
  );
}

function useCardImage(src?: string) {
  const [resource, loaded] = useState<{ src: string; image: HTMLImageElement | null }>();
  useEffect(() => {
    if (!src) return;
    const image = new Image();
    image.onload = () => loaded({ src, image });
    image.onerror = () => loaded({ src, image: null });
    image.src = src;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [src]);
  if (!src) return null;
  return resource?.src === src ? resource.image : undefined;
}

export function Card({ entry }: { entry: Entry }) {
  const [showQuestion, setShowQuestion] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const texture = useCardImage(paper);
  const illustration = useCardImage(printFor(entry.lines.map((line) => line.value)));
  const url = useMemo(() => {
    if (texture === undefined || illustration === undefined) return '';
    return paintCard(
      { ...publicCard(entry, { showQuestion }), showQr },
      texture || undefined,
      illustration || undefined,
    );
  }, [entry, texture, illustration, showQuestion, showQr]);
  // Use the same render for the preview and the export. An old preview must never
  // be shared when the reader has just switched off the question.
  const [shown, setShown] = useState('');
  function option(label: string, checked: boolean, change: (next: boolean) => void) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => {
          setShown('');
          change(!checked);
        }}
      >
        {label}
        <span aria-hidden="true" />
      </button>
    );
  }
  return (
    <>
      <div className="paperFrame">
        {url && (
          <img
            key={`${showQuestion}-${showQr}`}
            src={url}
            className="card"
            onLoad={() => setShown(url)}
            alt={['卦笺预览', showQuestion && '含原问', showQr && '含分享二维码'].filter(Boolean).join('，')}
          />
        )}
      </div>
      <div className="cardOptions">
        {!!entry.question.trim() && option('显示原问', showQuestion, setShowQuestion)}
        {option('分享二维码', showQr, setShowQr)}
      </div>
      {url && shown === url && <Save url={url} />}
    </>
  );
}
export function Prompt({ entry, update }: { entry: Entry; update: (e: Entry) => void }) {
  const [question, write] = useState('');
  const [url, set] = useState('');
  if (!entry.question.trim())
    return (
      <>
        <h2>补上原问</h2>

        <textarea
          rows={4}
          maxLength={500}
          placeholder="写下完整原问"
          value={question}
          onChange={(e) => write(e.target.value)}
        />
        <button
          className="primary wide"
          disabled={!question.trim()}
          onClick={() => update({ ...entry, question: question.trim() })}
        >
          生成提示词
        </button>
      </>
    );
  const text = promptFor(entry);
  return (
    <>
      <h2>解卦提示词</h2>
      <p>包含完整原问与排盘，请留意隐私。</p>
      <textarea className="prompt" aria-label="完整提示词" value={text} readOnly />
      <div className="row">
        <button
          className="primary"
          onClick={() => {
            const a = document.querySelector<HTMLTextAreaElement>('.prompt')!;
            a.focus();
            a.select();
            a.setSelectionRange(0, a.value.length);
          }}
        >
          全选提示词
        </button>
        <button className="outline" onClick={() => set(privateImage(text))}>
          生成私人长图
        </button>
      </div>
      {url && (
        <>
          <img className="private" alt="私人提示词长图" src={url} />
          <Save personal url={url} />
        </>
      )}
    </>
  );
}
