
// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';

// export default defineConfig({
//   plugins: [react()],
//   base: '/',
//   server: {

//     // proxy: {
//     //   '/api': { target: 'https://spiderprojects.co.in', changeOrigin: true },
//     //   '/uploads': { target: 'https://spiderprojects.co.in', changeOrigin: true },
//     // },

//     proxy: {
//       '/api': { target: 'http://localhost:5000', changeOrigin: true },
//       '/uploads': { target: 'http://localhost:5000', changeOrigin: true },
//     },
//   },
// });

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../backend');

export default defineConfig(({ mode }) => {
  // Read the backend's .env so the admin panel follows the same BASE_PATH and
  // PORT as the server. These values are only used here in the Node-side
  // config; nothing from backend/.env is exposed to the browser bundle.
  const env = loadEnv(mode, backendDir, '');

  const basePath = (env.BASE_PATH || '/').trim().replace(/\/+$/, ''); // e.g. "/japam108" or ""
  const backendUrl = env.BACKEND_URL?.trim() || `http://localhost:${(env.PORT || '5000').trim()}`;

  const escapedBase = basePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const proxyTo = {
    target: backendUrl,
    changeOrigin: true,
    rewrite: p => p.replace(new RegExp(`^${escapedBase}`), ''),
  };

  return {
    plugins: [react()],
    base: `${basePath}/`,
    server: {
      proxy: {
        [`${basePath}/api`]: proxyTo,
        [`${basePath}/uploads`]: proxyTo,
      },
    },
  };
});
