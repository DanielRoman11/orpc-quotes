import { vueConfig } from "@repo/eslint-config/base";

export default [
  ...vueConfig,
  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
  },
];
