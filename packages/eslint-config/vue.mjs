import pluginVue from "eslint-plugin-vue";
import globals from "globals";
import tseslint from "typescript-eslint";
import { config as baseConfig } from "./base.mjs";

/**
 * ESLint config for Vue 3 + TypeScript apps.
 *
 * @type {import('eslint').Linter.Config[]}
 */
export const vueConfig = [
  ...baseConfig,
  ...pluginVue.configs["flat/essential"],
  {
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
      },
    },
  },
  {
    rules: {
      "vue/multi-word-component-names": "off",
    },
  },
];
