// Render only the deterministic tilt. Coin faces and trajectories stay live.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { existsSync, writeFileSync } from 'node:fs';

const js = await build({
  stdin: {
    contents: `
      export * from './src/redbook/scene/shaders'
      export { makeBamboo } from './src/redbook/scene/geometry'
      export { moveTube } from './src/redbook/scene/motion'
      export * as THREE from 'three'
    `,
    resolveDir: process.cwd(),
  },
  bundle: true, format: 'iife', globalName: 'model', write: false,
});
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await chromium.launch({
  executablePath: existsSync(edge) ? edge : undefined,
  args: ['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: js.outputFiles[0].text });
  const result = await page.evaluate(() => {
    const { THREE: T, makeBamboo, moveTube, vertexShader, fragmentShader, depthShader } = model;
    const size = 256;
    const output = document.createElement('canvas');
    output.width = 8 * size;
    output.height = 4 * size;
    const ctx = output.getContext('2d');
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(2 * size, 2 * size);
    const scene = new T.Scene();
    const eye = new T.Vector3(0, -.715, .7).normalize();
    const camera = new T.OrthographicCamera(-2.7, 2.7, 2.7, -2.7, .5, 60);
    camera.up.set(0, 0, 1);
    const light = new T.OrthographicCamera(-7, 7, 7, -7, 1, 43);
    light.position.set(-.85, .45, 1.35).setLength(22);
    light.lookAt(0, 0, 0);
    light.updateMatrixWorld();
    const depth = new T.WebGLRenderTarget(512, 512, {depthTexture: new T.DepthTexture(512,512)});
    const pixels = new Uint8Array(256 * 256);
    let seed = 2481;
    for (let i=0; i<pixels.length; i++) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      pixels[i] = seed >>> 24;
    }
    const noise = new T.DataTexture(pixels,256,256,T.RedFormat);
    noise.wrapS = noise.wrapT = T.RepeatWrapping;
    noise.generateMipmaps = true;
    noise.minFilter = T.LinearMipmapLinearFilter;
    noise.magFilter = T.LinearFilter;
    noise.needsUpdate = true;
    const uniforms = {
      eye: { value: eye }, Light: { value: new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse) },
      shade: { value: depth.depthTexture }, noiseTable: { value: noise },
      tubeOpacity: {value: 1}, coinOpacity: {value: 0},
    };
    const depthMaterial = new T.ShaderMaterial({uniforms, vertexShader, fragmentShader:depthShader, colorWrite:false});
    const bamboo = new T.Mesh(makeBamboo(),new T.ShaderMaterial({uniforms,vertexShader,fragmentShader}));
    scene.add(bamboo);
    for (let index=0; index<32; index++) {
      moveTube(bamboo,1,index/36,1);
      const center = new T.Vector3(0,0,1.88).applyQuaternion(bamboo.quaternion).add(bamboo.position);
      camera.position.copy(center).addScaledVector(eye,31);
      camera.lookAt(center);
      scene.overrideMaterial = depthMaterial;
      renderer.setRenderTarget(depth);
      renderer.render(scene,light);
      scene.overrideMaterial = null;
      renderer.setRenderTarget(null);
      renderer.render(scene,camera);
      ctx.drawImage(renderer.domElement,(index%8)*size,Math.floor(index/8)*size,size,size);
    }
    return output.toDataURL('image/webp',.90);
  });
  if (!result.startsWith('data:image/webp;')) throw new Error('WebP unavailable');
  const bytes = Buffer.from(result.split(',')[1],'base64');
  console.log('Pour atlas',bytes.length);
  writeFileSync('src/redbook/scene/pour.webp',bytes);
} finally {
  await browser.close();
}
