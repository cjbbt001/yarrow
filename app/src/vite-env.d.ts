/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AI_MODE?: 'mock' | 'remote';
  readonly VITE_PLAUSIBLE_DOMAIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
