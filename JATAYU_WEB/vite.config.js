import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'

// Custom Vite plugin to shim CommonJS compat subpaths in es-toolkit into clean ESM imports
const esToolkitCompatPlugin = () => {
  const compatFunctions = [
    'range', 'get', 'omit', 'maxBy', 'sumBy', 'sortBy',
    'throttle', 'minBy', 'last', 'isPlainObject', 'uniqBy'
  ];

  return {
    name: 'es-toolkit-compat-shim',
    resolveId(source) {
      const match = source.match(/^es-toolkit\/compat\/(.+)$/);
      if (match && compatFunctions.includes(match[1])) {
        return `\0es-toolkit-compat:${match[1]}`;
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
