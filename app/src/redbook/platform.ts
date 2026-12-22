import type { Entry, Draft } from './model';
declare const __BROWSER_PREVIEW__: boolean;
export const preview = typeof __BROWSER_PREVIEW__ !== 'undefined' && __BROWSER_PREVIEW__;
type Response = {
  errMsg: string;
  keys?: string[];
  data?: string;
  miniToolEnv?: { buildVersion?: unknown };
  safeArea?: { top: number };
  menuButtons?: Record<string, { bottom: number } | null>;
};
type Api = Record<string, ((o?: Record<string, unknown>) => Promise<Response>) | undefined>;
const xhs = () =>
  (window as Window & { xhs?: { launchOptions?: Partial<Response>; miniTool?: Api } }).xhs;
let version = 0;
export function client(v: unknown) {
  return (typeof v === 'string' || typeof v === 'number') &&
    /^[1-9]\d{6,}$/.test(String(v)) &&
    Number.isSafeInteger(Number(v))
    ? Math.floor(Number(v) / 1000)
    : 0;
}
export function supports(name: string, min = 0) {
  return !preview && version >= min && typeof xhs()?.miniTool?.[name] === 'function';
}
export async function invoke(name: string, params: Record<string, unknown> = {}, min = 0) {
  const sdk = xhs()?.miniTool;
  if (!supports(name, min)) throw new Error('此版本暂不支持');
  const result = await sdk![name]!(params);
  if (result?.errMsg !== name + ':ok') throw new Error('操作未完成');
  return result;
}
export async function connect() {
  if (preview) return;
  version = client(xhs()?.launchOptions?.miniToolEnv?.buildVersion);
  if (!version && supports('getLaunchOptions')) {
    const opts = await invoke('getLaunchOptions');
    version = client(opts.miniToolEnv?.buildVersion);
  }
  if (supports('getWindowInfo', 9490)) {
    void invoke('getWindowInfo', {}, 9490)
      .then((info) => {
        const buttons = info.menuButtons || {};
        const edge = Math.max(
          info.safeArea?.top || 0,
          ...Object.keys(buttons).map((k) => buttons[k]?.bottom || 0),
        );
        if (edge > 0) document.documentElement.style.setProperty('--safe', edge + 'px');
      })
      .catch(() => {});
  }
}
export function haptic() {
  if (supports('vibrateShort', 9500))
    void invoke('vibrateShort', { type: 'light' }, 9500).catch(() => {});
}
const prefix = 'ty1-';
type Saved = Draft | Entry;
export async function restore() {
  await connect();
  const keys = preview
    ? Object.keys(window.localStorage)
    : (await invoke('getStorageInfo', {}, 9460)).keys;
  if (!keys) throw new Error('无法读取本机记录');
  const list: Saved[] = [];
  for (const key of keys.filter((k) => k.startsWith(prefix))) {
    const raw = preview
      ? window.localStorage.getItem(key)
      : (await invoke('getStorage', { key }, 9460)).data;
    if (!raw) continue;
    const value = JSON.parse(raw);
    if (value && key === prefix + value.id && Array.isArray(value.lines) && !value.temporary)
      list.push(value);
  }
  return list.sort((a, b) => b.created - a.created);
}
export async function store(item: Saved, remove = false) {
  if (item.temporary) return;
  const key = prefix + item.id;
  if (remove) {
    if (preview) window.localStorage.removeItem(key);
    else await invoke('removeStorage', { key }, 9460);
  } else {
    const data = JSON.stringify(item);
    if (preview) window.localStorage.setItem(key, data);
    else await invoke('setStorage', { key, data }, 9460);
  }
}
