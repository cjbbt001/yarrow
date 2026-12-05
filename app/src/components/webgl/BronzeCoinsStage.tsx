import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CoinFace } from '../../types';
import { WebGLBoundary } from './WebGLBoundary';

export interface BronzeCoinsStageProps {
  phase: 'idle' | 'holding' | 'tossing' | 'settled';
  holdProgress: number;
  holdArmed: boolean;
  faces?: [CoinFace, CoinFace, CoinFace];
  throwId: number;
  reducedMotion?: boolean;
  bottomInsetPx?: number;
  className?: string;
}

// Effective coin diameter is ~1.43 (radius 0.70 + bevel 0.014); keep >= 1.68 spacing across all states.
const REST_POSITIONS: [number, number, number][] = [
  [-1.08, 0.06, -0.44],
  [1.08, 0.06, -0.44],
  [0.0, 0.06, 1.18],
];

const CLUSTER_POSITIONS: [number, number, number][] = [
  [-0.86, 0.34, -0.34],
  [0.86, 0.38, -0.34],
  [0.0, 0.42, 1.10],
];

function createCoinGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.70, 0, Math.PI * 2, false);

  const holeSize = 0.19;
  const hole = new THREE.Path();
  hole.moveTo(-holeSize, -holeSize);
  hole.lineTo(holeSize, -holeSize);
  hole.lineTo(holeSize, holeSize);
  hole.lineTo(-holeSize, holeSize);
  hole.closePath();
  shape.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 48,
  });
  geom.center();
  geom.rotateX(-Math.PI / 2);
  return geom;
}

function createSquareRingFaceGeometry(facingUp: boolean): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.635, 0, Math.PI * 2, false);

  const holeSize = 0.19;
  const hole = new THREE.Path();
  hole.moveTo(-holeSize, -holeSize);
  hole.lineTo(holeSize, -holeSize);
  hole.lineTo(holeSize, holeSize);
  hole.lineTo(-holeSize, holeSize);
  hole.closePath();
  shape.holes.push(hole);

  const geom = new THREE.ShapeGeometry(shape, 48);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = x / 1.27 + 0.5;
    uvs[i * 2 + 1] = y / 1.27 + 0.5;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.rotateX(facingUp ? -Math.PI / 2 : Math.PI / 2);
  return geom;
}

/** Draw stylized Qing Manchu Boo-Ciowan (宝泉局) vertical mint marks with crisp vector Bezier strokes. */
function drawManchuMarks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  strokeColor: string,
  lineWidth: number,
) {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const leftX = cx - size * 0.295;
  const rightX = cx + size * 0.295;
  const topY = cy - size * 0.155;
  const botY = cy + size * 0.155;

  // Left: Manchu "Boo" (ᠪᠣᠣ) vertical glyph
  ctx.beginPath();
  // Head crown tick
  ctx.moveTo(leftX - 10, topY - 4);
  ctx.quadraticCurveTo(leftX, topY - 12, leftX + 12, topY + 6);
  // Central vertical spine
  ctx.moveTo(leftX, topY + 2);
  ctx.lineTo(leftX, botY - 18);
  // Upper belly loop
  ctx.moveTo(leftX, topY + 22);
  ctx.bezierCurveTo(leftX - 24, topY + 20, leftX - 24, topY + 52, leftX, topY + 50);
  // Second vowel tooth + loop
  ctx.moveTo(leftX, topY + 58);
  ctx.bezierCurveTo(leftX - 22, topY + 58, leftX - 22, topY + 88, leftX, topY + 86);
  // Sweeping tail stroke
  ctx.moveTo(leftX, botY - 22);
  ctx.quadraticCurveTo(leftX + 10, botY + 8, leftX - 18, botY + 18);
  ctx.stroke();

  // Right: Manchu "Ciowan" (ᠴᡳᠣᠸᠠᠨ) vertical glyph
  ctx.beginPath();
  // Initial slant hook
  ctx.moveTo(rightX - 14, topY + 8);
  ctx.quadraticCurveTo(rightX + 4, topY - 14, rightX + 14, topY + 4);
  // Central vertical spine
  ctx.moveTo(rightX, topY + 2);
  ctx.lineTo(rightX, botY - 16);
  // Left consonant tick + right tooth
  ctx.moveTo(rightX - 16, topY + 28);
  ctx.lineTo(rightX + 14, topY + 24);
  // Belly loop
  ctx.moveTo(rightX, topY + 44);
  ctx.bezierCurveTo(rightX + 24, topY + 42, rightX + 24, topY + 72, rightX, topY + 70);
  // Lower hook & final tail
  ctx.moveTo(rightX, botY - 34);
  ctx.quadraticCurveTo(rightX - 18, botY - 22, rightX, botY - 14);
  ctx.quadraticCurveTo(rightX + 14, botY + 6, rightX + 22, botY + 14);
  ctx.stroke();

  // Manchu diacritic dot next to lower stem
  ctx.beginPath();
  ctx.arc(rightX + 18, cy + 4, lineWidth * 0.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function createCoinTexture(side: CoinFace): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    // Warm antique bronze field
    const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 256);
    if (side === 'inscribed') {
      bgGrad.addColorStop(0, '#907F60');
      bgGrad.addColorStop(1, '#79694E');
    } else {
      bgGrad.addColorStop(0, '#857558');
      bgGrad.addColorStop(1, '#706147');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle cast bronze radial patina rings
    for (let r = 104; r < 248; r += 6) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = r % 12 === 0 ? 'rgba(255,248,232,0.06)' : 'rgba(34,26,16,0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Raised outer rim & inner square rim with patina
    ctx.beginPath();
    ctx.arc(cx, cy, 236, 0, Math.PI * 2);
    ctx.strokeStyle = '#534733';
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,245,220,0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = '#4E422F';
    ctx.lineWidth = 10;
    ctx.strokeRect(cx - 80, cy - 80, 160, 160);

    ctx.strokeStyle = 'rgba(255,245,220,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 88, cy - 88, 176, 176);

    if (side === 'inscribed') {
      ctx.font = '600 62px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const glyphs: Array<{ char: string; x: number; y: number }> = [
        { char: '乾', x: cx, y: 84 },
        { char: '隆', x: cx, y: size - 82 },
        { char: '通', x: cx + 152, y: cy + 2 },
        { char: '宝', x: cx - 152, y: cy + 2 },
      ];

      for (const g of glyphs) {
        // Subtle relief highlight & patina shadow
        ctx.fillStyle = 'rgba(255,245,220,0.22)';
        ctx.fillText(g.char, g.x - 1.5, g.y - 1.5);
        ctx.fillStyle = '#362B1D';
        ctx.fillText(g.char, g.x, g.y);
      }
    } else {
      drawManchuMarks(ctx, cx, cy, size, 'rgba(255,245,220,0.2)', 10);
      drawManchuMarks(ctx, cx + 1.5, cy + 1.5, size, '#362B1D', 9);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createCoinBumpTexture(side: CoinFace): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    ctx.beginPath();
    ctx.arc(cx, cy, 236, 0, Math.PI * 2);
    ctx.strokeStyle = '#DCDCDC';
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.strokeStyle = '#DCDCDC';
    ctx.lineWidth = 10;
    ctx.strokeRect(cx - 80, cy - 80, 160, 160);

    if (side === 'inscribed') {
      ctx.fillStyle = '#EAEAEA';
      ctx.font = '600 62px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('乾', cx, 84);
      ctx.fillText('隆', cx, size - 82);
      ctx.fillText('通', cx + 152, cy + 2);
      ctx.fillText('宝', cx - 152, cy + 2);
    } else {
      drawManchuMarks(ctx, cx, cy, size, '#EAEAEA', 9);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(20, 20, 19, 0.22)');
    grad.addColorStop(0.65, 'rgba(20, 20, 19, 0.14)');
    grad.addColorStop(1, 'rgba(20, 20, 19, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function CameraRig({ bottomInsetPx = 0 }: { bottomInsetPx?: number }) {
  const { camera, size } = useThree();

  useEffect(() => {
    const dir = new THREE.Vector3(0, 5.4, 3.3).normalize();
    const forward = dir.clone().negate();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const camUp = new THREE.Vector3().crossVectors(right, forward).normalize();

    const baseTarget = new THREE.Vector3(0, 0.08, 0.28);
    const aspect = Math.max(size.width, 1) / Math.max(size.height, 1);
    const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 36;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const insetFrac = Math.min(0.45, Math.max(0, bottomInsetPx / Math.max(size.height, 1)));
    const margin = 1.12;
    const u = (1 - insetFrac) / margin;

    const xs = [-2.0, 2.0];
    const ys = [0, 1.65];
    const zs = [-1.4, 2.15];

    let D = 4.6;
    for (const x of xs) {
      for (const y of ys) {
        for (const z of zs) {
          const v = new THREE.Vector3(x, y, z).sub(baseTarget);
          const vd = v.dot(dir);
          const vx = Math.abs(v.dot(right));
          const vy = v.dot(camUp);
          const dX = vd + (vx * margin) / (tanHalfFov * Math.max(aspect, 0.2));
          const dYTop = (vy / tanHalfFov + (insetFrac + u) * vd) / u;
          const dYBot = (-vy / tanHalfFov - (insetFrac - u) * vd) / u;
          D = Math.max(D, dX, dYTop, dYBot);
        }
      }
    }

    const offset = insetFrac * D * tanHalfFov;
    const lookAtTarget = baseTarget.clone().addScaledVector(camUp, -offset);
    camera.position.copy(lookAtTarget).addScaledVector(dir, D);
    camera.lookAt(lookAtTarget);

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height, bottomInsetPx]);

  return null;
}

function CoinsRig({
  phase,
  holdProgress,
  holdArmed,
  faces,
  throwId,
}: Omit<BronzeCoinsStageProps, 'reducedMotion' | 'className' | 'bottomInsetPx'>) {
  const coinRefs = useRef<(THREE.Group | null)[]>([null, null, null]);
  const shadowRefs = useRef<(THREE.Mesh | null)[]>([null, null, null]);
  const throwStartRef = useRef<number | null>(null);
  const lastThrowIdRef = useRef<number>(throwId);
  const pulseLightRef = useRef<THREE.PointLight | null>(null);

  const assets = useMemo(() => {
    const bodyGeom = createCoinGeometry();
    const topFaceGeom = createSquareRingFaceGeometry(true);
    const botFaceGeom = createSquareRingFaceGeometry(false);
    const shadowGeom = new THREE.CircleGeometry(0.74, 32);
    shadowGeom.rotateX(-Math.PI / 2);

    const inscribedTex = createCoinTexture('inscribed');
    const reverseTex = createCoinTexture('reverse');
    const inscribedBump = createCoinBumpTexture('inscribed');
    const reverseBump = createCoinBumpTexture('reverse');
    const shadowTex = createShadowTexture();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#8A7A5C',
      roughness: 0.56,
      metalness: 0.72,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: inscribedTex,
      bumpMap: inscribedBump,
      bumpScale: 0.018,
      roughness: 0.52,
      metalness: 0.68,
    });
    const botMat = new THREE.MeshStandardMaterial({
      map: reverseTex,
      bumpMap: reverseBump,
      bumpScale: 0.018,
      roughness: 0.56,
      metalness: 0.65,
    });
    const shadowMats = [0, 1, 2].map(
      () =>
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 1,
          depthWrite: false,
        }),
    );

    return {
      bodyGeom,
      topFaceGeom,
      botFaceGeom,
      shadowGeom,
      inscribedTex,
      reverseTex,
      inscribedBump,
      reverseBump,
      shadowTex,
      bodyMat,
      topMat,
      botMat,
      shadowMats,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.bodyGeom.dispose();
      assets.topFaceGeom.dispose();
      assets.botFaceGeom.dispose();
      assets.shadowGeom.dispose();
      assets.inscribedTex.dispose();
      assets.reverseTex.dispose();
      assets.inscribedBump.dispose();
      assets.reverseBump.dispose();
      assets.shadowTex.dispose();
      assets.bodyMat.dispose();
      assets.topMat.dispose();
      assets.botMat.dispose();
      assets.shadowMats.forEach((m) => m.dispose());
    };
  }, [assets]);

  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (throwId !== lastThrowIdRef.current) {
      lastThrowIdRef.current = throwId;
      throwStartRef.current = now;
    }

    if (pulseLightRef.current) {
      const targetIntensity = phase === 'holding' ? (holdArmed ? 3.2 : 1.2 * holdProgress) : 0.2;
      pulseLightRef.current.intensity += (targetIntensity - pulseLightRef.current.intensity) * 0.15;
    }

    const activeFaces: [CoinFace, CoinFace, CoinFace] = faces ?? ['inscribed', 'reverse', 'inscribed'];

    for (let i = 0; i < 3; i++) {
      const coin = coinRefs.current[i];
      const shadow = shadowRefs.current[i];
      if (!coin) continue;

      const rest = REST_POSITIONS[i];
      const cluster = CLUSTER_POSITIONS[i];
      const targetRotX = activeFaces[i] === 'inscribed' ? Math.PI * 6 : Math.PI * 7;
      const baseYaw = i === 0 ? -0.32 : i === 1 ? 0.38 : 0.1;

      if (phase === 'idle') {
        const floatY = rest[1] + Math.sin(now * 1.4 + i * 1.9) * 0.012;
        coin.position.lerp(new THREE.Vector3(rest[0], floatY, rest[2]), 0.12);
        coin.rotation.set(
          THREE.MathUtils.lerp(coin.rotation.x, 0, 0.12),
          THREE.MathUtils.lerp(coin.rotation.y, baseYaw, 0.12),
          THREE.MathUtils.lerp(coin.rotation.z, 0, 0.12),
        );
      } else if (phase === 'holding') {
        const t = Math.min(1, holdProgress);
        const jitterAmp = (0.012 + 0.032 * t) * (holdArmed ? 1.2 : 1);
        const jx = Math.sin(now * 34 + i * 2.4) * jitterAmp;
        const jz = Math.cos(now * 29 + i * 1.7) * jitterAmp;
        const tx = THREE.MathUtils.lerp(rest[0], cluster[0], t) + jx;
        const ty = Math.max(0.25, THREE.MathUtils.lerp(rest[1], cluster[1] + 0.12 * t, t));
        const tz = THREE.MathUtils.lerp(rest[2], cluster[2], t) + jz;

        coin.position.lerp(new THREE.Vector3(tx, ty, tz), 0.25);
        coin.rotation.set(
          Math.sin(now * 16 + i) * 0.2 * t,
          baseYaw + now * (0.8 + t * 2.5),
          Math.cos(now * 18 + i) * 0.18 * t,
        );
      } else {
        const elapsed = throwStartRef.current !== null ? Math.max(0, now - throwStartRef.current) : 2;
        const stagger = i * 0.055;
        const u = Math.max(0, elapsed - stagger);

        let arcY = rest[1];
        let zArc = 0;
        let rotProgress = 1;
        let tiltZ = 0;

        if (u < 0.62) {
          const p = u / 0.62;
          arcY = rest[1] + Math.sin(p * Math.PI) * (1.16 + i * 0.08);
          zArc = Math.sin(p * Math.PI) * 0.48;
          rotProgress = Math.min(1, p * 1.05);
          tiltZ = Math.sin(p * Math.PI * 3 + i) * 0.45;
        } else if (u < 0.90) {
          const p = (u - 0.62) / 0.28;
          arcY = rest[1] + Math.sin(p * Math.PI) * 0.22;
          rotProgress = 1;
          tiltZ = Math.sin(p * Math.PI) * (i === 1 ? -0.14 : 0.12);
        } else if (u < 1.12) {
          const p = (u - 0.90) / 0.22;
          arcY = rest[1] + Math.sin(p * Math.PI) * 0.04;
        }

        const rotX = THREE.MathUtils.lerp(0.2, targetRotX, rotProgress);
        const minFloorY =
          0.06 + 0.72 * Math.abs(Math.sin(rotX)) + 0.72 * Math.abs(Math.sin(tiltZ)) * 0.4;
        const y = Math.max(arcY, minFloorY);

        const flyLerp = u < 0.62 ? Math.min(1, u / 0.62) : 1;
        const px = THREE.MathUtils.lerp(cluster[0], rest[0], flyLerp);
        const pz = THREE.MathUtils.lerp(cluster[2], rest[2], flyLerp) + zArc;

        coin.position.set(px, y, pz);
        coin.rotation.set(
          rotX,
          baseYaw + (1 - flyLerp) * (i % 2 === 0 ? 1.8 : -1.6),
          tiltZ,
        );
      }

      if (shadow) {
        const h = Math.max(0, coin.position.y - 0.06);
        shadow.position.set(coin.position.x, 0.008, coin.position.z);
        const s = Math.max(0.45, 1 - h * 0.22);
        shadow.scale.set(s, 1, s);
        (shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(0.22, 1 - h * 0.35);
      }
    }
  });

  return (
    <>
      <ambientLight intensity={1.35} color="#FAF9F5" />
      <directionalLight position={[3.5, 6.5, 3.2]} intensity={2.2} color="#FFF8EC" />
      <directionalLight position={[-4, 3, -2]} intensity={0.85} color="#E9E6DC" />
      <pointLight ref={pulseLightRef} position={[0, 1.4, 0.4]} intensity={0.2} distance={5} color="#AC1F18" />

      {[0, 1, 2].map((idx) => (
        <group key={idx}>
          <group
            ref={(el) => {
              coinRefs.current[idx] = el;
            }}
            position={REST_POSITIONS[idx]}
          >
            <mesh geometry={assets.bodyGeom} material={assets.bodyMat} />
            <mesh position={[0, 0.055, 0]} geometry={assets.topFaceGeom} material={assets.topMat} />
            <mesh position={[0, -0.055, 0]} geometry={assets.botFaceGeom} material={assets.botMat} />
          </group>
          <mesh
            ref={(el) => {
              shadowRefs.current[idx] = el;
            }}
            position={[REST_POSITIONS[idx][0], 0.008, REST_POSITIONS[idx][2]]}
            geometry={assets.shadowGeom}
            material={assets.shadowMats[idx]}
          />
        </group>
      ))}
    </>
  );
}

function CoinsVectorFallback({
  faces = ['inscribed', 'reverse', 'inscribed'],
  bottomInsetPx = 0,
}: {
  faces?: [CoinFace, CoinFace, CoinFace];
  bottomInsetPx?: number;
}) {
  const coords = [
    { cx: 100, cy: 96 },
    { cx: 220, cy: 96 },
    { cx: 160, cy: 164 },
  ];
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ paddingBottom: bottomInsetPx }}
    >
      <svg
        viewBox="0 0 320 240"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        aria-hidden="true"
      >
        {coords.map((pt, i) => (
          <g key={i} transform={`translate(${pt.cx}, ${pt.cy})`}>
            <circle
              r="30"
              fill={faces[i] === 'inscribed' ? '#8A7A5C' : '#7B6D52'}
              stroke="#534733"
              strokeWidth="1.6"
            />
            <circle r="25" fill="none" stroke="rgba(255,248,232,0.2)" strokeWidth="0.8" />
            {faces[i] === 'inscribed' ? (
              <g
                fill="#362B1D"
                fontSize="8"
                fontWeight="600"
                fontFamily="Songti SC, STSong, serif"
                textAnchor="middle"
                dominantBaseline="central"
              >
                <text x="0" y="-16">乾</text>
                <text x="0" y="16">隆</text>
                <text x="16" y="0">通</text>
                <text x="-16" y="0">宝</text>
              </g>
            ) : (
              <g stroke="#362B1D" strokeWidth="1.4" strokeLinecap="round" fill="none">
                <path d="M-16 -7 C-14 -10 -12 -6 -16 -3 L-16 9 M-16 0 C-21 0 -21 6 -16 6" />
                <path d="M16 -7 C14 -10 12 -6 16 -3 L16 9 M16 -1 C21 -1 21 5 16 5" />
              </g>
            )}
            <rect
              x="-8"
              y="-8"
              width="16"
              height="16"
              rx="1"
              fill="#F2F0E8"
              stroke="#534733"
              strokeWidth="1.4"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Three.js / R3F 3D matte bronze square-holed coins (乾隆通宝 & Manchu reverse) with non-clipping toss physics. */
export function BronzeCoinsStage({
  phase,
  holdProgress,
  holdArmed,
  faces,
  throwId,
  reducedMotion = false,
  bottomInsetPx = 0,
  className = '',
}: BronzeCoinsStageProps) {
  if (reducedMotion) {
    return (
      <div className={`h-full w-full ${className}`}>
        <CoinsVectorFallback faces={faces} bottomInsetPx={bottomInsetPx} />
      </div>
    );
  }

  return (
    <WebGLBoundary
      fallback={
        <div className={`h-full w-full ${className}`}>
          <CoinsVectorFallback faces={faces} bottomInsetPx={bottomInsetPx} />
        </div>
      }
    >
      <div className={`h-full w-full ${className}`}>
        <Canvas
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 5.4, 3.3], fov: 36 }}
        >
          <CameraRig bottomInsetPx={bottomInsetPx} />
          <CoinsRig
            phase={phase}
            holdProgress={holdProgress}
            holdArmed={holdArmed}
            faces={faces}
            throwId={throwId}
          />
        </Canvas>
      </div>
    </WebGLBoundary>
  );
}
