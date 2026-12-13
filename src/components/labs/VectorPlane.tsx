import './intro-labs.css';

export type V = [number, number];

export const W = 520;
export const H = 400;

export function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

export function makePlot(xmin: number, xmax: number, ymin: number, ymax: number) {
  const scale = Math.min((W - 54) / (xmax - xmin), (H - 54) / (ymax - ymin));
  const midX = (xmin + xmax) / 2;
  const midY = (ymin + ymax) / 2;
  const halfWidth = (W - 54) / (2 * scale);
  const halfHeight = (H - 54) / (2 * scale);
  xmin = midX - halfWidth;
  xmax = midX + halfWidth;
  ymin = midY - halfHeight;
  ymax = midY + halfHeight;
  const x = (v: number) => 30 + (v - xmin) * scale;
  const y = (v: number) => H - 30 - (v - ymin) * scale;
  return { x, y, xmin, xmax, ymin, ymax };
}

export function Grid({ plot, step = 1, origin = [0, 0] }: { plot: ReturnType<typeof makePlot>; step?: number; origin?: V }) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let v = Math.ceil(plot.xmin/step)*step; v <= plot.xmax; v += step) xs.push(v);
  for (let v = Math.ceil(plot.ymin/step)*step; v <= plot.ymax; v += step) ys.push(v);
  return (
    <g className="v-grid">
      {xs.map((v) => <line key={`x${v}`} x1={plot.x(v)} y1={plot.y(plot.ymin)} x2={plot.x(v)} y2={plot.y(plot.ymax)} />)}
      {ys.map((v) => <line key={`y${v}`} x1={plot.x(plot.xmin)} y1={plot.y(v)} x2={plot.x(plot.xmax)} y2={plot.y(v)} />)}
      <line className="v-axis" x1={plot.x(plot.xmin)} y1={plot.y(origin[1])} x2={plot.x(plot.xmax)} y2={plot.y(origin[1])} />
      <line className="v-axis" x1={plot.x(origin[0])} y1={plot.y(plot.ymin)} x2={plot.x(origin[0])} y2={plot.y(plot.ymax)} />
    </g>
  );
}

export function Arrow({ plot, from, to, color, marker, label }: { plot: ReturnType<typeof makePlot>; from: V; to: V; color: string; marker: string; label?: string }) {
  return (
    <g>
      <line x1={plot.x(from[0])} y1={plot.y(from[1])} x2={plot.x(to[0])} y2={plot.y(to[1])} stroke={color} strokeWidth={3} opacity={from[0] === to[0] && from[1] === to[1] ? 0 : 1} markerEnd={`url(#${marker})`} />
      {label && <text x={plot.x(to[0]) + 7} y={plot.y(to[1]) - 7} fill={color} fontSize={17} fontWeight={600}>{label}</text>}
    </g>
  );
}

export function Markers({ colors }: { colors: Record<string, string> }) {
  return (
    <defs>
      {Object.entries(colors).map(([id, color]) => (
        <marker id={id} key={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
        </marker>
      ))}
    </defs>
  );
}

export const pair = ([x, y]: V) => '(' + fmt(x) + ', ' + fmt(y) + ')';
