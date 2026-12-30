import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'version-offline-shell',
      apply: 'build',
      async writeBundle({ dir = 'dist' }) {
        const files = (await readdir(dir, { recursive: true, withFileTypes: true }))
          .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
          .map((entry) => resolve(entry.parentPath, entry.name).slice(resolve(dir).length + 1))
          .sort();
        const worker = await readFile(resolve('public/sw.js'), 'utf8');
        const hash = createHash('sha256').update(worker);
        for (const file of files) {
          hash.update(file);
          hash.update(await readFile(resolve(dir, file)));
        }
        // Static hosts such as Pages redirect /index.html to the canonical URL.
        const shell = files.map((file) => file === 'index.html' ? './' : file);
        await writeFile(resolve(dir, 'sw.js'), worker
          .replace('__BUILD_VERSION__', hash.digest('hex').slice(0, 16))
          .replace("'__APP_SHELL__'", JSON.stringify(shell)));
      },
    },
  ],
  server: {
    host: '127.0.0.1',
  },
});
