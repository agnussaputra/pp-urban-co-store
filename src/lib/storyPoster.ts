export interface PosterProduct {
  name: string;
  category: string;
  badge: string;
  price: number;
  compare_at_price?: number;
  image_url: string;
  slug: string;
}

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function downloadIGStoryPoster(prod: PosterProduct): Promise<void> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background editorial dark gradient
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#121212');
  grad.addColorStop(0.55, '#1C1C1C');
  grad.addColorStop(1, '#0D0D0D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Top gold accent bar
  ctx.fillStyle = '#F2C811';
  ctx.fillRect(0, 0, W, 14);

  // Brand Header
  ctx.fillStyle = '#F2C811';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OFFICIAL URBAN OUTDOOR STORE', W / 2, 108);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('PNP Urban Co.', W / 2, 184);

  ctx.fillStyle = '#A3A3A3';
  ctx.font = '600 24px sans-serif';
  ctx.fillText('LINKED IN STYLE  ·  S/S26 COLLECTION', W / 2, 232);

  // Framed Product Photo (860 x 1060)
  const px = 110;
  const py = 285;
  const pw = 860;
  const ph = 1040;

  ctx.save();
  drawRoundedRect(ctx, px, py, pw, ph, 44);
  ctx.clip();
  ctx.fillStyle = '#262626';
  ctx.fillRect(px, py, pw, ph);

  try {
    const img = await loadImg(prod.image_url);
    const scale = Math.max(pw / img.width, ph / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
  } catch {
    // keep neutral frame if image fails CORS
  }
  ctx.restore();

  // Subtle gold frame border
  ctx.strokeStyle = 'rgba(242, 200, 17, 0.45)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, px, py, pw, ph, 44);
  ctx.stroke();

  // Category & Badge pill on top-left of photo
  ctx.save();
  drawRoundedRect(ctx, px + 32, py + 32, 390, 62, 31);
  ctx.fillStyle = 'rgba(20, 20, 20, 0.88)';
  ctx.fill();
  ctx.fillStyle = '#F2C811';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${prod.category.toUpperCase()} · ${prod.badge}`, px + 60, py + 72);
  ctx.restore();

  // Product Name (wrap max 2 lines)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  const words = prod.name.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 900 && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  lines.slice(0, 2).forEach((ln, idx) => {
    ctx.fillText(ln, W / 2, 1415 + idx * 64);
  });

  // Price Row
  const priceY = lines.length > 1 ? 1560 : 1515;
  ctx.fillStyle = '#F2C811';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(fmt(prod.price), W / 2, priceY);

  if (prod.compare_at_price && Number(prod.compare_at_price) > Number(prod.price)) {
    const oldStr = fmt(prod.compare_at_price);
    ctx.fillStyle = '#888888';
    ctx.font = '500 32px sans-serif';
    ctx.fillText(oldStr, W / 2, priceY + 48);
  }

  // Promo Box at Bottom
  drawRoundedRect(ctx, 110, 1665, 860, 130, 28);
  ctx.fillStyle = '#F2C811';
  ctx.fill();
  ctx.fillStyle = '#141414';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('DISKON 15% — KODE: LINKED15', W / 2, 1725);
  ctx.font = '600 26px sans-serif';
  ctx.fillText('ORDER NOW · pp-urban-co-store.vercel.app', W / 2, 1768);

  // Footer note
  ctx.fillStyle = '#737373';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('LIFETIME WARRANTY  ·  GRATIS ONGKIR MIN. RP 400.000', W / 2, 1858);

  const link = document.createElement('a');
  link.download = `IG-Story-${prod.slug}.png`;
  link.href = canvas.toDataURL('image/png', 0.95);
  link.click();
}
