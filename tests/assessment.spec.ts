import { mkdir } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { buildCursiveWord } from '../src/cursive/wordBuilder';
import { createProfile } from '../src/storage/profileStore';
import type { AppStorageState } from '../src/types';

const storageKey = 'cursive-camp-state-v1';

async function stored(page: Page) {
  const state = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey) as AppStorageState;
  return state.profiles.find((profile) => profile.id === state.activeProfileId)!;
}

async function openTests(page: Page) {
  await page.getByRole('button', { name: 'Tests', exact: true }).click();
}

async function write(page: Page, text?: string) {
  const canvas = page.getByRole('img', { name: 'Ruled cursive writing area' });
  await canvas.scrollIntoViewIfNeeded();
  const rect = (await canvas.boundingBox())!;
  if (!text) {
    await page.mouse.click(rect.x + rect.width / 2, rect.y + 130);
    return;
  }
  const word = buildCursiveWord(text);
  const width = Math.max(word.totalWidth, 140);
  const scale = Math.min((rect.height - 50) / 150, (rect.width - 56) / width, 1.95);
  const offsetX = rect.x + Math.max(28, (rect.width - width * scale) / 2);
  const offsetY = rect.y + (rect.height - 150 * scale) / 2;
  for (const { points } of word.strokes) {
    await page.mouse.move(offsetX + points[0].x * scale, offsetY + points[0].y * scale);
    await page.mouse.down();
    for (const point of points.filter((_, index) => index % 3 === 0).slice(1)) {
      await page.mouse.move(offsetX + point.x * scale, offsetY + point.y * scale);
    }
    const last = points.at(-1)!;
    await page.mouse.move(offsetX + last.x * scale, offsetY + last.y * scale);
    await page.mouse.up();
  }
}

test('scoring, resume, reading and vocabulary produce one report', async ({ page }, info) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const screenshot = async (name: string) => {
    if (!process.env.IPAD_SCREENSHOTS) return;
    const directory = `${process.env.IPAD_SCREENSHOTS}/${info.project.name}`;
    await mkdir(directory, { recursive: true });
    await page.screenshot({ path: `${directory}/${name}.png` });
  };
  const onScreen = async (name: string) => {
    const box = (await button(name).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    expect(box.height).toBeGreaterThanOrEqual(44);
  };
  const thirdParty: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://localhost:4173/')) thirdParty.push(request.url());
  });
  await page.goto('/');
  await openTests(page);
  await screenshot('01-overview');
  await button('Start Test').click();
  await expect(button('Score Writing')).toBeDisabled();
  await expect(page.getByText('Write on the lines, then score your writing to continue.')).toBeVisible();
  await onScreen('Score Writing');
  await write(page, 'at');
  await button('Score Writing').click();
  const firstScore = (await stored(page)).assessmentDrafts!.beginner!.evaluation!.overallScore;
  expect(firstScore).toBeGreaterThan(90);
  await onScreen('Next Prompt');
  await screenshot('02-writing');
  await write(page);
  await expect(button('Next Prompt')).toHaveCount(0);
  await button('Score Writing').click();
  await button('Undo').click();
  await expect(button('Next Prompt')).toHaveCount(0);
  await button('Score Writing').click();
  await button('Clear').click();
  await expect(button('Score Writing')).toBeDisabled();
  await write(page);
  await button('Score Writing').click();

  page.once('dialog', (dialog) => dialog.dismiss());
  await button('Exit').click();
  await expect(button('Next Prompt')).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await button('Exit').click();
  await expect(button('Resume Test')).toBeVisible();
  await screenshot('06-resume');

  await page.reload();
  await openTests(page);
  await button('Resume Test').click();
  await button('Next Prompt').dblclick();
  await expect(page.getByText('Part 1 of 3 · Writing (2 of 3)')).toBeVisible();
  expect((await stored(page)).assessmentDrafts!.beginner!.writingScores).toEqual([0]);
  await write(page, 'cat');
  await button('Score Writing').click();
  await button('Next Prompt').click();
  await write(page, 'sun');
  await button('Score Writing').click();
  await button('Continue to Reading').click();

  const reading = page.getByLabel('Type the word you read');
  await expect(reading).toHaveCount(1);
  await expect(button('Next Word')).toBeDisabled();
  await expect(page.getByRole('img', { name: 'Cursive reading prompt' })).toBeVisible();
  await screenshot('03-reading');
  await reading.tap();
  await reading.press('Enter');
  await expect(page.getByText('Part 2 of 3 · Reading Cursive (1 of 3)')).toBeVisible();
  await expect(reading).toBeFocused();
  // Headless WebKit has no native keyboard. Replay resize and scroll events
  // while Safari pans the visual viewport, including a transient small height.
  const movement = await reading.evaluate(async (input) => {
    const viewport = window.visualViewport!;
    const prompt = document.querySelector('[aria-label="Cursive reading prompt"]')!;
    const form = input.closest('form')!;
    const bounds = () => [prompt, input, ...form.querySelectorAll('button')].map((el) => {
      const { top, bottom, left, right } = el.getBoundingClientRect();
      return { top, bottom, left, right };
    });
    const before = bounds();
    const originalScroll = window.scrollBy;
    let scrollCalls = 0;
    window.scrollBy = () => { scrollCalls++; };
    const visibleHeight = window.innerWidth > window.innerHeight ? 380 : 560;
    const samples = [];
    try {
      for (const [height, offsetTop] of [[250, 90], [visibleHeight, 140], [visibleHeight, 0]]) {
        Object.defineProperties(viewport, {
          height: { configurable: true, value: height },
          offsetTop: { configurable: true, value: offsetTop },
        });
        viewport.dispatchEvent(new Event('resize'));
        viewport.dispatchEvent(new Event('scroll'));
        await new Promise(requestAnimationFrame);
        samples.push(bounds());
      }
    } finally {
      window.scrollBy = originalScroll;
      Reflect.deleteProperty(viewport, 'height');
      Reflect.deleteProperty(viewport, 'offsetTop');
      viewport.dispatchEvent(new Event('resize'));
    }
    return { before, samples, scrollCalls, visibleHeight };
  });
  expect(movement.scrollCalls).toBe(0);
  for (const sample of movement.samples) expect(sample).toEqual(movement.before);
  const [prompt, input, skip, next] = movement.before;
  expect(prompt.right).toBeLessThan(input.left);
  expect(input.bottom).toBeLessThan(Math.min(skip.top, next.top));
  expect(Math.min(prompt.top, input.top)).toBeGreaterThan(140);
  expect(Math.max(prompt.bottom, skip.bottom, next.bottom)).toBeLessThan(movement.visibleHeight);
  await expect(reading).toBeFocused();
  await reading.fill('  HAt!  ');
  await reading.press('Enter');
  await button('Skip Word').tap();
  await expect(page.getByText('Part 2 of 3 · Reading Cursive (3 of 3)')).toBeVisible();
  await reading.fill('M O O N.');
  await onScreen('Continue to Vocabulary');
  const lastButton = (await button('Continue to Vocabulary').boundingBox())!;
  expect(lastButton.y + lastButton.height).toBeLessThan(movement.visibleHeight);
  await button('Continue to Vocabulary').tap();

  const vocabulary = page.locator('#vocab-answer');
  await vocabulary.fill('pencil');
  await vocabulary.press('Enter');
  await expect(vocabulary).not.toBeFocused();
  await expect(vocabulary).toHaveValue('pencil');
  await expect(vocabulary).toBeEditable();
  await expect(button('Score Writing')).toBeDisabled();
  await vocabulary.tap();
  await expect(vocabulary).toBeFocused();
  await page.getByRole('img', { name: 'Ruled cursive writing area' }).tap();
  await expect(vocabulary).not.toBeFocused();
  await expect(button('Score Writing')).toBeEnabled();
  await onScreen('Score Writing');
  await button('Undo').tap();
  await write(page, 'pen');
  await button('Score Writing').click();
  await expect(vocabulary).not.toBeEditable();
  await expect(page.getByText('This is the word that matches the clue.')).toBeVisible();
  await button('Clear').click();
  await expect(vocabulary).not.toBeEditable();
  await expect(vocabulary).toHaveValue('pencil');
  await expect(button('Next Word')).toHaveCount(0);
  await expect(page.getByText('This is the word that matches the clue.')).toBeVisible();
  await write(page, 'pen');
  await button('Score Writing').click();
  await screenshot('04-vocabulary');
  await button('Next Word').click();
  await vocabulary.fill('star');
  await write(page, 'star');
  await button('Score Writing').click();
  await button('Finish Test').dblclick();
  await expect(page.getByText('Test Result · River')).toBeVisible();
  await expect(page.getByText('2 of 3 words read accurately.')).toBeVisible();
  const profile = await stored(page);
  expect(profile.testAttempts).toHaveLength(1);
  expect(profile.testAttempts[0].sections[2].score).toBe(75);
  expect(profile.assessmentDrafts!.beginner).toBeUndefined();
  expect(thirdParty).toEqual([]);
  await screenshot('05-report');
});

test('drafts stay with the student and the learning level', async ({ page }) => {
  const other = createProfile({ name: 'Test Learner', gradeBand: 'grades-1-2' });
  const river = createProfile({ name: 'River', gradeBand: 'grades-1-2' });
  await page.addInitScript(({ key, state }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(state));
  }, { key: storageKey, state: { version: 2, activeProfileId: river.id, profiles: [river, other] } });
  await page.goto('/');
  await openTests(page);
  await page.getByRole('button', { name: 'Start Test' }).click();
  await write(page);
  const original = (await stored(page)).assessmentDrafts!.beginner!.id;
  await page.getByRole('button', { name: 'Desk', exact: true }).click();
  await openTests(page);
  await page.getByRole('button', { name: 'Resume Test' }).click();
  await expect(page.getByRole('button', { name: 'Score Writing' })).toBeEnabled();
  await page.getByRole('button', { name: 'Intermediate', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Start Test' })).toBeVisible();
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.getByRole('button', { name: 'Beginner', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Resume Test' })).toBeVisible();

  await page.getByRole('button', { name: 'River (2)' }).click();
  await page.getByRole('button', { name: 'Select', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Start Test' })).toBeVisible();
  await page.getByRole('button', { name: 'Test Learner (2)' }).click();
  await page.getByRole('button', { name: 'Select', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Resume Test' })).toBeVisible();
  page.once('dialog', (dialog) => dialog.dismiss());
  await page.getByRole('button', { name: 'Start Over' }).click();
  expect((await stored(page)).assessmentDrafts!.beginner!.id).toBe(original);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Start Over' }).click();
  const drafts = (await stored(page)).assessmentDrafts!;
  expect(drafts.beginner!.id).not.toBe(original);
  expect(drafts.beginner!.strokes).toEqual([]);
  expect(drafts.intermediate!.index).toBe(0);
});

test('canvas ignores a second pointer and safely cancels an interrupted stroke', async ({ page }) => {
  await page.goto('/');
  await openTests(page);
  await page.getByRole('button', { name: 'Start Test' }).click();
  const canvas = page.getByRole('img', { name: 'Ruled cursive writing area' });
  const box = (await canvas.boundingBox())!;
  const left = box.x + 100;
  const top = box.y + 100;
  await page.mouse.move(left, top);
  await page.mouse.down();
  await canvas.evaluate((element) => {
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) {
      element.dispatchEvent(new PointerEvent(type, {
        pointerId: 77, pointerType: 'touch', button: 0, bubbles: true, cancelable: true,
        clientX: 700, clientY: 300,
      }));
    }
  });
  await page.mouse.move(left + 95, top + 30, { steps: 10 });
  await page.mouse.up();
  const ink = (await stored(page)).assessmentDrafts!.beginner!.strokes;
  expect(ink).toHaveLength(1);
  expect(ink[0].length).toBeGreaterThan(5);
  expect(Math.max(...ink[0].map((point) => point.x)) - Math.min(...ink[0].map((point) => point.x))).toBeLessThan(100);

  await page.mouse.move(left, top);
  await page.mouse.down();
  await page.mouse.move(left + 90, top);
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: width });
  await page.evaluate(() => window.dispatchEvent(new Event('orientationchange')));
  await page.mouse.up();
  expect((await stored(page)).assessmentDrafts!.beginner!.strokes).toEqual(ink);
  await canvas.scrollIntoViewIfNeeded();
  const rotated = (await canvas.boundingBox())!;
  const rotatedLeft = rotated.x + 100;
  const rotatedTop = rotated.y + 100;
  await canvas.evaluate((element) => {
    element.addEventListener('pointerdown', (event) => {
      (element as HTMLElement).dataset.pointer = String((event as PointerEvent).pointerId);
    }, { once: true });
  });
  await page.mouse.move(rotatedLeft, rotatedTop);
  await page.mouse.down();
  await canvas.evaluate((element) => {
    const pointerId = Number((element as HTMLElement).dataset.pointer);
    element.dispatchEvent(new PointerEvent('pointercancel', { pointerId, bubbles: true }));
  });
  await page.mouse.up();
  expect((await stored(page)).assessmentDrafts!.beginner!.strokes).toEqual(ink);

  await canvas.evaluate((element) => {
    element.addEventListener('pointerdown', (event) => {
      (element as HTMLElement).dataset.pointer = String((event as PointerEvent).pointerId);
    }, { once: true });
  });
  await page.mouse.move(rotatedLeft, rotatedTop);
  await page.mouse.down();
  await canvas.evaluate((element, { left, top }) => {
    const pointerId = Number((element as HTMLElement).dataset.pointer);
    const move = new PointerEvent('pointermove', { pointerId, bubbles: true, cancelable: true });
    Object.defineProperty(move, 'getCoalescedEvents', { value: () =>
      [20, 40, 60].map((offset) =>
        new PointerEvent('pointermove', { pointerId, clientX: left + offset, clientY: top + offset }),
      ),
    });
    element.dispatchEvent(move);
  }, { left: rotatedLeft, top: rotatedTop });
  await page.mouse.up();
  const updated = (await stored(page)).assessmentDrafts!.beginner!.strokes;
  expect(updated).toHaveLength(2);
  expect(updated[1]).toHaveLength(5);
  expect(await canvas.evaluate((element) =>
    element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })),
  )).toBe(false);
});

test('one touch on Undo removes exactly the last stroke and clears its score', async ({ page }) => {
  await page.goto('/');
  await openTests(page);
  await page.getByRole('button', { name: 'Start Test' }).tap();
  const canvas = page.getByRole('img', { name: 'Ruled cursive writing area' });
  await canvas.tap({ position: { x: 120, y: 100 } });
  await canvas.tap({ position: { x: 180, y: 110 } });
  const strokes = (await stored(page)).assessmentDrafts!.beginner!.strokes;
  expect(strokes).toHaveLength(2);
  const score = page.getByRole('button', { name: 'Score Writing' });
  await score.tap();
  await expect(page.getByRole('button', { name: 'Next Prompt' })).toBeVisible();
  const undo = page.getByRole('button', { name: 'Undo' });
  await undo.tap();
  const draft = (await stored(page)).assessmentDrafts!.beginner!;
  expect(draft.strokes).toEqual(strokes.slice(0, 1));
  expect(draft.evaluation).toBeNull();
  await expect(score).toBeEnabled();
  await undo.tap();
  expect((await stored(page)).assessmentDrafts!.beginner!.strokes).toEqual([]);
  await expect(score).toBeDisabled();
  await expect(undo).toBeDisabled();
});
