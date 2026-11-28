
const canvas = document.querySelector('.motion-background');
const context = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let frame;
let width;
let height;

function draw(timestamp) {
  const time = timestamp / 1900;
  context.clearRect(0, 0, width, height);
  const light = context.createLinearGradient(0, height, width, 0);
  light.addColorStop(0, '#566cff00');
  light.addColorStop(.35, '#6069ed');
  light.addColorStop(.72, '#ac70fc');
  light.addColorStop(1, '#74c7ff');
  context.strokeStyle = light;
  for (let band = 0; band < 34; band++) {
    context.beginPath();
    context.globalAlpha = .09 + band / 210;
    for (let step = 0; step <= 72; step++) {
      const x = step / 72;
      const y = .79 - x * .49 + Math.sin(x * 6.1 + band * .035 + time) * .13 +
        band * .009 * (.55 + Math.sin(x * 5 + time * .65));
      context.lineTo(x * width, y * height);
    }
    context.stroke();
  }
  context.fillStyle = '#b4c8ff';
  context.globalAlpha = .45;
  for (let dot = 0; dot < 42; dot++) {
    const x = ((dot * .618 + time * .018) % 1) * width;
    const y = ((dot * .317 + time * .009) % 1) * height;
    context.fillRect(x, y, dot % 7 === 0 ? 2 : 1, dot % 7 === 0 ? 2 : 1);
  }
  context.globalAlpha = 1;
  if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
}

function resizeBackground() {
  cancelAnimationFrame(frame);
  const scale = Math.min(devicePixelRatio, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  draw(0);
}

if (context) {
  addEventListener('resize', resizeBackground);
  reducedMotion.addEventListener('change', resizeBackground);
  resizeBackground();
}

