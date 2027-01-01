(function () {
  'use strict';

  var STORAGE_THEME = 'elya-theme';
  var STORAGE_SOUND = 'elya-sound';
  var STORAGE_HEART = 'elya-heart';

  var messages = [
    'Ты — очень особенная.',
    'Твоя улыбка умеет делать день светлее.',
    'С тобой спокойно, тепло и по-настоящему.',
    'В тебе есть нежность, которая вдохновляет.',
    'Ты — моё самое тёплое «домой».',
    'Рядом с тобой мир становится красивее.',
    'Ты прекрасна — именно такая, какая есть.'
  ];

  var heartButton = document.getElementById('heartButton');
  var secretText = document.getElementById('secretText');
  var secretKicker = document.querySelector('.secret-kicker');
  var momentHint = document.getElementById('momentHint');
  var heartHint = document.getElementById('heartHint');
  var petalField = document.getElementById('petalField');
  var meterFill = document.getElementById('meterFill');
  var intro = document.getElementById('intro');
  var introOpen = document.getElementById('introOpen');
  var floatHearts = document.getElementById('floatHearts');
  var scrollProgress = document.getElementById('scrollProgress');
  var toTop = document.getElementById('toTop');
  var toast = document.getElementById('toast');
  var themeToggle = document.getElementById('themeToggle');
  var soundToggle = document.getElementById('soundToggle');
  var shareTop = document.getElementById('shareTop');
  var shareBottom = document.getElementById('shareBottom');
  var replayHeart = document.getElementById('replayHeart');
  var heroVisual = document.querySelector('.hero-visual');
  var themeColor = document.getElementById('themeColor');

  var maxClicks = 7;
  var heartState = loadHeart();
  var soundEnabled = loadSound();
  var audioContext = null;
  var toastTimer = null;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {}
  }

  function loadSound() {
    return safeGet(STORAGE_SOUND) === 'on';
  }

  function loadHeart() {
    try {
      var raw = safeGet(STORAGE_HEART);
      if (!raw) return { count: 0, index: 0 };
      var parsed = JSON.parse(raw);
      var count = Math.max(0, Math.min(maxClicks, Number(parsed.count) || 0));
      var index = Math.max(0, Math.min(messages.length - 1, Number(parsed.index) || 0));
      return { count: count, index: index };
    } catch (e) {
      return { count: 0, index: 0 };
    }
  }

  function saveHeart() {
    safeSet(STORAGE_HEART, JSON.stringify(heartState));
  }

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function currentTheme() {
    var saved = safeGet(STORAGE_THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
    if (themeColor) {
      themeColor.setAttribute('content', theme === 'dark' ? '#181514' : '#F6F0E9');
    }
    if (persist) safeSet(STORAGE_THEME, theme);
  }

  function setupTheme() {
    applyTheme(currentTheme(), false);
    if (!themeToggle) return;
    themeToggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      showToast(next === 'dark' ? 'Включена тёмная тема' : 'Включена светлая тема');
    });
  }

  function ensureAudio() {
    if (!soundEnabled) return null;
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioContext) audioContext = new AudioCtor();
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }

  function playTone(frequency, start, duration, volume) {
    var ctx = audioContext;
    if (!ctx) return;
    var oscillator = ctx.createOscillator();
    var gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + start);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime + start);
    oscillator.stop(ctx.currentTime + start + duration + 0.05);
  }

  function playChime(kind) {
    if (!soundEnabled || reduceMotion) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    if (kind === 'full') {
      playTone(523.25, 0, 0.42, 0.055);
      playTone(659.25, 0.09, 0.42, 0.05);
      playTone(783.99, 0.18, 0.55, 0.045);
    } else {
      playTone(440, 0, 0.18, 0.035);
      playTone(587.33, 0.07, 0.24, 0.03);
    }
  }

  function setupSound() {
    if (!soundToggle) return;
    soundToggle.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    soundToggle.setAttribute('aria-label', soundEnabled ? 'Выключить звук' : 'Включить звук');
    soundToggle.addEventListener('click', function () {
      soundEnabled = !soundEnabled;
      safeSet(STORAGE_SOUND, soundEnabled ? 'on' : 'off');
      soundToggle.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
      soundToggle.setAttribute('aria-label', soundEnabled ? 'Выключить звук' : 'Включить звук');
      if (soundEnabled) {
        ensureAudio();
        playChime('tap');
        showToast('Звук включён');
      } else {
        showToast('Звук выключен');
      }
    });
  }

  function setupIntro() {
    if (!intro || !introOpen) return;
    if (reduceMotion) {
      intro.classList.add('intro-done');
      document.body.classList.add('intro-done');
      return;
    }
    document.body.classList.add('intro-active');
    introOpen.addEventListener('click', function () {
      ensureAudio();
      playChime('tap');
      document.body.classList.add('intro-leaving');
      window.setTimeout(function () {
        document.body.classList.remove('intro-active');
        document.body.classList.remove('intro-leaving');
        document.body.classList.add('intro-done');
        intro.classList.add('intro-done');
      }, 780);
    });
  }

  function setupMeter() {
    if (!meterFill) return;
    var radius = 98;
    var circumference = 2 * Math.PI * radius;
    meterFill.style.strokeDasharray = circumference.toFixed(2);
    meterFill._circumference = circumference;
    updateMeter(false);
  }

  function updateMeter(animated) {
    if (!meterFill || !meterFill._circumference) return;
    var progress = Math.min(heartState.count / maxClicks, 1);
    var offset = meterFill._circumference * (1 - progress);
    if (!animated) meterFill.style.transition = 'none';
    meterFill.style.strokeDashoffset = offset.toFixed(2);
    if (!animated) {
      void meterFill.getBoundingClientRect();
      meterFill.style.transition = '';
    }
  }

  function renderMessage(animate) {
    var message = messages[heartState.index];
    if (!secretText) return;

    if (animate) {
      secretText.classList.remove('is-visible');
      if (secretKicker) secretKicker.classList.remove('is-visible');
      window.setTimeout(function () {
        secretText.textContent = message;
        secretText.classList.add('is-visible');
        if (secretKicker) secretKicker.classList.add('is-visible');
      }, 150);
    } else {
      secretText.textContent = message;
      secretText.classList.add('is-visible');
      if (secretKicker) secretKicker.classList.add('is-visible');
    }
  }

  function updateHeartUI() {
    if (!heartButton) return;
    var completed = heartState.count >= maxClicks;
    updateMeter(true);

    if (heartHint) {
      heartHint.textContent = completed ? '❤' : Math.min(heartState.count, maxClicks) + ' / ' + maxClicks;
    }

    if (heartState.count > 0) {
      heartButton.classList.add('is-active');
      heartButton.setAttribute('aria-pressed', 'true');
      heartButton.setAttribute('aria-label', 'Показать ещё одно послание');
    }

    if (completed) {
      heartButton.classList.add('is-full');
      if (momentHint) momentHint.textContent = 'сердце наполнено. как и моё — тобой.';
    } else if (heartState.count > 1) {
      if (momentHint) momentHint.textContent = 'ещё одно нажатие — ещё одно тёплое слово';
    } else if (heartState.count === 1) {
      if (momentHint) momentHint.textContent = 'ещё немного — и сердце наполнится';
    } else {
      if (momentHint) momentHint.textContent = 'одно нажатие — одно тёплое слово';
    }
  }

  function createPetal() {
    if (!petalField || reduceMotion) return;
    var el = document.createElement('span');
    var size = 10 + Math.random() * 14;
    var left = 8 + Math.random() * 84;
    var duration = 3200 + Math.random() * 2600;
    var delay = Math.random() * 260;
    var drift = (Math.random() - 0.5) * 180;
    var spin = (Math.random() - 0.5) * 320;
    var hue = 346 + Math.random() * 16;
    var light = 68 + Math.random() * 10;
    var isHeart = Math.random() > 0.45;

    el.className = isHeart ? 'petal petal-heart' : 'petal';
    el.style.left = left + '%';
    el.style.animationDuration = duration.toFixed(0) + 'ms';
    el.style.animationDelay = delay.toFixed(0) + 'ms';
    el.style.setProperty('--drift', drift.toFixed(0) + 'px');
    el.style.setProperty('--spin', spin.toFixed(0) + 'deg');

    if (isHeart) {
      el.style.fontSize = size.toFixed(0) + 'px';
    } else {
      el.style.width = size.toFixed(1) + 'px';
      el.style.height = (size * 1.35).toFixed(1) + 'px';
      el.style.background = 'hsl(' + hue.toFixed(0) + ', 52%, ' + light.toFixed(0) + '%)';
    }

    petalField.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, duration + delay + 300);
  }

  function burstPetals(count) {
    if (reduceMotion) return;
    for (var i = 0; i < count; i++) createPetal();
  }

  function burstConfetti() {
    if (reduceMotion) return;
    var layer = document.createElement('div');
    layer.className = 'confetti-layer';
    document.body.appendChild(layer);

    var colors = ['#C86D79', '#E7A0AA', '#F0D2C8', '#A95460', '#E8CACA', '#D9B8A8'];
    var total = 84;

    for (var i = 0; i < total; i++) {
      var piece = document.createElement('span');
      piece.className = 'confetti-piece';
      var left = Math.random() * 100;
      var duration = 2600 + Math.random() * 2600;
      var delay = Math.random() * 500;
      var cx = (Math.random() - 0.5) * 260;
      var cr = (Math.random() * 720 - 360).toFixed(0) + 'deg';
      piece.style.left = left.toFixed(1) + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = duration.toFixed(0) + 'ms';
      piece.style.animationDelay = delay.toFixed(0) + 'ms';
      piece.style.setProperty('--cx', cx.toFixed(0) + 'px');
      piece.style.setProperty('--cr', cr);
      if (Math.random() > 0.55) {
        piece.style.width = '7px';
        piece.style.height = '7px';
        piece.style.borderRadius = '50%';
      }
      layer.appendChild(piece);
    }

    window.setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 6200);
  }

  function handleHeartClick() {
    var wasComplete = heartState.count >= maxClicks;
    heartState.count = Math.min(maxClicks, heartState.count + 1);
    heartState.index = (heartState.index + 1) % messages.length;
    saveHeart();

    renderMessage(true);
    updateHeartUI();
    burstPetals(18);
    playChime(heartState.count >= maxClicks && !wasComplete ? 'full' : 'tap');

    if (heartButton) {
      heartButton.classList.remove('is-pulse');
      void heartButton.offsetWidth;
      heartButton.classList.add('is-pulse');
    }

    if (heartState.count >= maxClicks && !wasComplete) {
      burstConfetti();
      showToast('Сердце наполнено тобой');
    }
  }

  function resetHeart() {
    heartState = { count: 0, index: 0 };
    saveHeart();
    if (heartButton) {
      heartButton.classList.remove('is-active', 'is-full', 'is-pulse');
      heartButton.setAttribute('aria-pressed', 'false');
      heartButton.setAttribute('aria-label', 'Открыть послание');
    }
    renderMessage(false);
    updateHeartUI();
    showToast('Начни сердце заново');
    var moment = document.getElementById('moment');
    if (moment) moment.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }

  function setupHeart() {
    if (!heartButton) return;
    setupMeter();
    renderMessage(false);
    updateHeartUI();
    heartButton.addEventListener('click', handleHeartClick);
    if (replayHeart) replayHeart.addEventListener('click', resetHeart);
  }

  function setupFloatHearts() {
    if (!floatHearts || reduceMotion) return;
    var items = [
      { left: '8%', top: '18%', size: 18, delay: 0, dur: 8 },
      { left: '88%', top: '22%', size: 14, delay: 1.2, dur: 9 },
      { left: '78%', top: '68%', size: 20, delay: 2.2, dur: 10 },
      { left: '12%', top: '72%', size: 14, delay: 0.8, dur: 8.5 },
      { left: '92%', top: '48%', size: 12, delay: 3.2, dur: 7.5 }
    ];

    items.forEach(function (it) {
      var span = document.createElement('span');
      span.className = 'float-heart';
      span.style.left = it.left;
      span.style.top = it.top;
      span.style.width = it.size + 'px';
      span.style.height = it.size + 'px';
      span.style.animationDelay = it.delay + 's';
      span.style.animationDuration = it.dur + 's';
      span.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7.5-4.65-7.5-9.9C4.5 7.43 7.05 5.25 9.75 5.25c1.35 0 2.33.6 3 1.43.67-.83 1.65-1.43 3-1.43 2.7 0 5.25 2.18 5.25 5.35 0 5.25-7.5 9.9-7.5 9.9Z"/></svg>';
      floatHearts.appendChild(span);
    });
  }

  function setupScrollUI() {
    var ticking = false;

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (scrollProgress) scrollProgress.style.width = (progress * 100).toFixed(2) + '%';
      if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 620);
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }

    update();
  }

  function setupShare() {
    var shareUrl = window.location.origin + window.location.pathname;
    var shareData = {
      title: 'Для Эли',
      text: 'Маленькая страница о большом чувстве — для Эли.',
      url: shareUrl
    };

    function fallbackCopy() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(function () {
          showToast('Ссылка скопирована');
        }).catch(function () {
          showToast('Ссылка: ' + shareUrl);
        });
      } else {
        showToast('Ссылка: ' + shareUrl);
      }
    }

    function share() {
      if (navigator.share) {
        navigator.share(shareData).catch(function () {});
      } else {
        fallbackCopy();
      }
    }

    if (shareTop) shareTop.addEventListener('click', share);
    if (shareBottom) shareBottom.addEventListener('click', share);
  }

  function setupParallax() {
    if (!heroVisual || reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;
    var frame = heroVisual.querySelector('.visual-frame');
    if (!frame) return;

    heroVisual.classList.add('is-pointer');

    heroVisual.addEventListener('pointermove', function (event) {
      var rect = heroVisual.getBoundingClientRect();
      var x = (event.clientX - rect.left) / rect.width - 0.5;
      var y = (event.clientY - rect.top) / rect.height - 0.5;
      frame.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      frame.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
      frame.style.setProperty('--tx', (x * 14).toFixed(1) + 'px');
      frame.style.setProperty('--ty', (y * 14).toFixed(1) + 'px');
    });

    heroVisual.addEventListener('pointerleave', function () {
      frame.style.setProperty('--ry', '0deg');
      frame.style.setProperty('--rx', '0deg');
      frame.style.setProperty('--tx', '0px');
      frame.style.setProperty('--ty', '0px');
    });
  }

  function setupReveal() {
    var selectors = [
      '.hero-inner',
      '.hero-visual',
      '.section-heading',
      '.letter-aside',
      '.letter-paper',
      '.reason',
      '.moment-stage',
      '.promise-card',
      '.closing-big',
      '.closing-line',
      '.closing-sign',
      '.closing-actions',
      '.closing-small'
    ];

    var elements = [];
    selectors.forEach(function (selector) {
      var nodes = document.querySelectorAll(selector);
      for (var i = 0; i < nodes.length; i++) {
        if (elements.indexOf(nodes[i]) === -1) {
          nodes[i].classList.add('reveal');
          elements.push(nodes[i]);
        }
      }
    });

    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach(function (el) {
      if (el.classList.contains('reason')) {
        var parent = el.parentNode;
        var siblings = parent ? parent.querySelectorAll('.reason') : [];
        var idx = Array.prototype.indexOf.call(siblings, el);
        if (idx > 0) el.style.transitionDelay = (idx * 90) + 'ms';
      }
      observer.observe(el);
    });
  }

  setupTheme();
  setupSound();
  setupIntro();
  setupHeart();
  setupFloatHearts();
  setupScrollUI();
  setupShare();
  setupParallax();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupReveal);
  } else {
    setupReveal();
  }
})();
