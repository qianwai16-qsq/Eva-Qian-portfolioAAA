
// 作品图片交互：悬停 3D 倾斜卡片 + 点击全屏查看（滚轮缩放 / 拖动平移 / 双击还原）
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const TILT = '.case [data-image]';

  /* ---------- 悬停倾斜 ---------- */
  let tiltEl = null, tiltFrame = 0, lastEvent = null;

  function releaseTilt(el) {
    el.classList.remove('is-tilting');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  function paintTilt() {
    tiltFrame = 0;
    if (!tiltEl || !lastEvent) return;
    const rect = tiltEl.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (lastEvent.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (lastEvent.clientY - rect.top) / rect.height));
    // 大图倾斜角度小一些，小图大一些，避免整幅横图晃得太厉害
    const max = Math.min(10, Math.max(3, 3600 / rect.width));
    tiltEl.style.setProperty('--ry', ((px - .5) * 2 * max).toFixed(2) + 'deg');
    tiltEl.style.setProperty('--rx', ((.5 - py) * 2 * max).toFixed(2) + 'deg');
    tiltEl.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
    tiltEl.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    const el = event.target.closest(TILT);
    if (el !== tiltEl) {
      if (tiltEl) releaseTilt(tiltEl);
      tiltEl = el;
      if (el) el.classList.add('is-tilting');
    }
    if (!el) return;
    lastEvent = event;
    if (!tiltFrame) tiltFrame = requestAnimationFrame(paintTilt);
  });
  document.addEventListener('pointerleave', () => { if (tiltEl) releaseTilt(tiltEl); tiltEl = null; });

  /* ---------- 全屏查看 ---------- */
  const dialog = document.querySelector('#viewer');
  if (!dialog) return;
  const stage = dialog.querySelector('.viewer-stage');
  const img = dialog.querySelector('.viewer-stage img');
  const zoomLabel = dialog.querySelector('.viewer-zoom');
  const MAX = 8;
  let scale = 1, x = 0, y = 0, drag = null, moved = false;

  function clampPan() {
    const w = img.offsetWidth * scale, h = img.offsetHeight * scale;
    const mx = Math.max(0, (w - stage.clientWidth) / 2);
    const my = Math.max(0, (h - stage.clientHeight) / 2);
    x = Math.min(mx, Math.max(-mx, x));
    y = Math.min(my, Math.max(-my, y));
  }

  function apply(animate) {
    if (scale <= 1.001) { scale = 1; x = 0; y = 0; }
    clampPan();
    img.classList.toggle('is-animating', !!animate);
    img.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
    zoomLabel.textContent = Math.round(scale * 100) + '%';
    dialog.classList.toggle('is-zoomed', scale > 1);
  }

  // 以鼠标位置为中心缩放：保持光标下的那个像素不动
  function zoomAt(clientX, clientY, next, animate) {
    next = Math.min(MAX, Math.max(1, next));
    const rect = stage.getBoundingClientRect();
    const px = clientX - (rect.left + rect.width / 2);
    const py = clientY - (rect.top + rect.height / 2);
    x = px - (px - x) * (next / scale);
    y = py - (py - y) * (next / scale);
    scale = next;
    apply(animate);
  }

  function open(src, alt) {
    scale = 1; x = 0; y = 0;
    img.src = src;
    img.alt = alt || '';
    apply(false);
    if (!dialog.open) dialog.showModal();
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('#screen [data-image]');
    if (!trigger) return;
    open(trigger.dataset.image, trigger.querySelector('img')?.alt);
  });

  stage.addEventListener('wheel', event => {
    event.preventDefault();
    const delta = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY;
    zoomAt(event.clientX, event.clientY, scale * Math.exp(-delta * .0016), false);
  }, { passive: false });

  img.addEventListener('pointerdown', event => {
    if (scale <= 1 || event.button !== 0) return;
    event.preventDefault();
    drag = { id: event.pointerId, sx: event.clientX, sy: event.clientY, x, y };
    moved = false;
    img.setPointerCapture(event.pointerId);
    dialog.classList.add('is-dragging');
  });
  img.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.sx, dy = event.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    x = drag.x + dx;
    y = drag.y + dy;
    apply(false);
  });
  const endDrag = event => {
    if (!drag || event.pointerId !== drag.id) return;
    drag = null;
    dialog.classList.remove('is-dragging');
  };
  img.addEventListener('pointerup', endDrag);
  img.addEventListener('pointercancel', endDrag);

  img.addEventListener('dblclick', event => {
    if (scale > 1) { scale = 1; apply(true); }
    else zoomAt(event.clientX, event.clientY, 2.5, true);
  });

  // 点击图片以外的空白处或关闭按钮关闭；拖动结束时的点击不触发关闭
  dialog.addEventListener('click', event => {
    if (event.target.closest('.viewer-close')) return dialog.close();
    if (moved) { moved = false; return; }
    if (event.target === dialog || event.target === stage) dialog.close();
  });

  dialog.addEventListener('keydown', event => {
    const rect = stage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    if (event.key === '+' || event.key === '=') zoomAt(cx, cy, scale * 1.4, true);
    else if (event.key === '-') zoomAt(cx, cy, scale / 1.4, true);
    else if (event.key === '0') { scale = 1; apply(true); }
  });

  dialog.addEventListener('close', () => { scale = 1; apply(false); });
  addEventListener('resize', () => { if (dialog.open) apply(false); });
})();
