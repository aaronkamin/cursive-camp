import { describe, expect, it } from 'vitest';
import { evaluateCursiveAttempt } from './evaluator';
import { buildCursiveWord } from './wordBuilder';
import type { Point, TrackLevel } from '../types';

describe('freehand assessment fairness', () => {
  it.each([
    ['beginner', 'cat', 'dog'],
    ['intermediate', 'lantern', 'compass'],
    ['advanced', 'Clear script', 'Quiet river'],
  ] as const)('recognizes complete %s work and rejects unrelated marks', (track: TrackLevel, word, wrongWord) => {
    const target = buildCursiveWord(word);
    const clean = target.strokes.map((stroke) => stroke.points);
    const wobbly = clean.map((stroke) => stroke.map(({ x, y }) => ({
      x: x + 3.5 * Math.sin(x / 10),
      y: y + 7 * Math.sin(x / 14) + 2.5 * Math.sin(x / 4),
    })));
    const shifted = clean.map((stroke) => stroke.map(({ x, y }) => ({
      x: x * 1.24 + 66,
      y: 100 + (y - 100) * 0.85 + 4,
    })));
    const wrong = buildCursiveWord(wrongWord).strokes.map((stroke) => stroke.points);
    const scribble = [Array.from({ length: 90 }, (_, index) => ({
      x: 10 + target.totalWidth * index / 90,
      y: target.minY + (target.maxY - target.minY) * (0.5 + 0.47 * Math.sin(index * 1.9)),
    }))];
    const nearEmpty = [[{ x: 0, y: 96 }, { x: 3, y: 98 }]];
    const score = (strokes: Point[][]) => evaluateCursiveAttempt(strokes, target, track, { allowHorizontalOffset: true });
    for (const input of [clean, wobbly, shifted]) expect(score(input).passed).toBe(true);
    for (const input of [wrong, scribble, nearEmpty]) {
      expect(score(input).passed).toBe(false);
      expect(score(input).feedback[0]).toBeTruthy();
    }
    expect(score(scribble).feedback[0]).toMatch(/smooth line/);
  });
});
