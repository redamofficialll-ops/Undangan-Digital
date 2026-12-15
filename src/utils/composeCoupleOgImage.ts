function loadImageForCanvas(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const isRemote = /^https?:\/\//i.test(src) && !src.startsWith(window.location.origin);
    if (isRemote) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Gagal memuat gambar: ${src}`));
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  biasY = 0.25
) {
  const sw = img.naturalWidth || img.width || 1;
  const sh = img.naturalHeight || img.height || 1;
  const targetRatio = dw / dh;
  const sourceRatio = sw / sh;

  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (sourceRatio > targetRatio) {
    // Source is wider than target box -> crop horizontally from center
    sWidth = sh * targetRatio;
    sx = Math.max(0, (sw - sWidth) / 2);
  } else {
    // Source is taller than target box -> bias towards upper portrait area (faces)
    sHeight = sw / targetRatio;
    sy = Math.max(0, (sh - sHeight) * biasY);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
  ctx.restore();
}

export interface ComposeCoupleOgParams {
  groomPhoto: string;
  bridePhoto: string;
  coupleTitle: string;
  dateLabel?: string;
}

/**
 * Generates a 1200x630 (OpenGraph / WhatsApp large card) JPEG File combining
 * both the groom's and bride's portraits side-by-side in an editorial frame.
 */
export async function composeCoupleOgImageFile(
  params: ComposeCoupleOgParams
): Promise<File> {
  const width = 1200;
  const height = 630;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung kanvas gambar.');
  }

  const [groomImg, brideImg] = await Promise.all([
    loadImageForCanvas(params.groomPhoto),
    loadImageForCanvas(params.bridePhoto),
  ]);

  // Warm ivory editorial backdrop
  ctx.fillStyle = '#FBF9F5';
  ctx.fillRect(0, 0, width, height);

  const outerPad = 24;
  const innerGap = 14;
  const panelW = (width - outerPad * 2 - innerGap) / 2;
  const panelH = height - outerPad * 2;
  const leftX = outerPad;
  const rightX = outerPad + panelW + innerGap;
  const topY = outerPad;

  // Draw Groom (left) & Bride (right) portraits
  drawCoverImage(ctx, groomImg, leftX, topY, panelW, panelH, 0.2);
  drawCoverImage(ctx, brideImg, rightX, topY, panelW, panelH, 0.2);

  // Thin gold hairline frames around both portraits
  ctx.strokeStyle = 'rgba(200, 157, 79, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(leftX + 1, topY + 1, panelW - 2, panelH - 2);
  ctx.strokeRect(rightX + 1, topY + 1, panelW - 2, panelH - 2);

  // Subtle dark botanical vignette along the bottom for readable couple title
  const grad = ctx.createLinearGradient(0, height - 210, 0, height - outerPad);
  grad.addColorStop(0, 'rgba(12, 36, 25, 0)');
  grad.addColorStop(0.55, 'rgba(12, 36, 25, 0.52)');
  grad.addColorStop(1, 'rgba(12, 36, 25, 0.86)');
  ctx.fillStyle = grad;
  ctx.fillRect(outerPad, height - 210, width - outerPad * 2, 210 - outerPad);

  // Outer editorial border
  ctx.strokeStyle = 'rgba(197, 160, 89, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  // Typography ribbon at bottom center
  const title = (params.coupleTitle || 'Undangan Pernikahan').trim();
  const dateText = (params.dateLabel || '').trim();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F7DF9C';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('THE WEDDING OF', width / 2, height - (dateText ? 114 : 96));

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 600 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, width / 2, height - (dateText ? 66 : 48));

  if (dateText) {
    ctx.fillStyle = 'rgba(255, 248, 231, 0.9)';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(dateText, width / 2, height - 38);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.9)
  );
  if (!blob) {
    throw new Error(
      'Gagal mengekspor gambar gabungan (kemungkinan foto eksternal membatasi akses CORS).'
    );
  }

  return new File([blob], `og-couple-${Date.now()}.jpg`, { type: 'image/jpeg' });
}
