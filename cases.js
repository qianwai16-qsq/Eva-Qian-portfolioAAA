
// 精选项目：全屏卡片随滚动层叠覆盖 + 图片视差 + 标题入场
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;

  function initCases(root) {
    active?.destroy();
    active = null;
    if (!root) return;
    const items = [...root.querySelectorAll('.cs-item')].map(el => ({
      el,
      card: el.querySelector('.cs-card'),
      media: el.querySelector('.cs-media'),
      dim: el.querySelector('.cs-dim'),
    }));
    if (!items.length) return;
    const list = root.querySelector('.cs-list');
    const tocButtons = [...root.querySelectorAll('.cs-toc [data-case]')];
    const tocBar = root.querySelector('.cs-toc-progress i');
    let frame = 0, visible = false, current = -1;

    // 卡片未吸顶时的自然位置：列表顶部 + 序号 × (卡片高度 + 间距)
    function positionOf(index) {
      const el = items[index]?.el;
      if (!el) return null;
      const style = getComputedStyle(el);
      const pitch = el.offsetHeight + (parseFloat(style.marginBottom) || 0);
      const top0 = parseFloat(style.top) || 0;
      return list.getBoundingClientRect().top + scrollY + index * pitch - top0 + 2;
    }

    function setCurrent(index) {
      if (index === current) return;
      current = index;
      tocButtons.forEach((button, i) => button.toggleAttribute('aria-current', i === index));
      const button = tocButtons[index];
      const toc = button?.closest('ol');
      if (toc && !toc.matches(':hover') && toc.scrollHeight > toc.clientHeight) {
        toc.scrollTo({ top: button.offsetTop - toc.clientHeight / 2, behavior: 'smooth' });
      }
      if (tocBar) tocBar.style.transform = 'scaleY(' + ((index + 1) / items.length) + ')';
    }

    function update() {
      frame = 0;
      const vh = innerHeight;
      const top0 = parseFloat(getComputedStyle(items[0].el).top) || 0;
      const span = Math.max(1, vh - top0);
      let currentIndex = 0;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const rect = item.el.getBoundingClientRect();
        if (rect.top <= top0 + span * .5) currentIndex = i;
        if (rect.top > vh || rect.bottom < -vh) continue;
        // 进入：卡片从下方滑入时，图片反向位移形成视差
        const enter = Math.min(1, Math.max(0, (rect.top - top0) / span));
        item.media.style.transform = 'translate3d(0,' + (-enter * 18) + '%,0) scale(1.12)';
        if (enter < .55) item.el.classList.add('is-in');
        // 覆盖：下一张卡片上来时，当前卡片缩小变暗
        const next = items[i + 1];
        let cover = 0;
        if (next) {
          const nextTop = next.el.getBoundingClientRect().top;
          cover = Math.min(1, Math.max(0, 1 - (nextTop - top0) / span));
        }
        item.card.style.transform = cover ? 'scale(' + (1 - cover * .08) + ')' : '';
        item.card.style.borderRadius = cover ? (18 + cover * 14) + 'px' : '';
        item.dim.style.opacity = (cover * .75).toFixed(3);
      }
      setCurrent(currentIndex);
    }
    const request = () => { if (visible && !frame) frame = requestAnimationFrame(update); };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
    });
    io.observe(root);

    if (reduced.matches) items.forEach(item => item.el.classList.add('is-in'));
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    update();

    active = {
      root,
      positionOf,
      destroy() {
        cancelAnimationFrame(frame);
        io.disconnect();
        removeEventListener('scroll', request);
        removeEventListener('resize', request);
      },
    };
  }

  window.initCases = initCases;
  window.getCases = () => active;
})();
