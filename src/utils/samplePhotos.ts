import type { SamplePhotoDescriptor } from '../types/studio';

export const SAMPLE_PHOTOS: SamplePhotoDescriptor[] = [
  {
    id: 'headphones',
    title: 'Stüdyo Kulaklık',
    subtitle: '1600 × 1600 · Ürün',
    filename: 'studyo-kulaklik.png',
    width: 1600,
    height: 1600,
  },
  {
    id: 'ceramic-mug',
    title: 'Seramik Kupa',
    subtitle: '1600 × 1200 · E-Ticaret',
    filename: 'seramik-kupa.png',
    width: 1600,
    height: 1200,
  },
  {
    id: 'studio-watch',
    title: 'Minimalist Saat',
    subtitle: '1600 × 1600 · Aksesuar',
    filename: 'minimalist-saat.png',
    width: 1600,
    height: 1600,
  },
];

function drawHeadphonesScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Warm amber-terracotta studio backdrop with radial light falloff
  const bg = ctx.createRadialGradient(w * 0.48, h * 0.42, w * 0.08, w * 0.5, h * 0.5, w * 0.78);
  bg.addColorStop(0, '#F6C79F');
  bg.addColorStop(0.55, '#D97B4A');
  bg.addColorStop(1, '#7C321C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle studio tabletop horizon
  const floorY = h * 0.78;
  const floor = ctx.createLinearGradient(0, floorY, 0, h);
  floor.addColorStop(0, '#A24B2A');
  floor.addColorStop(1, '#581F10');
  ctx.fillStyle = floor;
  ctx.fillRect(0, floorY, w, h - floorY);

  // Soft floor contact shadow
  ctx.save();
  const shadow = ctx.createRadialGradient(w * 0.5, h * 0.81, w * 0.03, w * 0.5, h * 0.81, w * 0.28);
  shadow.addColorStop(0, 'rgba(38, 12, 6, 0.45)');
  shadow.addColorStop(1, 'rgba(38, 12, 6, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.81, w * 0.28, h * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const cx = w * 0.5;
  const cy = h * 0.48;
  const r = w * 0.255;

  // Outer metallic headband arch
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = w * 0.058;
  const bandGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy);
  bandGrad.addColorStop(0, '#374151');
  bandGrad.addColorStop(0.35, '#111827');
  bandGrad.addColorStop(0.55, '#4B5563');
  bandGrad.addColorStop(1, '#0F172A');
  ctx.strokeStyle = bandGrad;
  ctx.beginPath();
  ctx.arc(cx, cy + h * 0.02, r, Math.PI * 1.04, Math.PI * 1.96);
  ctx.stroke();

  // Inner soft cushion under headband
  ctx.lineWidth = w * 0.024;
  ctx.strokeStyle = '#1F2937';
  ctx.beginPath();
  ctx.arc(cx, cy + h * 0.02, r - w * 0.024, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  // Top metallic highlight on headband
  ctx.lineWidth = w * 0.009;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.beginPath();
  ctx.arc(cx, cy + h * 0.02, r + w * 0.016, Math.PI * 1.22, Math.PI * 1.62);
  ctx.stroke();

  // Brushed titanium slider forks
  for (const dir of [-1, 1]) {
    const fx = cx + dir * r * 0.96;
    const forkGrad = ctx.createLinearGradient(fx - w * 0.02, 0, fx + w * 0.02, 0);
    forkGrad.addColorStop(0, '#94A3B8');
    forkGrad.addColorStop(0.5, '#E2E8F0');
    forkGrad.addColorStop(1, '#475569');
    ctx.fillStyle = forkGrad;
    ctx.beginPath();
    ctx.roundRect(fx - w * 0.017, cy + h * 0.01, w * 0.034, h * 0.12, w * 0.014);
    ctx.fill();
  }

  // Ear cups (outer shell + titanium accent ring + plush leather pad)
  for (const dir of [-1, 1]) {
    const cupX = cx + dir * w * 0.21;
    const cupY = cy + h * 0.165;
    const tilt = dir * -0.14;

    ctx.save();
    ctx.translate(cupX, cupY);
    ctx.rotate(tilt);

    // Outer matte obsidian shell
    const shellGrad = ctx.createLinearGradient(-w * 0.09, -h * 0.12, w * 0.09, h * 0.12);
    shellGrad.addColorStop(0, '#334155');
    shellGrad.addColorStop(0.45, '#111827');
    shellGrad.addColorStop(1, '#020617');
    ctx.fillStyle = shellGrad;
    ctx.beginPath();
    ctx.ellipse(dir * w * 0.02, 0, w * 0.088, h * 0.145, 0, 0, Math.PI * 2);
    ctx.fill();

    // Titanium accent rim
    ctx.lineWidth = w * 0.008;
    ctx.strokeStyle = '#94A3B8';
    ctx.beginPath();
    ctx.ellipse(dir * w * 0.032, 0, w * 0.056, h * 0.1, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Specular shell highlight
    const spec = ctx.createLinearGradient(-w * 0.04, -h * 0.1, w * 0.04, h * 0.02);
    spec.addColorStop(0, 'rgba(255,255,255,0.22)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.beginPath();
    ctx.ellipse(dir * w * 0.036, -h * 0.04, w * 0.034, h * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();

    // Plush ear pad facing inward
    const padGrad = ctx.createLinearGradient(-w * 0.05, 0, w * 0.05, 0);
    padGrad.addColorStop(0, '#1E293B');
    padGrad.addColorStop(0.5, '#334155');
    padGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = padGrad;
    ctx.beginPath();
    ctx.ellipse(-dir * w * 0.032, 0, w * 0.05, h * 0.138, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
  ctx.restore();
}

function drawCeramicMugScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Bright airy Scandinavian studio backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h * 0.72);
  bg.addColorStop(0, '#F5EFE6');
  bg.addColorStop(0.55, '#E7DCCB');
  bg.addColorStop(1, '#D3C0A5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Studio wooden/stone plinth table
  const tableY = h * 0.73;
  const table = ctx.createLinearGradient(0, tableY, 0, h);
  table.addColorStop(0, '#CBB394');
  table.addColorStop(1, '#9E8262');
  ctx.fillStyle = table;
  ctx.fillRect(0, tableY, w, h - tableY);

  // Subtle shadow on table
  const shadow = ctx.createRadialGradient(w * 0.5, h * 0.79, w * 0.04, w * 0.52, h * 0.79, w * 0.25);
  shadow.addColorStop(0, 'rgba(52, 35, 18, 0.38)');
  shadow.addColorStop(1, 'rgba(52, 35, 18, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(w * 0.52, h * 0.79, w * 0.24, h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  const cx = w * 0.47;
  const topY = h * 0.27;
  const mugW = w * 0.31;
  const mugH = h * 0.49;

  // Mug handle on right
  ctx.save();
  ctx.lineWidth = w * 0.036;
  ctx.lineCap = 'round';
  const handleGrad = ctx.createLinearGradient(cx + mugW * 0.4, topY, cx + mugW * 0.85, topY + mugH);
  handleGrad.addColorStop(0, '#14B8A6');
  handleGrad.addColorStop(0.45, '#0F766E');
  handleGrad.addColorStop(1, '#115E59');
  ctx.strokeStyle = handleGrad;
  ctx.beginPath();
  ctx.moveTo(cx + mugW * 0.44, topY + mugH * 0.2);
  ctx.bezierCurveTo(
    cx + mugW * 0.82,
    topY + mugH * 0.16,
    cx + mugW * 0.82,
    topY + mugH * 0.76,
    cx + mugW * 0.42,
    topY + mugH * 0.76,
  );
  ctx.stroke();

  // Handle inner specular highlight
  ctx.lineWidth = w * 0.008;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.moveTo(cx + mugW * 0.5, topY + mugH * 0.22);
  ctx.bezierCurveTo(
    cx + mugW * 0.74,
    topY + mugH * 0.22,
    cx + mugW * 0.74,
    topY + mugH * 0.56,
    cx + mugW * 0.62,
    topY + mugH * 0.66,
  );
  ctx.stroke();

  // Main ceramic cylinder body with curved bottom
  const bodyGrad = ctx.createLinearGradient(cx - mugW / 2, topY, cx + mugW / 2, topY);
  bodyGrad.addColorStop(0, '#134E4A');
  bodyGrad.addColorStop(0.24, '#0D9488');
  bodyGrad.addColorStop(0.42, '#2DD4BF');
  bodyGrad.addColorStop(0.68, '#0F766E');
  bodyGrad.addColorStop(1, '#042F2E');
  ctx.fillStyle = bodyGrad;

  ctx.beginPath();
  ctx.moveTo(cx - mugW / 2, topY + h * 0.03);
  ctx.lineTo(cx - mugW * 0.46, topY + mugH - h * 0.05);
  ctx.quadraticCurveTo(cx, topY + mugH + h * 0.06, cx + mugW * 0.46, topY + mugH - h * 0.05);
  ctx.lineTo(cx + mugW / 2, topY + h * 0.03);
  ctx.closePath();
  ctx.fill();

  // Uncoated stoneware clay foot rim
  const footGrad = ctx.createLinearGradient(cx - mugW * 0.45, 0, cx + mugW * 0.45, 0);
  footGrad.addColorStop(0, '#B08968');
  footGrad.addColorStop(0.38, '#E6CCB2');
  footGrad.addColorStop(1, '#7F5539');
  ctx.fillStyle = footGrad;
  ctx.beginPath();
  ctx.moveTo(cx - mugW * 0.44, topY + mugH - h * 0.065);
  ctx.quadraticCurveTo(cx, topY + mugH + h * 0.03, cx + mugW * 0.44, topY + mugH - h * 0.065);
  ctx.lineTo(cx + mugW * 0.42, topY + mugH - h * 0.018);
  ctx.quadraticCurveTo(cx, topY + mugH + h * 0.075, cx - mugW * 0.42, topY + mugH - h * 0.018);
  ctx.closePath();
  ctx.fill();

  // Glossy vertical studio reflection on ceramic glaze
  const gloss = ctx.createLinearGradient(cx - mugW * 0.28, topY, cx - mugW * 0.1, topY);
  gloss.addColorStop(0, 'rgba(255,255,255,0)');
  gloss.addColorStop(0.45, 'rgba(255,255,255,0.34)');
  gloss.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gloss;
  ctx.fillRect(cx - mugW * 0.28, topY + h * 0.05, mugW * 0.18, mugH * 0.78);

  // Top rim ellipse
  ctx.fillStyle = '#CCFBF1';
  ctx.beginPath();
  ctx.ellipse(cx, topY + h * 0.03, mugW / 2, h * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm espresso/latte crema inside
  const coffee = ctx.createRadialGradient(cx - mugW * 0.06, topY + h * 0.03, w * 0.01, cx, topY + h * 0.035, mugW * 0.46);
  coffee.addColorStop(0, '#E9C49A');
  coffee.addColorStop(0.55, '#8B5A2B');
  coffee.addColorStop(1, '#3E2211');
  ctx.fillStyle = coffee;
  ctx.beginPath();
  ctx.ellipse(cx, topY + h * 0.034, mugW * 0.45, h * 0.042, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMinimalistWatchScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Cool slate-blue studio gradient backdrop
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.75);
  bg.addColorStop(0, '#93C5FD');
  bg.addColorStop(0.48, '#3B82F6');
  bg.addColorStop(1, '#1E3A8A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const strapW = w * 0.17;
  const dialR = w * 0.195;

  ctx.save();

  // Upper & lower stitched tan leather straps
  const drawStrap = (top: number, height: number, roundedTop: boolean) => {
    const grad = ctx.createLinearGradient(cx - strapW / 2, 0, cx + strapW / 2, 0);
    grad.addColorStop(0, '#6B3410');
    grad.addColorStop(0.32, '#B4692C');
    grad.addColorStop(0.65, '#9A5421');
    grad.addColorStop(1, '#58290C');
    ctx.fillStyle = grad;

    const r = w * 0.032;
    ctx.beginPath();
    ctx.roundRect(
      cx - strapW / 2,
      top,
      strapW,
      height,
      roundedTop ? [r, r, 0, 0] : [0, 0, r * 1.4, r * 1.4],
    );
    ctx.fill();

    // Fine leather stitching
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
    ctx.lineWidth = w * 0.004;
    ctx.setLineDash([w * 0.012, w * 0.01]);
    const inset = w * 0.018;
    ctx.beginPath();
    ctx.moveTo(cx - strapW / 2 + inset, top + w * 0.025);
    ctx.lineTo(cx - strapW / 2 + inset, top + height - w * 0.025);
    ctx.moveTo(cx + strapW / 2 - inset, top + w * 0.025);
    ctx.lineTo(cx + strapW / 2 - inset, top + height - w * 0.025);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  drawStrap(h * 0.08, h * 0.28, true);
  drawStrap(h * 0.64, h * 0.28, false);

  // Silver lugs
  const lugGrad = ctx.createLinearGradient(cx - dialR, cy - dialR, cx + dialR, cy + dialR);
  lugGrad.addColorStop(0, '#F8FAFC');
  lugGrad.addColorStop(0.5, '#94A3B8');
  lugGrad.addColorStop(1, '#475569');
  ctx.fillStyle = lugGrad;
  for (const dx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(
        cx + dx * strapW * 0.54 - w * 0.02,
        cy + dy * dialR * 0.72 - h * 0.05,
        w * 0.04,
        h * 0.1,
        w * 0.012,
      );
      ctx.fill();
    }
  }

  // Winding crown on right
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.roundRect(cx + dialR * 0.96, cy - h * 0.028, w * 0.042, h * 0.056, w * 0.01);
  ctx.fill();

  // Outer brushed steel bezel
  const bezelGrad = ctx.createLinearGradient(cx - dialR, cy - dialR, cx + dialR, cy + dialR);
  bezelGrad.addColorStop(0, '#FFFFFF');
  bezelGrad.addColorStop(0.28, '#CBD5E1');
  bezelGrad.addColorStop(0.55, '#64748B');
  bezelGrad.addColorStop(0.8, '#E2E8F0');
  bezelGrad.addColorStop(1, '#334155');
  ctx.fillStyle = bezelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, dialR * 1.07, 0, Math.PI * 2);
  ctx.fill();

  // Deep midnight navy sunburst dial
  const dialGrad = ctx.createRadialGradient(cx - dialR * 0.25, cy - dialR * 0.25, dialR * 0.05, cx, cy, dialR);
  dialGrad.addColorStop(0, '#1E3A5F');
  dialGrad.addColorStop(0.55, '#0F172A');
  dialGrad.addColorStop(1, '#020617');
  ctx.fillStyle = dialGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, dialR * 0.94, 0, Math.PI * 2);
  ctx.fill();

  // Hour indices
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const isQuarter = i % 3 === 0;
    const rOuter = dialR * 0.84;
    const rInner = dialR * (isQuarter ? 0.69 : 0.76);
    ctx.strokeStyle = isQuarter ? '#F8FAFC' : '#94A3B8';
    ctx.lineWidth = isQuarter ? w * 0.009 : w * 0.0045;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
    ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
    ctx.stroke();
  }

  // Watch hands (classic 10:10 studio display pose)
  const drawHand = (angleDeg: number, length: number, width: number, color: string) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(rad) * length, cy + Math.sin(rad) * length);
    ctx.stroke();
  };

  drawHand(304, dialR * 0.48, w * 0.013, '#F8FAFC');
  drawHand(58, dialR * 0.68, w * 0.009, '#E2E8F0');
  drawHand(175, dialR * 0.74, w * 0.004, '#10B981');

  // Center pinion cap
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.014, 0, Math.PI * 2);
  ctx.fill();

  // Sapphire crystal diagonal glare
  const glare = ctx.createLinearGradient(cx - dialR, cy - dialR, cx + dialR * 0.4, cy + dialR * 0.4);
  glare.addColorStop(0, 'rgba(255,255,255,0.22)');
  glare.addColorStop(0.45, 'rgba(255,255,255,0.03)');
  glare.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glare;
  ctx.beginPath();
  ctx.arc(cx, cy, dialR * 0.93, Math.PI * 0.9, Math.PI * 1.9);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawSampleById(
  id: string,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  if (id === 'headphones') {
    drawHeadphonesScene(ctx, w, h);
  } else if (id === 'ceramic-mug') {
    drawCeramicMugScene(ctx, w, h);
  } else {
    drawMinimalistWatchScene(ctx, w, h);
  }
}

export function generateSamplePreviewUrl(id: string): string {
  const sample = SAMPLE_PHOTOS.find((s) => s.id === id) ?? SAMPLE_PHOTOS[0];
  const scale = 320 / Math.max(sample.width, sample.height);
  const w = Math.round(sample.width * scale);
  const h = Math.round(sample.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawSampleById(sample.id, ctx, w, h);
  }
  return canvas.toDataURL('image/jpeg', 0.88);
}

export async function generateSamplePhotoFile(id: string): Promise<File> {
  const sample = SAMPLE_PHOTOS.find((s) => s.id === id) ?? SAMPLE_PHOTOS[0];
  const canvas = document.createElement('canvas');
  canvas.width = sample.width;
  canvas.height = sample.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawSampleById(sample.id, ctx, sample.width, sample.height);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Örnek görsel üretilemedi.'))),
      'image/png',
    );
  });

  return new File([blob], sample.filename, { type: 'image/png' });
}
