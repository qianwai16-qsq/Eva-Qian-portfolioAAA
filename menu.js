
// 目录 Menu：作品封面围绕中间名字做椭圆轨道旋转（前后有景深），右侧分类悬停联动高亮
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;
  const TILT_SIN = Math.sin(.1), TILT_COS = Math.cos(.1);

  function initMenu(root) {
    active?.destroy();
    active = null;
    if (!root) return;
    const orbit = root.querySelector('.menu-orbit');
    const cards = [...root.querySelectorAll('.menu-card')];
    const buttons = [...root.querySelectorAll('[data-group-jump]')];
    if (!orbit || !cards.length) return;

    // 每张卡片带固定的“随机”偏移（按序号生成，刷新后位置一致）：角度、半径、高度、倾斜都略有错落
    const rand = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    const items = cards.map((el, i) => ({
      el,
      group: el.dataset.group,
      angle: (i / cards.length) * Math.PI * 2 + (rand(i, 1) - .5) * .36,
      ring: .86 + rand(i, 2) * .24,
      lift: (rand(i, 3) - .5) * 2,
      tilt: (rand(i, 4) - .5) * 14,
    }));
    let width = 0, height = 0, frame = 0, running = false, last = 0;
    let spin = 0, speed = 1, targetSpeed = 1, mx = 0, my = 0, tmx = 0, tmy = 0;

    function measure() {
      width = orbit.clientWidth;
      height = orbit.clientHeight;
    }

    function paint() {
      const rx = width * .44, ry = height * .36;
      for (const item of items) {
        const a = item.angle + spin;
        const depth = Math.sin(a); // -1 后方，1 前方
        // 轨道整体略微倾斜，前排卡片经过时会轻轻掠过名字边缘
        // 后方（上半圈）贴近名字，前方（下半圈）也往中间收一点
        const front = Math.max(0, depth);
        const ox = Math.cos(a) * rx * item.ring * (1 - front * .16);
        const oy = depth * ry * item.ring * (depth < 0 ? .68 : .85) + item.lift * height * .05;
        const x = ox * TILT_COS - oy * TILT_SIN + mx * (12 + depth * 10);
        const y = ox * TILT_SIN + oy * TILT_COS + my * (10 + depth * 8);
        const scale = .66 + (depth + 1) * .18;
        item.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%) rotate(' + item.tilt.toFixed(1) + 'deg) scale(' + scale.toFixed(3) + ')';
        item.el.style.zIndex = String(Math.round((depth + 1) * 50));
        item.el.style.setProperty('--depth', ((depth + 1) / 2).toFixed(3));
      }
    }

    function loop(now) {
      const dt = Math.min(64, now - (last || now));
      last = now;
      speed += (targetSpeed - speed) * .05;
      mx += (tmx - mx) * .06;
      my += (tmy - my) * .06;
      spin += dt * .00011 * speed; // 约 57 秒转一圈
      paint();
      frame = requestAnimationFrame(loop);
    }
    const start = () => { if (!running && !reduced.matches) { running = true; last = 0; frame = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(frame); };

    function focusGroup(group) {
      root.classList.toggle('has-focus', group != null);
      items.forEach(item => item.el.classList.toggle('is-focus', group != null && item.group === group));
      targetSpeed = group != null ? .25 : 1;
    }

    const onMove = event => {
      const r = orbit.getBoundingClientRect();
      tmx = (event.clientX - r.left) / r.width - .5;
      tmy = (event.clientY - r.top) / r.height - .5;
    };
    const onLeave = () => { tmx = 0; tmy = 0; };
    const onCardEnter = event => { if (event.target.closest('.menu-card')) targetSpeed = .15; };
    const onCardLeave = event => { if (event.target.closest('.menu-card') && !root.classList.contains('has-focus')) targetSpeed = 1; };
    const onButtonEnter = event => focusGroup(event.currentTarget.dataset.groupJump);
    const onButtonLeave = () => focusGroup(null);

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    orbit.addEventListener('pointerover', onCardEnter);
    orbit.addEventListener('pointerout', onCardLeave);
    buttons.forEach(button => {
      button.addEventListener('pointerenter', onButtonEnter);
      button.addEventListener('pointerleave', onButtonLeave);
      button.addEventListener('focus', onButtonEnter);
      button.addEventListener('blur', onButtonLeave);
    });

    const resizeObserver = new ResizeObserver(() => { measure(); paint(); });
    resizeObserver.observe(orbit);
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop(), { threshold: .02 });
    io.observe(root);
    measure();
    paint();

    active = {
      destroy() {
        stop();
        io.disconnect();
        resizeObserver.disconnect();
      },
    };
  }

  window.initMenu = initMenu;
})();
