import { useState } from "react";

const pad = { top: 12, right: 10, bottom: 22, left: 44 };

function niceMax(value) {
  const magnitude = Math.pow(10, Math.floor(Math.log10(value || 1)));
  const step = Math.ceil((value || 1) / magnitude / 4) * magnitude;
  return step * 4;
}

export function LineChart({ data, height = 220, format = (value) => value }) {
  const [hover, setHover] = useState(null);
  const width = 640;
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = niceMax(Math.max(...data.map((point) => point.value)) || 1);
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;
  const y = (value) => pad.top + innerH - (value / max) * innerH;
  const x = (index) => pad.left + index * stepX;

  const points = data.map((point, index) => [x(index), y(point.value)]);
  const line = points.map(([px, py], index) => `${index === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const area = `${line} L${points[points.length - 1][0].toFixed(1)},${pad.top + innerH} L${points[0][0].toFixed(1)},${pad.top + innerH} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => max * ratio);

  return (
    <div className="chart-wrap">
      <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Monthly recurring revenue over the last twelve months">
        <defs>
          <linearGradient id="mrrFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f9d78" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0f9d78" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => (
          <g key={tick}>
            <line className="grid-line" x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} />
            <text x={pad.left - 8} y={y(tick) + 3.5} textAnchor="end">{format(tick)}</text>
          </g>
        ))}

        <path d={area} fill="url(#mrrFill)" />
        <path d={line} fill="none" stroke="#0f9d78" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />

        {data.map((point, index) => (
          <g key={point.key || index}>
            <text x={x(index)} y={height - 6} textAnchor="middle">{point.label}</text>
            <circle className="point" cx={x(index)} cy={y(point.value)} r={hover === index ? 4.5 : 0} />
            <rect
              x={x(index) - stepX / 2}
              y={pad.top}
              width={stepX}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHover(index)}
              onMouseLeave={() => setHover(null)}
            />
          </g>
        ))}
      </svg>

      {hover !== null ? (
        <div
          className="chart-tip"
          style={{ left: `${(x(hover) / width) * 100}%`, top: `${(y(data[hover].value) / height) * 100}%` }}
        >
          {data[hover].label}: {format(data[hover].value)}
        </div>
      ) : null}
    </div>
  );
}

export function BarsChart({ data, height = 190 }) {
  const width = 640;
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(...data.flatMap((row) => [row.added, row.lost]), 1);
  const groupW = innerW / data.length;
  const barW = Math.min(18, groupW / 3.2);
  const y = (value) => pad.top + innerH - (value / max) * innerH;

  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="New and lost revenue by month">
      {[0, 0.5, 1].map((ratio) => (
        <line key={ratio} className="grid-line" x1={pad.left} x2={width - pad.right} y1={y(max * ratio)} y2={y(max * ratio)} />
      ))}
      {data.map((row, index) => {
        const cx = pad.left + groupW * index + groupW / 2;
        return (
          <g key={row.label}>
            <rect className="bar-new" x={cx - barW - 2} y={y(row.added)} width={barW} height={Math.max(1, pad.top + innerH - y(row.added))} rx="4" />
            <rect className="bar-churn" x={cx + 2} y={y(row.lost)} width={barW} height={Math.max(1, pad.top + innerH - y(row.lost))} rx="4" />
            <text x={cx} y={height - 6} textAnchor="middle">{row.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function MixBars({ rows, total }) {
  const colours = { Starter: "#8fb8a8", Growth: "#0f9d78", Scale: "#3f6f9e", Enterprise: "#6366f1" };
  return (
    <div className="mix-list">
      {rows.map((row) => (
        <div className="mix-row" key={row.plan}>
          <span>{row.plan}</span>
          <span className="track">
            <span style={{ width: `${total ? (row.mrr / total) * 100 : 0}%`, background: colours[row.plan] }} />
          </span>
          <span className="amount">{row.count} · {Math.round(total ? (row.mrr / total) * 100 : 0)}%</span>
        </div>
      ))}
    </div>
  );
}
