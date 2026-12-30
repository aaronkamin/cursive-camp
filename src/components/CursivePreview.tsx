import React, { useMemo } from 'react';
import { buildCursiveWord } from '../cursive/wordBuilder';
import { BASELINE_Y, DESCENDER_Y, HEADLINE_Y, MIDLINE_Y } from '../cursive/geometry';

interface CursivePreviewProps {
  text: string;
  height?: number;
  variant?: 'ink' | 'trace' | 'faded' | 'blank';
  showSlantGuides?: boolean;
  showStartDots?: boolean;
  repeatCount?: number;
  className?: string;
  ariaLabel?: string;
}

export const CursivePreview: React.FC<CursivePreviewProps> = ({
  text,
  height = 110,
  variant = 'ink',
  showSlantGuides = false,
  showStartDots = false,
  repeatCount = 1,
  className = '',
  ariaLabel,
}) => {
  const rendered = useMemo(() => buildCursiveWord(text), [text]);

  const gap = 36;
  const singleW = Math.max(rendered.totalWidth, 120);
  const viewWidth =
    variant === 'blank'
      ? 680
      : Math.max(240, singleW * repeatCount + gap * Math.max(0, repeatCount - 1) + 24);
  const viewMinY = -18;
  const viewHeight = DESCENDER_Y - viewMinY + 14;

  const strokeColor =
    variant === 'ink'
      ? '#1B2A4A'
      : variant === 'trace'
        ? '#7D8DA6'
        : variant === 'faded'
          ? '#B8C3D4'
          : 'transparent';

  const strokeDash = variant === 'trace' ? '4 4' : undefined;
  const strokeWidth = variant === 'ink' ? 3.2 : 2.6;

  // Generate subtle slant guide lines across viewWidth
  const slantLines: number[] = [];
  if (showSlantGuides) {
    for (let x = 20; x < viewWidth; x += 52) {
      slantLines.push(x);
    }
  }

  return (
    <svg
      viewBox={`0 ${viewMinY} ${viewWidth} ${viewHeight}`}
      style={{ height }}
      className={`w-full max-w-full overflow-visible ${className}`}
      role="img"
      aria-label={ariaLabel ?? (variant === 'blank' ? 'Ruled cursive lines' : `Cursive exemplar for ${text}`)}
    >
      {/* Optional slant guides */}
      {slantLines.map((x) => (
        <line
          key={x}
          x1={x + 26}
          y1={HEADLINE_Y - 6}
          x2={x - 10}
          y2={DESCENDER_Y + 4}
          stroke="#E4EAF1"
          strokeWidth={1}
        />
      ))}

      {/* Ruled Zaner-Bloser Horizontal Guides */}
      <line x1={0} y1={HEADLINE_Y} x2={viewWidth} y2={HEADLINE_Y} stroke="#C6D5E6" strokeWidth={1.2} />
      <line
        x1={0}
        y1={MIDLINE_Y}
        x2={viewWidth}
        y2={MIDLINE_Y}
        stroke="#C6D5E6"
        strokeWidth={1.2}
        strokeDasharray="6 5"
      />
      <line
        x1={0}
        y1={BASELINE_Y}
        x2={viewWidth}
        y2={BASELINE_Y}
        stroke="#C98A8A"
        strokeWidth={1.6}
      />
      <line
        x1={0}
        y1={DESCENDER_Y}
        x2={viewWidth}
        y2={DESCENDER_Y}
        stroke="#DFE6EE"
        strokeWidth={1}
        strokeDasharray="3 5"
      />

      {/* Cursive Vector Strokes */}
      {variant !== 'blank' &&
        Array.from({ length: repeatCount }).map((_, repIdx) => {
          const offsetX = 12 + repIdx * (singleW + gap);
          return (
            <g key={repIdx} transform={`translate(${offsetX}, 0)`}>
              {rendered.strokes.map((stroke, sIdx) => {
                const startPt = stroke.points[0];
                return (
                  <g key={sIdx}>
                    <path
                      d={stroke.svgPath}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={strokeDash}
                    />
                    {showStartDots && startPt && !stroke.isSecondary && (
                      <circle cx={startPt.x} cy={startPt.y} r={3.8} fill="#2A5C4E" />
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
    </svg>
  );
};
