/* 포항에스테틱 루피하임 · 움직임 */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(hover: none)').matches;

  body.classList.add('is-loading');

  /* 1. 글자 하나씩 나뉘기 */
  doc.querySelectorAll('[data-split]').forEach(function (el, n) {
    var text = el.innerHTML;
    var tmp = doc.createElement('div'); tmp.innerHTML = text;
    var i = 0, out = doc.createDocumentFragment();
    function walk(node, parent) {
      node.childNodes.forEach(function (ch) {
        if (ch.nodeType === 3) {
          ch.textContent.split(/(\s+)/).forEach(function (word) {
            if (!word) return;
            if (/^\s+$/.test(word)) { parent.appendChild(doc.createTextNode(' ')); return; }
            var w = doc.createElement('span'); w.className = 'w';
            Array.from(word).forEach(function (chr) {
              var c = doc.createElement('span'); c.className = 'c'; c.textContent = chr;
              c.style.setProperty('--i', i++); w.appendChild(c);
            });
            parent.appendChild(w);
          });
        } else if (ch.nodeType === 1) {
          var clone = ch.cloneNode(false); parent.appendChild(clone); walk(ch, clone);
        }
      });
    }
    walk(tmp, out);
    el.innerHTML = ''; el.appendChild(out);
    el.setAttribute('aria-label', tmp.textContent);
  });
  // 첫 화면 두 줄은 이어서 나오게
  var heroSplits = doc.querySelectorAll('.hero [data-split]');
  if (heroSplits[1]) heroSplits[1].style.setProperty('--d', '0.42s');

  /* 2. 브랜드 철학 문장 단어 나누기 */
  var mani = doc.querySelector('[data-manifesto]');
  var maniWords = [];
  if (mani) {
    var keys = ['보듬고,', '꼭', '필요한', '것만', '아름다움의', '집', '서두르지'];
    var words = mani.textContent.trim().split(/\s+/);
    mani.innerHTML = words.map(function (w) {
      var k = keys.some(function (key) { return w.indexOf(key.replace(',', '')) === 0; });
      return '<span class="mw' + (k ? ' key' : '') + '">' + w + '</span>';
    }).join(' ');
    maniWords = Array.from(mani.querySelectorAll('.mw'));
  }

  /* 3. 첫 로딩 */
  function start() {
    body.classList.remove('is-loading');
    body.classList.add('is-loaded');
    setTimeout(function () {
      heroSplits.forEach(function (s) { s.classList.add('is-in'); });
      doc.querySelectorAll('.hero .reveal, .hero .imgreveal').forEach(function (el) { el.classList.add('is-in'); });
    }, 350);
    setTimeout(function () { var l = doc.querySelector('.loader'); if (l) l.style.display = 'none'; }, 1600);
  }
  if (reduce) { start(); }
  else { window.addEventListener('load', function () { setTimeout(start, 900); }); setTimeout(start, 3500); }

  /* 4. 스크롤로 나타나기 */
  doc.querySelectorAll('[data-delay]').forEach(function (el) { el.style.setProperty('--delay', el.dataset.delay + 's'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.querySelectorAll) e.target.querySelectorAll('.count').forEach(countUp);
      if (e.target.classList.contains('count')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
  doc.querySelectorAll('.reveal, .imgreveal, .split:not(.hero .split), .sig__steps, .bars, .count, .value, .promise').forEach(function (el) {
    if (el.closest('.hero')) return;
    io.observe(el);
  });

  /* 5. 숫자 올라가기 */
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    var to = +el.dataset.to, t0 = null, dur = 1800;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  setTimeout(function () { doc.querySelectorAll('.hero .count').forEach(countUp); }, 1700);

  /* 6. 스크롤 효과: 진행 막대, 머리, 따라 움직이는 사진, 철학 문장 */
  var bar = doc.querySelector('.progress span');
  var header = doc.querySelector('.header');
  var dock = doc.querySelector('.dock');
  var speeds = Array.from(doc.querySelectorAll('[data-speed]'));
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = window.scrollY, h = doc.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    header.classList.toggle('is-scrolled', y > 30);
    if (!body.classList.contains('menu-open')) header.classList.toggle('is-hidden', y > lastY && y > 500);
    if (dock) dock.classList.toggle('is-show', y > innerHeight * 0.6);
    lastY = y;
    if (!reduce) {
      speeds.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var mid = r.top + r.height / 2 - innerHeight / 2;
        el.style.transform = 'translate3d(0,' + (mid * parseFloat(el.dataset.speed)).toFixed(1) + 'px,0)';
      });
    }
    if (mani) {
      var r = mani.getBoundingClientRect();
      var p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35);
      p = Math.max(0, Math.min(1, p));
      var n = Math.round(p * maniWords.length);
      maniWords.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    }
    // 메뉴 현재 위치 표시
    var cur = null;
    doc.querySelectorAll('main section[id]').forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
    doc.querySelectorAll('.nav a').forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + cur); });
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* 7. 휴대폰 메뉴 */
  var burger = doc.querySelector('.burger');
  burger.addEventListener('click', function () {
    var open = body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    doc.querySelector('.mmenu').setAttribute('aria-hidden', !open);
    header.classList.remove('is-hidden');
  });
  doc.querySelectorAll('.mmenu a').forEach(function (a) {
    a.addEventListener('click', function () { body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); });
  });

  /* 8. 관리 프로그램 묶음 버튼 */
  var tabs = Array.from(doc.querySelectorAll('.tab'));
  var pill = doc.querySelector('.tabs__pill');
  var cards = Array.from(doc.querySelectorAll('.card'));
  function movePill(t) {
    if (!pill || !t) return;
    pill.style.left = t.offsetLeft + 'px'; pill.style.width = t.offsetWidth + 'px';
    pill.style.top = t.offsetTop + 'px'; pill.style.height = t.offsetHeight + 'px';
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.toggle('is-on', x === t); x.setAttribute('aria-selected', x === t); });
      movePill(t);
      var f = t.dataset.filter;
      cards.forEach(function (c) { c.classList.add('is-out'); });
      setTimeout(function () {
        cards.forEach(function (c) {
          var show = f === 'all' || c.dataset.cat.split(' ').indexOf(f) > -1;
          c.classList.toggle('is-gone', !show);
        });
        var shown = cards.filter(function (c) { return !c.classList.contains('is-gone'); });
        shown.forEach(function (c, i) { setTimeout(function () { c.classList.remove('is-out'); }, 60 * i + 20); });
      }, 320);
    });
  });
  window.addEventListener('load', function () { movePill(doc.querySelector('.tab.is-on')); });
  window.addEventListener('resize', function () { movePill(doc.querySelector('.tab.is-on')); });
  setTimeout(function () { movePill(doc.querySelector('.tab.is-on')); }, 400);

  /* 9. 고민별 추천 */
  var recs = [
    ['결빛윤곽 · 볼뉴업 윤곽 밸런스 케어', '흐려진 얼굴선과 이중턱이 고민이라면, 포항윤곽관리 대표 프로그램부터 시작해 보세요.'],
    ['결빛윤곽 · 탱탱볼륨 케어', '세안 후 금방 당기는 속건조와 거친 결에는 피부결부터 채우는 관리가 잘 맞아요.'],
    ['전신 밸런스 케어 · 등집중 하체밸런스 케어', '몸이 무겁고 잘 붓는다면 포항경락 전신순환관리로 뭉친 곳부터 풀어 보세요.'],
    ['신부님을 위한 웨딩케어 · 산전·산후 케어', '중요한 날을 앞두셨거나 출산 전후라면, 원장이 직접 맞춰 드리는 특별 관리가 있어요.']
  ];
  var res = doc.querySelector('.finder__result');
  doc.querySelectorAll('.chip').forEach(function (ch) {
    ch.addEventListener('click', function () {
      doc.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('is-on', x === ch); });
      var r = recs[+ch.dataset.r];
      res.classList.remove('swap'); void res.offsetWidth; res.classList.add('swap');
      res.querySelector('.finder__name').textContent = r[0];
      res.querySelector('.finder__desc').textContent = r[1];
    });
  });

  /* 10. 오늘 영업시간 표시 */
  var today = new Date().getDay();
  var row = doc.querySelector('.hours tr[data-day="' + today + '"]');
  if (row) row.classList.add('is-today');

  /* 11. 마우스 따라 기울기 · 끌리는 버튼 (PC) */
  if (!isTouch && !reduce) {
    doc.querySelectorAll('.tilt, .step, .value').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg) translateY(-6px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
    doc.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }
})();

/* 기기 칸 → 관리 프로그램 묶음 열기 */
(function () {
  document.querySelectorAll('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () {
      var t = document.querySelector('.tab[data-filter="' + a.dataset.go + '"]');
      if (t) setTimeout(function () { t.click(); }, 350);
    });
  });
})();
