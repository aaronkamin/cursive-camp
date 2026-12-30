import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  Square,
  Undo2,
} from 'lucide-react';
import {
  InkPoint,
  Point,
  PracticeScaffold,
  StrokeEvaluation,
  TrackLevel,
} from '../types';
import { buildCursiveWord } from '../cursive/wordBuilder';
import { evaluateCursiveAttempt } from '../cursive/evaluator';
import {
  BASELINE_Y,
  DESCENDER_Y,
  HEADLINE_Y,
  MIDLINE_Y,
  pointAtProgress,
  polylineLength,
} from '../cursive/geometry';
import { CursivePreview } from './CursivePreview';

interface CursiveCanvasProps {
  targetText: string;
  track: TrackLevel;
  defaultScaffold?: PracticeScaffold;
  /** Lock scaffold to freehand (e.g., during formal examinations) */
  examMode?: boolean;
  /** Hide top reference preview during blind vocabulary exams */
  hideReferenceInExam?: boolean;
  onEvaluated?: (result: StrokeEvaluation) => void;
  onNext?: () => void;
  nextLabel?: string;
  submitLabel?: string;
  examInk?: { strokes: InkPoint[][]; evaluation: StrokeEvaluation | null };
  onInkEdit?: (strokes: InkPoint[][]) => void;
  onDrawingChange?: (drawing: boolean) => void;
}

export const CursiveCanvas: React.FC<CursiveCanvasProps> = ({
  targetText,
  track,
  defaultScaffold = 'trace',
  examMode = false,
  hideReferenceInExam = false,
  onEvaluated,
  onNext,
  nextLabel = 'Next',
  submitLabel = 'Check My Writing',
  examInk,
  onInkEdit,
  onDrawingChange,
}) => {
  const [scaffold, setScaffold] = useState<PracticeScaffold>(
    examMode ? 'freehand' : defaultScaffold,
  );
  const [showSlantGuides, setShowSlantGuides] = useState(true);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [practiceStrokes, setPracticeStrokes] = useState<InkPoint[][]>([]);
  const [practiceEvaluation, setPracticeEvaluation] = useState<StrokeEvaluation | null>(null);
  const strokes = examInk?.strokes ?? practiceStrokes;
  const evaluation = examInk ? examInk.evaluation : practiceEvaluation;

  const [isAnimating, setIsAnimating] = useState(false);
  const [animSpeed, setAnimSpeed] = useState<0.5 | 1>(1);
  const [animProgress, setAnimProgress] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointer = useRef<number | null>(null);
  const strokeRect = useRef<DOMRect | null>(null);
  const currentStrokeRef = useRef<InkPoint[]>([]);
  const animFrameRef = useRef<number | null>(null);

  const rendered = useMemo(() => buildCursiveWord(targetText), [targetText]);

  useEffect(() => {
    setPracticeStrokes([]);
    setPracticeEvaluation(null);
    setShowBreakdown(false);
    setScaffold(examMode ? 'freehand' : defaultScaffold);
    if (!examMode && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Automatically show the word being written once so learners watch before tracing
      setAnimProgress(0);
      setIsAnimating(true);
    } else {
      setIsAnimating(false);
      setAnimProgress(0);
    }
  }, [targetText, examMode, defaultScaffold]);

  const getTransform = useCallback(
    (cssWidth: number, cssHeight: number) => {
      const topPad = 28;
      const bottomPad = 22;
      const canonicalHeight = DESCENDER_Y - HEADLINE_Y;
      const scaleY = (cssHeight - topPad - bottomPad) / canonicalHeight;

      const sidePad = 28;
      const contentWidth = Math.max(rendered.totalWidth, 140);
      const scaleX = (cssWidth - sidePad * 2) / contentWidth;
      const scale = Math.max(0.01, Math.min(scaleY, scaleX, 1.95));

      const drawnW = contentWidth * scale;
      const offsetX = Math.max(sidePad, (cssWidth - drawnW) / 2);
      const offsetY = (cssHeight - canonicalHeight * scale) / 2;

      return { scale, offsetX, offsetY };
    },
    [rendered.totalWidth],
  );

  const strokeLengths = useMemo(
    () => rendered.strokes.map((s) => Math.max(12, polylineLength(s.points))),
    [rendered],
  );
  const totalAnimLength = useMemo(
    () => strokeLengths.reduce((a, b) => a + b, 0) || 1,
    [strokeLengths],
  );

  useEffect(() => {
    if (!isAnimating) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    let lastTime = performance.now();
    const durationMs = Math.max(1600, Math.min(6200, totalAnimLength * 11.5)) / animSpeed;

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      setAnimProgress((prev) => {
        const next = prev + dt / durationMs;
        if (next >= 1) {
          setIsAnimating(false);
          return 1;
        }
        return next;
      });
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isAnimating, animSpeed, totalAnimLength]);

  // Clear completed green demo stroke briefly after finishing so the dotted trace is clean
  useEffect(() => {
    if (!isAnimating && animProgress >= 1) {
      const timer = window.setTimeout(() => {
        setAnimProgress(0);
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [isAnimating, animProgress]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const cssWidth = Math.max(1, Math.floor(rect.width) - 2);
    const cssHeight = track === 'beginner' ? 270 : track === 'intermediate' ? 245 : 225;

    const dpr = window.devicePixelRatio || 1;
    if (
      canvas.width !== Math.floor(cssWidth * dpr) ||
      canvas.height !== Math.floor(cssHeight * dpr)
    ) {
      canvas.width = Math.floor(cssWidth * dpr);
      canvas.height = Math.floor(cssHeight * dpr);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Warm cotton paper surface
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    const { scale, offsetX, offsetY } = getTransform(cssWidth, cssHeight);
    const toScreen = (p: Point) => ({
      x: offsetX + p.x * scale,
      y: offsetY + p.y * scale,
    });

    // Subtle slant lines
    if (showSlantGuides) {
      ctx.save();
      ctx.strokeStyle = '#EFECE2';
      ctx.lineWidth = 1;
      const topY = offsetY + (HEADLINE_Y - 6) * scale;
      const botY = offsetY + (DESCENDER_Y + 6) * scale;
      const slantShift = (botY - topY) * 0.17;
      for (let x = -40; x < cssWidth + 80; x += 52) {
        ctx.beginPath();
        ctx.moveTo(x + slantShift, topY);
        ctx.lineTo(x, botY);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Zaner-Bloser ruled horizontal lines
    const drawGuideLine = (
      canonicalY: number,
      color: string,
      width: number,
      dash: number[] = [],
    ) => {
      const y = offsetY + canonicalY * scale;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cssWidth, y);
      ctx.stroke();
      ctx.restore();
    };

    drawGuideLine(HEADLINE_Y, '#C4D4E5', 1.25);
    drawGuideLine(MIDLINE_Y, '#C4D4E5', 1.25, [7, 6]);
    drawGuideLine(BASELINE_Y, '#D29696', 1.8);
    drawGuideLine(DESCENDER_Y, '#E4E9F0', 1, [3, 5]);

    // Ghost exemplar overlay
    if (!examMode && scaffold !== 'freehand') {
      ctx.save();
      ctx.strokeStyle =
        scaffold === 'trace' ? 'rgba(90, 108, 138, 0.34)' : 'rgba(128, 144, 168, 0.16)';
      ctx.lineWidth = Math.max(2.4, 3.3 * scale);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (scaffold === 'trace') {
        ctx.setLineDash([6, 6]);
      }

      for (const stroke of rendered.strokes) {
        if (stroke.points.length < 2) continue;
        ctx.beginPath();
        const first = toScreen(stroke.points[0]);
        ctx.moveTo(first.x, first.y);
        for (let i = 1; i < stroke.points.length; i++) {
          const pt = toScreen(stroke.points[i]);
          ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Start dots
      rendered.strokes.forEach((stroke) => {
        if (stroke.points.length === 0) return;
        const start = toScreen(stroke.points[0]);
        ctx.beginPath();
        ctx.arc(start.x, start.y, stroke.isSecondary ? 4 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = stroke.isSecondary ? '#866020' : '#2D5B4E';
        ctx.fill();
      });
      ctx.restore();
    }

    // Animated Nib Demonstration
    if (isAnimating || animProgress > 0) {
      ctx.save();
      let remainingDist = animProgress * totalAnimLength;
      let nibPoint: Point | null = null;

      ctx.strokeStyle = '#2D5B4E';
      ctx.lineWidth = Math.max(2.8, 3.5 * scale);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let sIdx = 0; sIdx < rendered.strokes.length; sIdx++) {
        const stroke = rendered.strokes[sIdx];
        const sLen = strokeLengths[sIdx];
        if (remainingDist <= 0 || stroke.points.length < 2) break;

        const fraction = Math.min(1, remainingDist / sLen);
        const pts = stroke.points;
        const maxIdx = Math.max(1, Math.floor(fraction * (pts.length - 1)));

        ctx.beginPath();
        const p0 = toScreen(pts[0]);
        ctx.moveTo(p0.x, p0.y);
        for (let i = 1; i <= maxIdx; i++) {
          const p = toScreen(pts[i]);
          ctx.lineTo(p.x, p.y);
        }
        const tip = pointAtProgress(pts, fraction);
        const tipScreen = toScreen(tip.point);
        ctx.lineTo(tipScreen.x, tipScreen.y);
        ctx.stroke();

        nibPoint = tipScreen;
        remainingDist -= sLen;
      }

      if (nibPoint && isAnimating) {
        ctx.beginPath();
        ctx.arc(nibPoint.x, nibPoint.y, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(45, 91, 78, 0.22)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(nibPoint.x, nibPoint.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#1A2B49';
        ctx.fill();
      }
      ctx.restore();
    }

    // Student Ink Strokes
    const allUserStrokes =
      activePointer.current !== null && currentStrokeRef.current.length > 0
        ? [...strokes, currentStrokeRef.current]
        : strokes;

    ctx.save();
    ctx.strokeStyle = '#1A2B49';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of allUserStrokes) {
      if (stroke.length === 0) continue;
      if (stroke.length === 1) {
        const p = toScreen(stroke[0]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#1A2B49';
        ctx.fill();
        continue;
      }

      for (let i = 1; i < stroke.length; i++) {
        const pPrev = toScreen(stroke[i - 1]);
        const pCurr = toScreen(stroke[i]);
        const pressure = stroke[i].pressure || 0.55;
        ctx.lineWidth = Math.max(2.2, (2.3 + pressure * 2.2) * Math.min(1.25, scale));
        ctx.beginPath();
        ctx.moveTo(pPrev.x, pPrev.y);
        ctx.lineTo(pCurr.x, pCurr.y);
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.restore();
  }, [
    animProgress,
    examMode,
    getTransform,
    isAnimating,
    rendered,
    scaffold,
    showSlantGuides,
    strokeLengths,
    strokes,
    totalAnimLength,
    track,
  ]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const resetPointer = useCallback(() => {
    const id = activePointer.current;
    if (id === null) return;
    activePointer.current = null;
    strokeRect.current = null;
    currentStrokeRef.current = [];
    const canvas = canvasRef.current;
    if (canvas?.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    onDrawingChange?.(false);
  }, [onDrawingChange]);

  useEffect(() => {
    const handleResize = () => {
      resetPointer();
      redraw();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [redraw, resetPointer]);

  const editInk = (next: InkPoint[][]) => {
    if (onInkEdit) onInkEdit(next);
    else {
      setPracticeStrokes(next);
      setPracticeEvaluation(null);
    }
  };

  const toInkPoint = (event: PointerEvent, rect: DOMRect): InkPoint => {
    const { scale, offsetX, offsetY } = getTransform(rect.width, rect.height);
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
      pressure: event.pointerType === 'pen' ? Math.max(0.2, Math.min(1, event.pressure)) : 0.55,
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    if (activePointer.current !== null || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    activePointer.current = event.pointerId;
    const rect = event.currentTarget.getBoundingClientRect();
    strokeRect.current = rect;
    currentStrokeRef.current = [toInkPoint(event.nativeEvent, rect)];
    onDrawingChange?.(true);
    if (evaluation) editInk(strokes);
    setIsAnimating(false);
    setAnimProgress(0);
    redraw();
  };

  const appendPointerSamples = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointer.current !== event.pointerId || !strokeRect.current) return false;
    const rect = event.currentTarget.getBoundingClientRect();
    const original = strokeRect.current;
    if (rect.width !== original.width || rect.height !== original.height ||
        rect.left !== original.left || rect.top !== original.top) {
      resetPointer();
      redraw();
      return false;
    }
    const native = event.nativeEvent;
    const samples = native.getCoalescedEvents?.();
    const current = currentStrokeRef.current;
    for (const sample of samples?.length ? samples : [native]) {
      const point = toInkPoint(sample, original);
      const last = current[current.length - 1];
      if (Math.hypot(point.x - last.x, point.y - last.y) >= 1.2) current.push(point);
    }
    return true;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    if (appendPointerSamples(event)) redraw();
  };

  const finishStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!appendPointerSamples(event)) return;
    const finished = currentStrokeRef.current;
    resetPointer();
    // A tap also represents the dot on i or j.
    if (finished.length === 1) {
      const point = finished[0];
      finished.push({ ...point, x: point.x + 1.5, y: point.y + 0.5 });
    }
    editInk([...strokes, finished]);
  };

  const cancelStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointer.current !== event.pointerId) return;
    resetPointer();
    redraw();
  };

  const handleUndo = () => {
    resetPointer();
    editInk(strokes.slice(0, -1));
  };

  const handleClear = () => {
    resetPointer();
    editInk([]);
    setIsAnimating(false);
    setAnimProgress(0);
  };

  const handleWatchDemo = () => {
    if (isAnimating) {
      setIsAnimating(false);
      return;
    }
    setAnimProgress(0);
    setIsAnimating(true);
  };

  const handleEvaluate = () => {
    const result = evaluateCursiveAttempt(strokes, rendered, track, {
      allowHorizontalOffset: scaffold === 'freehand',
    });
    setPracticeEvaluation(result);
    onEvaluated?.(result);
  };

  return (
    <div className="space-y-4">
      {/* Quiet Single-Line Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!examMode ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleWatchDemo}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2D5B4E]/35 bg-[#F2F6F4] px-3.5 py-1.5 text-sm font-semibold text-[#2D5B4E] transition-colors hover:bg-[#E5EFEA]"
            >
              {isAnimating ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isAnimating ? 'Stop' : 'Watch Again'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAnimSpeed((s) => (s === 1 ? 0.5 : 1))}
              className="text-xs font-medium text-[#647082] hover:text-[#1A2B49]"
              title="Toggle slow motion"
            >
              {animSpeed === 0.5 ? 'Slow' : 'Normal speed'}
            </button>
          </div>
        ) : (
          <div className="text-sm font-medium text-[#647082]">
            Write independently on the lines below.
          </div>
        )}

        <div className="flex items-center gap-3">
          {!examMode && (
            <div className="inline-flex rounded-full border border-[#DFD7C5] bg-[#F7F4EC] p-0.5 text-xs font-semibold">
              {(
                [
                  { id: 'trace', label: 'Trace' },
                  { id: 'light', label: 'Light' },
                  { id: 'freehand', label: 'Write Alone' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setScaffold(opt.id);
                    setPracticeEvaluation(null);
                  }}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    scaffold === opt.id
                      ? 'bg-[#1A2B49] text-white'
                      : 'text-[#5A6577] hover:text-[#1A2B49]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            aria-pressed={showSlantGuides}
            onClick={() => setShowSlantGuides((v) => !v)}
            className={`text-xs font-medium transition-colors ${
              showSlantGuides ? 'text-[#1A2B49] underline underline-offset-4' : 'text-[#647082]'
            }`}
          >
            Slant lines
          </button>
        </div>
      </div>

      {/* Compact Model Line (only shown in Freehand mode) */}
      {scaffold === 'freehand' && !hideReferenceInExam && (
        <div className="flex items-center gap-4 border-y border-[#EAE3D3] py-2">
          <span className="shrink-0 text-xs font-medium text-[#647082]">Model:</span>
          <div className="min-w-0 flex-1">
            <CursivePreview text={targetText} height={66} variant="ink" showStartDots={!examMode} />
          </div>
        </div>
      )}

      {/* Open Ruled Writing Paper */}
      <div
        ref={containerRef}
        className="overflow-hidden rounded-lg border border-[#D8CEB8] bg-[#FFFDF8]"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={cancelStroke}
          onLostPointerCapture={cancelStroke}
          onContextMenu={(event) => event.preventDefault()}
          aria-label="Ruled cursive writing area"
          role="img"
          className="touch-writing-surface block w-full cursor-crosshair"
        />
      </div>

      {/* Clean Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6577] hover:text-[#1A2B49] disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0 && !evaluation}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6577] hover:text-[#1A2B49] disabled:opacity-35"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear</span>
          </button>
        </div>

        {!examInk && <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleEvaluate}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1A2B49] px-5 py-2.5 text-sm font-semibold text-[#FFFDF8] transition-colors hover:bg-[#263C63] disabled:opacity-35"
          >
            <Check className="h-4 w-4" />
            <span>{submitLabel}</span>
          </button>

          {evaluation && onNext && (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2D5B4E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#234A3F]"
            >
              <span>{nextLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>}
      </div>

      {/* Calm, Plain-English Coaching Result */}
      {evaluation && (
        <div
          role="status"
          className={`rounded-lg border px-5 py-4 ${
            evaluation.passed
              ? 'border-[#2D5B4E]/30 bg-[#F3F8F5]'
              : 'border-[#866020]/30 bg-[#FCF8EF]'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-3">
              <span
                className={`font-academic text-2xl font-bold ${
                  evaluation.passed ? 'text-[#2D5B4E]' : 'text-[#866020]'
                }`}
              >
                {evaluation.overallScore}%
              </span>
              <span className="font-academic text-lg font-semibold text-[#1A2B49]">
                {evaluation.headline}
              </span>
            </div>

            <button
              type="button"
              aria-expanded={showBreakdown}
              onClick={() => setShowBreakdown((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5A6577] hover:text-[#1A2B49]"
            >
              <span>{showBreakdown ? 'Hide details' : 'Score details'}</span>
              {showBreakdown ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <ul className="mt-2 space-y-1 text-sm text-[#3B4C69]">
            {evaluation.feedback.slice(0, 2).map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>

          {showBreakdown && (
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#DFD7C5]/80 pt-3 text-xs sm:grid-cols-4">
              {[
                { label: 'Path Accuracy', value: evaluation.pathAccuracy },
                { label: 'Direction', value: evaluation.directionScore },
                { label: 'Line Height', value: evaluation.proportionScore },
                { label: 'Continuity', value: evaluation.continuityScore },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-[#5A6577]">
                    <span>{m.label}</span>
                    <span className="font-semibold text-[#1A2B49]">{m.value}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E3DCCB]">
                    <div
                      className={`h-full rounded-full ${
                        m.value >= 75
                          ? 'bg-[#2D5B4E]'
                          : m.value >= 55
                            ? 'bg-[#866020]'
                            : 'bg-[#9C3A3A]'
                      }`}
                      style={{ width: `${m.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
