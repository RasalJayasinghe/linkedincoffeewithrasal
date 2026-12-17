import * as THREE from "three";
import type { BoardLayout } from "./constants";

const SCRIPT = "'Caveat', cursive";
const CHALK = "rgba(246, 242, 232, 0.92)";
const ME = "#ffe08a";
const MATCH = "#ffb4a2";

export interface BoardEntry {
  id: string;
  name: string;
  progress: number;
}

export interface BoardFrame {
  entries: BoardEntry[];
  total: number;
  page: number;
  pageCount: number;
  meId: string | null;
  query: string;
  headerProgress: number;
}

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
};

const canvas2d = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d")! };
};

function makeSlate(W: number, H: number) {
  const { c, ctx } = canvas2d(W, H);
  const r = rng(7);
  ctx.fillStyle = "#1b2420";
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {
    const x = r() * W;
    const y = r() * H;
    const rad = 120 + r() * 380;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(255,255,255,${0.015 + r() * 0.03})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  ctx.lineCap = "round";
  for (let i = 0; i < 14; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.02 + r() * 0.025})`;
    ctx.lineWidth = 50 + r() * 70;
    ctx.beginPath();
    const x = r() * W;
    const y = r() * H;
    ctx.arc(x, y, 200 + r() * 300, r() * 6, r() * 6 + 1.2 + r());
    ctx.stroke();
  }
  return c;
}

function makeSpeckle() {
  const { c, ctx } = canvas2d(256, 256);
  const r = rng(11);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.6})`;
    const s = 0.8 + r() * 2.2;
    ctx.fillRect(r() * 256, r() * 256, s, s * (0.6 + r()));
  }
  return c;
}

const wavyLine = (ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, amp: number, progress = 1) => {
  ctx.beginPath();
  const end = x0 + (x1 - x0) * progress;
  for (let x = x0; x <= end; x += 8) {
    const yy = y + Math.sin(x * 0.03) * amp + Math.sin(x * 0.011) * amp * 0.6;
    if (x === x0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.stroke();
};

function drawCupDoodle(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  x = 0;
  y = 0;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 30);
  ctx.lineTo(x - 30, y + 24);
  ctx.quadraticCurveTo(x, y + 34, x + 30, y + 24);
  ctx.lineTo(x + 38, y - 30);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 44, y - 6, 15, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y + 34, 58, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (const dx of [-14, 6]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 42);
    ctx.bezierCurveTo(x + dx - 12, y - 58, x + dx + 12, y - 70, x + dx, y - 88);
    ctx.stroke();
  }
  ctx.restore();
}

export function createBoardTexture(layout: BoardLayout) {
  const [W, H] = layout.px;
  const { tall, cols, rows } = layout;
  const MX = tall ? 56 : 110;
  const TOP = tall ? 330 : 262;
  const BOTTOM = H - (tall ? 150 : 140);
  const COL_W = (W - MX * 2) / cols;
  const ROW_H = (BOTTOM - TOP) / rows;
  const { c, ctx } = canvas2d(W, H);
  const { c: layerC, ctx: layer } = canvas2d(W, H);
  const slate = makeSlate(W, H);
  const speckle = layer.createPattern(makeSpeckle(), "repeat")!;
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const render = (f: BoardFrame) => {
    layer.clearRect(0, 0, W, H);
    layer.textAlign = "center";
    layer.textBaseline = "middle";
    layer.fillStyle = CHALK;
    layer.strokeStyle = CHALK;
    layer.lineCap = "round";

    const hp = f.headerProgress;
    layer.save();
    layer.beginPath();
    layer.rect(0, 0, W * hp, TOP - 20);
    layer.clip();
    layer.font = `700 ${tall ? 132 : 132}px ${SCRIPT}`;
    layer.fillText("The Coffee Board", W / 2, 100);
    layer.font = `500 ${tall ? 58 : 56}px ${SCRIPT}`;
    const count = f.total === 1 ? "1 coffee brewed" : `${f.total} coffees brewed`;
    if (tall) {
      layer.fillText(count, W / 2, 190);
      layer.fillText("thank you, every one of you", W / 2, 248);
    } else {
      layer.fillText(`${count} · thank you, every one of you`, W / 2, 184);
    }
    layer.restore();
    layer.lineWidth = 4;
    wavyLine(layer, tall ? 80 : 170, W - (tall ? 80 : 170), TOP - 32, 3, hp);

    const q = f.query.trim().toLowerCase();
    f.entries.forEach((e, i) => {
      if (e.progress <= 0) return;
      const col = Math.floor(i / rows);
      const row = i % rows;
      const h = hash(e.id);
      const cx = MX + col * COL_W + COL_W / 2 + (h - 0.5) * 26;
      const cy = TOP + row * ROW_H + ROW_H / 2;
      let size = 66;
      layer.font = `700 ${size}px ${SCRIPT}`;
      while (layer.measureText(e.name).width > COL_W - 70 && size > 34) {
        size -= 2;
        layer.font = `700 ${size}px ${SCRIPT}`;
      }
      const w = layer.measureText(e.name).width;
      const isMe = e.id === f.meId;
      const isMatch = !!q && e.name.toLowerCase().includes(q);
      const color = isMe ? ME : isMatch ? MATCH : CHALK;

      layer.save();
      layer.translate(cx, cy);
      layer.rotate((h - 0.5) * 0.07);
      layer.save();
      layer.beginPath();
      layer.rect(-w / 2 - 12, -ROW_H / 2, (w + 24) * Math.min(1, e.progress * 1.15), ROW_H);
      layer.clip();
      layer.fillStyle = color;
      layer.fillText(e.name, 0, 2);
      layer.restore();

      const markP = Math.max(0, (e.progress - 0.6) / 0.4);
      if (markP > 0 && (isMe || isMatch)) {
        layer.strokeStyle = color;
        layer.lineWidth = isMe ? 5 : 4;
        if (isMe) {
          const a0 = -2.4 + h;
          layer.beginPath();
          layer.ellipse(0, 2, w / 2 + 30, ROW_H * 0.44, -0.03, a0, a0 + Math.PI * 2.12 * markP);
          layer.stroke();
        } else {
          wavyLine(layer, -w / 2, w / 2, ROW_H * 0.34, 2.5, markP);
        }
      }
      layer.restore();
    });

    layer.textAlign = "right";
    layer.font = `500 50px ${SCRIPT}`;
    if (f.pageCount > 1) layer.fillText(`page ${f.page + 1} of ${f.pageCount}`, W - (tall ? 60 : 120), H - 62);
    if (f.total === 0) {
      layer.textAlign = "center";
      layer.font = `700 ${tall ? 64 : 84}px ${SCRIPT}`;
      layer.fillText("Be the first name on the board!", W / 2, H / 2 + 40);
    }
    drawCupDoodle(layer, tall ? 110 : 140, H - 58, 0.8);

    layer.globalCompositeOperation = "destination-out";
    layer.fillStyle = speckle;
    layer.fillRect(0, 0, W, H);
    layer.globalCompositeOperation = "source-over";

    ctx.drawImage(slate, 0, 0);
    ctx.save();
    ctx.shadowColor = "rgba(255,255,255,0.35)";
    ctx.shadowBlur = 5;
    ctx.drawImage(layerC, 0, 0);
    ctx.restore();
    texture.needsUpdate = true;
  };

  return { texture, render };
}
