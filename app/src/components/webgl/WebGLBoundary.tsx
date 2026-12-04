import { Component, type ReactNode } from 'react';

let cachedWebGLSupport: boolean | null = null;

/** Checks whether WebGL context creation succeeds in the current browser. */
export function isWebGLAvailable(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    cachedWebGLSupport = Boolean(gl);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

interface WebGLBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface WebGLBoundaryState {
  hasError: boolean;
}

/** Catches WebGL runtime or shader compilation errors and falls back to clean 2D vector UI. */
export class WebGLBoundary extends Component<WebGLBoundaryProps, WebGLBoundaryState> {
  state: WebGLBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError || !isWebGLAvailable()) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
