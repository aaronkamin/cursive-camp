import { RenderedStroke, RenderedWord, SplineNode } from '../types';
import { BASELINE_Y, compileSplineStroke, CURSIVE_SHEAR, DESCENDER_Y, HEADLINE_Y } from './geometry';
import { getGlyph } from './glyphs';

const WORD_SPACE_WIDTH = 42;
const LIFT_CAPITAL_GAP = 6;

function offsetNodes(nodes: SplineNode[], dx: number): SplineNode[] {
  return nodes.map((n) => ({ x: n.x + dx, y: n.y, cusp: n.cusp }));
}

/**
 * Builds a complete vector cursive representation for any foundational stroke key,
 * single letter, connected word, or multi-word phrase.
 */
export function buildCursiveWord(
  input: string,
  options?: { shear?: number },
): RenderedWord {
  const shear = options?.shear ?? CURSIVE_SHEAR;
  const trimmed = input.trim();

  // Direct stroke drill (e.g., "stroke:undercurve")
  if (trimmed.startsWith('stroke:')) {
    const glyph = getGlyph(trimmed);
    if (!glyph) {
      return { text: trimmed, strokes: [], totalWidth: 100, minY: HEADLINE_Y, maxY: DESCENDER_Y };
    }
    const strokes: RenderedStroke[] = glyph.strokes.map((nodes, idx) => {
      const compiled = compileSplineStroke(nodes, { shear });
      return {
        svgPath: compiled.svgPath,
        points: compiled.points,
        isSecondary: idx > 0,
      };
    });
    return {
      text: glyph.label,
      strokes,
      totalWidth: glyph.width + 20,
      minY: HEADLINE_Y,
      maxY: DESCENDER_Y,
    };
  }

  const finalStrokes: RenderedStroke[] = [];
  let cursorX = 16; // left margin padding for baseline lead-in & slant

  const words = trimmed.split(/\s+/).filter(Boolean);

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const word = words[wIdx];
    let currentChain: SplineNode[] = [];
    const deferredSecondaries: SplineNode[][] = [];
    let prevExitType: 'baseline' | 'top' | 'lift' | null = null;

    const flushChain = () => {
      if (currentChain.length > 0) {
        const compiled = compileSplineStroke(currentChain, { shear });
        finalStrokes.push({
          svgPath: compiled.svgPath,
          points: compiled.points,
          isSecondary: false,
        });
        currentChain = [];
      }
    };

    for (let cIdx = 0; cIdx < word.length; cIdx++) {
      const ch = word[cIdx];
      const glyph = getGlyph(ch);
      if (!glyph) {
        cursorX += 24;
        flushChain();
        prevExitType = 'lift';
        continue;
      }

      const primaryRaw = glyph.strokes[0] ?? [];
      const secondariesRaw = glyph.strokes.slice(1);

      // Determine whether this glyph connects smoothly to the ongoing word chain
      const canConnectFromPrev =
        currentChain.length > 0 &&
        prevExitType !== null &&
        prevExitType !== 'lift' &&
        glyph.entryType !== 'none';

      if (canConnectFromPrev) {
        const shifted = offsetNodes(primaryRaw, cursorX);
        if (prevExitType === 'top') {
          // Coming from b, o, v, or w at y ≈ 54:
          // Drop the incoming glyph's baseline entry node (0, 82) and any redundant low approach node
          // so the high top-exit bridge glides cleanly across the midline.
          const rest = shifted.slice(1);
          if (rest.length > 0) {
            if (ch === 'e') {
              // Slight dip before e's loop so the eye of e stays clear and legible
              currentChain.push({ x: cursorX + 7, y: 66 });
              currentChain.push(...rest);
            } else if (glyph.entryType === 'top') {
              // Bridge straight over to the downcurve shoulder (a, c, d, g, o, q)
              const cleanRest = rest.length > 1 && rest[0].y > 54 ? rest.slice(1) : rest;
              currentChain.push(...cleanRest);
            } else {
              // Skip low undercurve approach node (y > 58) so o-r, o-s, o-n, b-i glide smoothly high
              const cleanRest = rest.length > 1 && rest[0].y > 58 ? rest.slice(1) : rest;
              currentChain.push(...cleanRest);
            }
          }
        } else {
          // Standard baseline-to-baseline cursive join at (cursorX, 82)
          // Avoid duplicating the shared anchor point
          const last = currentChain[currentChain.length - 1];
          const first = shifted[0];
          const isDuplicate =
            last && first && Math.hypot(last.x - first.x, last.y - first.y) < 3;
          currentChain.push(...(isDuplicate ? shifted.slice(1) : shifted));
        }
      } else {
        // Start a fresh stroke chain (word start, or following a lift-capital/punctuation)
        flushChain();
        if (prevExitType === 'lift' && cIdx > 0) {
          cursorX += LIFT_CAPITAL_GAP;
        }
        const shifted = offsetNodes(primaryRaw, cursorX);
        // Word-initial lowercase letters begin cleanly on the baseline for natural Zaner-Bloser form
        if (
          !glyph.isUppercase &&
          glyph.entryType !== 'none' &&
          shifted.length > 0 &&
          shifted[0].y < BASELINE_Y
        ) {
          currentChain = [{ x: cursorX - 10, y: BASELINE_Y }, ...shifted];
        } else {
          currentChain = [...shifted];
        }
      }

      // Queue secondary lift strokes (dots, crosses, multi-stroke uppercase bars)
      for (const sec of secondariesRaw) {
        const shiftedSec = offsetNodes(sec, cursorX);
        if (glyph.isUppercase) {
          // Uppercase multi-stroke parts (like F, H, K, Q, T, X) are drawn right away
          flushChain();
          const compiledSec = compileSplineStroke(shiftedSec, { shear });
          finalStrokes.push({
            svgPath: compiledSec.svgPath,
            points: compiledSec.points,
            isSecondary: false,
          });
        } else {
          deferredSecondaries.push(shiftedSec);
        }
      }

      // Handle capitals whose 2nd stroke IS the connecting stroke (H, K, Q)
      if (glyph.isUppercase && glyph.strokes.length > 1 && glyph.exitType === 'baseline') {
        // Re-open connection if the last stroke ended at the baseline join
        const lastSec = secondariesRaw[secondariesRaw.length - 1];
        if (lastSec && lastSec.length > 1) {
          // Replace the just-flushed secondary stroke with an active chain so lowercase joins smoothly
          finalStrokes.pop();
          currentChain = offsetNodes(lastSec, cursorX);
        }
      }

      cursorX += glyph.width;
      prevExitType = glyph.exitType;
    }

    flushChain();

    // After finishing the connected word, add dots (i, j) and crosses (t, x) in order
    for (const secNodes of deferredSecondaries) {
      const compiledSec = compileSplineStroke(secNodes, { shear });
      finalStrokes.push({
        svgPath: compiledSec.svgPath,
        points: compiledSec.points,
        isSecondary: true,
      });
    }

    if (wIdx < words.length - 1) {
      cursorX += WORD_SPACE_WIDTH;
    }
  }

  return {
    text: trimmed,
    strokes: finalStrokes,
    totalWidth: cursorX + 28,
    minY: HEADLINE_Y,
    maxY: DESCENDER_Y,
  };
}
