import globals from 'globals'

const browser = {
  ...globals.browser,
  DEV: 'readonly',
  GPUBufferUsage: 'readonly',
  GPUTextureUsage: 'readonly',
}
export default [
  { ignores: ['dist/**', 'build/**', 'node_modules/**', '.venv/**'] },
  {
    files: ['src/**/*.js', 'tools/**/*.mjs', 'tests/**/*.mjs', 'tools/*.cjs'],
    languageOptions: { ecmaVersion: 'latest', globals: browser },
    rules: {
      'no-undef': 'error',
      'no-const-assign': 'error',
      'no-redeclare': 'error',
      'no-unreachable': 'error',
      'no-duplicate-imports': 'error',
      'no-dupe-keys': 'error',
      'no-import-assign': 'error',
      'no-async-promise-executor': 'error',
      'no-unsafe-finally': 'error',
    },
  },
  {
    files: ['src/scene/**/*.js', 'src/materials/**/*.js', 'tools/**/*.{mjs,cjs}', 'tests/**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
]
