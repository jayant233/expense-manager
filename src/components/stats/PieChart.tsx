import type { CategorySlice } from '../../utils/calc';

interface PieChartProps {
  slices: CategorySlice[];
  activeId: string | null;
  onSelectSlice: (slice: CategorySlice) => void;
}

interface PositionedSlice extends CategorySlice {
  startAngle: number;
  endAngle: number;
  midAngle: number;
}

interface LabelLayout {
  slice: PositionedSlice;
  side: 'left' | 'right';
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  lx: number;
  ly: number;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const span = endAngle - startAngle;
  if (span >= 359.99) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
  }
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = span > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export function PieChart({ slices, activeId, onSelectSlice }: PieChartProps) {
  const width = 410;
  const height = 248;
  const cx = width / 2;
  const cy = 128;
  const radius = 78;

  const total = slices.reduce((sum, s) => sum + s.amount, 0);

  if (slices.length === 0 || total <= 0) {
    return (
      <div className="w-full h-[240px] flex flex-col items-center justify-center text-center px-6">
        <div className="w-28 h-28 rounded-full border-[14px] border-[var(--bg-subtle)] mb-3" />
        <p className="text-[13.5px] text-[var(--text-secondary)]">No data for this period</p>
      </div>
    );
  }

  // Build angular positions clockwise starting from 12 o'clock (0°)
  let current = 0;
  const positioned: PositionedSlice[] = slices.map((slice) => {
    const span = (slice.amount / total) * 360;
    const startAngle = current;
    const endAngle = current + span;
    const midAngle = startAngle + span / 2;
    current = endAngle;
    return { ...slice, startAngle, endAngle, midAngle };
  });

  // Compute leader line positions with basic vertical anti-overlap
  const rawLabels: LabelLayout[] = positioned.map((slice) => {
    const side: 'left' | 'right' = slice.midAngle <= 180 ? 'right' : 'left';
    const start = polarToCartesian(cx, cy, radius + 2, slice.midAngle);
    const elbow = polarToCartesian(cx, cy, radius + 16, slice.midAngle);
    return {
      slice,
      side,
      sx: start.x,
      sy: start.y,
      ex: elbow.x,
      ey: elbow.y,
      lx: side === 'right' ? cx + radius + 24 : cx - radius - 24,
      ly: elbow.y,
    };
  });

  const minGap = 42;
  for (const side of ['left', 'right'] as const) {
    const group = rawLabels.filter((l) => l.side === side).sort((a, b) => a.ly - b.ly);
    // Push overlapping labels downward
    for (let i = 1; i < group.length; i++) {
      if (group[i].ly - group[i - 1].ly < minGap) {
        group[i].ly = group[i - 1].ly + minGap;
      }
    }
    // Clamp top/bottom gently
    const maxBottom = height - 26;
    if (group.length > 0 && group[group.length - 1].ly > maxBottom) {
      const shift = group[group.length - 1].ly - maxBottom;
      for (const item of group) item.ly -= shift;
    }
    if (group.length > 0 && group[0].ly < 24) {
      const shift = 24 - group[0].ly;
      for (const item of group) item.ly += shift;
    }
    // Match tiny vertical offset cleanly
    for (const item of group) {
      if (Math.abs(item.ly - item.ey) < 8) item.ey = item.ly;
    }
  }

  return (
    <div className="w-full flex justify-center py-1 px-1 select-none overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[400px] h-auto">
        {/* Pie Slices */}
        {positioned.map((slice) => {
          const isSelected = activeId === slice.categoryId;
          const isDimmed = activeId !== null && !isSelected;
          const offsetPt = isSelected ? polarToCartesian(0, 0, 5, slice.midAngle) : { x: 0, y: 0 };
          return (
            <path
              key={slice.categoryId}
              d={describeSlice(cx, cy, radius, slice.startAngle, slice.endAngle)}
              fill={slice.color}
              stroke="var(--surface)"
              strokeWidth={1.6}
              opacity={isDimmed ? 0.55 : 1}
              transform={`translate(${offsetPt.x}, ${offsetPt.y})`}
              className="transition-all duration-200 cursor-pointer"
              onClick={() => onSelectSlice(slice)}
            />
          );
        })}

        {/* Curved Leader Lines & Outer Labels */}
        {rawLabels.map((item) => {
          const { slice, side, sx, sy, ex, ey, lx, ly } = item;
          const isRight = side === 'right';
          const textX = isRight ? lx + 6 : lx - 6;
          const anchor = isRight ? 'start' : 'end';
          const maxLabelLen = 12;
          const displayName = slice.name.length > maxLabelLen ? `${slice.name.slice(0, maxLabelLen - 1)}…` : slice.name;
          const title = slice.emoji ? `${slice.emoji} ${displayName}` : displayName;

          const pathD = `M ${sx} ${sy} Q ${ex} ${ey} ${lx} ${ly}`;
          return (
            <g
              key={`lbl-${slice.categoryId}`}
              className="cursor-pointer"
              onClick={() => onSelectSlice(slice)}
            >
              <path
                d={pathD}
                fill="none"
                stroke={slice.color}
                strokeWidth="1.25"
                strokeLinecap="round"
                opacity="0.9"
              />
              <text
                x={textX}
                y={ly - 2}
                textAnchor={anchor}
                fontSize="11.5"
                fontWeight="700"
                fill="var(--text-primary)"
              >
                {title}
              </text>
              <text
                x={textX}
                y={ly + 13}
                textAnchor={anchor}
                fontSize="11.5"
                fontWeight="400"
                fill="var(--text-primary)"
              >
                {slice.pct.toFixed(1)} %
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
