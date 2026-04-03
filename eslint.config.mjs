import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      'indent': [ 'warn', 2 ],
      'semi': [ 'warn', 'never' ],
      'quotes': [ 'warn', 'single', { 'avoidEscape': true } ],
      'jsx-quotes': [ 'warn', 'prefer-single' ],
      'object-curly-spacing': [ 'warn', 'always' ],
      'array-bracket-spacing': [ 'warn', 'always' ],
      'react/jsx-curly-spacing': [ 'warn', { 'when': 'always', 'children': true } ],
      'react/jsx-max-props-per-line': [ 'warn', { 'maximum': 1, 'when': 'multiline' } ],
      'react/jsx-closing-bracket-location': [ 'warn', 'line-aligned' ],
      'react/jsx-first-prop-new-line': [ 'warn', 'multiline' ],
      '@typescript-eslint/no-explicit-any': [ 'warn' ]
    }
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    'src/api/api.js',
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
])

export default eslintConfig
