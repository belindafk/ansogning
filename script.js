/* =========================================================
   Belinda Kristensen – ansøgning / portfolio
   Ingen biblioteker – bare almindelig JavaScript.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  // Animationer kører på alle computere. De slås kun fra, hvis den besøgende selv vælger det (knap i bunden).
  var reduce = root.classList.contains('reduce-motion');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- Personlig hilsen: tilføj ?til=Firmanavn til linket ---------- */
  try {
    var til = new URLSearchParams(location.search).get('til');
    if (til) {
      var h = $('#hilsen');
      h.textContent = 'Lavet til ' + til.trim().slice(0, 60);
      h.classList.add('is-greeting');
      document.title = 'Belinda Kristensen · til ' + til.trim().slice(0, 60);
    }
  } catch (e) { /* ældre browser – ingen hilsen */ }

  /* ---------- Del forsidenavnet op i bogstaver ---------- */
  $$('.hero-line').forEach(function (line, li) {
    var txt = line.textContent;
    line.textContent = '';
    for (var i = 0; i < txt.length; i++) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.textContent = txt[i];
      s.style.setProperty('--i', i + li * 7);
      line.appendChild(s);
    }
  });

  /* ---------- Intro-tæller ---------- */
  function finishIntro() { root.classList.add('loaded'); }
  if (reduce) {
    finishIntro();
  } else {
    var cnt = $('.intro-count');
    var t0 = performance.now(), dur = 1100;
    (function tick(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);
      if (cnt) cnt.textContent = Math.round(e * 100);
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finishIntro, 120);
    })(t0);
  }

  /* ---------- Reveal ved scroll ---------- */
  var revealEls = $$('.reveal, .split, .reveal-clip, .pack, .chan');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Tællere (10.000 timer osv.) ---------- */
  function fmt(n) { return n.toLocaleString('da-DK'); }
  var counters = $$('.count');
  function runCount(el) {
    var to = +el.dataset.to, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = fmt(to) + suf; return; }
    var s = performance.now(), d = 1800;
    (function step(now) {
      var p = clamp((now - s) / d, 0, 1);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(to * e)) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    })(s);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = fmt(+c.dataset.to) + (c.dataset.suffix || ''); });
  }

  /* ---------- Baggrundsfarve skifter pr. sektion ---------- */
  var themed = $$('[data-bg]').filter(function (el) { return el.matches('section, article'); });
  var currentSection = null;
  function applyTheme(el) {
    if (!el) return;
    document.body.style.setProperty('--bg', el.dataset.bg);
    document.body.style.setProperty('--fg', el.dataset.fg);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', el.dataset.bg);
  }
  function setNav(id) {
    $$('.nav a').forEach(function (a) { a.classList.toggle('active', a.dataset.nav === id); });
  }
  function pickSection() {
    var mid = window.innerHeight * 0.5, found = null;
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { found = themed[i]; break; }
    }
    if (found && found !== currentSection) {
      currentSection = found;
      applyTheme(found);
      setNav(found.dataset.navId || '');
      // projektlisten i porteføljen
      $$('.p-rail a').forEach(function (a) { a.classList.toggle('active', a.dataset.p === found.id); });
    }
  }

  /* Knapper der skifter farve i en sektion (plakater + Plejlig-farver) */
  function setSectionTheme(section, bg, fg) {
    section.dataset.bg = bg;
    section.dataset.fg = fg;
    if (section === currentSection) applyTheme(section);
  }

  // "Prøv selv": fælles faneblade/farveknapper for alle projekter
  $$('.p-try').forEach(function (box) {
    var sec = box.closest('[data-bg]');
    var btns = $$('.p-tabs button', box);
    var panels = $$('.p-panel[data-key]', box);
    var isTab = btns.length && btns[0].getAttribute('role') === 'tab';
    var select = function (btn) {
      btns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute(isTab ? 'aria-selected' : 'aria-pressed', String(on));
        if (isTab) b.tabIndex = on ? 0 : -1;
      });
      if (btn.dataset.key) panels.forEach(function (p) { p.classList.toggle('is-active', p.dataset.key === btn.dataset.key); });
      if (btn.dataset.bg) setSectionTheme(sec, btn.dataset.bg, btn.dataset.fg);
    };
    box._select = select;
    box._btns = btns;
    btns.forEach(function (btn, i) {
      if (isTab) btn.tabIndex = i === 0 ? 0 : -1;
      btn.addEventListener('click', function () { select(btn); if (box._goStep) box._goStep(i); });
      if (isTab) btn.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowDown' || k === 'ArrowRight') n = btns[(i + 1) % btns.length];
        if (k === 'ArrowUp' || k === 'ArrowLeft') n = btns[(i - 1 + btns.length) % btns.length];
        if (n) { e.preventDefault(); n.focus(); select(n); }
      });
    });
  });

  // CV: fold detaljer ud
  $$('.cv-toggle').forEach(function (btn) {
    var more = btn.nextElementSibling;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      more.hidden = open;
    });
  });

  // Hængemærke med standarder
  var tpl = document.getElementById('tpl-standarder');
  var tips = $$('.tip');
  function closeTip(t) {
    var b = $('.tip-btn', t), p = $('.tip-pop', t);
    b.setAttribute('aria-expanded', 'false');
    p.hidden = true;
  }
  function openTip(t) {
    tips.forEach(function (o) { if (o !== t) closeTip(o); });
    var b = $('.tip-btn', t), p = $('.tip-pop', t);
    if (!p.childElementCount && tpl) p.appendChild(tpl.content.cloneNode(true));
    b.setAttribute('aria-expanded', 'true');
    p.style.setProperty('--shift', '0px');
    p.hidden = false;
    // hold mærket inden for skærmen
    var r = p.getBoundingClientRect(), m = 12, shift = 0;
    if (r.right > window.innerWidth - m) shift = (window.innerWidth - m) - r.right;
    if (r.left + shift < m) shift = m - r.left;
    p.style.setProperty('--shift', shift + 'px');
  }
  tips.forEach(function (t) {
    var b = $('.tip-btn', t), p = $('.tip-pop', t), timer;
    p.id = 'mærke-' + Math.random().toString(36).slice(2, 8);
    b.setAttribute('aria-controls', p.id);
    p.setAttribute('role', 'note');
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (b.getAttribute('aria-expanded') === 'true') closeTip(t); else openTip(t);
    });
    if (finePointer) {
      t.addEventListener('mouseenter', function () { clearTimeout(timer); openTip(t); });
      t.addEventListener('mouseleave', function () { timer = setTimeout(function () { closeTip(t); }, 220); });
    }
  });
  document.addEventListener('click', function (e) {
    tips.forEach(function (t) { if (!t.contains(e.target)) closeTip(t); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') tips.forEach(closeTip);
  });

  // Kattene farver baggrunden – hold musen over, eller tryk (mobil)
  var cats = $$('.cat');
  if (cats.length) {
    var catSec = cats[0].closest('article');
    var catBase = { bg: catSec.dataset.bg, fg: catSec.dataset.fg };
    var activeCat = null;
    var restore = function () {
      if (activeCat) setSectionTheme(catSec, activeCat.dataset.bg, activeCat.dataset.fg);
      else setSectionTheme(catSec, catBase.bg, catBase.fg);
    };
    cats.forEach(function (cat) {
      cat.addEventListener('mouseenter', function () { setSectionTheme(catSec, cat.dataset.bg, cat.dataset.fg); });
      cat.addEventListener('mouseleave', restore);
      cat.addEventListener('click', function () {
        activeCat = activeCat === cat ? null : cat;
        cats.forEach(function (c) { c.classList.toggle('is-active', c === activeCat); });
        restore();
      });
    });
  }

  // BYG-TIL: rul gennem forsiden i browser-rammen
  $$('.browser-view').forEach(function (view) {
    var img = $('img', view);
    var start = function () {
      if (root.classList.contains('scrub-on')) return; // styres af scroll
      var dist = img.offsetHeight - view.clientHeight;
      if (dist <= 0) return;
      view.style.setProperty('--to', -dist + 'px');
      view.style.setProperty('--roll', (dist / 170).toFixed(1) + 's');
      view.classList.add('rolling');
    };
    var stop = function () { view.classList.remove('rolling'); };
    if (finePointer) {
      view.addEventListener('mouseenter', start);
      view.addEventListener('mouseleave', stop);
    }
    view.addEventListener('focus', start);
    view.addEventListener('blur', stop);
    view.addEventListener('click', function () { if (view.classList.contains('rolling')) stop(); else start(); });
  });

  /* ---------- Mobilmenu ---------- */
  var menuBtn = $('.menu-btn'), mobile = $('#mobilmenu');
  function closeMenu() {
    mobile.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.firstElementChild.textContent = 'Menu';
    document.body.style.overflow = '';
    root.classList.remove('menu-open');
  }
  menuBtn.addEventListener('click', function () {
    var open = mobile.hidden;
    mobile.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.firstElementChild.textContent = open ? 'Luk' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    root.classList.toggle('menu-open', open);
  });
  $$('a', mobile).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mobile.hidden) { closeMenu(); menuBtn.focus(); } });

  /* ---------- Kopiér mail ---------- */
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = function () { b.textContent = 'Kopieret ✓'; setTimeout(function () { b.textContent = 'Kopiér mail'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function () {});
    });
  });

  var windows = $$('[data-window]');
  var drifts = $$('[data-drift]');

  /* ---------- Projekt-preview der følger musen ---------- */
  var preview = $('.preview'), previewImg = preview && $('img', preview);
  var mx = window.innerWidth / 2, my = window.innerHeight / 2, px = mx, py = my, cx = mx, cy = my;
  if (finePointer && preview) {
    $$('.index-list a').forEach(function (a) {
      a.addEventListener('mouseenter', function () {
        previewImg.src = a.dataset.preview;
        preview.classList.add('on');
      });
      a.addEventListener('mouseleave', function () { preview.classList.remove('on'); });
    });
  }

  /* ---------- Custom cursor ---------- */
  var cursor = $('.cursor'), cursorLabel = cursor && $('.cursor-label', cursor);
  if (finePointer && !reduce) {
    root.classList.add('has-cursor');
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor]');
      if (t && t.dataset.cursor === 'Zoom') { cursor.classList.add('hide'); cursor.classList.remove('label'); return; }
      cursor.classList.remove('hide');
      if (t) { cursorLabel.textContent = t.dataset.cursor; cursor.classList.add('label'); }
      else cursor.classList.remove('label');
    });
    document.addEventListener('mouseleave', function () { cursor.classList.add('hide'); });
    document.addEventListener('mouseenter', function () { cursor.classList.remove('hide'); });
  }
  window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });

  /* ---------- Lup på portrættet ---------- */
  var lw = $('.loupe-wrap'), loupeTour = null, loupeHover = false;
  if (lw) {
    var limg = $('img', lw), loupe = $('.loupe', lw), Z = 2.6;
    var showLoupeAt = function (x, y) {
      var r = limg.getBoundingClientRect();
      var size = loupe.offsetWidth;
      loupe.style.backgroundImage = 'url("' + (limg.currentSrc || limg.src) + '")';
      loupe.style.backgroundSize = (r.width * Z) + 'px ' + (r.height * Z) + 'px';
      loupe.style.backgroundPosition = (-(x * Z - size / 2)) + 'px ' + (-(y * Z - size / 2)) + 'px';
      loupe.style.left = (x - size / 2) + 'px';
      loupe.style.top = (y - size / 2) + 'px';
      loupe.classList.add('on');
    };
    var moveLoupe = function (e) {
      var r = limg.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { loupe.classList.remove('on'); return; }
      loupeHover = true;
      showLoupeAt(x, y);
    };
    lw.addEventListener('pointermove', moveLoupe);
    lw.addEventListener('pointerdown', moveLoupe);
    var leave = function () { loupeHover = false; loupe.classList.remove('on'); };
    lw.addEventListener('pointerleave', leave);
    lw.addEventListener('pointercancel', leave);
    // Rundtur i ansigtet, styret af scroll: hår → venstre øje → højre øje → tænder → skæg
    var tour = [[.52, .17], [.36, .415], [.635, .415], [.56, .6], [.66, .74]];
    loupeTour = function (p) {
      if (loupeHover) return;
      var r = limg.getBoundingClientRect();
      var f = p * (tour.length - 1), i = Math.min(tour.length - 2, Math.floor(f)), t = f - i;
      t = t * t * (3 - 2 * t); // blød overgang
      var a = tour[i], b = tour[i + 1];
      showLoupeAt((a[0] + (b[0] - a[0]) * t) * r.width, (a[1] + (b[1] - a[1]) * t) * r.height);
    };
  }

  /* ---------- Klik for stort billede ---------- */
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Billede i stor visning');
  lb.innerHTML = '<button type="button">Luk ✕</button><img alt=""><p></p>';
  document.body.appendChild(lb);
  var lbImg = $('img', lb), lbCap = $('p', lb), lbClose = $('button', lb), lbFrom = null;
  function openLb(img) {
    lbFrom = img;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
    lb.classList.add('on');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function closeLb() {
    if (!lb.classList.contains('on')) return;
    lb.classList.remove('on');
    document.body.style.overflow = '';
    if (lbFrom) lbFrom.focus();
  }
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
  $$('.p-panel img, .p-grid img').forEach(function (img) {
    img.classList.add('zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.dataset.cursor = 'Forstør';
    img.addEventListener('click', function () { openLb(img); });
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(img); } });
  });

  /* ---------- "Prøv selv" styres af scroll ----------
     Blokken bliver stående, mens man scroller, og skifter selv trin. */
  var scrubMq = window.matchMedia('(min-width: 900px)');
  var scrubOn = false;
  var scrubs = $$('.p-try').map(function (box) {
    var text = $('.p-try-text', box), stage = $('.p-try-stage', box);
    var inner = document.createElement('div');
    inner.className = 'p-try-inner';
    box.insertBefore(inner, text);
    inner.appendChild(text); inner.appendChild(stage);
    var barWrap = document.createElement('div');
    barWrap.className = 'p-scrub-bar';
    barWrap.setAttribute('aria-hidden', 'true');
    barWrap.innerHTML = '<span></span>';
    text.appendChild(barWrap);
    var kind = box._btns && box._btns.length ? 'tabs' : ($('.browser-view', box) ? 'browser' : 'none');
    // Farvepaletten og luppen styres kun med klik/mus – blokken låses ikke fast ved scroll
    if ($('.p-swatches', box)) kind = 'none';
    if (kind === 'none') box.classList.add('no-scrub');
    var steps = kind === 'tabs' ? box._btns.length : 3;
    box.style.setProperty('--steps', steps);
    var s = { box: box, kind: kind, steps: steps, bar: barWrap.firstChild, last: -1 };
    // klik på et trin = scroll hen til trinnet
    box._goStep = function (i) {
      if (!scrubOn || kind === 'none') return;
      var top = box.getBoundingClientRect().top + window.scrollY;
      var range = box.offsetHeight - window.innerHeight;
      s.last = i;
      window.scrollTo({ top: top + range * (i + 0.5) / steps, behavior: 'smooth' });
    };
    return s;
  });
  function layoutScrub() {
    scrubOn = scrubMq.matches && !reduce;
    root.classList.toggle('scrub-on', scrubOn);
    if (!scrubOn) $$('.browser-view img').forEach(function (img) { img.style.transform = ''; });
  }
  function updateScrub(vh) {
    if (!scrubOn) return;
    scrubs.forEach(function (s) {
      var r = s.box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = clamp(-r.top / (r.height - vh), 0, 1);
      s.bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      if (s.kind === 'tabs') {
        var i = Math.min(s.steps - 1, Math.floor(p * s.steps));
        if (i !== s.last) { s.last = i; s.box._select(s.box._btns[i]); }
      } else if (s.kind === 'browser') {
        var view = $('.browser-view', s.box), img = $('img', view);
        var dist = Math.max(0, img.offsetHeight - view.clientHeight);
        img.style.transform = 'translateY(' + (-p * dist).toFixed(1) + 'px)';
      } else if (s.kind === 'loupe' && loupeTour) {
        loupeTour(p);
      }
    });
  }
  layoutScrub();

  /* ---------- Scroll-drevne effekter ---------- */
  var bar = $('.progress span');
  var parallax = $$('[data-speed]');
  var pack = $('.pack'), packItems = pack ? $$('.pk', pack) : [];
  function updatePack() {
    if (!pack || reduce) return;
    var r = pack.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -200 || r.top > vh + 200) return;
    var off = (r.top + r.height / 2 - vh / 2);
    var dx = finePointer ? (mx - (r.left + r.width / 2)) / r.width : 0;
    var dy = finePointer ? (my - (r.top + r.height / 2)) / r.height : 0;
    packItems.forEach(function (el) {
      var d = +el.dataset.depth;
      el.style.translate = (-dx * d * 90).toFixed(1) + 'px ' + (-off * d * 0.6 - dy * d * 60).toFixed(1) + 'px';
    });
  }
  var wipes = $$('[data-wipe]');
  var hero = $('.hero');
  var heroLines = $$('.hero-line');
  var heroBody = $('.hero-body');

  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';

    pickSection();

    if (reduce) return;

    // Forsiden: BELINDA glider mod venstre, KRISTENSEN mod højre, og det hele toner blødt ud
    if (hero) {
      var yy = Math.min(y, vh * 1.3);
      var shift = yy * 0.35;
      if (heroLines[0]) heroLines[0].style.transform = 'translate3d(' + (-shift).toFixed(1) + 'px,0,0)';
      if (heroLines[1]) heroLines[1].style.transform = 'translate3d(' + shift.toFixed(1) + 'px,0,0)';
      if (heroBody) heroBody.style.transform = 'translate3d(0,' + (yy * 0.25).toFixed(1) + 'px,0)';
      hero.style.opacity = String(clamp(1 - yy / (vh * 0.85), 0, 1).toFixed(3));
    }

    // Parallax på billeder
    parallax.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var off = (r.top + r.height / 2 - vh / 2) * -(+img.dataset.speed);
      img.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0) scale(1.14)';
    });

    updatePack();
    updateScrub(vh);

    // Logo "tegnes" frem fra venstre
    wipes.forEach(function (w) {
      var r = w.getBoundingClientRect();
      var p = clamp((vh - r.top) / (vh * 0.22), 0, 1);
      w.style.setProperty('--wipe', p.toFixed(3));
    });

    // Bjergfotoet åbner sig fra et vindue til fuld bredde
    windows.forEach(function (w) {
      var r = w.getBoundingClientRect();
      var p = clamp((vh - r.top) / (vh * 0.85), 0, 1);
      w.style.setProperty('--p', (1 - Math.pow(1 - p, 2)).toFixed(3));
    });

    // Portrætterne driver i hver sin retning
    drifts.forEach(function (d) {
      var r = d.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      d.style.translate = '0 ' + ((r.top + r.height / 2 - vh / 2) * +d.dataset.drift).toFixed(1) + 'px';
    });
  }

  // Bløde bevægelser (cursor + preview)
  function loop() {
    cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
    px += (mx - px) * 0.1; py += (my - py) * 0.1;
    if (cursor && root.classList.contains('has-cursor')) cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    if (!reduce) updatePack();
    if (preview && preview.classList.contains('on')) preview.style.transform = 'translate3d(' + (px + 36) + 'px,' + (py - preview.offsetHeight / 2) + 'px,0)';
    requestAnimationFrame(loop);
  }
  if (finePointer) requestAnimationFrame(loop);

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  window.addEventListener('resize', function () { layoutScrub(); onScroll(); });
  window.addEventListener('load', onScroll);

  // Wipe og bjerg-vindue starter "lukket", når JS kører
  if (!reduce) {
    wipes.forEach(function (w) { w.style.setProperty('--wipe', '0'); });
    windows.forEach(function (w) { w.style.setProperty('--p', '0'); });
  }

  onScroll();

  /* ---------- Plejlig: blyanten tegner mindmappen ---------- */
  $$('[data-idea]').forEach(function (idea) {
    var anims = $$('.mm-anim', idea);
    var finish = function () { idea.classList.add('done'); };
    if (reduce || !('IntersectionObserver' in window) || !anims.length || typeof anims[0].beginElement !== 'function') { finish(); return; }
    var started = false;
    var ideaIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || started) return;
        started = true;
        ideaIo.disconnect();
        idea.classList.add('drawing');
        anims.forEach(function (a) { try { a.beginElement(); } catch (e) { finish(); } });
        setTimeout(finish, 2000);
      });
    }, { threshold: 0.4 });
    ideaIo.observe(idea);
  });

  /* ---------- Knap: animationer til/fra (huskes i browseren) ---------- */
  $$('.motion-toggle').forEach(function (b) {
    b.textContent = reduce ? 'Animationer: fra' : 'Animationer: til';
    b.setAttribute('aria-pressed', String(!reduce));
    b.addEventListener('click', function () {
      try { localStorage.setItem('animationer', reduce ? 'til' : 'fra'); } catch (e) {}
      location.reload();
    });
  });

  // Alt er sat op – sikkerhedsnettet i <head> skal ikke træde til
  root.classList.add('ready');
})();
