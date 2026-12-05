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

const REST_POSITIONS: [number, number, number][] = [
  [-1.12, 0.06, -0.34],
  [1.08, 0.06, -0.44],
  [-0.02, 0.06, 0.92],
];

const CLUSTER_POSITIONS: [number, number, number][] = [
  [-0.64, 0.16, -0.18],
  [0.62, 0.2, -0.22],
  [0.0, 0.24, 0.56],
];

function createCoinGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.74, 0, Math.PI * 2, false);

  const holeSize = 0.2;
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
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 48,
  });
  geom.center();
  geom.rotateX(-Math.PI / 2);
  return geom;
}

function createSquareRingFaceGeometry(facingUp: boolean): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.67, 0, Math.PI * 2, false);

  const holeSize = 0.2;
  const hole = new THREE.Path();
  hole.moveTo(-holeSize, -holeSize);
  hole.lineTo(holeSize, -holeSize);
  hole.lineTo(holeSize, holeSize);
  hole.lineTo(-holeSize, holeSize);
  hole.closePath();
  shape.holes.push(hole);

  const geom = new THREE.ShapeGeometry(shape, 48);
  // Normalize UVs cleanly across [-0.67, 0.67] -> [0, 1]
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x / 1.34) + 0.5;
    uvs[i * 2 + 1] = (y / 1.34) + 0.5;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.rotateX(facingUp ? -Math.PI / 2 : Math.PI / 2);
  return geom;
}

function createCoinTexture(side: CoinFace): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = side === 'inscribed' ? '#8A7A5C' : '#807054';
    ctx.fillRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;

    // Brushed radial grain rings
    for (let r = 56; r < 124; r += 4) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = r % 8 === 0 ? 'rgba(255,248,232,0.08)' : 'rgba(40,32,20,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Outer & inner patina edge
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.strokeStyle = '#5D503A';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.strokeStyle = '#5D503A';
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 40, cy - 40, 80, 80);

    if (side === 'inscribed') {
      ctx.fillStyle = '#3C3223';
      ctx.font = '600 28px "Songti SC", "STSong", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('开', cx, 42);
      ctx.fillText('元', cx, size - 40);
      ctx.fillText('通', cx + 76, cy + 1);
      ctx.fillText('宝', cx - 76, cy + 1);
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, 76, -0.5, 0.5);
      ctx.strokeStyle = 'rgba(60, 50, 35, 0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 76, Math.PI - 0.5, Math.PI + 0.5);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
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

    const baseTarget = new THREE.Vector3(0, 0.06, 0.22);
    const aspect = Math.max(size.width, 1) / Math.max(size.height, 1);
    const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 36;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const insetFrac = Math.min(0.45, Math.max(0, bottomInsetPx / Math.max(size.height, 1)));
    const margin = 1.12;
    const u = (1 - insetFrac) / margin;

    const xs = [-1.95, 1.95];
    const ys = [0, 1.45];
    const zs = [-1.3, 2.05];

    let D = 4.5;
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
    const shadowGeom = new THREE.CircleGeometry(0.78, 32);
    shadowGeom.rotateX(-Math.PI / 2);

    const inscribedTex = createCoinTexture('inscribed');
    const reverseTex = createCoinTexture('reverse');
    const shadowTex = createShadowTexture();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#8A7A5C',
      roughness: 0.58,
      metalness: 0.72,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: inscribedTex,
      roughness: 0.54,
      metalness: 0.68,
    });
    const botMat = new THREE.MeshStandardMaterial({
      map: reverseTex,
      roughness: 0.58,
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
      const baseYaw = i === 0 ? -0.35 : i === 1 ? 0.42 : 0.12;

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
        const jitterAmp = (0.015 + 0.042 * t) * (holdArmed ? 1.25 : 1);
        const jx = Math.sin(now * 34 + i * 2.4) * jitterAmp;
        const jz = Math.cos(now * 29 + i * 1.7) * jitterAmp;
        const tx = THREE.MathUtils.lerp(rest[0], cluster[0], t) + jx;
        const ty = THREE.MathUtils.lerp(rest[1], cluster[1] + 0.14 * t, t);
        const tz = THREE.MathUtils.lerp(rest[2], cluster[2], t) + jz;

        coin.position.lerp(new THREE.Vector3(tx, ty, tz), 0.25);
        coin.rotation.set(
          Math.sin(now * 16 + i) * 0.24 * t,
          baseYaw + now * (0.8 + t * 2.5),
          Math.cos(now * 18 + i) * 0.22 * t,
        );
      } else {
        const elapsed = throwStartRef.current !== null ? Math.max(0, now - throwStartRef.current) : 2;
        const stagger = i * 0.055;
        const u = Math.max(0, elapsed - stagger);

        let y = rest[1];
        let zArc = 0;
        let rotProgress = 1;
        let tiltZ = 0;

        if (u < 0.62) {
          const p = u / 0.62;
          y = rest[1] + Math.sin(p * Math.PI) * (1.12 + i * 0.08);
          zArc = Math.sin(p * Math.PI) * 0.6;
          rotProgress = Math.min(1, p * 1.05);
          tiltZ = Math.sin(p * Math.PI * 3 + i) * 0.55;
        } else if (u < 0.90) {
          const p = (u - 0.62) / 0.28;
          y = rest[1] + Math.sin(p * Math.PI) * 0.24;
          rotProgress = 1;
          tiltZ = Math.sin(p * Math.PI) * (i === 1 ? -0.18 : 0.16);
        } else if (u < 1.12) {
          const p = (u - 0.90) / 0.22;
          y = rest[1] + Math.sin(p * Math.PI) * 0.05;
        }

        const flyLerp = u < 0.62 ? Math.min(1, u / 0.62) : 1;
        const px = THREE.MathUtils.lerp(cluster[0], rest[0], flyLerp);
        const pz = THREE.MathUtils.lerp(cluster[2], rest[2], flyLerp) + zArc;

        coin.position.set(px, y, pz);
        coin.rotation.set(
          THREE.MathUtils.lerp(0.2, targetRotX, rotProgress),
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
            <mesh position={[0, 0.056, 0]} geometry={assets.topFaceGeom} material={assets.topMat} />
            <mesh position={[0, -0.056, 0]} geometry={assets.botFaceGeom} material={assets.botMat} />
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
    { cx: 108, cy: 96 },
    { cx: 212, cy: 96 },
    { cx: 160, cy: 158 },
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
            <circle r="28" fill={faces[i] === 'inscribed' ? '#8A7A5C' : '#7B6D52'} stroke="#6E6047" strokeWidth="1.5" />
            <circle r="23" fill="none" stroke="rgba(255,248,232,0.22)" strokeWidth="0.8" />
            <rect x="-7" y="-7" width="14" height="14" rx="1" fill="#F2F0E8" stroke="#6E6047" strokeWidth="1.2" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Three.js / R3F 3D matte bronze square-holed coins with hold-tension & toss physics. */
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
