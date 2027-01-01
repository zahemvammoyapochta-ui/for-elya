/**
 * Small interactions for the "For Elya" page.
 * - Reveal sections on scroll
 * - Heart button reveals rotating messages and drops petals
 */
(function () {
  'use strict';

  var messages = [
    'Ты делаешь этот мир добрее.',
    'С тобой хочется быть настоящим.',
    'Твоя улыбка — мой любимый вид.',
    'Ты — моё самое тёплое «домой».',
    'Рядом с тобой всё становится на свои места.',
    'Ты прекрасна — именно такая, какая есть.'
  ];

  var heartButton = document.getElementById('heartButton');
  var secretText = document.getElementById('secretText');
  var momentHint = document.getElementById('momentHint');
  var petalField = document.getElementById('petalField');
  var messageIndex = 0;
  var hasOpened = false;

  function showMessage() {
    var message = messages[messageIndex];
    messageIndex = (messageIndex + 1) % messages.length;

    // Swap text with a soft fade
    secretText.classList.remove('is-visible');

    window.setTimeout(function () {
      secretText.textContent = message;
      secretText.classList.add('is-visible');
    }, 160);

    heartButton.classList.add('is-active');
    heartButton.setAttribute('aria-pressed', 'true');
    heartButton.setAttribute('aria-label', 'Показать ещё одно послание');

    if (!hasOpened) {
      momentHint.textContent = 'нажми ещё — там есть другие';
      hasOpened = true;
    } else if (messageIndex === 0) {
      momentHint.textContent = 'и это всё — про тебя';
    }

    releasePetals();
  }

  function releasePetals() {
    if (!petalField) return;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    var count = 14;
    for (var i = 0; i < count; i++) {
      createPetal(i, count);
    }
  }

  function createPetal(i, count) {
    var petal = document.createElement('span');
    petal.className = 'petal';

    var size = 10 + Math.random() * 10;
    var left = 10 + Math.random() * 80;
    var duration = 2800 + Math.random() * 2200;
    var delay = (i / count) * 600 + Math.random() * 250;
    var drift = (Math.random() - 0.5) * 140;
    var spin = (Math.random() - 0.5) * 260;
    var hueShift = Math.random() * 20 - 10;

    petal.style.left = left + '%';
    petal.style.width = size + 'px';
    petal.style.height = (size * 1.3) + 'px';
    petal.style.animationDuration = duration + 'ms';
    petal.style.animationDelay = delay + 'ms';
    petal.style.setProperty('--drift', drift.toFixed(0) + 'px');
    petal.style.setProperty('--spin', spin.toFixed(0) + 'deg');
    petal.style.background = 'hsl(' + (352 + hueShift).toFixed(0) + ', 48%, 68%)';

    petalField.appendChild(petal);

    window.setTimeout(function () {
      if (petal.parentNode) {
        petal.parentNode.removeChild(petal);
      }
    }, duration + delay + 200);
  }

  if (heartButton) {
    heartButton.addEventListener('click', showMessage);
  }

  // Gentle reveal on scroll
  function setupReveal() {
    var targets = [
      '.letter-inner',
      '.reasons-header',
      '.reason',
      '.moment-inner',
      '.closing-inner'
    ];

    var elements = [];
    targets.forEach(function (selector) {
      var nodes = document.querySelectorAll(selector);
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].classList.add('reveal');
        elements.push(nodes[i]);
      }
    });

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    elements.forEach(function (el, index) {
      // Small stagger for reason cards
      if (el.classList.contains('reason')) {
        var stagger = (index % 4) * 80;
        el.style.transitionDelay = stagger + 'ms';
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
