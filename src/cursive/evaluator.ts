import { Point, RenderedWord, StrokeEvaluation, TrackLevel } from '../types';
import {
  BASELINE_Y,
  HEADLINE_Y,
  MIDLINE_Y,
  nearestDistanceToPoints,
  polylineLength,
  resamplePolyline,
} from './geometry';

const TRACK_TOLERANCE: Record<TrackLevel, number> = {
  beginner: 22,
  intermediate: 17.5,
  advanced: 14.5,
};

const TRACK_PASS_THRESHOLD: Record<TrackLevel, number> = {
  beginner: 68,
  intermediate: 74,
  advanced: 78,
};

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getBounds(points: Point[]): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, maxX, minY, maxY };
}

function computeDirectionAlignment(userStrokes: Point[][], targetStrokes: Point[][]): number {
  const userPrimary = userStrokes.filter((s) => polylineLength(s) > 8);
  const targetPrimary = targetStrokes.filter((s) => polylineLength(s) > 8);

  if (userPrimary.length === 0 || targetPrimary.length === 0) {
    return 70;
  }

  const flatUser = userPrimary.flat();
  const flatTarget = targetPrimary.flat();
  const sampleCount = 56;
  const uSampled = resamplePolyline(flatUser, sampleCount);
  const tSampled = resamplePolyline(flatTarget, sampleCount);

  // 1. Forward vs Reverse order error (directly distinguishes forward vs backward tracing)
  let forwardDistSum = 0;
  let reverseDistSum = 0;
  for (let i = 0; i < sampleCount; i++) {
    forwardDistSum += Math.hypot(
      uSampled[i].x - tSampled[i].x,
      uSampled[i].y - tSampled[i].y,
    );
    const revT = tSampled[sampleCount - 1 - i];
    reverseDistSum += Math.hypot(uSampled[i].x - revT.x, uSampled[i].y - revT.y);
  }
  const avgForward = forwardDistSum / sampleCount;
  const avgReverse = reverseDistSum / sampleCount;
  const orderRatio = avgReverse / Math.max(1, avgForward + avgReverse); // 1.0 = exact forward, 0.0 = exact reverse

  // 2. Local window tangent alignment (forgiving to uneven writing speed, exact on retraces)
  const windowRadius = 4;
  let tangentDotSum = 0;
  let validCount = 0;

  for (let i = 1; i < sampleCount; i++) {
    const ux = uSampled[i].x - uSampled[i - 1].x;
    const uy = uSampled[i].y - uSampled[i - 1].y;
    const uMag = Math.hypot(ux, uy);
    if (uMag < 0.3) continue;

    // Pick best-matching target index within local window around i
    const startJ = Math.max(1, i - windowRadius);
    const endJ = Math.min(sampleCount - 1, i + windowRadius);
    let bestJ = i;
    let bestDist = Infinity;
    for (let j = startJ; j <= endJ; j++) {
      const d = Math.hypot(uSampled[i].x - tSampled[j].x, uSampled[i].y - tSampled[j].y);
      if (d < bestDist) {
        bestDist = d;
        bestJ = j;
      }
    }

    const tx = tSampled[bestJ].x - tSampled[bestJ - 1].x;
    const ty = tSampled[bestJ].y - tSampled[bestJ - 1].y;
    const tMag = Math.hypot(tx, ty);
    if (tMag > 0.3) {
      const cosSim = (ux / uMag) * (tx / tMag) + (uy / uMag) * (ty / tMag);
      tangentDotSum += cosSim;
      validCount += 1;
    }
  }

  const meanCos = validCount > 0 ? tangentDotSum / validCount : 0.5;
  const tangentScore = Math.max(0, Math.min(1, (meanCos + 0.15) / 1.1));
  const orderScore = Math.max(0, Math.min(1, (orderRatio - 0.15) / 0.72));

  return clampScore((tangentScore * 0.5 + orderScore * 0.5) * 100);
}

/**
 * Evaluates a student's handwritten cursive strokes against the canonical target RenderedWord.
 * Both `userStrokes` and `target` must be in canonical cursive coordinates.
 */
export function evaluateCursiveAttempt(
  userStrokes: Point[][],
  target: RenderedWord,
  track: TrackLevel,
  options?: { allowHorizontalOffset?: boolean },
): StrokeEvaluation {
  const nonEmptyUser = userStrokes.filter((s) => s.length >= 2);
  const totalUserLen = nonEmptyUser.reduce((sum, s) => sum + polylineLength(s), 0);

  if (nonEmptyUser.length === 0 || totalUserLen < 12) {
    return {
      overallScore: 0,
      pathAccuracy: 0,
      directionScore: 0,
      proportionScore: 0,
      continuityScore: 0,
      passed: false,
      headline: 'Write on the ruled lines to receive feedback.',
      feedback: ['Write the whole letter or word on the lines, including any dots or crosses.'],
    };
  }

  const targetStrokePoints = target.strokes.map((s) => s.points).filter((pts) => pts.length > 0);
  const targetSampledPerStroke = targetStrokePoints.map((pts) =>
    resamplePolyline(pts, Math.max(8, Math.min(80, Math.ceil(polylineLength(pts) / 4)))),
  );
  const targetCloud = targetSampledPerStroke.flat();

  // In Freehand / Exam mode, allow horizontal alignment and gentle width normalization
  // (clamped to +/- ~30%) so a student writing neatly slightly wider or narrower on a blank
  // ruled line isn't penalized, while keeping vertical y strictly tied to the ruled lines.
  let alignedUserStrokes = nonEmptyUser;
  if (options?.allowHorizontalOffset) {
    const uBounds = getBounds(nonEmptyUser.flat());
    const tBounds = getBounds(targetCloud);
    const uCenterX = (uBounds.minX + uBounds.maxX) / 2;
    const tCenterX = (tBounds.minX + tBounds.maxX) / 2;
    const uWidth = Math.max(12, uBounds.maxX - uBounds.minX);
    const tWidth = Math.max(12, tBounds.maxX - tBounds.minX);
    const rawScaleX = tWidth / uWidth;
    const clampedScaleX = Math.max(0.72, Math.min(1.38, rawScaleX));
    alignedUserStrokes = nonEmptyUser.map((stroke) =>
      stroke.map((p) => ({
        x: tCenterX + (p.x - uCenterX) * clampedScaleX,
        y: p.y,
      })),
    );
  }

  const userSampledPerStroke = alignedUserStrokes.map((pts) =>
    resamplePolyline(pts, Math.max(8, Math.min(80, Math.ceil(polylineLength(pts) / 4)))),
  );
  const userCloud = userSampledPerStroke.flat();

  const tolerance = TRACK_TOLERANCE[track];

  // 1. Path Accuracy (Bidirectional Chamfer Distance)
  const userToTargetAvg =
    userCloud.reduce((sum, p) => sum + nearestDistanceToPoints(p, targetCloud), 0) /
    Math.max(1, userCloud.length);

  const targetToUserAvg =
    targetCloud.reduce((sum, p) => sum + nearestDistanceToPoints(p, userCloud), 0) /
    Math.max(1, targetCloud.length);

  const bidirectionalError = userToTargetAvg * 0.5 + targetToUserAvg * 0.5;
  // Error <= 3.5 -> 100%, Error >= tolerance * 2.2 -> 0%
  const rawPathScore =
    100 * (1 - Math.max(0, bidirectionalError - 3.0) / (tolerance * 2.0));
  const pathAccuracy = clampScore(rawPathScore);

  // 2. Direction & Progression
  const directionScore = computeDirectionAlignment(alignedUserStrokes, targetStrokePoints);

  // 3. Vertical Line Proportion (Baseline, Midline, Ascender, Descender accuracy)
  const uBounds = getBounds(userCloud);
  const tBounds = getBounds(targetCloud);
  const topErr = Math.abs(uBounds.minY - tBounds.minY);
  const bottomErr = Math.abs(uBounds.maxY - tBounds.maxY);
  const heightTarget = Math.max(25, tBounds.maxY - tBounds.minY);
  const heightUser = Math.max(1, uBounds.maxY - uBounds.minY);
  const heightRatioErr = Math.abs(heightUser - heightTarget) / heightTarget;

  const verticalScore =
    100 -
    (topErr / (tolerance * 1.45)) * 36 -
    (bottomErr / (tolerance * 1.45)) * 38 -
    Math.min(1, heightRatioErr) * 26;
  const proportionScore = clampScore(verticalScore);

  // 4. Continuity (Stroke count vs expected cursive strokes)
  const expectedStrokes = target.strokes.length;
  const actualStrokes = nonEmptyUser.length;
  const strokeDiff = Math.abs(actualStrokes - expectedStrokes);
  const liftPenalty = track === 'beginner' ? 14 : track === 'intermediate' ? 20 : 25;
  const continuityScore = clampScore(100 - Math.max(0, strokeDiff - (track === 'beginner' ? 1 : 0)) * liftPenalty);

  // Weighted Composite Score
  const weightedScore = clampScore(
    pathAccuracy * 0.48 +
      directionScore * 0.22 +
      proportionScore * 0.2 +
      continuityScore * 0.1,
  );

  const targetLength = targetStrokePoints.reduce((length, stroke) => length + polylineLength(stroke), 0);
  const inkLength = alignedUserStrokes.reduce((length, stroke) => length + polylineLength(stroke), 0);
  const lengthRatio = inkLength / Math.max(1, targetLength);
  const excessInk = lengthRatio > 2.1;
  const missingInk = lengthRatio < 0.48 || targetToUserAvg > tolerance * 1.15;
  const shapeMismatch = proportionScore < 40 || directionScore < 50;
  const overallScore = excessInk || missingInk || shapeMismatch ? Math.min(weightedScore, 45) : weightedScore;
  const passed = overallScore >= TRACK_PASS_THRESHOLD[track];

  // Construct calm, actionable pedagogical feedback
  const feedback: string[] = [];

  if (excessInk) {
    feedback.push('Try one smooth line through each letter. Avoid going over the same part again and again.');
  } else if (missingInk) {
    feedback.push('Write the whole word, including the last curve and any dots or crosses.');
  } else if (shapeMismatch) {
    feedback.push('Check the letters and their order. Look at where each letter touches the lines.');
  } else if (pathAccuracy < 85) {
    feedback.push('Slow down at the curves and joins so each letter has a clear shape.');
  }

  if (directionScore < 62) {
    feedback.push('Start at the left and move through the letters in order.');
  }

  if (tBounds.minY <= HEADLINE_Y + 20 && uBounds.minY > tBounds.minY + 14) {
    feedback.push('Bring tall stems and loops closer to the top line.');
  } else if (tBounds.minY >= MIDLINE_Y - 8 && uBounds.minY < MIDLINE_Y - 16) {
    feedback.push('Keep the tops of small letters near the dashed line.');
  }

  if (uBounds.maxY < BASELINE_Y - 12) {
    feedback.push('Rest the bottom of each letter on the solid line.');
  } else if (tBounds.maxY <= BASELINE_Y + 8 && uBounds.maxY > BASELINE_Y + 14) {
    feedback.push('Keep letters on the solid line unless they have a tail that goes below it.');
  } else if (tBounds.maxY >= 135 && uBounds.maxY < 126) {
    feedback.push('Bring the loops below the solid line down toward the bottom guide.');
  }

  if (actualStrokes > expectedStrokes + 1) {
    feedback.push(
      'Try joining more letters before lifting your pencil.',
    );
  }

  if (feedback.length === 0) feedback.push('Your letters follow the model and sit well on the lines.');

  let headline = 'Keep Practicing';
  if (overallScore >= 90) {
    headline = 'Exemplary Penmanship';
  } else if (overallScore >= 80) {
    headline = 'Strong Form & Flow';
  } else if (passed) {
    headline = 'Solid Progress — Ready to Advance';
  } else if (overallScore >= 55) {
    headline = 'Developing Form — Refine & Retry';
  }

  return {
    overallScore,
    pathAccuracy,
    directionScore,
    proportionScore,
    continuityScore,
    passed,
    headline,
    feedback: feedback.slice(0, 3),
  };
}
