/**
 * Sports Ghuru — downloadable poster generator (canvas, no dependencies).
 *
 * Renders a share-ready PNG entirely on a <canvas>: navy → team-colour
 * gradient, Diamond Spark accent (cyan / emerald / gold), header, wrapped
 * title, large circular avatar, identity block, stats grid, badge pills,
 * QR placeholder + handle, and footer.
 *
 * Layout rule: sections are allocated by height fractions that are
 * normalised to the full canvas height, so the poster always fills the
 * canvas — there is never an empty band, even when optional data
 * (stats, badges, score line…) is missing. Missing sections hand their
 * height to the sections that are present (the avatar grows first).
 *
 * Text rule: names are shrink-to-fit — the font size is reduced until
 * the full name fits. Names are never truncated with an ellipsis.
 */

export type PosterSize = "portrait" | "story" | "square";

export const POSTER_DIMENSIONS: Record<
  PosterSize,
  { width: number; height: number }
> = {
  portrait: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
};

export interface PosterStat {
  label: string;
  value: string;
}

export interface PosterData {
  title: string;
  subtitle?: string;
  playerName?: string;
  avatarUrl?: string;
  teamName?: string;
  /** Hex colour, e.g. "#1d4ed8". Drives the background gradient. */
  teamColour?: string;
  scoreLine?: string;
  stats?: PosterStat[];
  badges?: string[];
  /** Social handle shown beside the QR placeholder, e.g. "@arjun.cricket". */
  handle?: string;
  footer?: string;
  /** Small label under the avatar, e.g. the chosen star-icon name. */
  iconLabel?: string;
}

/* ------------------------------------------------------------------ */
/* Brand constants                                                     */
/* ------------------------------------------------------------------ */

const NAVY = "#060b19";
const CYAN = "#22d3ee";
const EMERALD = "#34d399";
const GOLD = "#fbbf24";
const WHITE = "#ffffff";
const FONT_STACK =
  "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";

/* ------------------------------------------------------------------ */
/* Colour helpers                                                      */
/* ------------------------------------------------------------------ */

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): Rgb | null {
  const cleaned = hex.trim().replace(/^#/, "");
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgba(rgb: Rgb, alpha: number): string {
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

/** Mix two colours; t = 0 → a, t = 1 → b. */
function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return {
    r: Math.round(a.r + (b.r - a.r) * t),
    g: Math.round(a.g + (b.g - a.g) * t),
    b: Math.round(a.b + (b.b - a.b) * t),
  };
}

/* ------------------------------------------------------------------ */
/* Canvas drawing helpers                                              */
/* ------------------------------------------------------------------ */

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function setFont(
  ctx: CanvasRenderingContext2D,
  weight: number,
  size: number,
): void {
  ctx.font = `${weight} ${size}px ${FONT_STACK}`;
}

/**
 * Greedy word-wrap. A single word longer than maxWidth is kept whole on
 * its own line (callers shrink the font first) — never ellipsised.
 */
export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0] as string;
  for (let i = 1; i < words.length; i += 1) {
    const word = words[i] as string;
    const candidate = `${current} ${word}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Largest font size (≤ startSize, ≥ minSize) at which `text` fits on one
 * line within maxWidth. This is the shrink-to-fit used for names: the
 * full text always survives, only the size changes.
 */
function fitSingleLineSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  startSize: number,
  maxWidth: number,
  minSize = 20,
): number {
  let size = startSize;
  setFont(ctx, weight, size);
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    setFont(ctx, weight, size);
  }
  return size;
}

/**
 * Draw centred, wrapped text inside a box, shrinking the font until it
 * fits both the width and maxLines / box height. Returns the y just
 * below the last line.
 */
function drawWrappedCentred(
  ctx: CanvasRenderingContext2D,
  text: string,
  centreX: number,
  topY: number,
  maxWidth: number,
  boxHeight: number,
  weight: number,
  startSize: number,
  colour: string,
  maxLines: number,
  lineHeightRatio = 1.12,
): number {
  let size = startSize;
  let lines: string[] = [];
  for (;;) {
    setFont(ctx, weight, size);
    lines = wrapText(ctx, text, maxWidth);
    const widest = Math.max(
      ...lines.map((line) => ctx.measureText(line).width),
      0,
    );
    const fits =
      lines.length <= maxLines &&
      widest <= maxWidth &&
      lines.length * size * lineHeightRatio <= boxHeight;
    if (fits || size <= 22) break;
    size -= 4;
  }
  setFont(ctx, weight, size);
  ctx.fillStyle = colour;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const lineHeight = size * lineHeightRatio;
  const totalHeight = lines.length * lineHeight;
  let y = topY + Math.max(0, (boxHeight - totalHeight) / 2);
  for (const line of lines) {
    ctx.fillText(line, centreX, y);
    y += lineHeight;
  }
  return y;
}

function initialsOf(name: string | undefined): string {
  if (!name) return "SG";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SG";
  const first = (parts[0] as string).charAt(0);
  const last =
    parts.length > 1 ? (parts[parts.length - 1] as string).charAt(0) : "";
  return (first + last).toUpperCase();
}

/** Load an image for canvas use; resolves null on any failure/timeout. */
function loadImage(url: string, timeoutMs = 8000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    // Required so the canvas is not tainted when the host sends CORS
    // headers; if it does not, onerror fires and we fall back cleanly.
    img.crossOrigin = "anonymous";
    const timer = window.setTimeout(() => resolve(null), timeoutMs);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img.naturalWidth > 0 ? img : null);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

/* ------------------------------------------------------------------ */
/* Decorative pieces                                                   */
/* ------------------------------------------------------------------ */

/**
 * Diamond Spark mark: a rotated diamond (cyan → emerald) with a gold
 * live-core centre and two wing strokes either side.
 */
function drawDiamondSpark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Wings.
  ctx.strokeStyle = rgba(hexToRgb(CYAN) as Rgb, 0.85);
  ctx.lineWidth = Math.max(3, size * 0.07);
  ctx.lineCap = "round";
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      const yOff = (i - 1) * size * 0.34;
      const len = size * (1.15 - i * 0.22);
      ctx.beginPath();
      ctx.moveTo(dir * size * 0.62, yOff);
      ctx.quadraticCurveTo(
        dir * (size * 0.62 + len * 0.6),
        yOff - size * 0.16,
        dir * (size * 0.62 + len),
        yOff - size * 0.3,
      );
      ctx.stroke();
    }
  }

  // Diamond body.
  const grad = ctx.createLinearGradient(-size, -size, size, size);
  grad.addColorStop(0, CYAN);
  grad.addColorStop(1, EMERALD);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.72, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.72, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.shadowColor = rgba(hexToRgb(CYAN) as Rgb, 0.65);
  ctx.shadowBlur = size * 0.55;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Gold live core.
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.26, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.12, 0, Math.PI * 2);
  ctx.fillStyle = WHITE;
  ctx.fill();

  ctx.restore();
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  team: Rgb,
): void {
  const navy = hexToRgb(NAVY) as Rgb;
  // Crisp Diamond Spark contrast: deeper navy top fading into rich team colour.
  const teamDeep = mix(team, navy, 0.52);
  const grad = ctx.createLinearGradient(0, 0, width * 0.45, height);
  grad.addColorStop(0, "#050b1a");
  grad.addColorStop(0.42, NAVY);
  grad.addColorStop(0.75, rgba(mix(navy, teamDeep, 0.65), 1));
  grad.addColorStop(1, rgba(teamDeep, 1));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft accent glows (stronger hero depth behind avatar & header).
  const glow = (
    x: number,
    y: number,
    radius: number,
    colour: Rgb,
    alpha: number,
  ): void => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, rgba(colour, alpha));
    g.addColorStop(1, rgba(colour, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  glow(width * 0.5, height * 0.36, width * 0.58, hexToRgb(CYAN) as Rgb, 0.24);
  glow(width * 0.14, height * 0.08, width * 0.68, hexToRgb(CYAN) as Rgb, 0.2);
  glow(width * 0.9, height * 0.52, width * 0.66, hexToRgb(EMERALD) as Rgb, 0.18);
  glow(width * 0.5, height * 0.98, width * 0.78, hexToRgb(GOLD) as Rgb, 0.16);

  // Diagonal speed stripes, very low alpha.
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 26;
  for (let x = -height; x < width + height; x += 150) {
    ctx.beginPath();
    ctx.moveTo(x, height);
    ctx.lineTo(x + height * 0.55, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Inset frame: cyan hairline with a gold corner accent feel.
  const inset = 26;
  roundedRectPath(ctx, inset, inset, width - inset * 2, height - inset * 2, 36);
  ctx.strokeStyle = rgba(hexToRgb(CYAN) as Rgb, 0.4);
  ctx.lineWidth = 3;
  ctx.stroke();
  roundedRectPath(
    ctx,
    inset + 10,
    inset + 10,
    width - (inset + 10) * 2,
    height - (inset + 10) * 2,
    28,
  );
  ctx.strokeStyle = rgba(hexToRgb(GOLD) as Rgb, 0.22);
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Circular avatar, cover-fit image, or gradient + initials fallback. */
function drawAvatar(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  fallbackName: string | undefined,
  cx: number,
  cy: number,
  radius: number,
): void {
  // Halo rings.
  for (const [extra, alpha] of [
    [26, 0.1],
    [14, 0.16],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius + extra, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(hexToRgb(CYAN) as Rgb, alpha);
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (image) {
    // Cover-fit: scale so both dimensions cover the circle's box.
    const box = radius * 2;
    const scale = Math.max(box / image.naturalWidth, box / image.naturalHeight);
    const drawW = image.naturalWidth * scale;
    const drawH = image.naturalHeight * scale;
    ctx.drawImage(image, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  } else {
    const grad = ctx.createLinearGradient(
      cx - radius,
      cy - radius,
      cx + radius,
      cy + radius,
    );
    grad.addColorStop(0, "#0e2a4a");
    grad.addColorStop(0.55, "#0b3b4f");
    grad.addColorStop(1, "#065f46");
    ctx.fillStyle = grad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    const initials = initialsOf(fallbackName);
    const size = fitSingleLineSize(
      ctx,
      initials,
      800,
      radius * 0.95,
      radius * 1.5,
      40,
    );
    setFont(ctx, 800, size);
    ctx.fillStyle = WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, cx, cy + size * 0.04);
  }
  ctx.restore();

  // Gradient ring (cyan → emerald → gold).
  const ring = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  ring.addColorStop(0, CYAN);
  ring.addColorStop(0.55, EMERALD);
  ring.addColorStop(1, GOLD);
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 5, 0, Math.PI * 2);
  ctx.strokeStyle = ring;
  ctx.lineWidth = 10;
  ctx.shadowColor = rgba(hexToRgb(CYAN) as Rgb, 0.55);
  ctx.shadowBlur = 34;
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawStatsGrid(
  ctx: CanvasRenderingContext2D,
  stats: PosterStat[],
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  // Keep 3 stats on ONE balanced horizontal row (never orphan-wrap the 3rd stat!)
  const cols = stats.length <= 3 ? stats.length : stats.length === 4 ? 2 : 3;
  const rows = Math.ceil(stats.length / cols);
  const gap = 20;
  const cellW = (width - gap * (cols - 1)) / cols;
  const cellH = (height - gap * (rows - 1)) / rows;
  const accents = [CYAN, EMERALD, GOLD];

  stats.forEach((stat, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const cellX = x + col * (cellW + gap);
    const cellY = y + row * (cellH + gap);
    const accent = accents[index % accents.length] as string;

    roundedRectPath(ctx, cellX, cellY, cellW, cellH, 24);
    ctx.fillStyle = "rgba(6, 11, 25, 0.58)";
    ctx.fill();
    ctx.strokeStyle = rgba(hexToRgb(accent) as Rgb, 0.55);
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Subtle top accent bar inside each stat card
    roundedRectPath(ctx, cellX + cellW * 0.22, cellY + 10, cellW * 0.56, 5, 3);
    ctx.fillStyle = accent;
    ctx.fill();

    // Value (shrink-to-fit, never truncated).
    const valueSize = fitSingleLineSize(
      ctx,
      stat.value,
      800,
      Math.min(64, cellH * 0.42),
      cellW - 32,
      24,
    );
    setFont(ctx, 800, valueSize);
    ctx.fillStyle = index === stats.length - 1 && stats.length === 3 ? GOLD : WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(stat.value, cellX + cellW / 2, cellY + cellH * 0.45);

    // Label.
    const label = stat.label.toUpperCase();
    const labelSize = fitSingleLineSize(
      ctx,
      label,
      700,
      Math.min(26, cellH * 0.18),
      cellW - 26,
      18,
    );
    setFont(ctx, 700, labelSize);
    ctx.fillStyle = rgba(hexToRgb(accent) as Rgb, 0.96);
    ctx.fillText(label, cellX + cellW / 2, cellY + cellH * 0.77);
  });
}

function drawBadges(
  ctx: CanvasRenderingContext2D,
  badges: string[],
  centreX: number,
  y: number,
  maxWidth: number,
  height: number,
): void {
  // Shrink pill text until the badges fit in at most two rows.
  let fontSize = 34;
  let rows: string[][] = [];
  for (;;) {
    setFont(ctx, 700, fontSize);
    const padX = fontSize * 0.9;
    rows = [[]];
    let rowWidth = 0;
    for (const badge of badges) {
      const pillW = ctx.measureText(badge).width + padX * 2;
      const current = rows[rows.length - 1] as string[];
      const needed = current.length === 0 ? pillW : rowWidth + 18 + pillW;
      if (needed > maxWidth && current.length > 0) {
        rows.push([badge]);
        rowWidth = pillW;
      } else {
        current.push(badge);
        rowWidth = needed;
      }
    }
    if (rows.length <= 2 || fontSize <= 20) break;
    fontSize -= 3;
  }

  const pillH = Math.min(fontSize * 1.9, height / rows.length - 12);
  const totalH = rows.length * pillH + (rows.length - 1) * 16;
  let rowY = y + Math.max(0, (height - totalH) / 2);
  const accents = [CYAN, EMERALD, GOLD];
  let badgeIndex = 0;

  for (const row of rows) {
    setFont(ctx, 700, fontSize);
    const padX = fontSize * 0.9;
    const widths = row.map((b) => ctx.measureText(b).width + padX * 2);
    const rowWidth =
      widths.reduce((sum, w) => sum + w, 0) + 18 * (row.length - 1);
    let pillX = centreX - rowWidth / 2;
    row.forEach((badge, i) => {
      const pillW = widths[i] as number;
      const accent = accents[badgeIndex % accents.length] as string;
      badgeIndex += 1;
      roundedRectPath(ctx, pillX, rowY, pillW, pillH, pillH / 2);
      ctx.fillStyle = rgba(hexToRgb(accent) as Rgb, 0.16);
      ctx.fill();
      ctx.strokeStyle = rgba(hexToRgb(accent) as Rgb, 0.85);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      setFont(ctx, 700, fontSize);
      ctx.fillStyle = WHITE;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, pillX + pillW / 2, rowY + pillH / 2 + 1);
      pillX += pillW + 18;
    });
    rowY += pillH + 16;
  }
}

/** QR placeholder: finder squares + deterministic module speckle + label. */
function drawQrPlaceholder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
): void {
  roundedRectPath(ctx, x, y, size, size, 20);
  ctx.fillStyle = WHITE;
  ctx.fill();

  const ink = NAVY;
  const cell = size / 12;
  // Deterministic pseudo-modules (stable across renders).
  let seed = 42;
  const next = (): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  ctx.fillStyle = ink;
  for (let row = 1; row < 11; row += 1) {
    for (let col = 1; col < 11; col += 1) {
      const inFinder =
        (row < 4 && col < 4) || (row < 4 && col > 7) || (row > 7 && col < 4);
      if (!inFinder && next() > 0.58) {
        ctx.fillRect(x + col * cell, y + row * cell, cell * 0.92, cell * 0.92);
      }
    }
  }
  // Finder squares (three corners).
  const finder = (fx: number, fy: number): void => {
    ctx.fillStyle = ink;
    ctx.fillRect(fx, fy, cell * 3, cell * 3);
    ctx.fillStyle = WHITE;
    ctx.fillRect(fx + cell * 0.5, fy + cell * 0.5, cell * 2, cell * 2);
    ctx.fillStyle = ink;
    ctx.fillRect(fx + cell, fy + cell, cell, cell);
  };
  finder(x + cell, y + cell);
  finder(x + size - cell * 4, y + cell);
  finder(x + cell, y + size - cell * 4);

  // Centre label chip.
  const chipW = size * 0.34;
  const chipH = size * 0.2;
  roundedRectPath(
    ctx,
    x + (size - chipW) / 2,
    y + (size - chipH) / 2,
    chipW,
    chipH,
    12,
  );
  ctx.fillStyle = GOLD;
  ctx.fill();
  setFont(ctx, 800, chipH * 0.62);
  ctx.fillStyle = NAVY;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("QR", x + size / 2, y + size / 2 + 1);
}

/* ------------------------------------------------------------------ */
/* Main generator                                                      */
/* ------------------------------------------------------------------ */

interface Section {
  key: string;
  /** Relative share of the canvas height. */
  weight: number;
  y: number;
  height: number;
}

export async function generatePosterBlob(
  data: PosterData,
  size: PosterSize,
): Promise<Blob> {
  const { width, height } = POSTER_DIMENSIONS[size];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is not available.");

  const team = hexToRgb(data.teamColour ?? "") ?? (hexToRgb("#1d4ed8") as Rgb);
  drawBackground(ctx, width, height, team);

  const marginX = 84;
  const contentW = width - marginX * 2;
  const centreX = width / 2;
  const padTop = 64;
  const padBottom = 64;
  const usableH = height - padTop - padBottom;

  const hasStats = (data.stats?.length ?? 0) > 0;
  const hasBadges = (data.badges?.length ?? 0) > 0;

  // Height fractions (weights). Optional sections drop out and their
  // share is redistributed by normalisation — no empty band, ever.
  const plan: { key: string; weight: number }[] = [
    { key: "header", weight: 0.075 },
    { key: "title", weight: data.subtitle ? 0.16 : 0.13 },
    { key: "avatar", weight: 0.34 },
    { key: "identity", weight: 0.15 },
  ];
  if (hasStats) plan.push({ key: "stats", weight: 0.16 });
  if (hasBadges) plan.push({ key: "badges", weight: 0.075 });
  plan.push({ key: "bottom", weight: 0.13 });

  const totalWeight = plan.reduce((sum, s) => sum + s.weight, 0);
  const sections = new Map<string, Section>();
  let cursorY = padTop;
  for (const item of plan) {
    const sectionH = (item.weight / totalWeight) * usableH;
    sections.set(item.key, {
      key: item.key,
      weight: item.weight,
      y: cursorY,
      height: sectionH,
    });
    cursorY += sectionH;
  }
  const section = (key: string): Section =>
    sections.get(key) as Section;

  /* Header — real Diamond Spark Ghuru Eye PNG logo ----------------- */
  {
    const s = section("header");
    const cy = s.y + s.height / 2;
    const label = "SPORTS GHURU";
    const fontSize = fitSingleLineSize(ctx, label, 800, 50, contentW - 110, 26);
    setFont(ctx, 800, fontSize);
    const textW = ctx.measureText(label).width;
    const logoSize = Math.min(82, s.height * 0.72);
    const gap = 22;
    const totalW = logoSize + gap + textW;
    const startX = centreX - totalW / 2;
    const brandImg = await loadImage("/brand/sports-ghuru-mark.png");
    if (brandImg) {
      ctx.drawImage(brandImg, startX, cy - logoSize / 2, logoSize, logoSize);
    } else {
      drawDiamondSpark(ctx, startX + logoSize / 2, cy, Math.min(30, s.height * 0.26));
    }
    ctx.fillStyle = WHITE;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, startX + logoSize + gap, cy);
    // Accent rule under the header.
    const ruleW = Math.min(contentW, totalW + 140);
    const ruleGrad = ctx.createLinearGradient(
      centreX - ruleW / 2,
      0,
      centreX + ruleW / 2,
      0,
    );
    ruleGrad.addColorStop(0, CYAN);
    ruleGrad.addColorStop(0.5, EMERALD);
    ruleGrad.addColorStop(1, GOLD);
    ctx.fillStyle = ruleGrad;
    roundedRectPath(ctx, centreX - ruleW / 2, s.y + s.height - 8, ruleW, 6, 3);
    ctx.fill();
  }

  /* Title + subtitle --------------------------------------------- */
  {
    const s = section("title");
    const titleH = data.subtitle ? s.height * 0.72 : s.height;
    drawWrappedCentred(
      ctx,
      data.title.toUpperCase(),
      centreX,
      s.y,
      contentW,
      titleH,
      800,
      104,
      WHITE,
      3,
    );
    if (data.subtitle) {
      drawWrappedCentred(
        ctx,
        data.subtitle,
        centreX,
        s.y + titleH,
        contentW,
        s.height - titleH,
        600,
        44,
        rgba(hexToRgb(CYAN) as Rgb, 0.95),
        2,
      );
    }
  }

  /* Avatar -------------------------------------------------------- */
  {
    const s = section("avatar");
    const labelH = data.iconLabel ? 52 : 0;
    const radius = Math.min(
      (s.height - labelH) / 2 - 34,
      contentW / 2 - 40,
    );
    const cy = s.y + (s.height - labelH) / 2;
    const image = data.avatarUrl ? await loadImage(data.avatarUrl) : null;
    drawAvatar(ctx, image, data.playerName, centreX, cy, radius);
    if (data.iconLabel) {
      const fontSize = fitSingleLineSize(
        ctx,
        data.iconLabel,
        700,
        38,
        contentW,
        22,
      );
      setFont(ctx, 700, fontSize);
      ctx.fillStyle = rgba(hexToRgb(GOLD) as Rgb, 0.95);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(data.iconLabel, centreX, s.y + s.height - labelH / 2);
    }
  }

  /* Identity: player, team, score line --------------------------- */
  {
    const s = section("identity");
    const lines: { text: string; weight: number; start: number; colour: string; share: number }[] = [];
    if (data.playerName) {
      lines.push({
        text: data.playerName,
        weight: 800,
        start: 88,
        colour: WHITE,
        share: 0.44,
      });
    }
    if (data.teamName) {
      lines.push({
        text: data.teamName.toUpperCase(),
        weight: 700,
        start: 46,
        colour: rgba(hexToRgb(EMERALD) as Rgb, 0.95),
        share: 0.26,
      });
    }
    if (data.scoreLine) {
      lines.push({
        text: data.scoreLine,
        weight: 800,
        start: 58,
        colour: GOLD,
        share: 0.3,
      });
    }
    if (lines.length === 0) {
      lines.push({
        text: "SPORTS GHURU",
        weight: 800,
        start: 72,
        colour: WHITE,
        share: 1,
      });
    }
    const shareTotal = lines.reduce((sum, l) => sum + l.share, 0);
    let lineY = s.y;
    for (const line of lines) {
      const lineH = (line.share / shareTotal) * s.height;
      // Shrink-to-fit on one line; wrap (never ellipsise) only if the
      // minimum size still cannot fit the full text.
      const size = fitSingleLineSize(
        ctx,
        line.text,
        line.weight,
        Math.min(line.start, lineH * 0.82),
        contentW,
        24,
      );
      setFont(ctx, line.weight, size);
      if (ctx.measureText(line.text).width <= contentW) {
        ctx.fillStyle = line.colour;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(line.text, centreX, lineY + lineH / 2);
      } else {
        drawWrappedCentred(
          ctx,
          line.text,
          centreX,
          lineY,
          contentW,
          lineH,
          line.weight,
          size,
          line.colour,
          2,
        );
      }
      lineY += lineH;
    }
  }

  /* Stats + badges ------------------------------------------------ */
  if (hasStats) {
    const s = section("stats");
    drawStatsGrid(
      ctx,
      (data.stats as PosterStat[]).slice(0, 6),
      marginX,
      s.y + 10,
      contentW,
      s.height - 20,
    );
  }
  if (hasBadges) {
    const s = section("badges");
    drawBadges(
      ctx,
      data.badges as string[],
      centreX,
      s.y + 6,
      contentW,
      s.height - 12,
    );
  }

  /* Bottom: QR placeholder + handle + footer ---------------------- */
  {
    const s = section("bottom");
    const qrSize = Math.min(s.height - 16, 210);
    const qrX = marginX;
    const qrY = s.y + (s.height - qrSize) / 2;
    drawQrPlaceholder(ctx, qrX, qrY, qrSize);

    const textX = qrX + qrSize + 40;
    const textW = width - marginX - textX;
    const handle = data.handle ?? "@sportsghuru";
    const footer = data.footer ?? "Discover. Play. Shine. — Sports Ghuru";

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    const handleSize = fitSingleLineSize(ctx, handle, 800, 46, textW, 24);
    setFont(ctx, 800, handleSize);
    ctx.fillStyle = WHITE;
    ctx.fillText(handle, textX, s.y + s.height * 0.24);

    const scanLabel = "Scan to open Sports Ghuru";
    const scanSize = fitSingleLineSize(ctx, scanLabel, 600, 32, textW, 20);
    setFont(ctx, 600, scanSize);
    ctx.fillStyle = rgba(hexToRgb(CYAN) as Rgb, 0.95);
    ctx.fillText(scanLabel, textX, s.y + s.height * 0.54);

    const footerSize = fitSingleLineSize(ctx, footer, 600, 30, textW, 18);
    setFont(ctx, 600, footerSize);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    if (ctx.measureText(footer).width <= textW) {
      ctx.fillText(footer, textX, s.y + s.height * 0.8);
    } else {
      // Wrap left-aligned rather than truncating the footer.
      ctx.textBaseline = "top";
      const wrapped = wrapText(ctx, footer, textW).slice(0, 2);
      wrapped.forEach((line, i) => {
        ctx.fillText(line, textX, s.y + s.height * 0.68 + i * footerSize * 1.15);
      });
    }
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Poster rendering failed (empty blob)."));
    }, "image/png");
  });
}

/* ------------------------------------------------------------------ */
/* Download / share                                                    */
/* ------------------------------------------------------------------ */

function posterFilename(data: PosterData, size: PosterSize): string {
  const base = (data.playerName ?? data.title ?? "poster")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `sports-ghuru-${base || "poster"}-${size}.png`;
}

export async function downloadPoster(
  data: PosterData,
  size: PosterSize,
  filename?: string,
): Promise<void> {
  const blob = await generatePosterBlob(data, size);
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename ?? posterFilename(data, size);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    // Give the browser a tick to start the download before revoking.
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
}

/**
 * Share via the Web Share API with the PNG attached when supported;
 * falls back to a plain download. A user cancelling the share sheet
 * (AbortError) is respected — no surprise download afterwards.
 */
export async function sharePoster(
  data: PosterData,
  size: PosterSize,
): Promise<"shared" | "downloaded"> {
  const blob = await generatePosterBlob(data, size);
  const file = new File([blob], posterFilename(data, size), {
    type: "image/png",
  });
  const nav = navigator as Navigator & {
    canShare?: (shareData: ShareData) => boolean;
  };
  if (typeof nav.share === "function" && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({
        files: [file],
        title: data.title,
        text: data.subtitle ?? data.title,
      });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "shared";
      }
      // Any other share failure falls through to download.
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  return "downloaded";
}

/* ------------------------------------------------------------------ */
/* MVP points (transparent breakdown)                                  */
/* ------------------------------------------------------------------ */

/**
 * MVP scoring. Anchors are fixed product rules: 1 run = 1 point,
 * 1 wicket = 10 points. Every other value below is a PROPOSAL DEFAULT
 * (not yet approved) and can be overridden per tournament through the
 * `config` parameter. The returned `lines` show every calculation so
 * the UI can display exactly how the total was reached.
 */
export interface MvpInput {
  runs: number;
  wickets: number;
  fours?: number;
  sixes?: number;
  catches?: number;
  stumpings?: number;
  runOuts?: number;
  maidens?: number;
  /** Reached 50 (in addition to the runs themselves). */
  halfCentury?: boolean;
  /** Reached 100 (in addition to the runs themselves). */
  century?: boolean;
  /** Took 3+ wickets in the match. */
  threeWicketHaul?: boolean;
  /** Took 5+ wickets in the match. */
  fiveWicketHaul?: boolean;
}

export interface MvpConfig {
  perRun: number;
  perWicket: number;
  /** Bonus per four, on top of the 4 runs already counted. */
  perFourBonus: number;
  /** Bonus per six, on top of the 6 runs already counted. */
  perSixBonus: number;
  perCatch: number;
  perStumping: number;
  perRunOut: number;
  perMaiden: number;
  halfCenturyBonus: number;
  centuryBonus: number;
  threeWicketBonus: number;
  fiveWicketBonus: number;
}

export const MVP_DEFAULT_CONFIG: MvpConfig = {
  perRun: 1, // anchor: 1 run = 1 point
  perWicket: 10, // anchor: 1 wicket = 10 points
  perFourBonus: 1, // proposal default
  perSixBonus: 2, // proposal default
  perCatch: 8, // proposal default
  perStumping: 8, // proposal default
  perRunOut: 8, // proposal default
  perMaiden: 5, // proposal default
  halfCenturyBonus: 10, // proposal default
  centuryBonus: 25, // proposal default
  threeWicketBonus: 10, // proposal default
  fiveWicketBonus: 25, // proposal default
};

export interface MvpLine {
  label: string;
  points: number;
}

export interface MvpBreakdown {
  total: number;
  lines: MvpLine[];
}

export function calculateMvpPoints(
  input: MvpInput,
  config: Partial<MvpConfig> = {},
): MvpBreakdown {
  const cfg: MvpConfig = { ...MVP_DEFAULT_CONFIG, ...config };
  const lines: MvpLine[] = [];
  const add = (label: string, points: number): void => {
    if (points !== 0) lines.push({ label, points });
  };

  add(`${input.runs} runs × ${cfg.perRun}`, input.runs * cfg.perRun);
  add(
    `${input.wickets} wickets × ${cfg.perWicket}`,
    input.wickets * cfg.perWicket,
  );
  if (input.fours) {
    add(`${input.fours} fours bonus × ${cfg.perFourBonus}`, input.fours * cfg.perFourBonus);
  }
  if (input.sixes) {
    add(`${input.sixes} sixes bonus × ${cfg.perSixBonus}`, input.sixes * cfg.perSixBonus);
  }
  if (input.catches) {
    add(`${input.catches} catches × ${cfg.perCatch}`, input.catches * cfg.perCatch);
  }
  if (input.stumpings) {
    add(
      `${input.stumpings} stumpings × ${cfg.perStumping}`,
      input.stumpings * cfg.perStumping,
    );
  }
  if (input.runOuts) {
    add(`${input.runOuts} run-outs × ${cfg.perRunOut}`, input.runOuts * cfg.perRunOut);
  }
  if (input.maidens) {
    add(`${input.maidens} maidens × ${cfg.perMaiden}`, input.maidens * cfg.perMaiden);
  }
  if (input.century) {
    add("Century bonus", cfg.centuryBonus);
  } else if (input.halfCentury) {
    add("Half-century bonus", cfg.halfCenturyBonus);
  }
  if (input.fiveWicketHaul) {
    add("5-wicket haul bonus", cfg.fiveWicketBonus);
  } else if (input.threeWicketHaul) {
    add("3-wicket haul bonus", cfg.threeWicketBonus);
  }

  const total = lines.reduce((sum, line) => sum + line.points, 0);
  return { total, lines };
}
