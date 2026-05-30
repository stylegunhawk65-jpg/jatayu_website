import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'

// Custom Vite plugin to shim all CommonJS compat subpaths in es-toolkit into clean ESM imports
const esToolkitCompatPlugin = () => {
  return {
    name: 'es-toolkit-compat-shim',
    enforce: 'pre', // Run before Vite's default resolvers
    resolveId(source) {
      if (source.includes('es-toolkit/compat/')) {
        const parts = source.split('/');
        const fnName = parts[parts.length - 1].replace(/\.js$/, '');
        if (fnName && fnName !== 'index' && fnName !== 'compat') {
          return `\0es-toolkit-compat:${fnName}`;
        }
      }
      return null;
    },
    load(id) {
      if (id.startsWith('\0es-toolkit-compat:')) {
        const fnName = id.replace('\0es-toolkit-compat:', '');
        return `import { ${fnName} } from 'es-toolkit/compat'; export default ${fnName};`;
      }
      return null;
    }
  };
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), esToolkitCompatPlugin()],
  resolve: {
    alias: {
      'react-is': fileURLToPath(new URL('./src/shims/react-is.js', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['recharts', 'react-is'],
  },
  build: {
    minify: 'terser',
  },
})
