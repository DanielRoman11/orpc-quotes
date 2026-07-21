import { nodeConfig } from '@repo/eslint-config/node'

export default [
  ...nodeConfig,
  {
    rules: {
      'no-console': 'warn',
    },
  },
]
