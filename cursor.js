
// 自定义光标：蓝紫色弥散圆点（实心核心即时跟随，外层光晕稍有拖尾）
(() => {
  if (!matchMedia('(pointer: fine)').matches) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const INTERACTIVE = 'a, button, [data-image], [data-case], [role="button"], summary, label';

  const glow = document.createElement('div');
  const dot = document.createElement('div');
  glow.className = 'cursor-glow';
  dot.className = 'cursor-dot';
  glow.setAttribute('aria-hidden', 'true');
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(glow, dot);
  document.documentElement.classList.add('has-cursor');

  let x = -100, y = -100, gx = -100, gy = -100, frame = 0, visible = false;
  let hover = false, press = false;

  function render() {
    frame = 0;
    const ease = reduced.matches ? 1 : .2;
    gx += (x - gx) * ease;
    gy += (y - gy) * ease;
    const dotScale = press ? .6 : hover ? .55 : 1;
    const glowScale = press ? .8 : hover ? 1.9 : 1;
    dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) scale(' + dotScale + ')';
    glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0) translate(-50%,-50%) scale(' + glowScale + ')';
    if (Math.abs(x - gx) > .1 || Math.abs(y - gy) > .1) frame = requestAnimationFrame(render);
  }
  const request = () => { if (!frame) frame = requestAnimationFrame(render); };

  function setVisible(next) {
    if (next === visible) return;
    visible = next;
    dot.classList.toggle('is-visible', next);
    glow.classList.toggle('is-visible', next);
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') { setVisible(false); return; }
    x = event.clientX;
    y = event.clientY;
    if (!visible) { gx = x; gy = y; }
    setVisible(true);
    const next = !!event.target.closest?.(INTERACTIVE);
    if (next !== hover) { hover = next; glow.classList.toggle('is-hover', hover); }
    request();
  }, { passive: true });
  document.addEventListener('pointerdown', event => { if (event.pointerType === 'mouse') { press = true; request(); } });
  document.addEventListener('pointerup', () => { press = false; request(); });
  document.documentElement.addEventListener('mouseleave', () => setVisible(false));
  addEventListener('blur', () => setVisible(false));

  // 模态弹窗处于浏览器顶层，光标元素需要跟着放进弹窗里才能显示在最上面
  document.querySelectorAll('dialog').forEach(dialog => {
    new MutationObserver(() => {
      (dialog.open ? dialog : document.body).append(glow, dot);
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  });
})();
