import { resolve } from 'node:path'

import react from '@vitejs/plugin-react-swc'
import dts from 'vite-plugin-dts'
import { defineConfig } from 'vitest/config'

import packageJson from './package.json' with { type: 'json' }

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    dts({
      include: ['src/lib/'],
      exclude: ['src/lib/**/*.test.ts'],
      // One bundled declaration file per module format: index.d.mts and index.d.cts.
      bundleTypes: true,
      outDirs: [
        { dir: 'dist', moduleFormat: 'esm' },
        { dir: 'dist', moduleFormat: 'cjs' },
      ],
    }),
  ],
  resolve: {
    // Lets the demo import from 'reactivous' (see paths in tsconfig.json).
    tsconfigPaths: true,
  },
  // public/ holds demo assets only; keep them out of the published dist.
  publicDir: command === 'build' ? false : 'public',
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // you might want to disable it, if you don't have tests that rely on CSS
    // since parsing CSS is slow
    css: false,
  },
  build: {
    lib: {
      entry: resolve('src', 'lib/index.ts'),
      name: 'Reactivous',
      formats: ['es', 'umd'],
      // The package is "type": "module", so the UMD/CommonJS build needs a .cjs extension.
      fileName: (format) => format === 'es' ? 'reactivous.es.js' : 'reactivous.umd.cjs',
    },
    rolldownOptions: {
      external: [...Object.keys(packageJson.peerDependencies)],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
}))
