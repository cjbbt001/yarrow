// Run with node scripts/bake-redbook-coins.mjs in app. No server required.
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../src/redbook/scene');
const scene = out;
const files = ['obverse', 'reverse'];
const masks = ['front', 'back'].map(name =>
  'data:image/png;base64,' + readFileSync(resolve(scene, name + '.png')).toString('base64'));

// Keep studio's surface vertex shader, cast geometry, face orientation,
// noise and stamp functions. Replace the room and floor with a macro light.
const metal = `
void main() {
  vec2 p = P.xy / 1.046;
  float r = length(p);
  float box = max(abs(L.x), abs(L.y));
  vec2 seed = vec2(9.2, 4.7) * sign(L.z);
  float age = grain(p*5.2 + seed);
  float dust = grain(p*103. + seed);
  float tarnish = grain(p*28. + dust*.45 + seed);
  float pits = smoothstep(.63, .8, .54*dust + .46*tarnish);
  float grit = n(p*226. + seed);
  float worn = .50*(age-.5) + .27*(tarnish-.5) + .17*(dust-.5);
  float rim = max(smoothstep(.737,.793,r), 1.-smoothstep(.279,.318,box));
  vec2 uv = vec2(p.x,-p.y)*.5+.5 + .0029*vec2(tarnish-.5,dust-.5);
  float ink = stamp(uv, .7);
  float etch = smoothstep(.05,.88,ink+.23*stamp(uv,2.1));
  vec2 e = vec2(.0035,0.);
  vec2 bevel = vec2(stamp(uv+e,1.2)-stamp(uv-e,1.2),
                    stamp(uv-e.yx,1.2)-stamp(uv+e.yx,1.2));
  vec2 edge = vec2(stamp(uv+e*.65,.35)-stamp(uv-e*.65,.35),
                   stamp(uv-e.yx*.65,.35)-stamp(uv+e.yx*.65,.35));
  float raised = max(rim,etch);
  float shadow = .52*stamp(uv+vec2(-.005,-.005),1.55)
               + .25*stamp(uv+vec2(-.008,-.009),2.3)
               + .23*stamp(uv,2.85);
  float cavity = 1.-.79*(1.-etch)*shadow;
  cavity *= 1. - .41*bell(r-.737,.047) - .31*bell(box-.317,.032);
  // Worn brass and the fragmentary oxide left at the foot of a raised stroke.
  float green = .45*age+.29*tarnish+.19*dust+.07*grit;
  float oxide = (1.-smoothstep(.305,.443,green-.044*shadow))*(1.-.78*raised);
  float radial = grain(vec2(r*175., atan(p.y,p.x)*2.9));
  float polish = .235 + .387*rim + .535*etch*(1.-rim);
  polish += worn*(1.-.09*raised) + .26*(radial-.5)*rim - .46*pits;
  polish += .051*bell(r-.959,.009) - .048*bell(r-.938,.023);
  vec3 color = mix(vec3(.146,.086,.048),vec3(.921,.704,.398),clamp(polish,0.,1.));
  vec3 verde = mix(vec3(.106,.202,.157),vec3(.228,.444,.362),tarnish);
  color = mix(color,verde,oxide);
  vec2 bump = vec2((dust-.5)*.295 + (grit-.5)*.12,(n(p*151.)-.5)*.18);
  bump += p*(radial-.5)*.23*rim;
  vec3 normal = normalize(normalize(N) + vec3(bump - bevel*.72 - edge*.61,0.));
  vec3 key = normalize(vec3(-.82,.77,1.14));
  vec3 refl = reflect(vec3(0.,0.,-1.),normal);
  float shine = max(0.,dot(refl,key));
  float fill = max(0.,dot(refl,normalize(vec3(.76,-.91,.46))));
  float direct = max(0.,dot(normal,key));
  float band = bell(p.x-.41*p.y+.62,.27);
  float streak = bell(p.x+.48*p.y-.84,.22);
  float top = .07*(p.y-p.x);
  color *= vec3(.525,.49,.457) + normal.z*.16 + vec3(.52,.48,.43)*direct + top;
  float soft = .076 + .166*band + .089*streak;
  color += vec3(1.,.906,.732)*soft*raised*(.32+.68*normal.z);
  float hot = .45*pow(shine,26.) + .26*pow(shine,6.) + .17*pow(fill,11.);
  color += vec3(1.,.874,.627)*(hot*(.36+.64*raised))*(1.-.84*oxide);
  color *= cavity;
  // The fine dark line is the rounded outside of the casting, not a drop shadow.
  color *= 1.-.43*smoothstep(.963,1.,r);
  color += .043*(grit-.5) + .014*(h(gl_FragCoord.xy)-.5);
  gl_FragColor = vec4(clamp(color,0.,1.),1.);
}
`;

async function bake({ masks, metal, size }) {
  const { T, makeCoin, vertexShader, fragmentShader } = window.studio;
  const fragment = fragmentShader.slice(0,fragmentShader.indexOf('float shad(')) +
    fragmentShader.slice(fragmentShader.indexOf('float stamp('), fragmentShader.indexOf('void main()')) + metal;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(size*3, size*3, false);
  const scene = new T.Scene();
  const span = 1.049;
  const camera = new T.OrthographicCamera(-span,span,span,-span,.1,8);
  camera.position.z = 3;
  const loader = new T.TextureLoader();
  const [obverse,reverseFace] = await Promise.all(masks.map(src => loader.loadAsync(src)));
  obverse.flipY = reverseFace.flipY = false;
  const pixels = new Uint8Array(256*256);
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
  const material = new T.ShaderMaterial({
    vertexShader, fragmentShader: fragment,
    uniforms: { obverse:{value:obverse}, reverseFace:{value:reverseFace}, noiseTable:{value:noise} },
  });
  const coin = new T.Mesh(makeCoin(0),material);
  scene.add(coin);
  const images = [];
  for (const face of [0,1]) {
    coin.rotation.y = face*Math.PI;
    renderer.render(scene,camera);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.canvas.width = ctx.canvas.height = size;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(renderer.domElement,0,0,size,size);
    const alpha = (x,y) => ctx.getImageData(x,y,1,1).data[3];
    if (alpha(size/2,size/2) || alpha(0,0) || alpha(size/2,size/10) !== 255)
      throw new Error('Missing casting or transparent aperture');
    images.push(ctx.canvas);
  }
  for (const quality of [.955,.94,.925,.91,.89,.87]) {
    const urls = images.map(c => c.toDataURL('image/webp',quality).split(',')[1]);
    if (urls.reduce((n,url) => n + url.length*.75,0)<149000) return { urls, quality };
  }
  throw new Error('Exceeded combined WebP budget');
}

const bundle = await build({
  stdin: { contents: `
    import * as T from 'three';
    import { makeCoin } from './geometry.ts';
    import { vertexShader, fragmentShader } from './shaders.ts';
    window.studio = { T, makeCoin, vertexShader, fragmentShader };
  `, resolveDir: scene }, bundle:true, write:false, minify:true,
});
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync(edge) ? edge : undefined),
  args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  page.on('console',m => { if (m.type() === 'error') console.error(m.text()); });
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  const {urls,quality} = await page.evaluate(bake,{masks,metal,size:440});
  for (const [index,url] of urls.entries()) {
    const bytes = Buffer.from(url,'base64');
    const file = files[index]+'.webp';
    writeFileSync(resolve(out,file),bytes);
    console.log(file,bytes.length,'bytes at',quality);
  }
} finally {
  await browser.close();
}
