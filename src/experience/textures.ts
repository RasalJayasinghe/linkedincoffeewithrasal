import * as THREE from "three";

const SCRIPT_FONT = "'Caveat', cursive";

export async function ensureFonts() {
  try {
    await Promise.all([
      document.fonts.load(`700 120px ${SCRIPT_FONT}`),
      document.fonts.load(`500 60px ${SCRIPT_FONT}`),
      document.fonts.load(`600 60px 'Playfair Display'`),
    ]);
  } catch {
    /* fall back to system fonts */
  }
}

const makeCanvas = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d")! };
};

export function makeWoodTexture(base = "#5a3620", grain = "#3d2414", repeat: [number, number] = [4, 1]) {
  const { canvas, ctx } = makeCanvas(1024, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 140; i++) {
    const y = Math.random() * 256;
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.08 + Math.random() * 0.18;
    ctx.lineWidth = 0.5 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 3 + (Math.random() - 0.5) * 2);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.25;
  for (let x = 0; x < 1024; x += 128) {
    ctx.fillStyle = "#000";
    ctx.fillRect(x, 0, 2, 256);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(...repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function makeMenuTexture() {
  const { canvas, ctx } = makeCanvas(1024, 640);
  ctx.fillStyle = "#1f1a17";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.strokeStyle = "#8b6a45";
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 1006, 622);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f5e6cc";
  ctx.font = `700 110px ${SCRIPT_FONT}`;
  ctx.fillText("A Coffee's On Me", 512, 170);
  ctx.font = `600 40px 'Playfair Display', serif`;
  ctx.fillStyle = "#d4a574";
  ctx.fillText("Virtual Coffee ☕", 512, 270);
  ctx.font = `400 34px Inter, sans-serif`;
  ctx.fillStyle = "rgba(245,230,204,0.8)";
  ctx.fillText("for every like, comment, and silent support", 512, 360);
  ctx.font = `700 64px ${SCRIPT_FONT}`;
  ctx.fillStyle = "#f5e6cc";
  ctx.fillText("Calories: 0 • Gratitude: Infinite", 512, 500);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface DrawableTexture {
  texture: THREE.CanvasTexture;
  draw: (progress: number) => void;
}

export function makeNameTexture(name: string): DrawableTexture {
  const { canvas, ctx } = makeCanvas(1024, 320);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  let fontSize = 190;
  ctx.font = `700 ${fontSize}px ${SCRIPT_FONT}`;
  while (ctx.measureText(name).width > 760 && fontSize > 70) {
    fontSize -= 10;
    ctx.font = `700 ${fontSize}px ${SCRIPT_FONT}`;
  }
  const textWidth = ctx.measureText(name).width;
  const startX = 512 - textWidth / 2;

  let last = -1;
  const draw = (progress: number) => {
    const p = Math.round(progress * 200) / 200;
    if (p === last) return;
    last = p;
    ctx.clearRect(0, 0, 1024, 320);
    ctx.save();
    ctx.beginPath();
    ctx.rect(startX - 20, 0, (textWidth + 140) * p, 320);
    ctx.clip();
    ctx.font = `700 ${fontSize}px ${SCRIPT_FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#2b1a10";
    ctx.fillText(name, startX, 175);
    ctx.font = `700 90px ${SCRIPT_FONT}`;
    ctx.fillStyle = "#b5452f";
    ctx.fillText("♥", startX + textWidth + 20, 140);
    ctx.restore();
    texture.needsUpdate = true;
  };
  draw(0);
  return { texture, draw };
}

function heartPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.4, cy + s * 0.1, cx - s * 1.1, cy - s * 1.0, cx, cy - s * 0.45);
  ctx.bezierCurveTo(cx + s * 1.1, cy - s * 1.0, cx + s * 1.4, cy + s * 0.1, cx, cy + s * 0.9);
  ctx.closePath();
}

export function makeLatteTexture(initial: string): DrawableTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const speckles = Array.from({ length: 220 }, () => ({
    a: Math.random() * Math.PI * 2,
    r: Math.random() * 250,
    s: Math.random() * 2 + 0.5,
  }));

  let last = -1;
  const draw = (progress: number) => {
    const p = Math.round(progress * 120) / 120;
    if (p === last) return;
    last = p;
    const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    g.addColorStop(0, "#b77a45");
    g.addColorStop(0.65, "#8a5128");
    g.addColorStop(1, "#4a2610");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "rgba(255,220,170,0.25)";
    speckles.forEach(({ a, r, s }) => {
      ctx.beginPath();
      ctx.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, s, 0, Math.PI * 2);
      ctx.fill();
    });

    if (p > 0) {
      const grow = Math.min(1, p / 0.7);
      ctx.save();
      ctx.globalAlpha = Math.min(1, grow * 1.4);
      ctx.fillStyle = "#f6ead6";
      ctx.shadowColor = "rgba(90,50,20,0.5)";
      ctx.shadowBlur = 18;
      heartPath(ctx, 256, 260, 40 + 110 * grow);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.35 * grow;
      ctx.strokeStyle = "#c98f5a";
      ctx.lineWidth = 3;
      for (let i = 1; i <= 3; i++) {
        heartPath(ctx, 256, 260 + i * 6, (40 + 110 * grow) * (1 - i * 0.18));
        ctx.stroke();
      }
      ctx.restore();

      if (p > 0.6) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (p - 0.6) / 0.3);
        ctx.fillStyle = "#7a4220";
        ctx.font = `700 150px ${SCRIPT_FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(initial, 256, 250);
        ctx.restore();
      }
    }
    texture.needsUpdate = true;
  };
  draw(0);
  return { texture, draw };
}
