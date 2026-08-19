import { nodeConfig } from '@repo/eslint-config/node.mjs'

export default [
  ...nodeConfig,
  {
    rules: {
      'no-console': 'warn',
    },
  },
]
