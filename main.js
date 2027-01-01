/* ============================================================
   Эля — interactions
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------------- Theme ---------------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');

  function isDark() {
    var forced = root.getAttribute('data-theme');
    if (forced === 'dark') return true;
    if (forced === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function syncThemeButton() {
    if (!themeToggle) return;
    var dark = isDark();
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    themeToggle.dataset.dark = String(dark);
  }

  if (themeToggle) {
    syncThemeButton();
    themeToggle.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('elya-theme', next); } catch (e) {}
      syncThemeButton();
    });
  }

  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      var saved = null;
      try { saved = localStorage.getItem('elya-theme'); } catch (e) {}
      if (saved !== 'dark' && saved !== 'light') syncThemeButton();
    });
  } catch (e) {}

  /* ---------------- Intro envelope ---------------- */
  var intro = document.getElementById('intro');
  var envelope = document.getElementById('envelope');
  var sealBtn = document.getElementById('sealBtn');
  var introSkip = document.getElementById('introSkip');
  var introHint = document.getElementById('introHint');
  var introFinished = false;

  function finishIntro() {
    if (introFinished) return;
    introFinished = true;
    document.body.style.overflow = '';
    if (intro) {
      intro.classList.add('is-done');
      window.setTimeout(function () {
        if (intro.parentNode) intro.setAttribute('hidden', '');
      }, 700);
    }
  }

  if (intro && sealBtn && envelope) {
    document.body.style.overflow = 'hidden';

    function openEnvelope() {
      if (envelope.classList.contains('is-open')) return;
      envelope.classList.add('is-open');
      if (introHint) introHint.textContent = 'письмо открывается…';
      window.setTimeout(finishIntro, reduceMotion ? 300 : 1850);
    }

    sealBtn.addEventListener('click', openEnvelope);
    envelope.addEventListener('click', function (event) {
      if (event.target.closest('.seal')) return;
      openEnvelope();
    });
    if (introSkip) introSkip.addEventListener('click', finishIntro);

    // Never trap the reader behind the intro.
    window.setTimeout(function () {
      if (!introFinished) finishIntro();
    }, 20000);
  }

  /* ---------------- Scroll: progress, header, to-top ---------------- */
  var progress = document.getElementById('scrollProgress');
  var header = document.getElementById('header');
  var toTop = document.getElementById('toTop');
  var ticking = false;

  function onScrollFrame() {
    var y = window.scrollY || window.pageYOffset;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

    if (progress) progress.style.transform = 'scaleX(' + ratio + ')';
    if (header) header.classList.toggle('is-scrolled', y > 20);
    if (toTop) toTop.classList.toggle('is-show', y > 640);

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScrollFrame);
      ticking = true;
    }
  }, { passive: true });

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  onScrollFrame();

  /* ---------------- Hero pointer parallax (CSS vars) ---------------- */
  var hero = document.querySelector('.hero');
  if (hero && finePointer && !reduceMotion) {
    hero.addEventListener('pointermove', function (event) {
      var rect = hero.getBoundingClientRect();
      var nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      var ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      hero.style.setProperty('--mx', nx.toFixed(3));
      hero.style.setProperty('--my', ny.toFixed(3));
    }, { passive: true });

    hero.addEventListener('pointerleave', function () {
      hero.style.setProperty('--mx', '0');
      hero.style.setProperty('--my', '0');
    });
  }

  /* ---------------- Active nav ---------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[data-nav]'));
  var navMap = {};
  navLinks.forEach(function (link) { navMap[link.getAttribute('data-nav')] = link; });

  if ('IntersectionObserver' in window && navLinks.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navLinks.forEach(function (l) { l.classList.remove('is-active'); });
          if (navMap[id]) navMap[id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-42% 0px -52% 0px' });

    ['letter', 'reasons', 'heart', 'question'].forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) navObserver.observe(sec);
    });
  }

  /* ---------------- Reveal on scroll ---------------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------- Heart messages ---------------- */
  var messages = [
    'Ты делаешь этот мир добрее — просто оставаясь собой.',
    'С тобой хочется быть настоящим.',
    'Твоя улыбка — мой любимый вид на свете.',
    'Ты — моё самое тёплое слово «домой».',
    'Рядом с тобой всё встаёт на свои места.',
    'Ты красивая. А внутри — ещё красивее.',
    'Тебя среди миллиона я выберу снова.',
    'Помни: ты очень-очень любима.'
  ];

  var heartBtn = document.getElementById('heartBtn');
  var heartMsg = document.getElementById('heartMsg');
  var dotsWrap = document.getElementById('messageDots');
  var heartCounter = document.getElementById('heartCounter');
  var dots = [];
  var msgIndex = -1;
  var typingTimer = null;

  if (dotsWrap) {
    messages.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Послание ' + (i + 1) + ' из ' + messages.length);
      dot.setAttribute('aria-selected', 'false');
      dot.addEventListener('click', function () { showMessage(i); });
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });
  }

  function setActiveDot(i) {
    dots.forEach(function (d, di) {
      var active = di === i;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function stopTyping(fullText) {
    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
    if (heartMsg && fullText != null) {
      heartMsg.textContent = fullText;
      heartMsg.classList.remove('is-typing');
    }
  }

  function showMessage(i) {
    if (!heartMsg) return;
    msgIndex = i;
    setActiveDot(i);
    if (heartCounter) {
      heartCounter.textContent = 'послание ' + (i + 1) + ' из ' + messages.length;
    }

    var text = messages[i];

    if (reduceMotion) {
      stopTyping(text);
      return;
    }

    stopTyping();
    heartMsg.textContent = '';
    heartMsg.classList.add('is-typing');
    var pos = 0;
    typingTimer = setInterval(function () {
      pos += 1;
      heartMsg.textContent = text.slice(0, pos);
      if (pos >= text.length) stopTyping(text);
    }, 30);
  }

  var HEART_SVG = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  var BURST_COLORS = ['#BE3A55', '#E0708A', '#F0829B', '#C2A05E', '#93263F'];

  function heartBurst() {
    if (!heartBtn || reduceMotion) return;
    var rect = heartBtn.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;

    for (var i = 0; i < 18; i++) {
      var el = document.createElement('span');
      var size = 13 + Math.random() * 21;
      el.className = 'burst-heart';
      el.innerHTML = HEART_SVG;
      el.style.position = 'fixed';
      el.style.left = cx + 'px';
      el.style.top = cy + 'px';
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      el.style.marginLeft = (-size / 2) + 'px';
      el.style.marginTop = (-size / 2) + 'px';
      el.style.zIndex = '150';
      el.style.pointerEvents = 'none';
      el.style.color = BURST_COLORS[i % BURST_COLORS.length];
      document.body.appendChild(el);

      var angle = Math.random() * Math.PI * 2;
      var dist = 85 + Math.random() * 140;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - 55;
      var rot = Math.random() * 260 - 130;

      var anim = el.animate([
        { transform: 'translate(0,0) scale(0.35) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px) scale(1) rotate(' + rot.toFixed(0) + 'deg)', opacity: 0 }
      ], { duration: 950 + Math.random() * 750, easing: 'cubic-bezier(0.2,0.8,0.2,1)' });

      anim.onfinish = function () { if (el.parentNode) el.parentNode.removeChild(el); };
    }
  }

  if (heartBtn) {
    heartBtn.addEventListener('click', function () {
      heartBtn.classList.remove('is-beat');
      void heartBtn.offsetWidth;
      heartBtn.classList.add('is-beat');

      if (typingTimer) {
        stopTyping(messages[msgIndex]);
        return;
      }
      var next = msgIndex < 0 ? 0 : (msgIndex + 1) % messages.length;
      showMessage(next);
      heartBurst();
    });
  }

  /* ---------------- Question: dodging "Нет" + celebration ---------------- */
  var stage = document.getElementById('qStage');
  var yesBtn = document.getElementById('yesBtn');
  var noBtn = document.getElementById('noBtn');
  var qNote = document.getElementById('qNote');
  var celebration = document.getElementById('celebration');
  var rain = document.getElementById('celebrationRain');
  var celClose = document.getElementById('celClose');

  var dodgeCount = 0;
  var converted = false;
  var noLabels = ['Нет', 'Точно нет?', 'Уверена?', 'А если подумать?', 'Последний шанс…', 'Ну пожалуйста…'];
  var dodgeNotes = [
    'кнопка «нет» немного стесняется',
    'кажется, она не хочет нажиматься',
    'попробуй ещё раз…',
    'она явно что-то чувствует',
    'ну всё, она сдаётся'
  ];

  function moveNoButton() {
    if (!stage || !noBtn || reduceMotion) return;

    var stageRect = stage.getBoundingClientRect();

    if (!noBtn.classList.contains('is-free')) {
      var r = noBtn.getBoundingClientRect();
      var startX = r.left - stageRect.left;
      var startY = r.top - stageRect.top;

      noBtn.classList.add('is-free');
      noBtn.style.transition = 'none';
      noBtn.style.transform = 'translate(' + startX.toFixed(1) + 'px,' + startY.toFixed(1) + 'px)';
      void noBtn.offsetWidth;
      noBtn.style.transition = '';
    }

    var bw = noBtn.offsetWidth;
    var bh = noBtn.offsetHeight;
    var maxX = Math.max(8, stageRect.width - bw - 8);
    var maxY = Math.max(8, stageRect.height - bh - 8);
    var x = 4 + Math.random() * Math.max(4, maxX - 4);
    var y = 4 + Math.random() * Math.max(4, maxY - 4);

    window.requestAnimationFrame(function () {
      noBtn.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)';
    });
  }

  function convertNoButton() {
    converted = true;
    if (noBtn) {
      noBtn.classList.remove('is-free');
      noBtn.style.transform = '';
      noBtn.classList.add('is-converted');
      noBtn.textContent = 'Ладно, да!';
    }
    if (yesBtn) yesBtn.style.setProperty('--grow', '1');
    if (qNote) qNote.textContent = 'так бы и сразу!';
  }

  function handleNo(event) {
    if (converted) {
      if (event) event.preventDefault();
      openCelebration();
      return;
    }
    if (event) event.preventDefault();

    dodgeCount += 1;

    if (reduceMotion) {
      if (qNote) qNote.textContent = 'Ничего, я всё равно тебя люблю.';
      return;
    }

    if (dodgeCount >= 6) {
      convertNoButton();
      return;
    }

    if (noBtn && noLabels[dodgeCount]) noBtn.textContent = noLabels[dodgeCount];
    if (qNote && dodgeNotes[dodgeCount - 1]) qNote.textContent = dodgeNotes[dodgeCount - 1];
    if (yesBtn) yesBtn.style.setProperty('--grow', String(1 + Math.min(dodgeCount, 5) * 0.07));

    moveNoButton();
  }

  if (noBtn) {
    noBtn.addEventListener('click', handleNo);
    noBtn.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'mouse' && !converted) handleNo(event);
    });
  }

  if (yesBtn) yesBtn.addEventListener('click', openCelebration);

  /* ---------------- Celebration ---------------- */
  var celColors = ['#BE3A55', '#E0708A', '#F0829B', '#C2A05E', '#93263F', '#F1D3D5'];

  function spawnRain() {
    if (!rain) return;
    rain.innerHTML = '';
    var count = reduceMotion ? 12 : 44;

    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      var size = 14 + Math.random() * 24;
      p.className = 'cel-particle';
      p.style.left = (Math.random() * 100).toFixed(2) + '%';
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.color = celColors[i % celColors.length];
      p.style.animationDuration = (3.2 + Math.random() * 3.4).toFixed(2) + 's';
      p.style.animationDelay = (Math.random() * 1.1).toFixed(2) + 's';
      p.style.setProperty('--rot', (Math.random() * 520 - 260).toFixed(0) + 'deg');
      p.innerHTML = i % 4 === 0
        ? '<svg viewBox="0 0 24 24"><path d="M12 2l1.9 6.6L20.5 10l-6.6 1.9L12 18.5l-1.9-6.6L3.5 10l6.6-1.4z"/></svg>'
        : HEART_SVG;
      rain.appendChild(p);
    }
  }

  var lastOverflow = '';

  function openCelebration() {
    if (!celebration) return;
    lastOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    celebration.hidden = false;
    void celebration.offsetWidth;
    celebration.classList.add('is-show');
    spawnRain();
    window.setTimeout(function () {
      if (celClose) {
        try { celClose.focus({ preventScroll: true }); } catch (e) { celClose.focus(); }
      }
    }, 500);
  }

  function closeCelebration() {
    if (!celebration) return;
    celebration.classList.remove('is-show');
    document.body.style.overflow = lastOverflow;
    window.setTimeout(function () {
      celebration.hidden = true;
      if (rain) rain.innerHTML = '';
      if (yesBtn) {
        try { yesBtn.focus({ preventScroll: true }); } catch (e) {}
      }
    }, 450);
  }

  if (celClose) celClose.addEventListener('click', closeCelebration);

  if (celebration) {
    celebration.addEventListener('click', function (event) {
      if (event.target === celebration) closeCelebration();
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && celebration && !celebration.hidden) closeCelebration();
  });
})();
