(function () {
  'use strict';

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

  var messageIndex = 0;
  var clickCount = 0;
  var maxClicks = 7;

  function setupIntro() {
    if (!intro || !introOpen) return;
    document.body.classList.add('intro-active');
    introOpen.addEventListener('click', function () {
      document.body.classList.add('intro-leaving');
      window.setTimeout(function () {
        document.body.classList.remove('intro-active');
        document.body.classList.remove('intro-leaving');
        document.body.classList.add('intro-done');
      }, 750);
    });
  }

  function setupMeter() {
    if (!meterFill) return;
    var radius = 98;
    var circumference = 2 * Math.PI * radius;
    meterFill.style.strokeDasharray = circumference.toFixed(2);
    meterFill.style.strokeDashoffset = circumference.toFixed(2);
    meterFill._circumference = circumference;
  }

  function updateMeter() {
    if (!meterFill || !meterFill._circumference) return;
    var progress = Math.min(clickCount / maxClicks, 1);
    var offset = meterFill._circumference * (1 - progress);
    meterFill.style.strokeDashoffset = offset.toFixed(2);
  }

  function showMessage(animate) {
    var message = messages[messageIndex];
    messageIndex = (messageIndex + 1) % messages.length;

    if (animate) {
      secretText.classList.remove('is-visible');
      if (secretKicker) secretKicker.classList.remove('is-visible');
      window.setTimeout(function () {
        secretText.textContent = message;
        secretText.classList.add('is-visible');
        if (secretKicker) secretKicker.classList.add('is-visible');
      }, 160);
    } else {
      secretText.textContent = message;
      secretText.classList.add('is-visible');
      if (secretKicker) secretKicker.classList.add('is-visible');
    }
  }

  function burstHearts() {
    if (!petalField) return;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    var count = 18;
    for (var i = 0; i < count; i++) {
      createPetal(i, count);
    }
  }

  function createPetal(i, count) {
    var el = document.createElement('span');
    el.className = 'petal';

    var size = 10 + Math.random() * 14;
    var left = 8 + Math.random() * 84;
    var duration = 3200 + Math.random() * 2600;
    var delay = (i / count) * 600 + Math.random() * 240;
    var drift = (Math.random() - 0.5) * 180;
    var spin = (Math.random() - 0.5) * 320;
    var hue = 346 + Math.random() * 16;
    var light = 68 + Math.random() * 10;
    var isHeart = Math.random() > 0.45;

    el.style.left = left + '%';
    el.style.width = size.toFixed(1) + 'px';
    el.style.height = (size * (isHeart ? 1 : 1.35)).toFixed(1) + 'px';
    el.style.animationDuration = duration.toFixed(0) + 'ms';
    el.style.animationDelay = delay.toFixed(0) + 'ms';
    el.style.setProperty('--drift', drift.toFixed(0) + 'px');
    el.style.setProperty('--spin', spin.toFixed(0) + 'deg');
    el.style.background = 'hsl(' + hue.toFixed(0) + ', 52%, ' + light.toFixed(0) + '%)';

    if (isHeart) {
      el.className = 'petal petal-heart';
      el.style.width = size.toFixed(1) + 'px';
      el.style.height = size.toFixed(1) + 'px';
    }

    petalField.appendChild(el);

    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, duration + delay + 300);
  }

  function handleHeartClick() {
    clickCount += 1;
    updateMeter();
    showMessage(true);
    burstHearts();

    heartButton.classList.remove('is-pulse');
    void heartButton.offsetWidth;
    heartButton.classList.add('is-pulse');
    heartButton.classList.add('is-active');
    heartButton.setAttribute('aria-pressed', 'true');
    heartButton.setAttribute('aria-label', 'Показать ещё одно послание');

    if (heartHint) heartHint.textContent = Math.min(clickCount, maxClicks) + ' / ' + maxClicks;

    if (clickCount === 1) {
      momentHint.textContent = 'ещё немного — и сердце наполнится';
    } else if (clickCount < maxClicks) {
      momentHint.textContent = 'ещё одно нажатие — ещё одно тёплое слово';
    } else {
      momentHint.textContent = 'сердце наполнено. как и моё — тобой.';
      heartButton.classList.add('is-full');
      if (heartHint) heartHint.textContent = '❤';
    }
  }

  function setupHeart() {
    if (!heartButton) return;
    setupMeter();
    // set initial state
    showMessage(false);
    momentHint.textContent = 'одно нажатие — одно тёплое слово';
    heartButton.classList.remove('is-active');
    heartButton.setAttribute('aria-pressed', 'false');
    heartButton.setAttribute('aria-label', 'Открыть послание');

    heartButton.addEventListener('click', handleHeartClick);
  }

  function setupFloatHearts() {
    if (!floatHearts) return;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    var items = [
      { left: '8%',  top: '18%', size: 18, delay: 0,   dur: 8  },
      { left: '88%', top: '22%', size: 14, delay: 1.2, dur: 9  },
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

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  setupIntro();
  setupHeart();
  setupFloatHearts();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupReveal);
  } else {
    setupReveal();
  }
})();
