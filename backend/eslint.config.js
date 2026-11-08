// @ts-check
import js from '@eslint/js';
import globals from 'globals';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import vitest from '@vitest/eslint-plugin';
import eslintConfigPrettier from 'eslint-config-prettier';

export default defineConfig([
  // Global Ignores
  {
    ignores: ['dist/**', 'build/**', 'coverage/**', 'node_modules/**'],
  },

  //  Base ESLint Recommended Rules
  js.configs.recommended,

  // TypeScript Recommended Rules
  ...tseslint.configs.recommended,

  // Project-wide JavaScript & TypeScript Settings
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^req|^res|^next|_',
          varsIgnorePattern: '^_',
        },
      ],
    },
  },

  // Vitest Test Files Configuration
  {
    files: ['tests/**/*.{js,ts}', '**/*.test.{js,ts}', '**/*.spec.{js,ts}'],
    plugins: {
      vitest,
    },
    rules: {
      ...vitest.configs.recommended.rules,
      'vitest/consistent-test-it': ['error', { fn: 'test' }],
    },
  },

  // Type-checked rules ONLY for TypeScript files (inside src)
  // Needed for @typescript async await checks
  {
    files: ['src/**/*.{ts,mts,cts}'], // or ['**/*.{ts,mts,cts}']
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
    rules: {
      // Explicitly enable the async safety rules
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
    },
  },

  // Prettier Config (MUST BE ABSOLUTE LAST)
  eslintConfigPrettier,
]);
