import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WebGLBoundary } from './WebGLBoundary';

export interface InkWashCanvasProps {
  intensity?: number;
  pulse?: number;
  pointer?: { x: number; y: number };
  reducedMotion?: boolean;
  className?: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uIntensity;
  uniform float uPulse;
  uniform vec2 uPointer;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);

    float flow = fbm(p * 2.4 + vec2(uTime * 0.035, -uTime * 0.025));
    float flow2 = fbm(p * 4.2 - vec2(uTime * 0.02, flow * 0.85));

    float inkCloud = smoothstep(0.24, 0.78, flow);
    float inkDetail = smoothstep(0.30, 0.82, flow2);

    float distCenter = length(p);
    float distPointer = length(p - ptr);

    float centerRing = smoothstep(0.028, 0.0, abs(sin(distCenter * 18.0 - uTime * 0.65) * 0.035)) * 0.45;
    float pointerWash = exp(-distPointer * 3.0) * (0.45 + 0.55 * inkDetail);
    float edgeVignette = smoothstep(0.35, 0.95, distCenter) * (0.25 + 0.75 * inkCloud);

    float density = (inkCloud * 0.52 + inkDetail * 0.22 + pointerWash * 0.48 + centerRing * 0.35 + edgeVignette * 0.28) * uIntensity;
    float inkAlpha = clamp(density * (0.16 + uPulse * 0.09), 0.0, 0.28);

    vec3 inkColor = vec3(0.078, 0.078, 0.075);
    vec3 crimsonColor = vec3(0.675, 0.122, 0.094);
    float crimsonWeight = clamp(uPulse * pointerWash * 0.7, 0.0, 0.45);
    vec3 finalColor = mix(inkColor, crimsonColor, crimsonWeight);

    gl_FragColor = vec4(finalColor, inkAlpha);
  }
`;

function InkShaderQuad({
  intensity,
  pulse,
  pointer,
}: {
  intensity: number;
  pulse: number;
  pointer: { x: number; y: number };
}) {
  const { size } = useThree();
  const smoothRef = useRef({
    intensity,
    pulse,
    px: pointer.x,
    py: pointer.y,
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: intensity },
      uPulse: { value: pulse },
      uPointer: { value: new THREE.Vector2(pointer.x, pointer.y) },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
    }),
    [],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
      }),
    [uniforms],
  );

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerp = 1 - Math.exp(-dt * 6);
    smoothRef.current.intensity += (intensity - smoothRef.current.intensity) * lerp;
    smoothRef.current.pulse += (pulse - smoothRef.current.pulse) * lerp;
    smoothRef.current.px += (pointer.x - smoothRef.current.px) * lerp;
    smoothRef.current.py += (pointer.y - smoothRef.current.py) * lerp;

    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uIntensity.value = smoothRef.current.intensity;
    uniforms.uPulse.value = smoothRef.current.pulse;
    uniforms.uPointer.value.set(smoothRef.current.px, smoothRef.current.py);
    uniforms.uResolution.value.set(size.width, size.height);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function StaticInkRings({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 360"
      className={`pointer-events-none h-full w-full ${className}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="inkWashFallbackGrad" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="rgba(20, 20, 19, 0.04)" />
          <stop offset="55%" stopColor="rgba(20, 20, 19, 0.09)" />
          <stop offset="100%" stopColor="rgba(20, 20, 19, 0.14)" />
        </radialGradient>
      </defs>
      <rect width="360" height="360" fill="url(#inkWashFallbackGrad)" />
      <circle cx="180" cy="180" r="142" fill="none" stroke="rgba(20, 20, 19, 0.14)" strokeWidth="1" />
      <circle cx="180" cy="180" r="100" fill="rgba(233, 230, 220, 0.45)" stroke="rgba(20, 20, 19, 0.14)" strokeWidth="1" />
      <circle cx="180" cy="180" r="58" fill="none" stroke="rgba(20, 20, 19, 0.14)" strokeWidth="1" />
    </svg>
  );
}

/** Low-contrast Xuan-paper ink diffusion background layer with reduced-motion SVG fallback. */
export function InkWashCanvas({
  intensity = 0.85,
  pulse = 0,
  pointer = { x: 0.5, y: 0.5 },
  reducedMotion = false,
  className = '',
}: InkWashCanvasProps) {
  if (reducedMotion) {
    return <StaticInkRings className={className} />;
  }

  return (
    <WebGLBoundary fallback={<StaticInkRings className={className} />}>
      <div className={`pointer-events-none relative h-full w-full ${className}`}>
        <StaticInkRings className="absolute inset-0 opacity-75" />
        <Canvas
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 0, 1], fov: 50 }}
          className="h-full w-full"
        >
          <InkShaderQuad intensity={intensity} pulse={pulse} pointer={pointer} />
        </Canvas>
      </div>
    </WebGLBoundary>
  );
}
