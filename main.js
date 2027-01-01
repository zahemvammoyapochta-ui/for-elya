/**
 * Small interactions for the "For Elya" page.
 */
(function () {
  'use strict';

  var messages = [
    'Ты — очень особенная.',
    'Ты делаешь этот мир добрее.',
    'С тобой хочется быть настоящим.',
    'Твоя улыбка — мой любимый вид.',
    'Ты — моё самое тёплое «домой».',
    'Рядом с тобой всё становится на свои места.',
    'Ты прекрасна — именно такая, какая есть.'
  ];

  var heartButton = document.getElementById('heartButton');
  var secretText = document.getElementById('secretText');
  var secretKicker = document.querySelector('.secret-kicker');
  var momentHint = document.getElementById('momentHint');
  var petalField = document.getElementById('petalField');
  var messageIndex = 0;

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

    heartButton.classList.add('is-active');
    heartButton.setAttribute('aria-pressed', 'true');
    heartButton.setAttribute('aria-label', 'Показать ещё одно послание');

    if (messageIndex === 1) {
      momentHint.textContent = 'нажми ещё — там есть другие слова';
    } else if (messageIndex === 0) {
      momentHint.textContent = 'и каждое из них — про тебя';
    } else {
      momentHint.textContent = 'ещё одно нажатие — ещё одна улыбка';
    }

    if (animate) releasePetals();
  }

  function releasePetals() {
    if (!petalField) return;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    var count = 16;
    for (var i = 0; i < count; i++) {
      createPetal(i, count);
    }
  }

  function createPetal(i, count) {
    var petal = document.createElement('span');
    petal.className = 'petal';

    var size = 10 + Math.random() * 12;
    var left = 8 + Math.random() * 84;
    var duration = 3200 + Math.random() * 2600;
    var delay = (i / count) * 700 + Math.random() * 260;
    var drift = (Math.random() - 0.5) * 160;
    var spin = (Math.random() - 0.5) * 300;
    var hue = 346 + Math.random() * 16;
    var light = 68 + Math.random() * 10;

    petal.style.left = left + '%';
    petal.style.width = size.toFixed(1) + 'px';
    petal.style.height = (size * 1.35).toFixed(1) + 'px';
    petal.style.animationDuration = duration.toFixed(0) + 'ms';
    petal.style.animationDelay = delay.toFixed(0) + 'ms';
    petal.style.setProperty('--drift', drift.toFixed(0) + 'px');
    petal.style.setProperty('--spin', spin.toFixed(0) + 'deg');
    petal.style.background = 'hsl(' + hue.toFixed(0) + ', 52%, ' + light.toFixed(0) + '%)';

    petalField.appendChild(petal);

    window.setTimeout(function () {
      if (petal.parentNode) petal.parentNode.removeChild(petal);
    }, duration + delay + 300);
  }

  if (heartButton) {
    heartButton.addEventListener('click', function () { showMessage(true); });
    // show first message as initial state
    showMessage(false);
    // reset hint to initial invitation while keeping message visible
    momentHint.textContent = 'одно нажатие — одна причина улыбнуться';
    heartButton.classList.remove('is-active');
    heartButton.setAttribute('aria-pressed', 'false');
    heartButton.setAttribute('aria-label', 'Открыть послание');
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
      '.closing-big',
      '.closing-line',
      '.closing-sign'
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupReveal);
  } else {
    setupReveal();
  }
})();
