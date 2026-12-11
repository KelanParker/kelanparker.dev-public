// @ts-check
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default defineConfig(
  {
    ignores: [
      'dist/',
      'dist-preview/',
      '.astro/',
      'node_modules/',
      'test-results/',
      'playwright-report/',
      'artifacts/',
    ],
  },
  tseslint.configs.recommended,
  astro.configs.recommended,
);
