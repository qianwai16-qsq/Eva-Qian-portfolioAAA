
// 封面科技感场景：3D 粒子球 + 透视波浪地面 + 轨道环 + 标题解码动画
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const GLYPHS = '01#%&$@<>/\\=+*ABCDEFGHJKLMNPQRSTUVWXYZ';
  let active = null;

  function scramble(el, duration) {
    if (!el) return;
    const text = el.dataset.text || el.textContent;
    el.dataset.text = text;
    cancelAnimationFrame(el.scrambleFrame);
    const host = el.closest('.cover-glitch');
    if (reduced.matches) { el.textContent = text; return; }
    host?.classList.add('is-decoding');
    const start = performance.now();
    const step = now => {
      const progress = Math.min((now - start) / duration, 1);
      let output = '';
      for (let i = 0; i < text.length; i++) {
        const settle = .25 + (i / text.length) * .75;
        output += progress >= settle || text[i] === ' ' ? text[i] : GLYPHS[Math.random() * GLYPHS.length | 0];
      }
      el.textContent = output;
      if (progress < 1) el.scrambleFrame = requestAnimationFrame(step);
      else host?.classList.remove('is-decoding');
    };
    el.scrambleFrame = requestAnimationFrame(step);
  }

  function initCover(cover) {
    if (active && active.cover === cover) return;
    active?.destroy();
    active = null;
    if (!cover) return;
    const canvas = cover.querySelector('.cover-canvas');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const role = cover.querySelector('.cover-role');
    const readX = cover.querySelector('[data-x]');
    const readY = cover.querySelector('[data-y]');
    const boot = cover.querySelector('[data-boot]');
    const pointer = { x: .5, y: .5, tx: .5, ty: .5, energy: 0, lastMove: -1e9 };
    const startTime = performance.now();
    const timers = [];
    let width = 0, height = 0, frame = 0, bootFrame = 0, running = false, tick = 0;


    // 斐波那契球面点
    const sphere = [];
    const count = 960;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      sphere.push({ x: Math.cos(golden * i) * r, y, z: Math.sin(golden * i) * r, lat: Math.asin(y) });
    }

    function drawFloor(t) {
      const horizon = height * .6;
      const focal = height * .42;
      const mx = (pointer.x - .5) * 9;
      const mz = 2.2 + (1 - pointer.y) * 4;
      ctx.fillStyle = '#7fd8ff';
      for (let row = 0; row < 30; row++) {
        const z = 1.1 + row * .42;
        const fade = Math.min(1, row / 3) * (1 - row / 30);
        const maxX = (width / 2 + 10) * z / focal;
        const size = Math.max(.7, 2.6 / z);
        for (let x = -Math.ceil(maxX / .3) * .3; x <= maxX; x += .3) {
          let y = Math.sin(x * .55 + t * 1.1) * .14 + Math.cos(z * .65 - t * 1.3) * .14;
          const d = Math.hypot(x - mx, z - mz);
          y += pointer.energy * .5 * Math.exp(-d * .45) * Math.sin(d * 2.4 - t * 5);
          const sy = horizon + ((1.1 - y) * focal) / z;
          if (sy > height + 4) continue;
          ctx.globalAlpha = fade * Math.min(1, .45 + Math.max(0, y) * 2.2);
          ctx.fillRect(width / 2 + (x * focal) / z, sy, size, size);
        }
      }
    }

    function drawSphere(t) {
      const unit = Math.min(width, height);
      const R = unit * (width < 700 ? .36 : .3);
      const cx = width / 2 + (pointer.x - .5) * width * .03;
      const cy = height * .47 + (pointer.y - .5) * height * .03;
      const ry = t * .16 + (pointer.x - .5) * 1.1;
      const rx = -.38 + (pointer.y - .5) * .7;
      const cosY = Math.cos(ry), sinY = Math.sin(ry), cosX = Math.cos(rx), sinX = Math.sin(rx);
      const scanLat = Math.sin(t * .45) * 1.35;
      const breathe = 1 + Math.sin(t * .8) * .015;

      const halo = ctx.createRadialGradient(cx, cy, R * .2, cx, cy, R * 1.5);
      halo.addColorStop(0, 'rgba(120,100,255,.16)');
      halo.addColorStop(1, 'rgba(120,100,255,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = halo;
      ctx.fillRect(cx - R * 1.5, cy - R * 1.5, R * 3, R * 3);

      for (const p of sphere) {
        const k = breathe + .05 * Math.sin(p.lat * 8 - t * 2.4) * (.4 + pointer.energy * .8);
        const x = p.x * k, y = p.y * k, z = p.z * k;
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y1 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const scale = 2.8 / (2.8 + z2);
        const depth = (1 - z2) / 2;
        const scan = Math.max(0, 1 - Math.abs(p.lat - scanLat) * 14);
        ctx.globalAlpha = Math.min(1, .05 + depth * depth * .7 + scan * .8);
        ctx.fillStyle = scan > .1 ? '#ffffff' : z2 < 0 ? '#8eefff' : '#9b7dff';
        const size = (.7 + depth * 1.5 + scan * 1.2) * scale;
        ctx.fillRect(cx + x1 * R * scale - size / 2, cy - y1 * R * scale - size / 2, size, size);
      }
      return { cx, cy, R };
    }

    function drawOrbits(t, { cx, cy, R }) {
      const rings = [
        { rx: R * 1.42, ry: R * .34, rot: -.28, speed: .55, color: '#8eefff', dash: [] },
        { rx: R * 1.64, ry: R * .52, rot: .42, speed: -.35, color: '#b69bff', dash: [2, 7] },
      ];
      ctx.lineWidth = 1;
      for (const ring of rings) {
        ctx.globalAlpha = .26;
        ctx.strokeStyle = ring.color;
        ctx.setLineDash(ring.dash);
        ctx.beginPath();
        ctx.ellipse(cx, cy, ring.rx, ring.ry, ring.rot, 0, Math.PI * 2);
        ctx.stroke();
        const a = t * ring.speed;
        const ex = Math.cos(a) * ring.rx, ey = Math.sin(a) * ring.ry;
        const px = cx + ex * Math.cos(ring.rot) - ey * Math.sin(ring.rot);
        const py = cy + ex * Math.sin(ring.rot) + ey * Math.cos(ring.rot);
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 16);
        glow.addColorStop(0, ring.color);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = .9;
        ctx.fillStyle = glow;
        ctx.fillRect(px - 16, py - 16, 32, 32);
        ctx.fillStyle = '#fff';
        ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
      }
      ctx.setLineDash([]);

      // 瞄准式旋转弧线 + 刻度
      ctx.strokeStyle = '#8eefff';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = .55;
      const spin = t * .6;
      for (const offset of [0, Math.PI]) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.14, spin + offset, spin + offset + .55);
        ctx.stroke();
      }
      ctx.lineWidth = 1;
      ctx.globalAlpha = .35;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 - spin * .25;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * R * 1.2, cy + Math.sin(a) * R * 1.2);
        ctx.lineTo(cx + Math.cos(a) * R * 1.28, cy + Math.sin(a) * R * 1.28);
        ctx.stroke();
      }
    }

    function render(now) {
      if (width < 2 || height < 2) return;
      const t = (now - startTime) / 1000;
      pointer.x += (pointer.tx - pointer.x) * .06;
      pointer.y += (pointer.ty - pointer.y) * .06;
      const targetEnergy = now - pointer.lastMove < 700 ? 1 : 0;
      pointer.energy += (targetEnergy - pointer.energy) * .04;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';
      drawFloor(t);
      drawOrbits(t, drawSphere(t));
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (++tick % 4 === 0 && readX && readY) {
        readX.textContent = pointer.x.toFixed(3);
        readY.textContent = pointer.y.toFixed(3);
      }
    }

    function loop(now) {
      render(now);
      frame = requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduced.matches) return;
      running = true;
      frame = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    function resize() {
      const scale = Math.min(devicePixelRatio || 1, 2);
      width = cover.clientWidth;
      height = cover.clientHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      if (!running) render(performance.now());
    }

    function bootSequence() {
      if (!boot) return;
      if (reduced.matches) { boot.textContent = 'SYSTEM READY'; return; }
      const begin = performance.now();
      const step = now => {
        const p = Math.min((now - begin) / 1400, 1);
        boot.textContent = p < 1 ? 'BOOT ' + String(Math.round(p * 100)).padStart(3, '0') + '%' : 'SYSTEM READY';
        if (p < 1) bootFrame = requestAnimationFrame(step);
      };
      bootFrame = requestAnimationFrame(step);
    }

    const onMove = event => {
      const bounds = cover.getBoundingClientRect();
      pointer.tx = (event.clientX - bounds.left) / bounds.width;
      pointer.ty = (event.clientY - bounds.top) / bounds.height;
      pointer.lastMove = performance.now();
    };
    const onLeave = () => { pointer.tx = .5; pointer.ty = .5; };
    const onMotionChange = () => { stop(); resize(); start(); };

    cover.addEventListener('pointermove', onMove);
    cover.addEventListener('pointerleave', onLeave);
    reduced.addEventListener('change', onMotionChange);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(cover);
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    }, { threshold: .05 });
    visibility.observe(cover);

    resize();
    timers.push(setTimeout(() => scramble(role, 1500), 600));
    bootSequence();

    active = {
      cover,
      destroy() {
        stop();
        cancelAnimationFrame(bootFrame);
        timers.forEach(clearTimeout);
        resizeObserver.disconnect();
        visibility.disconnect();
        cover.removeEventListener('pointermove', onMove);
        cover.removeEventListener('pointerleave', onLeave);
        reduced.removeEventListener('change', onMotionChange);
      },
    };
  }

  window.initCover = initCover;
})();
