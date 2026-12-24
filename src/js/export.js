/* Draws the card at 600 dpi, 3.5 x 2 inches. */
async function renderCard({ lines, theme, title, fontSize, lineHeight }) {
  const W = 2100, H = 1200, u = W / 500;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const font = (px, weight = 500) => `${weight} ${px * u}px "JetBrains Mono", Menlo, Consolas, monospace`;
  await document.fonts.load(font(20), lines.flat().map(p => p.text).join('') + title);
  const rect = (color, y, h) => { x.fillStyle = color; x.fillRect(0, y * u, W, h * u); };
  rect(theme.window, 0, H / u);
  rect(theme.bar, 0, 36);
  rect(theme.tool, 36, 32);
  ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((color, i) => {
    x.fillStyle = color; x.beginPath(); x.arc((17 + i * 16) * u, 18 * u, 5 * u, 0, 7); x.fill();
  });
  x.textBaseline = 'middle';
  x.font = font(13); x.fillStyle = theme.title;
  x.fillText(title, 66 * u, 18.500 * u);
  x.globalAlpha = .7;
  [476, 480.700, 485.300].forEach(cx => { x.beginPath(); x.arc(cx * u, 18 * u, 1.300 * u, 0, 7); x.fill(); });
  x.globalAlpha = .75; x.strokeStyle = theme.title; x.lineWidth = 2;
  TOOL_ICONS.forEach((d, i) => {
    x.save();
    x.translate((12 + i * 27) * u, 44.500 * u); x.scale(15 / 24 * u, 15 / 24 * u);
    x.stroke(new Path2D(d));
    x.restore();
  });
  x.globalAlpha = 1;
  x.font = font(fontSize);
  lines.forEach((parts, i) => {
    const y = (80 + (i + .5) * fontSize * lineHeight) * u;
    x.textAlign = 'right'; x.fillStyle = theme.number;
    x.fillText(i + 1, 25 * u, y);
    x.textAlign = 'left';
    let at = 47 * u;
    for (const p of parts) {
      x.fillStyle = theme[p.role] || theme.code;
      x.fillText(p.text, at, y);
      at += x.measureText(p.text).width;
    }
  });
  return new Promise(r => c.toBlob(r, 'image/png'));
}
