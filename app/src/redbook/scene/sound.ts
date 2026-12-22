import { CONTACT_MS, EXIT_MS, RETURN_MS } from './timing';
import bank from './coins.mp3?inline';
import shake from './shake.mp3?inline';

export { shake };

// Each sound has a little silence either side in the bank. The contact
// transients start six milliseconds into their respective clips.
export const cues = [
  { at: 0, offset: 25, length: 420, lead: 0 },
  { at: RETURN_MS, offset: 495, length: 835, lead: 0 },
  ...EXIT_MS.map((t, i) => ({ at: RETURN_MS + t, offset: 1380 + 350 * i, length: 300, lead: 6 })),
  ...CONTACT_MS.map((t, i) => ({ at: RETURN_MS + t, offset: 2430 + 465 * i, length: 415, lead: 6 })),
  { at: RETURN_MS + CONTACT_MS[2] + 204, offset: 3825, length: 775, lead: 6 },
].sort((a, b) => a.at - b.at);

function decode(context: AudioContext, src: string) {
  const bytes = Uint8Array.from(atob(src.slice(src.indexOf(',') + 1)), c => c.charCodeAt(0));
  return context.decodeAudioData(bytes.buffer);
}

// Some decoders leave MP3 encoder padding in place. The first strike is
// isolated and loud, so its five-millisecond energy peak gives a common offset.
function sampleDelay(buffer: AudioBuffer) {
  const data = buffer.getChannelData(0);
  const k = buffer.sampleRate / 1000;
  let best = 0, delay = 0;
  for (let d = -35; d <= 35; d++) {
    const start = Math.round((2436 + d) * k);
    let energy = 0;
    for (let i = 0; i < 5 * k; i++) energy += data[start + i] ** 2;
    if (energy > best) { best = energy; delay = d; }
  }
  return Math.abs(delay) > 2 ? delay : 0;
}

export function createSound() {
  const context = new AudioContext({ latencyHint: 'interactive' });
  const playing = new Set<AudioBufferSourceNode>();
  let hold: AudioBuffer | undefined, pour: AudioBuffer | undefined;
  let offset = 0, next = cues.length;
  void decode(context, bank).then(b => { offset = sampleDelay(b); pour = b; }).catch(() => {});
  void decode(context, shake).then(b => { hold = b; }).catch(() => {});

  function source(buffer: AudioBuffer) {
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(context.destination);
    node.onended = () => { playing.delete(node); node.disconnect(); };
    playing.add(node);
    return node;
  }

  // Queue only the imminent event. A WebView stall must leave the later
  // impacts unplayed until their coin actually reaches the tray.
  function step(ms: number) {
    if (!pour || next >= cues.length) return;
    const latency = Math.min(36, 1000 * ((context.baseLatency || 0) + (context.outputLatency || 0)));
    const advance = Math.max(0, latency - 12);
    while (next < cues.length && cues[next].at - ms <= Math.max(30, advance + 10)) {
      const cue = cues[next++];
      const delay = Math.max(0, cue.at - cue.lead - ms - advance);
      source(pour).start(context.currentTime + delay / 1000, (cue.offset + offset) / 1000, cue.length / 1000);
    }
  }

  function stop() {
    next = cues.length;
    for (const node of playing) node.stop();
    playing.clear();
  }

  return {
    hold() {
      if (context.state !== 'running') void context.resume().catch(() => {});
      if (!hold || context.state !== 'running') return false;
      const node = source(hold);
      node.loop = true;
      node.loopEnd = Math.min(2.32, hold.duration);
      node.start();
      return true;
    },
    release() {
      if (!pour || context.state !== 'running') return false;
      next = 0;
      step(0);
      return true;
    },
    step, stop,
    dispose() {
      stop();
      void context.close().catch(() => {});
    },
  };
}
