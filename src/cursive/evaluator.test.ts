import { describe, expect, it } from 'vitest';
import { buildCursiveWord } from './wordBuilder';
import { evaluateCursiveAttempt } from './evaluator';
import { LOWERCASE_LETTERS, UPPERCASE_LETTERS } from './glyphs';

describe('Cursive Vector Engine & Evaluator', () => {
  it('compiles all 26 lowercase and 26 uppercase letters cleanly', () => {
    for (const ch of [...LOWERCASE_LETTERS, ...UPPERCASE_LETTERS]) {
      const rendered = buildCursiveWord(ch);
      expect(rendered.strokes.length).toBeGreaterThanOrEqual(1);
      expect(rendered.strokes[0].svgPath.length).toBeGreaterThan(5);
      expect(rendered.strokes[0].points.length).toBeGreaterThanOrEqual(2);
      expect(rendered.totalWidth).toBeGreaterThan(30);
    }
  });

  it('stitches continuous cursive words and defers secondary strokes (i-dots, t-crosses)', () => {
    const lantern = buildCursiveWord('lantern');
    // 'lantern' has 1 continuous primary chain + 1 deferred crossbar for 't'
    expect(lantern.strokes.length).toBe(2);
    expect(lantern.strokes[0].isSecondary).toBe(false);
    expect(lantern.strokes[1].isSecondary).toBe(true);

    // Top-exit letters (o, v, w, b) still connect continuously into following letters
    const harbor = buildCursiveWord('harbor');
    expect(harbor.strokes.length).toBe(1);
    expect(harbor.strokes[0].isSecondary).toBe(false);
  });

  it('scores an exact trace near 100%', () => {
    const target = buildCursiveWord('a');
    const exactStrokes = target.strokes.map((s) => s.points);
    const result = evaluateCursiveAttempt(exactStrokes, target, 'advanced');
    expect(result.overallScore).toBeGreaterThanOrEqual(95);
    expect(result.passed).toBe(true);
  });

  it('penalizes backward tracing on direction score', () => {
    const target = buildCursiveWord('in');
    const reversed = target.strokes.map((s) => [...s.points].reverse());
    const result = evaluateCursiveAttempt(reversed, target, 'intermediate');
    expect(result.directionScore).toBeLessThan(40);
  });

  it('scores an unrelated scribble low and fails', () => {
    const target = buildCursiveWord('lantern');
    const wrongStroke = [
      [
        { x: 10, y: 10 },
        { x: 60, y: 10 },
        { x: 10, y: 20 },
      ],
    ];
    const result = evaluateCursiveAttempt(wrongStroke, target, 'beginner');
    expect(result.overallScore).toBeLessThan(45);
    expect(result.passed).toBe(false);
  });

  it('supports horizontal offset and gentle width scaling in freehand mode', () => {
    const target = buildCursiveWord('cat');
    const widerAndShifted = target.strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * 1.25 + 60, y: p.y })),
    );
    const strictRes = evaluateCursiveAttempt(widerAndShifted, target, 'intermediate', {
      allowHorizontalOffset: false,
    });
    const freehandRes = evaluateCursiveAttempt(widerAndShifted, target, 'intermediate', {
      allowHorizontalOffset: true,
    });
    expect(strictRes.overallScore).toBeLessThan(60);
    expect(freehandRes.overallScore).toBeGreaterThanOrEqual(92);
  });
});
