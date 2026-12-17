const SIZE = 1080;
const SCRIPT = "'Caveat', cursive";
const SERIF = "'Playfair Display', Georgia, serif";
const SANS = "'Inter', system-ui, sans-serif";

async function loadFonts() {
  try {
    await Promise.all([
      document.fonts.load(`700 110px ${SCRIPT}`),
      document.fonts.load(`600 30px ${SERIF}`),
      document.fonts.load(`italic 400 34px ${SERIF}`),
      document.fonts.load(`400 22px ${SANS}`),
    ]);
  } catch {
    /* system fallbacks */
  }
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: string, size: number, family: string, max: number) {
  let s = size;
  ctx.font = `${weight} ${s}px ${family}`;
  while (ctx.measureText(text).width > max && s > 40) {
    s -= 4;
    ctx.font = `${weight} ${s}px ${family}`;
  }
}

/** 1080×1080 keepsake: the visitor's own 3D cup with the café's lettering around it. */
export async function makeKeepsake(name: string, shot: HTMLCanvasElement | null): Promise<Blob> {
  await loadFonts();
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const ctx = c.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  bg.addColorStop(0, "#2c1810");
  bg.addColorStop(1, "#120a06");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SIZE, SIZE);
  if (shot) ctx.drawImage(shot, 0, 0, shot.width, shot.height, 0, 40, SIZE, SIZE);

  const top = ctx.createLinearGradient(0, 0, 0, 380);
  top.addColorStop(0, "rgba(18,10,6,0.95)");
  top.addColorStop(0.6, "rgba(18,10,6,0.55)");
  top.addColorStop(1, "rgba(18,10,6,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, SIZE, 380);

  const bottom = ctx.createLinearGradient(0, SIZE - 340, 0, SIZE);
  bottom.addColorStop(0, "rgba(18,10,6,0)");
  bottom.addColorStop(0.5, "rgba(18,10,6,0.75)");
  bottom.addColorStop(1, "rgba(18,10,6,0.96)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, SIZE - 340, SIZE, 340);

  const vignette = ctx.createRadialGradient(SIZE / 2, SIZE / 2, SIZE * 0.35, SIZE / 2, SIZE / 2, SIZE * 0.75);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SIZE, SIZE);

  ctx.strokeStyle = "rgba(232,190,140,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(36, 36, SIZE - 72, SIZE - 72, 28);
  else ctx.rect(36, 36, SIZE - 72, SIZE - 72);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#e8be8c";
  ctx.font = `600 28px ${SERIF}`;
  ctx.letterSpacing = "8px";
  ctx.fillText("A COFFEE'S ON ME", SIZE / 2, 118);
  ctx.letterSpacing = "0px";

  ctx.fillStyle = "#fbf3e8";
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 18;
  const title = `Cheers, ${name}!`;
  fitFont(ctx, title, "700", 116, SCRIPT, SIZE - 180);
  ctx.fillText(title, SIZE / 2, 236);

  ctx.fillStyle = "rgba(251,243,232,0.85)";
  ctx.font = `italic 400 34px ${SERIF}`;
  ctx.fillText("Thanks for being part of my LinkedIn journey", SIZE / 2, SIZE - 170);
  ctx.fillStyle = "#e8be8c";
  ctx.font = `700 52px ${SCRIPT}`;
  ctx.fillText("— Rasal Jayasinghe", SIZE / 2, SIZE - 108);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(251,243,232,0.45)";
  ctx.font = `400 22px ${SANS}`;
  ctx.fillText(`${window.location.host}${import.meta.env.BASE_URL.replace(/\/$/, "")}`, SIZE / 2, SIZE - 62);

  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode keepsake"))), "image/png"),
  );
}
