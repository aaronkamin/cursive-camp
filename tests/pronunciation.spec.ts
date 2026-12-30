import { expect, test, type Page } from '@playwright/test';

interface VoiceStub {
  lang: string;
  localService: boolean;
}

async function openWords(page: Page, voices: VoiceStub[], desktop = false) {
  await page.addInitScript(({ voices, desktop }) => {
    if (desktop) {
      Object.defineProperties(navigator, {
        userAgent: { value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
        platform: { value: 'MacIntel' },
        maxTouchPoints: { value: 5 },
      });
    }
    const spoken: object[] = [];
    Object.defineProperties(window, {
      SpeechSynthesisUtterance: { value: class {
        constructor(public text: string) {}
      } },
      speechSynthesis: { value: {
        getVoices: () => voices,
        cancel: () => spoken.push({ cancelled: true }),
        speak: (utterance: SpeechSynthesisUtterance) => {
          const { text, voice, lang } = utterance;
          spoken.push({ text, voice: voice ?? null, lang });
          if (text === 'hat' || text === 'cup') return; // Simulate a silent stall.
          if (text === 'sun') {
            utterance.onerror?.call(utterance, { error: 'synthesis-failed' } as SpeechSynthesisErrorEvent);
          } else {
            utterance.onend?.call(utterance, {} as SpeechSynthesisEvent);
          }
        },
        spoken,
      } },
    });
  }, { voices, desktop });
  await page.goto('/');
  await expect(page.getByText('Word to Know')).toBeVisible();
  await expect(page.getByRole('button', { name: /Pronounce|Listen/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Words', exact: true }).click();
}

function spoken(page: Page) {
  return page.evaluate(() => (window.speechSynthesis as SpeechSynthesis & { spoken: object[] }).spoken);
}

test('Words and Practice request the system English voice when Apple hides voices', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://localhost:4173/')) external.push(request.url());
  });
  await openWords(page, [], page.viewportSize()!.width > 1000);
  const listen = page.getByRole('button', { name: 'Pronounce "cat"' });
  await listen.tap();
  const expected = { text: 'cat', voice: null, lang: 'en-US' };
  expect(await spoken(page)).toEqual([expected]);
  await page.getByRole('article').first().getByRole('button', { name: 'Practice' }).tap();
  await expect(listen).toHaveText('Listen');
  await listen.tap();
  expect(await spoken(page)).toEqual([expected, expected]);
  expect(external).toEqual([]);
});

test('only local English voices are selected and synthesis errors allow retry', async ({ page }) => {
  const local = { lang: 'en-GB', localService: true };
  await openWords(page, [{ lang: 'en-US', localService: false }, local]);
  await page.getByRole('button', { name: 'Pronounce "sun"' }).tap();
  const retry = page.getByRole('button', { name: /Retry "sun"/ });
  await expect(retry).toBeVisible();
  await retry.tap();
  const expected = { text: 'sun', voice: local, lang: 'en-GB' };
  expect(await spoken(page)).toEqual([expected, expected]);
});

test('a remote-only voice never triggers speech', async ({ page }) => {
  await openWords(page, [{ lang: 'en-US', localService: false }]);
  await page.getByRole('button', { name: 'Pronounce "cat"' }).tap();
  await expect(page.getByRole('button', { name: /Retry "cat"/ })).toBeVisible();
  expect(await spoken(page)).toEqual([]);
});

test('an empty voice list outside Apple WebKit never triggers speech', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'vendor', { value: 'Google Inc.' }));
  await openWords(page, []);
  await page.getByRole('button', { name: 'Pronounce "cat"' }).tap();
  await expect(page.getByRole('button', { name: /Retry "cat"/ })).toBeVisible();
  expect(await spoken(page)).toEqual([]);
});

test('only the current word can cancel a stalled pronunciation on timeout', async ({ page }) => {
  await page.clock.install();
  await openWords(page, []);
  await page.getByRole('button', { name: 'Pronounce "hat"' }).tap();
  await page.clock.fastForward(3000);
  await page.getByRole('button', { name: 'Pronounce "cup"' }).tap();
  const expected = [
    { text: 'hat', voice: null, lang: 'en-US' },
    { cancelled: true },
    { text: 'cup', voice: null, lang: 'en-US' },
  ];
  await page.clock.fastForward(2500);
  expect(await spoken(page)).toEqual(expected);
  await page.clock.fastForward(3000);
  await expect(page.getByRole('button', { name: /Retry "cup"/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pronounce "hat"' })).toBeVisible();
  expect(await spoken(page)).toEqual([...expected, { cancelled: true }]);
});
