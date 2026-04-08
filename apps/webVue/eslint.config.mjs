import { vueConfig } from '@repo/eslint-config/vue'

export default [
  ...vueConfig,
  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
  },
]
