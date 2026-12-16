import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'

import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vite'

import dts from 'vite-plugin-dts'
import tsConfigPaths from 'vite-tsconfig-paths'
import * as packageJson from './package.json'
// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tsConfigPaths(),
    dts({
      include: ['src/lib/'],
      exclude: ['src/lib/**/*.test.ts'],
      // Bundle the declarations into one file, then copy it for CommonJS consumers.
      rollupTypes: true,
      afterBuild: () => {
        copyFileSync(resolve('dist', 'index.d.ts'), resolve('dist', 'index.d.cts'))
      },
    }),
  ],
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
    rollupOptions: {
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
