export type Point = readonly [number, number];

/** Text that lies on a face of the board: `right` and `down` are the screen
 * vectors of one unit of text size. */
export interface TextPlacement {
  readonly at: Point;
  readonly right: Point;
  readonly down: Point;
  readonly fill: string;
  readonly align?: "left" | "center" | "right";
  readonly alpha?: number;
}

/** What the painter needs from a drawing ground. Canvas and SVG both do it. */
export interface Surface {
  /** One fill for all outlines, so overlapping shadows do not add up. */
  shapes(outlines: readonly (readonly Point[])[], fill: string, alpha?: number): void;
  poly(points: readonly Point[], fill: string, stroke?: string | null, width?: number, alpha?: number): void;
  line(points: readonly Point[], stroke: string, width: number, alpha?: number, dash?: readonly number[]): void;
  circle(x: number, y: number, radius: number, fill: string): void;
  text(text: string, placement: TextPlacement): void;
}

const HEADLINE = '"Familjen Grotesk", "Familjen Fallback", system-ui, sans-serif';

export function canvasSurface(context: CanvasRenderingContext2D, ratio: number): Surface {
  const trace = (points: readonly Point[], close: boolean) => {
    for (let i = 0; i < points.length; i++) {
      const point = points[i]!;
      if (i === 0) context.moveTo(point[0], point[1]);
      else context.lineTo(point[0], point[1]);
    }
    if (close) context.closePath();
  };
  return {
    shapes(outlines, fill, alpha = 1) {
      context.globalAlpha = alpha;
      context.beginPath();
      for (const outline of outlines) trace(outline, true);
      context.fillStyle = fill;
      context.fill();
      context.globalAlpha = 1;
    },
    poly(points, fill, stroke, width = 1, alpha = 1) {
      context.globalAlpha = alpha;
      context.beginPath();
      trace(points, true);
      context.fillStyle = fill;
      context.fill();
      if (stroke) {
        context.strokeStyle = stroke;
        context.lineWidth = width;
        context.lineJoin = "round";
        context.stroke();
      }
      context.globalAlpha = 1;
    },
    line(points, stroke, width, alpha = 1, dash) {
      context.globalAlpha = alpha;
      if (dash) context.setLineDash([...dash]);
      context.beginPath();
      trace(points, false);
      context.strokeStyle = stroke;
      context.lineWidth = width;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.stroke();
      if (dash) context.setLineDash([]);
      context.globalAlpha = 1;
    },
    circle(x, y, radius, fill) {
      context.beginPath();
      context.arc(x, y, Math.max(0, radius), 0, Math.PI * 2);
      context.fillStyle = fill;
      context.fill();
    },
    text(text, { at, right, down, fill, align = "left", alpha = 1 }) {
      if (alpha <= 0) return;
      context.save();
      context.globalAlpha = alpha;
      context.setTransform(
        (right[0] / 100) * ratio,
        (right[1] / 100) * ratio,
        (down[0] / 100) * ratio,
        (down[1] / 100) * ratio,
        at[0] * ratio,
        at[1] * ratio,
      );
      context.font = `600 100px ${HEADLINE}`;
      context.textAlign = align;
      context.textBaseline = "alphabetic";
      context.fillStyle = fill;
      context.fillText(text, 0, 0);
      context.restore();
    },
  };
}

const round = (value: number) => Math.round(value * 10) / 10;
const fine = (value: number) => Math.round(value * 10000) / 10000;
const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Collects the same drawing as SVG markup, for the still picture. */
export function svgSurface(): Surface & { markup(): string } {
  const parts: string[] = [];
  const path = (points: readonly Point[], close: boolean) =>
    `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}${close ? "Z" : ""}`;
  const faint = (alpha: number) => (alpha < 1 ? ` opacity="${Math.round(alpha * 100) / 100}"` : "");
  return {
    shapes(outlines, fill, alpha = 1) {
      if (outlines.length === 0) return;
      parts.push(`<path d="${outlines.map((o) => path(o, true)).join("")}" fill="${fill}"${faint(alpha)}/>`);
    },
    poly(points, fill, stroke, width = 1, alpha = 1) {
      const line = stroke ? ` stroke="${stroke}" stroke-width="${round(width)}"` : "";
      parts.push(`<path d="${path(points, true)}" fill="${fill}"${line}${faint(alpha)}/>`);
    },
    line(points, stroke, width, alpha = 1, dash) {
      const pattern = dash ? ` stroke-dasharray="${dash.map(round).join(" ")}"` : "";
      parts.push(
        `<path d="${path(points, false)}" fill="none" stroke="${stroke}" stroke-width="${round(width)}" stroke-linecap="round"${pattern}${faint(alpha)}/>`,
      );
    },
    circle(x, y, radius, fill) {
      parts.push(`<circle cx="${round(x)}" cy="${round(y)}" r="${round(Math.max(0, radius))}" fill="${fill}"/>`);
    },
    text(text, { at, right, down, fill, align = "left", alpha = 1 }) {
      if (alpha <= 0) return;
      const anchor = align === "left" ? "start" : align === "right" ? "end" : "middle";
      const matrix = [right[0] / 100, right[1] / 100, down[0] / 100, down[1] / 100].map(fine).join(" ");
      parts.push(
        `<text transform="matrix(${matrix} ${round(at[0])} ${round(at[1])})" font-size="100" font-weight="600" font-family='${HEADLINE}' text-anchor="${anchor}" fill="${fill}"${faint(alpha)}>${escape(text)}</text>`,
      );
    },
    markup: () => parts.join(""),
  };
}
