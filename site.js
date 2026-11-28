
const screen = document.querySelector('#screen');
const viewer = document.querySelector('#viewer');
const projects = groups.flatMap(group => group.projects);
const nav = '<header><a class="brand" href="#">Eva Qian</a><nav><a href="#about">About</a><a href="#menu">Menu</a><a href="#cases">Works ↗</a></nav></header>';

// 两排：设计软件一排，AI / 办公 / 剪辑一排
const skills = [
  [['Photoshop', 'adobephotoshop'], ['Illustrator', 'adobeillustrator'], ['After Effects', 'adobeaftereffects'], ['Rhino', 'rhinoceros'], ['TouchDesigner', 'touchdesigner']],
  [['ChatGPT', 'openai'], ['Office', 'microsoftoffice'], ['剪映', 'capcut']],
];
const contacts = [
  ['手机', 'Phone', '<a href="tel:15800367362">158 0036 7362</a>'],
  ['邮箱', 'Email', '<a href="mailto:15800367362@163.com">15800367362@163.com</a>'],
  ['生日', 'Birthday', '2005.09.11'],
  ['住址', 'Location', '上海市'],
  ['Bilibili', 'UID', '<a href="https://space.bilibili.com/687643231" target="_blank" rel="noopener">687643231</a>'],
  ['GitHub', 'Profile', '<a href="https://github.com/qianwai16-qsq" target="_blank" rel="noopener">qianwai16-qsq</a>'],
];
const about = '<section class="about wrap" id="about">' +
  '<figure class="about-photo"><img src="media/eva-portrait.webp" alt="钱舒沁的个人照片"></figure>' +
  '<div class="about-text"><h1>钱舒沁 <em>Eva</em><span>.</span></h1>' +
  '<p class="intro">在校期间，专注视觉、文创、包装、动效与交互。擅长用 PS、AI、AE、Rhino、UE、剪映等软件，以及在日常会学习使用Gpt、Codex、Workbuddy等AI工具，完成从主视觉、包装到动态视觉与交互装置的完整设计链路。共累计获得11 项国/市级专业竞赛奖项，包括中国好创意一等奖、华灿奖三等奖等；同时落地中国航海博物馆等多个文创项目。</p>' +
  '<dl class="about-info">' + contacts.map(([zh, en, value]) => '<div><dt>' + zh + '<span>' + en + '</span></dt><dd>' + value + '</dd></div>').join('') + '</dl>' +
  '<div class="about-block"><p class="about-label">教育背景<span>Education</span></p>' +
  '<p class="about-edu"><b>上海建桥学院</b> 艺术与科技系 · 本科<span>2024 – 2028</span></p></div>' +
  '<div class="about-block"><p class="about-label">专业技能<span>Skills</span></p>' +
  skills.map(row => '<ul class="about-skills">' +
    row.map(([name, icon]) => '<li><img src="media/icons/' + icon + '.svg" alt="" width="22" height="22">' + name + '</li>').join('') + '</ul>').join('') + '</div>' +
  '<a class="pill" href="#cases">查看作品 View Works <span aria-hidden="true">↓</span></a>' + '</div></section>';

const cover = '<section class="cover" id="cover" aria-label="作品集封面">' +
  '<canvas class="cover-canvas" aria-hidden="true"></canvas><div class="cover-glass" aria-hidden="true"></div><div class="cover-scan" aria-hidden="true"></div>' +
  '<div class="cover-hud" aria-hidden="true"><i class="hud-corner tl"></i><i class="hud-corner tr"></i><i class="hud-corner bl"></i><i class="hud-corner br"></i>' +
  '<span class="hud-item tl"><i class="hud-dot"></i>EQ.PORTFOLIO <b>// 2026</b></span>' +
  '<span class="hud-item tr" data-boot>BOOT 000%</span>' +
  '<span class="hud-item bl">X <b data-x>0.500</b> Y <b data-y>0.500</b></span>' +
  '<span class="hud-item br">Art &amp; Technology · Shanghai</span></div>' +
  '<div class="cover-shell"><div class="cover-title">' +
  '<p class="cover-kicker reveal" style="--d:0">Visual · Interaction · Culture</p>' +
  '<h1 class="cover-glitch reveal" data-text="PORTFOLIO" aria-label="PORTFOLIO" style="--d:150"><span class="cover-word" aria-hidden="true">PORTFOLIO</span></h1>' +
  '<span class="cover-divider reveal" aria-hidden="true" style="--d:450"></span>' +
  '<p class="cover-name reveal" style="--d:550">EVA QIAN<span>钱舒沁</span></p>' +
  '<p class="cover-role reveal" style="--d:650">Museum IP / Packaging / Motion &amp; Interaction</p>' +
  '</div><a class="scroll-cue" href="#about">START <span aria-hidden="true">↓</span></a></div></section>';

const pad = n => String(n).padStart(2, '0');


// 简介支持多段：用空行分段，「主要负责」「My role:」这类开头加粗
const paragraphs = text => text.split(/\n\s*\n/).map(part =>
  '<p class="case-desc">' + part.replace(/^(主要负责[：:]?|My role:)/, '<b>$1</b>') + '</p>'
).join('');

function caseStudy(project) {
  const index = groups.findIndex(group => group.projects.includes(project));
  const group = groups[index];
  const flatIndex = projects.indexOf(project);
  const heroMedia = project.cover || project.images.length
    ? '<img src="' + (project.cover || project.images[0]) + '" alt="">'
    : '<video muted loop autoplay playsinline src="' + project.videos[0] + '"></video>';
  return nav + '<article class="case">' +
    '<section class="case-hero"><div class="case-media" aria-hidden="true">' + heroMedia + '</div><div class="case-shade" aria-hidden="true"></div>' +
    '<a class="case-back" href="' + returnTo + '">← 返回 Back</a>' +
    '<div class="case-info"><p class="case-label">' + group.labelEn + ' · ' + group.label + ' · ' + pad(flatIndex + 1) + '</p>' +
    '<h1 class="case-title">' + project.title + '</h1><p class="case-title-en">' + project.titleEn + '</p><span class="case-rule" aria-hidden="true"></span>' +
    '<div class="case-meta"><p><b>类别 Category</b>：' + group.label + '</p><p><b>项目 Project</b>：' + project.zh + ' / ' + project.subEn + '</p>' +
    '<button type="button" class="case-scroll" data-scroll=".case-body">SCROLL <span aria-hidden="true">▾</span></button></div></div></section>' +
    '<section class="case-body">' +
    '<div class="case-intro rv"><p class="case-kicker">( About )<br>项目简介</p><div class="case-bilingual">' +
    '<div lang="zh-CN"><h2>' + project.title + ' · ' + project.zh + '</h2>' + paragraphs(project.description) +
    (project.prototypeUrl
      ? '<p class="case-desc"><a class="case-prototype-link" href="' + project.prototypeUrl + '" target="_blank" rel="noopener noreferrer">体验交互原型</a>' + project.prototypeNote + '</p>'
      : '') + '</div>' +
    '<div lang="en"><h2>' + project.titleEn + ' · ' + project.subEn + '</h2>' + paragraphs(project.descriptionEn) +
    (project.prototypeUrl
      ? '<p class="case-desc"><a class="case-prototype-link" href="' + project.prototypeUrl + '" target="_blank" rel="noopener noreferrer">Try the interactive prototype</a>' + project.prototypeNoteEn + '</p>'
      : '') + '</div>' +
    '</div></div>' +
    '<div class="case-content-head rv"><p class="case-kicker">( Content )<br>作品内容</p></div>' +
    (project.sections ? caseSections(project) :
    '<div class="case-gallery">' +
    project.videos.map(src => '<video class="rv" controls playsinline preload="metadata" src="' + src + '"></video>').join('') +
    project.images.map((src, i) => {
      const caption = project.imageCaptions?.[i];
      const label = caption?.zh || project.title + '，图片 ' + (i + 1);
      const button = '<button type="button" data-image="' + src + '" aria-label="放大图片：' + label + '"><img loading="lazy" src="' + src + '" alt="' + label + '"></button>';
      return caption
        ? '<figure class="cs-fig rv">' + button + imageCaption(i + 1, caption) + '</figure>'
        : '<div class="rv">' + button + '</div>';
    }).join('') +
    '</div>') +
    '</section>' +
    '</article>';
}

// 分章节排版：每行图片按宽高比分配宽度，同一行等高；每张图带中英文图注
const imageCaption = (number, { zh, en }) =>
  '<figcaption><span>' + pad(number) + '</span>' + zh + '<em>' + en + '</em></figcaption>';

function caseSections(project) {
  let n = 0;
  return project.sections.map((section, s) =>
    '<section class="cs-sec">' +
    '<div class="cs-sec-head rv"><span class="cs-sec-no">' + pad(s + 1) + '</span><h3>' + section.zh + '</h3><p>' + section.en + '</p></div>' +
    section.rows.map(row =>
      '<div class="cs-row">' + row.map(image => {
        n += 1;
        return '<figure class="cs-fig rv" style="flex:' + (image.w / image.h).toFixed(4) + ' 1 0">' +
          '<button type="button" class="cs-shot' + (image.board ? ' is-board' : '') + '" data-image="' + image.src + '" aria-label="放大图片：' + image.zh + '" style="aspect-ratio:' + image.w + '/' + image.h + '">' +
          '<img loading="lazy" src="' + image.src + '" alt="' + image.zh + '"></button>' +
          imageCaption(n, image) + '</figure>';
      }).join('') + '</div>'
    ).join('') +
    '</section>'
  ).join('');
}

// 精选项目：逐个全屏卡片，向下滚动时层叠覆盖
const rollWords = text => text.split(/\s+/).map((word, i) =>
  '<span class="cs-word" style="--i:' + i + '"><span class="cs-rise"><span class="cs-roll"><span>' + word + '</span><span aria-hidden="true">' + word + '</span></span></span></span>'
).join(' ');

const caseToc = '<nav class="cs-toc" aria-label="精选项目目录"><p class="cs-toc-head">Index</p><ol>' +
  groups.map(group => '<li class="cs-toc-group">' + group.label + '</li>' + group.projects.map(project => {
    const i = projects.indexOf(project);
    return '<li><button type="button" data-case="' + project.slug + '"><span>' + pad(i + 1) + '</span>' + project.title + '</button></li>';
  }).join('')).join('') +
  '</ol><div class="cs-toc-progress" aria-hidden="true"><i></i></div></nav>';

const cases = '<section class="cases" id="cases" aria-label="精选项目">' +
  '<div class="cases-intro"><div><p class="cases-kicker">Selected Works · 作品总汇</p>' +
  '<h2 class="cases-title">Work<sup>' + pad(projects.length) + '</sup></h2></div>' +
  '</div>' +
  '<div class="cases-body">' + caseToc + '<div class="cs-list">' + projects.map((project, i) => {
    const group = groups.find(g => g.projects.includes(project));
    const media = project.cover || project.images.length
      ? '<img loading="lazy" src="' + (project.cover || project.images[0]) + '" alt="">'
      : '<video muted loop autoplay playsinline preload="metadata" src="' + project.videos[0] + '"></video>';
    return '<div class="cs-item" id="case/' + project.slug + '">' +
      '<a class="cs-card" href="#project/' + project.slug + '" aria-label="' + project.title + ' ' + project.titleEn + '，查看详情">' +
      '<div class="cs-media" aria-hidden="true">' + media + '</div><div class="cs-shade" aria-hidden="true"></div>' +
      '<div class="cs-top"><p class="cs-index">' + pad(i + 1) + ' <span>/ ' + pad(projects.length) + '</span></p>' +
      '<p class="cs-group">' + group.labelEn + '<br><span>' + group.label + '</span></p>' +
      '</div>' +
      '<div class="cs-bottom"><p class="cs-zh">' + project.title + ' · ' + project.zh + '</p>' +
      '<h3 class="cs-title">' + rollWords(project.titleEn) + '</h3>' +
      '<div class="cs-info"><p><b>CATEGORY</b>：' + group.label + '</p><p><b>PROJECT</b>：' + project.subEn + '</p><p><b>MEDIA</b>：' +
      (project.images.length + project.videos.length) + ' ITEMS</p></div></div>' +
      '<div class="cs-dim" aria-hidden="true"></div></a></div>';
  }).join('') + '</div></div></section>';

// 目录 Menu：左侧封面轨道 + 右侧弧形分类
const menuLabels = [
  ['文创与校企合作', 'Cultural & Industry'], ['视频动效', 'Video & Motion'], ['视觉交互', 'Visual Interaction'],
  ['三维建模', '3D Modelling'], ['IP 设计', 'IP Design'], ['其他作品', 'Other Works'],
];
const menuCard = project => {
  const group = groups.findIndex(g => g.projects.includes(project));
  const src = project.cover || project.images[0];
  const media = src
    ? '<img loading="lazy" src="' + src + '" alt="" draggable="false">'
    : '<video muted playsinline preload="metadata" src="' + project.videos[0] + '#t=0.5"></video>';
  return '<button type="button" class="menu-card" data-case="' + project.slug + '" data-group="' + group + '" aria-label="' + project.title + '">' +
    media + '<span class="menu-card-title">' + project.title + '</span></button>';
};
const menu = '<section class="menu" id="menu" aria-label="作品目录">' +
  '<div class="menu-orbit"><div class="menu-ring">' + projects.map(menuCard).join('') + '</div>' +
  '<h2 class="menu-name">Eva Qian</h2></div>' +
  '<nav class="menu-list" aria-label="作品分类"><p class="menu-kicker">( Menu ) 目录</p><ol>' +
  groups.map((group, i) => {
    const t = (i - (groups.length - 1) / 2) / ((groups.length - 1) / 2); // -1 … 1
    const arc = -(1 - Math.sqrt(1 - Math.pow(t * .82, 2))) * 150;         // 两端向左收，形成“)”弧
    const rot = (t * 4).toFixed(2);
    const [zh, en] = menuLabels[i] || [group.label, group.labelEn];
    return '<li style="--arc:' + arc.toFixed(1) + 'px;--rot:' + rot + 'deg">' +
      '<button type="button" data-group-jump="' + i + '" data-case="' + group.projects[0].slug + '">' +
      '<span class="menu-no">' + pad(i + 1) + '</span><span class="menu-zh">' + zh + '</span>' +
      '<span class="menu-en">' + en + ' · ' + pad(group.projects.length) + '</span></button></li>';
  }).join('') + '</ol></nav></section>';

let returnTo = '#cases';

function scrollToCase(slug, smooth) {
  const index = projects.findIndex(item => item.slug === slug);
  const top = window.getCases?.()?.positionOf(index);
  if (top == null) return false;
  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
  return true;
}

screen.addEventListener('click', event => {
  const button = event.target.closest('[data-case]');
  if (button) scrollToCase(button.dataset.case, true);
});

// 目录悬停即跳转：只响应真实的鼠标移动，停留约 150ms 后才滚动，划过时不会连续乱跳
let tocHoverTimer = 0;
screen.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const button = event.target.closest('.cs-toc [data-case]');
  clearTimeout(tocHoverTimer);
  if (!button || button.hasAttribute('aria-current')) return;
  tocHoverTimer = setTimeout(() => scrollToCase(button.dataset.case, true), 150);
});

let revealObserver;
function observeReveals() {
  revealObserver?.disconnect();
  revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-in'); revealObserver.unobserve(entry.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  screen.querySelectorAll('.rv').forEach(el => revealObserver.observe(el));
}

function render() {
  const route = location.hash.slice(1);
  const project = projects.find(item => route === 'project/' + item.slug);
  viewer.close();
  document.documentElement.classList.toggle('scroll-story', !project);

  if (project) {
    window.initCover?.(null);
    window.initCases?.(null);
    window.initMenu?.(null);
    screen.innerHTML = caseStudy(project);
    window.scrollTo({ top: 0, behavior: 'instant' });
    observeReveals();
  } else {
    if (!screen.querySelector('#cover')) {
      screen.innerHTML = cover + nav + about + menu + cases;
      window.initCases?.(screen.querySelector('#cases'));
      window.initMenu?.(screen.querySelector('#menu'));
    }
    window.initCover?.(screen.querySelector('#cover'));
    if (!(route.startsWith('case/') && scrollToCase(route.slice(5)))) {
      const destination = document.getElementById(route.startsWith('work') ? 'cases' : route || 'cover');
      destination?.scrollIntoView();
    }
  }
  document.title = project ? project.title + ' — Eva Qian' : 'Eva Qian 的作品集';
}

// 记住从哪里进入详情页，返回时回到原位置
screen.addEventListener('click', event => {
  const anchor = event.target.closest('a[href^="#project/"]');
  if (!anchor || anchor.closest('.case')) return;
  returnTo = anchor.closest('.cases') ? '#case/' + anchor.hash.slice(9) : '#cases';
});

screen.addEventListener('click', event => {
  const trigger = event.target.closest('[data-scroll]');
  if (trigger) document.querySelector(trigger.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' });
});

screen.addEventListener('pointermove', event => {
  const cover = event.target.closest('.cover');
  if (!cover || event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const bounds = cover.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  cover.style.setProperty('--light-x', x * 100 + '%');
  cover.style.setProperty('--light-y', y * 100 + '%');
  cover.style.setProperty('--shift-x', (x - .5) * 56 + 'px');
  cover.style.setProperty('--shift-y', (y - .5) * 48 + 'px');
});
screen.addEventListener('pointerout', event => {
  const cover = event.target.closest('.cover');
  if (cover && !cover.contains(event.relatedTarget)) {
    for (const property of ['--light-x', '--light-y', '--shift-x', '--shift-y']) {
      cover.style.removeProperty(property);
    }
  }
});

window.addEventListener('hashchange', render);
render();

