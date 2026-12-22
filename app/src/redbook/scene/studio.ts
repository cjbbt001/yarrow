import {
  DataTexture, DepthTexture, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh,
  OrthographicCamera, RedFormat, RepeatWrapping, Scene, ShaderMaterial,
  TextureLoader, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three';
import front from './front.png';
import back from './back.png';
import { makeBamboo, makeCoin, makeTray } from './geometry';
import { bringForward, ease, moveCoin, moveTube } from './motion';
import { approach, FrameBudget, RETURN_MS, type ThrowClock } from './timing';
import { depthShader, fragmentShader, vertexShader } from './shaders';

export interface FrameState {
  phase: 'idle' | 'hold' | 'throw' | 'reset';
  faces: number[];
  round: number;
  closeup?: boolean;
  startedAt?: number;
  clock?: ThrowClock;
}

function noiseTexture() {
  const pixels = new Uint8Array(256 * 256);
  let seed = 2481;
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }
  const map = new DataTexture(pixels, 256, 256, RedFormat);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function createStudio(canvas: HTMLCanvasElement, onFail: () => void) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) throw new Error('WebGL2 unavailable');
  const gl = new WebGLRenderer({ canvas, context, alpha: true });
  gl.debug.onShaderError = onFail;
  const scene = new Scene();
  const eye = new Vector3(0, -.715, .7).normalize();
  const camera = new OrthographicCamera(-5.4, 5.4, 6.11, -4.69, .5, 60);
  camera.up.set(0, 0, 1);
  camera.position.copy(eye).multiplyScalar(31);
  camera.lookAt(0, 0, 0);

  // One depth pass from the upper left. All meshes share a single surface
  // program. Each coin has its own wear pattern and a real square aperture.
  const light = new OrthographicCamera(-7, 7, 7, -7, 1, 43);
  light.position.set(-.85, .45, 1.35).setLength(22);
  light.lookAt(0, 0, 0);
  light.updateMatrixWorld();
  const depth = new WebGLRenderTarget(448, 448, {depthTexture: new DepthTexture(448,448)});
  const noise = noiseTexture();
  const loader = new TextureLoader();
  let disposed = false;
  const loadMask = (src: string) => {
    const mask = loader.load(src, () => { if (!disposed) requestDraw(); }, undefined, () => {
      if (!disposed) onFail();
    });
    mask.flipY = false;
    return mask;
  };
  const obverse = loadMask(front);
  const reverseFace = loadMask(back);
  const uniforms = {
    eye: { value: eye },
    nearFocus: { value: 0 },
    Light: { value: new Matrix4().multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse) },
    shade: { value: depth.depthTexture },
    obverse: { value: obverse }, reverseFace: { value: reverseFace },
    noiseTable: { value: noise },
    ca: { value: new Vector3() }, cb: { value: new Vector3() }, cc: { value: new Vector3() },
    coinNormals: { value: [new Vector3(), new Vector3(), new Vector3()] },
    tube: { value: new Vector3() }, lip: { value: new Vector3() },
    tubeOpacity: { value: 1 }, coinOpacity: { value: 1 },
  };
  const depthMaterial = new ShaderMaterial({
    uniforms: { tubeOpacity: uniforms.tubeOpacity, coinOpacity: uniforms.coinOpacity },
    vertexShader, fragmentShader: depthShader, colorWrite: false,
  });
  const surface = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true });
  const tray = new Mesh(makeTray(), surface);
  tray.position.y = -1.24;
  const bamboo = new Mesh(makeBamboo(), surface);
  // Draw the opaque tray before the coins, then the hollow tube in the dissolve.
  tray.renderOrder = -1;
  bamboo.renderOrder = 1;
  const coins = [uniforms.ca, uniforms.cb, uniforms.cc].map(({ value }, index) => ({
    mesh: new Mesh(makeCoin(index), surface), groundShadow: value,
  }));
  scene.add(tray, bamboo, ...coins.map(c => c.mesh));

  let state: FrameState = {phase: 'idle', faces: [], round: 0};
  let began = performance.now();
  let held = 0;
  // Capture a cancelled gesture at its last rendered pose. A second press
  // during the descent can then pick up from that pose without snapping.
  const interruption = {
    position: bamboo.position.clone(), rotation: bamboo.quaternion.clone(),
    focus: 0, duration: 0,
  };
  let animation = 0;
  let previousTime = 0;
  const budget = new FrameBudget();
  let warmup = 6;
  let quality = Math.min(1.35, window.devicePixelRatio || 1);

  function render(elapsed: number) {
    const { phase, faces, round, closeup } = state;
    const resetting = phase === 'reset';
    const throwing = phase === 'throw';
    const retreat = closeup && throwing ? RETURN_MS / 1000 : 0;
    const pourTime = throwing ? Math.max(0, elapsed - retreat) : 0;
    const interrupted = elapsed < interruption.duration;
    const reveal = resetting ? ease(.03, .42, elapsed) : 1;
    bamboo.visible = !throwing || pourTime < 1.45;
    uniforms.tubeOpacity.value = reveal;
    uniforms.coinOpacity.value = resetting ? 1 - reveal : 1;
    uniforms.nearFocus.value = 0;
    if (bamboo.visible) {
      // Ease out the shake from the instant of release, independently of the pour.
      const gripTime = throwing ? held + Math.min(elapsed, retreat) : phase === 'hold' ? elapsed : 0;
      moveTube(bamboo, gripTime, pourTime, throwing ? elapsed : 0);
      let focus = 0;
      if (closeup && phase === 'hold') focus = approach(elapsed / .48);
      if (elapsed < retreat) focus = 1 - approach(elapsed / retreat);
      bamboo.scale.setScalar(1);
      if (focus > 0) bringForward(bamboo, focus);
      if (interrupted) {
        const mix = 1 - ease(0, interruption.duration, elapsed);
        bamboo.position.lerp(interruption.position, mix);
        bamboo.quaternion.slerp(interruption.rotation, mix);
        focus += (interruption.focus - focus) * mix;
        bamboo.scale.setScalar(1 + .86 * focus);
      }
      uniforms.nearFocus.value = focus;
      uniforms.tube.value.copy(bamboo.position);
      uniforms.lip.value.set(0, 0, 3.76 * bamboo.scale.z).applyQuaternion(bamboo.quaternion).add(bamboo.position);
    } else {
      uniforms.tube.value.set(0, 0, 10);
    }
    coins.forEach(({ mesh, groundShadow }, i) => {
      if (throwing || resetting) {
        moveCoin(mesh, bamboo, round, i, faces[i], resetting ? 1.95 : pourTime);
      } else {
        mesh.visible = false;
      }
      if (mesh.visible) {
        groundShadow.copy(mesh.position);
        uniforms.coinNormals.value[i].set(0, 0, 1).applyQuaternion(mesh.quaternion);
      } else {
        groundShadow.set(0, 0, 10);
      }
    });

    scene.overrideMaterial = depthMaterial;
    gl.setRenderTarget(depth);
    gl.render(scene, light);
    scene.overrideMaterial = null;
    gl.setRenderTarget(null);
    gl.render(scene, camera);
    return interrupted || phase === 'hold' || (throwing && pourTime < 1.95) || (resetting && elapsed < .42);
  }

  function fitCanvas() {
    const size = Math.min(640, Math.round(canvas.clientWidth * quality));
    if (size > 0 && (size !== canvas.width || size !== canvas.height)) gl.setSize(size, size, false);
  }
  function draw() {
    animation = 0;
    if (disposed || document.hidden) return;
    try {
      const now = performance.now();
      if (previousTime) {
        const adjust = budget.sample(now - previousTime, quality <= .8);
        if (adjust === 'simple') {
          onFail();
          return;
        }
        if (adjust === 'lower') {
          quality = Math.max(.8, quality * .7);
          fitCanvas();
        }
      }
      // Sample a few idle frames before the first hold. Ignore shader compilation.
      const active = render((state.clock?.elapsed ?? Math.max(0, now - began)) / 1000);
      previousTime = warmup === 6 ? 0 : now;
      if (warmup > 0) warmup--;
      if (active || warmup > 0) requestDraw();
      else {
        previousTime = 0;
        budget.reset();
      }
    } catch {
      onFail();
    }
  }
  function requestDraw() {
    if (!disposed && !animation && !document.hidden) animation = requestAnimationFrame(draw);
  }
  function resize() {
    fitCanvas();
    requestDraw();
  }
  function visibility() {
    previousTime = 0;
    budget.reset();
    if (!document.hidden) requestDraw();
    else {
      cancelAnimationFrame(animation);
      animation = 0;
    }
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  if (observer) observer.observe(canvas);
  else window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', visibility);
  resize();

  return {
    update(next: FrameState) {
      if (next.phase !== state.phase) {
        const now = next.startedAt ?? performance.now();
        const elapsed = (now - began) / 1000;
        if (next.phase === 'throw') held = state.phase === 'hold' ? elapsed : .58;
        const cancelled = state.closeup && state.phase === 'hold' && next.phase === 'idle';
        const pickedUp = next.closeup && next.phase === 'hold' && elapsed < interruption.duration;
        interruption.duration = cancelled ? Math.min(.32, .10 + elapsed * .5) : pickedUp ? .20 : 0;
        if (interruption.duration) {
          interruption.position.copy(bamboo.position);
          interruption.rotation.copy(bamboo.quaternion);
          interruption.focus = uniforms.nearFocus.value;
        }
        began = now;
      }
      state = next;
      requestDraw();
    },
    dispose() {
      disposed = true;
      document.removeEventListener('visibilitychange', visibility);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animation);
      for (const resource of [depth, depthMaterial, ...coins.map(c => c.mesh.geometry), tray.geometry, bamboo.geometry,
        surface, noise, obverse, reverseFace]) resource.dispose();
      gl.dispose();
    },
  };
}
