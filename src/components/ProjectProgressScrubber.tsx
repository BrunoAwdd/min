import React, { useRef, useState } from 'react';

interface ProjectProgressScrubberProps {
  value: number;
  max: number;
  progressPct: number;
  onChange: (nextValue: number) => void;
  ariaLabel: string;
  className?: string;
}

export const ProjectProgressScrubber: React.FC<ProjectProgressScrubberProps> = ({
  value,
  max,
  progressPct,
  onChange,
  ariaLabel,
  className = '',
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const safeMax = Math.max(1, max);
  const clampedValue = Math.max(1, Math.min(safeMax, value));
  const ratio = safeMax > 1 ? (clampedValue - 1) / (safeMax - 1) : 1;

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el || safeMax <= 1) return;
    const rect = el.getBoundingClientRect();
    const thumbHalf = 22;
    const usableWidth = Math.max(1, rect.width - thumbHalf * 2);
    const localRatio = Math.max(
      0,
      Math.min(1, (clientX - (rect.left + thumbHalf)) / usableWidth)
    );
    const nextVal = 1 + Math.round(localRatio * (safeMax - 1));
    if (nextVal !== clampedValue) {
      onChange(nextVal);
    }
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsDragging(true);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!isDragging) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        if (isDragging) {
          setIsDragging(false);
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }
      }}
      onPointerCancel={() => setIsDragging(false)}
      title={ariaLabel}
      className={`relative flex items-center h-8 touch-none select-none cursor-grab active:cursor-grabbing ${className}`}
    >
      <input
        type="range"
        min={1}
        max={safeMax}
        step={1}
        value={clampedValue}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={ariaLabel}
        className="sr-only"
      />
      <div className="w-full h-2.5 rounded-full bg-surface-container border border-outline-variant/25 overflow-hidden">
        <div
          className="h-full bg-primary/85 rounded-full transition-[width] duration-75"
          style={{
            width:
              safeMax > 1 ? `calc(${ratio} * (100% - 44px) + 22px)` : '100%',
          }}
        />
      </div>
      <div
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 w-11 h-6 rounded-full bg-primary text-on-primary text-[11px] font-bold tabular-nums flex items-center justify-center shadow-md border-2 border-white transition-transform ${
          isDragging ? 'scale-110 ring-4 ring-primary/25' : 'hover:scale-105'
        }`}
        style={{
          left: safeMax > 1 ? `calc(${ratio} * (100% - 44px))` : 'calc(100% - 44px)',
        }}
      >
        {progressPct}%
      </div>
    </div>
  );
};
