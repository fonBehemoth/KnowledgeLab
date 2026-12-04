// Product page, «Возможности для ИИ-операторов» (owner, 2026-12-04: «добавить фото, видео наших примеров
// (может галерею?)», «переходы „Подробнее“ не работают»). «Подробнее» in a card opens a gallery of short videos
// of the MINDI program and its screens. The gallery lives outside the
// React tree, so the page markup is not changed. Icons are SVG drawings (project rule: no text symbols as icons).
(function () {
  var BASE = '/KnowledgeLab/dust-preview/static/landing/product/';
  var TOURS = '/KnowledgeLab/mindi-preview/assets/';
  // v: video of the program (MINDI tours published with the MINDI site), p: picture (screen of the program)
  var ITEMS = [
    { t: 'Обзор рабочего пространства', d: 'Видеообзор программы MINDI.', v: TOURS + 'workspace-tour.mp4', p: 'mindi-gallery-workspace.jpg' },
    { t: 'Как работают цифровые специалисты', d: 'Одна задача, три последовательных этапа, общие источники и единая остановка.', v: TOURS + 'agents-tour.mp4', p: 'mindi-gallery-agents.jpg' },
    { t: 'Структура компании', d: 'Посмотрите, кто за что отвечает и как связаны подразделения.', p: 'mindi-gallery-structure.jpg' },
    { t: 'Работа с письмами', d: 'Откройте деловую переписку и подготовьте черновик ответа.', p: 'mindi-gallery-mail.jpg' },
    { t: 'Аналитика', d: 'Изучите показатели и перейдите к деталям интересующей статьи.', p: 'mindi-gallery-analytics.jpg' }
  ];
  // card order in the block -> first item shown
  var START = [0, 1];
  var ICON = {
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M9 7.5v9l7.5-4.5z" fill="currentColor"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>'
  };
  var svg = function (k) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>';
  };
  var box, video, img, title, text, thumbs, cur = 0, lastFocus = null;

  function build() {
    box = document.createElement('div');
    box.className = 'mindi-gallery';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Примеры работы MINDI');
    box.hidden = true;
    box.innerHTML =
      '<div class="mindi-gallery__panel">' +
      '<button type="button" class="mindi-gallery__btn mindi-gallery__close" aria-label="Закрыть">' + svg('close') + '</button>' +
      '<div class="mindi-gallery__stage">' +
      '<button type="button" class="mindi-gallery__btn mindi-gallery__prev" aria-label="Предыдущий пример">' + svg('prev') + '</button>' +
      '<div class="mindi-gallery__media"><video class="mindi-gallery__video" playsinline controls preload="none"></video><img class="mindi-gallery__img" alt=""/></div>' +
      '<button type="button" class="mindi-gallery__btn mindi-gallery__next" aria-label="Следующий пример">' + svg('next') + '</button>' +
      '</div>' +
      '<div class="mindi-gallery__caption"><h3 class="mindi-gallery__title"></h3><p class="mindi-gallery__text"></p></div>' +
      '<div class="mindi-gallery__thumbs" role="tablist" aria-label="Примеры">' +
      ITEMS.map(function (it, i) {
        return '<button type="button" role="tab" class="mindi-gallery__thumb" data-i="' + i + '" aria-label="' + it.t + '">' +
          '<span class="mindi-gallery__pic"><img src="' + BASE + it.p + '" alt="" loading="lazy"/>' + (it.v ? '<span class="mindi-gallery__badge">' + svg('play') + '</span>' : '') + '</span><span>' + it.t + '</span></button>';
      }).join('') +
      '</div></div>';
    document.body.appendChild(box);
    video = box.querySelector('video');
    img = box.querySelector('.mindi-gallery__img');
    title = box.querySelector('.mindi-gallery__title');
    text = box.querySelector('.mindi-gallery__text');
    thumbs = [].slice.call(box.querySelectorAll('.mindi-gallery__thumb'));
    box.querySelector('.mindi-gallery__close').addEventListener('click', close);
    box.querySelector('.mindi-gallery__prev').addEventListener('click', function () { show(cur - 1); });
    box.querySelector('.mindi-gallery__next').addEventListener('click', function () { show(cur + 1); });
    thumbs.forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-i')); }); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  function show(i) {
    cur = (i + ITEMS.length) % ITEMS.length;
    var it = ITEMS[cur];
    video.pause();
    if (it.v) {
      img.hidden = true; video.hidden = false;
      video.poster = BASE + it.p; video.src = it.v;
      video.setAttribute('aria-label', it.t);
    } else {
      video.removeAttribute('src'); video.load(); video.hidden = true;
      img.hidden = false; img.src = BASE + it.p; img.alt = it.t;
    }
    title.textContent = ITEMS[cur].t;
    text.textContent = ITEMS[cur].d;
    thumbs.forEach(function (b, j) { b.setAttribute('aria-selected', j === cur ? 'true' : 'false'); });
  }

  function open(i) {
    if (!box) build();
    lastFocus = document.activeElement;
    box.hidden = false;
    document.documentElement.classList.add('mindi-gallery-open');
    show(i);
    box.querySelector('.mindi-gallery__close').focus();
  }

  function close() {
    box.hidden = true;
    video.pause();
    document.documentElement.classList.remove('mindi-gallery-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // «Подробнее» links of the capability cards (rendered by React with href="#")
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[aria-label="Подробнее"]');
    if (!a) return;
    var card = a.closest('.home-reveal');
    var grid = card && card.parentElement;
    if (!grid) return;
    var n = [].indexOf.call(grid.children, card);
    if (n < 0) return;
    e.preventDefault();
    open(START[n] || 0);
  }, true);
})();
