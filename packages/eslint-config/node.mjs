import globals from "globals";
import { config as baseConfig } from "./base.mjs";

/**
 * ESLint config for backend and Node.js packages.
 *
 * @type {import('eslint').Linter.Config[]}
 */
export const nodeConfig = [
  ...baseConfig,
  {
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
];
