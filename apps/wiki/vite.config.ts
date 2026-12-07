import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type PluginOption } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const appRoot = fileURLToPath(new URL('.', import.meta.url));
const monorepoUiEntry = path.resolve(appRoot, '../../libs/ui/src/index.ts');
const vendoredUiEntry = path.resolve(appRoot, 'vendor/ui/index.ts');
const diffwikiUiEntry = existsSync(monorepoUiEntry) ? monorepoUiEntry : vendoredUiEntry;

const config = defineConfig(async () => {
  const devtoolsPlugins: PluginOption[] = [];
  if (process.env.NODE_ENV !== 'production') {
    try {
      const { devtools } = await import('@tanstack/devtools-vite');
      devtoolsPlugins.push(devtools());
    } catch {
      // Optional dev-only dependency not installed in standalone package mode.
    }
  }

  return {
    base: process.env.DIFFWIKI_BASE || '/',
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '#': fileURLToPath(new URL('./src', import.meta.url)),
        '@diffwiki/ui': diffwikiUiEntry,
      },
      tsconfigPaths: true,
    },
    optimizeDeps: {
      exclude: ['diffwiki-core'],
    },
    plugins: [...devtoolsPlugins, tailwindcss(), tanstackStart(), viteReact()],
  };
});

export default config;
