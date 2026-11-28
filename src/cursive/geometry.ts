import { Point, SplineNode } from '../types';

/** Canonical vertical grid constants (in abstract cursive units). */
export const HEADLINE_Y = 0;
export const MIDLINE_Y = 50;
export const BASELINE_Y = 100;
export const DESCENDER_Y = 150;

/** Consistent rightward cursive slant (~10 degrees), anchored at the baseline. */
export const CURSIVE_SHEAR = 0.17;

export function applyCursiveSlant(p: Point, shear = CURSIVE_SHEAR): Point {
  return {
    x: p.x + (BASELINE_Y - p.y) * shear,
    y: p.y,
  };
}

export function distance(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

export function polylineLength(points: Point[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += distance(points[i - 1], points[i]);
  }
  return len;
}

/**
 * Splits a list of SplineNodes at interior cusp points so each sub-chain is C1-smooth,
 * while cusps create sharp directional reversals (like retraced peaks of i, t, u, a, d).
 */
function splitIntoSmoothChains(nodes: SplineNode[]): Point[][] {
  if (nodes.length === 0) return [];
  if (nodes.length === 1) return [[{ x: nodes[0].x, y: nodes[0].y }]];

  const chains: Point[][] = [];
  let current: Point[] = [{ x: nodes[0].x, y: nodes[0].y }];

  for (let i = 1; i < nodes.length; i++) {
    const node = nodes[i];
    current.push({ x: node.x, y: node.y });
    if (node.cusp && i < nodes.length - 1) {
      chains.push(current);
      current = [{ x: node.x, y: node.y }];
    }
  }

  if (current.length > 0) {
    chains.push(current);
  }

  return chains;
}

interface CubicSegment {
  p0: Point;
  c1: Point;
  c2: Point;
  p3: Point;
}

/**
 * Converts a smooth chain of points into Catmull-Rom cubic Bezier segments.
 * Uses tension = 0.5 (standard smooth cursive flow without overshooting).
 */
function chainToCubicSegments(chain: Point[], tension = 0.45): CubicSegment[] {
  if (chain.length < 2) return [];
  if (chain.length === 2) {
    const [p0, p3] = chain;
    return [
      {
        p0,
        c1: { x: p0.x + (p3.x - p0.x) / 3, y: p0.y + (p3.y - p0.y) / 3 },
        c2: { x: p0.x + ((p3.x - p0.x) * 2) / 3, y: p0.y + ((p3.y - p0.y) * 2) / 3 },
        p3,
      },
    ];
  }

  const segments: CubicSegment[] = [];
  for (let i = 0; i < chain.length - 1; i++) {
    const pPrev = chain[Math.max(0, i - 1)];
    const p0 = chain[i];
    const p3 = chain[i + 1];
    const pNext = chain[Math.min(chain.length - 1, i + 2)];

    const c1: Point = {
      x: p0.x + ((p3.x - pPrev.x) * tension) / 3,
      y: p0.y + ((p3.y - pPrev.y) * tension) / 3,
    };
    const c2: Point = {
      x: p3.x - ((pNext.x - p0.x) * tension) / 3,
      y: p3.y - ((pNext.y - p0.y) * tension) / 3,
    };

    segments.push({ p0, c1, c2, p3 });
  }
  return segments;
}

function evalCubic(seg: CubicSegment, t: number): Point {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * seg.p0.x + 3 * uu * t * seg.c1.x + 3 * u * tt * seg.c2.x + ttt * seg.p3.x,
    y: uuu * seg.p0.y + 3 * uu * t * seg.c1.y + 3 * u * tt * seg.c2.y + ttt * seg.p3.y,
  };
}

/**
 * Compiles a SplineNode stroke into an SVG path string and densely sampled polyline points.
 */
export function compileSplineStroke(
  nodes: SplineNode[],
  options?: { shear?: number; samplesPerSegment?: number },
): { svgPath: string; points: Point[] } {
  const shear = options?.shear ?? CURSIVE_SHEAR;
  const samplesPerSegment = options?.samplesPerSegment ?? 14;

  if (nodes.length === 0) {
    return { svgPath: '', points: [] };
  }

  const slantedNodes: SplineNode[] = nodes.map((n) => {
    const s = applyCursiveSlant(n, shear);
    return { x: s.x, y: s.y, cusp: n.cusp };
  });

  if (slantedNodes.length === 1) {
    const p = slantedNodes[0];
    // Render dot as a tiny circle-like stroke segment
    const p2 = { x: p.x + 1.8, y: p.y + 0.5 };
    return {
      svgPath: `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
      points: [p, p2],
    };
  }

  const chains = splitIntoSmoothChains(slantedNodes);
  const allSegments: CubicSegment[] = [];
  for (const chain of chains) {
    allSegments.push(...chainToCubicSegments(chain));
  }

  if (allSegments.length === 0) {
    const p = slantedNodes[0];
    return { svgPath: `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, points: [p] };
  }

  const pathParts: string[] = [
    `M ${allSegments[0].p0.x.toFixed(1)} ${allSegments[0].p0.y.toFixed(1)}`,
  ];
  const sampledPoints: Point[] = [allSegments[0].p0];

  for (const seg of allSegments) {
    pathParts.push(
      `C ${seg.c1.x.toFixed(1)} ${seg.c1.y.toFixed(1)}, ${seg.c2.x.toFixed(1)} ${seg.c2.y.toFixed(1)}, ${seg.p3.x.toFixed(1)} ${seg.p3.y.toFixed(1)}`,
    );
    for (let s = 1; s <= samplesPerSegment; s++) {
      sampledPoints.push(evalCubic(seg, s / samplesPerSegment));
    }
  }

  return {
    svgPath: pathParts.join(' '),
    points: sampledPoints,
  };
}

/**
 * Resamples a polyline to `targetCount` evenly spaced points by arc length.
 */
export function resamplePolyline(points: Point[], targetCount: number): Point[] {
  if (points.length === 0) return [];
  if (points.length === 1 || targetCount <= 1) return [points[0]];

  const totalLen = polylineLength(points);
  if (totalLen < 1e-4) {
    return Array.from({ length: targetCount }, () => ({ ...points[0] }));
  }

  const step = totalLen / (targetCount - 1);
  const result: Point[] = [{ ...points[0] }];
  let accum = 0;
  let prev = points[0];

  for (let i = 1; i < points.length; i++) {
    let curr = points[i];
    let segLen = distance(prev, curr);

    while (accum + segLen >= step && result.length < targetCount) {
      const remaining = step - accum;
      const ratio = segLen > 1e-6 ? remaining / segLen : 0;
      const interp: Point = {
        x: prev.x + (curr.x - prev.x) * ratio,
        y: prev.y + (curr.y - prev.y) * ratio,
      };
      result.push(interp);
      prev = interp;
      segLen = distance(prev, curr);
      accum = 0;
    }
    accum += segLen;
    prev = curr;
  }

  while (result.length < targetCount) {
    result.push({ ...points[points.length - 1] });
  }

  return result;
}

export function pointAtProgress(points: Point[], progress: number): { point: Point; angle: number } {
  if (points.length === 0) {
    return { point: { x: 0, y: 0 }, angle: 0 };
  }
  if (points.length === 1) {
    return { point: points[0], angle: 0 };
  }

  const clamped = Math.max(0, Math.min(1, progress));
  const totalLen = polylineLength(points);
  const targetDist = clamped * totalLen;

  let acc = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const d = distance(a, b);
    if (acc + d >= targetDist || i === points.length - 1) {
      const t = d > 1e-6 ? (targetDist - acc) / d : 0;
      return {
        point: {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
        },
        angle: Math.atan2(b.y - a.y, b.x - a.x),
      };
    }
    acc += d;
  }

  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  return {
    point: last,
    angle: Math.atan2(last.y - prev.y, last.x - prev.x),
  };
}

export function nearestDistanceToPoints(p: Point, cloud: Point[]): number {
  let minD = Infinity;
  for (let i = 0; i < cloud.length; i++) {
    const d = distance(p, cloud[i]);
    if (d < minD) minD = d;
  }
  return minD;
}
