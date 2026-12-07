import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  // React app (apps/wiki) and private UI library (libs/ui) — browser globals + react-hooks rules
  {
    files: ['apps/wiki/**/*.{ts,tsx}', 'libs/ui/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  {
    ignores: [
      '**/dist/',
      '**/dist-static/',
      '**/node_modules/',
      '**/vendor/',
      '**/.tanstack/',
      '**/.output/',
      '**/routeTree.gen.ts',
    ],
  },
);
