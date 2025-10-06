import { defineConfig, loadEnv } from 'vite'
import { ViteEjsPlugin } from 'vite-plugin-ejs'
import dynamicImport from 'vite-plugin-dynamic-import'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  return {
    root: './src',
    publicDir: '../public',
    define: {
      'process.env': env
    },
    server: {
      port: 8000
    },
    build: {
      outDir: '../dist',
      assetsDir: 'assets',
      cssCodeSplit: false,
      emptyOutDir: true,
      rollupOptions: {
        input: {
          index: './src/index.html',
          'app-shell': './src/app-shell.ts'
        },
        output: {
          format: 'module',
          entryFileNames: '[name].js',
          assetFileNames: 'assets/[name].[ext]',
          globals: {
            'single-spa': 'singleSpa',
            'single-spa-layout': 'singleSpaLayout'
          }
        },
        preserveEntrySignatures: 'strict',
        external: ['single-spa', 'single-spa-layout']
      }
    },
    plugins: [
      ViteEjsPlugin((config) => ({
        isLocal: config.mode === 'development',
        env
      })),
      mode === 'development' ? null : dynamicImport()
    ]
  }
})
