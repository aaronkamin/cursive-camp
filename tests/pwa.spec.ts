import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { expect, test } from '@playwright/test';

const types: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};

test('a new shell activates without reloading the test and cold-launches offline', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Chromium controls network access for the worker in this test.');
  let release = 1;
  const server = createServer(async (req, res) => {
    const pathname = new URL(req.url!, 'http://localhost').pathname;
    const file = pathname === '/' ? '/index.html' : pathname;
    try {
      const content = await readFile(join('dist', file));
      res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
      if (file === '/sw.js') res.end(content.toString().replace(/(const CACHE_NAME = .+)'(\w+)';/,
        (_, prefix, version) => `${prefix}'${version}-test-${release}';`));
      else if (file === '/index.html') res.end(content.toString().replace('<title>', `<title>Release ${release} · `));
      else res.end(content);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Preview address unavailable');
  const origin = `http://127.0.0.1:${address.port}`;
  try {
    await page.goto(origin);
    await expect(page).toHaveTitle(/^Release 1/);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await page.getByRole('button', { name: 'Tests', exact: true }).click();
    await page.getByRole('button', { name: 'Start Test' }).click();
    await page.evaluate(() => caches.open('cursive-camp-v1'));
    await page.evaluate(() => caches.open('another-app-cache'));

    release = 2;
    await page.evaluate(async () => {
      await new Promise<void>((resolve, reject) => {
        navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true });
        navigator.serviceWorker.ready.then((worker) => worker.update()).catch(reject);
      });
    });
    await expect(page).toHaveTitle(/^Release 1/);
    await expect(page.getByRole('heading', { name: 'Write: at' })).toBeVisible();
    await expect.poll(async () => (await page.evaluate(() => caches.keys()))
      .filter((key) => key.startsWith('cursive-camp-')).length).toBe(1);
    const keys = await page.evaluate(() => caches.keys());
    expect(keys).toContain('another-app-cache');
    expect(keys).not.toContain('cursive-camp-v1');
    expect(keys.filter((key) => key.startsWith('cursive-camp-'))).toHaveLength(1);
    await page.close();

    await context.setOffline(true);
    const reopened = await context.newPage();
    await reopened.goto(origin);
    await expect(reopened).toHaveTitle(/^Release 2/);
    await reopened.getByRole('button', { name: 'Tests', exact: true }).click();
    await reopened.getByRole('button', { name: 'Resume Test' }).click();
    await expect(reopened.getByRole('heading', { name: 'Write: at' })).toBeVisible();
  } finally {
    await context.setOffline(false);
    server.close();
    server.closeAllConnections();
  }
});
