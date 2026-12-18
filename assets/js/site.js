/* ProDox page behaviour. No dependencies.
   1. Strike through dates whose 23:59 AoE deadline has passed.
   2. Highlight the nav link for the section in view; show the back-to-top button after the hero.
      2b. Send "Stay in the loop" sign-ups to the mailing list (a Google Form).
   3. Reveal content on scroll: elements fade up as they enter the viewport, cards in a row one after another. */
(function () {
  'use strict';

  /* 1. Past deadlines */
  document.querySelectorAll('[data-deadline]').forEach(function (el) {
    if (Date.now() > Date.parse(el.dataset.deadline)) el.classList.add('past');
  });

  /* 2. Scrollspy + back-to-top */
  var links = {};
  document.querySelectorAll('.nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var toTop = document.getElementById('to-top');
  var nav = document.querySelector('.nav');
  var last = null;
  function onScroll() {
    var y = window.scrollY + 140, current = null;
    Object.keys(links).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec && sec.offsetTop <= y) current = id;
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'contact';
    Object.keys(links).forEach(function (id) { links[id].classList.toggle('active', id === current); });
    // On narrow screens the nav scrolls sideways: keep the active link in view.
    if (current !== last && current && nav && nav.scrollWidth > nav.clientWidth) {
      var a = links[current];
      nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
    }
    last = current;
    if (toTop) toTop.classList.toggle('show', window.scrollY > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2b. Mailing-list signup ("Stay in the loop").
     Posts the email to a Google Form (data-gform + data-gform-field on #signup); Google Forms
     doesn't allow reading the response cross-origin, so a sent request counts as success.
     Without a configured form, opens a pre-filled email to the organizers instead. */
  var signup = document.getElementById('signup');
  if (signup) {
    var email = signup.querySelector('input[type="email"]');
    var btn = signup.querySelector('button');
    var msg = document.getElementById('signup-msg');
    var say = function (text, isErr) { msg.textContent = text; msg.classList.toggle('err', !!isErr); };
    // The top-bar "Get updates" button scrolls here; put the cursor in the email box too.
    document.querySelectorAll('a[href="#updates"]').forEach(function (a) {
      a.addEventListener('click', function () { setTimeout(function () { email.focus({ preventScroll: true }); }, 50); });
    });
    signup.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        email.setAttribute('aria-invalid', 'true');
        say('Please enter a valid email address.', true);
        email.focus();
        return;
      }
      email.removeAttribute('aria-invalid');
      var action = signup.dataset.gform, field = signup.dataset.gformField;
      if (!action || !field) {
        location.href = 'mailto:' + signup.dataset.fallback +
          '?subject=' + encodeURIComponent('Subscribe: ProDox workshop updates') +
          '&body=' + encodeURIComponent('Please add ' + value + ' to the ProDox (CHI 2027) workshop mailing list.');
        say('Your email app should open with a short sign-up note. Just press send.');
        return;
      }
      var body = new FormData();
      body.append(field, value);
      btn.disabled = true;
      say('Signing you up…');
      fetch(action, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () { signup.reset(); say('Thanks! You’re on the list for ProDox updates.'); })
        .catch(function () { say('Something went wrong. Please try again, or email the organizers below.', true); })
        .then(function () { btn.disabled = false; });
    });
  }

  /* 3. Reveal on scroll */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return; // content simply stays visible

  // What fades in. Siblings that share a parent are staggered (cards in a grid appear one by one).
  var SELECTORS = [
    'main .sec-head > *',
    '.prose > p', '.cases', '.usil-note',
    '.quote-band blockquote',
    '.dates-card', '.aoe',
    '.themes > li',
    '.cfp-block', '.tracks-head', '.track', '.dilemma', '.facts', '.cfp-cta', '.reviewers',
    '.session', '#program .soon',
    '.outcomes > li',
    '.org',
    '.updates .wrap > *',
    '.contact > div', '.cite'
  ].join(',');

  var items = Array.prototype.slice.call(document.querySelectorAll(SELECTORS));
  document.documentElement.classList.add('reveal-on');
  items.forEach(function (el) {
    el.setAttribute('data-reveal', '');
    // stagger by position among revealed siblings
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return items.indexOf(c) !== -1; });
    var i = sibs.indexOf(el);
    el.style.transitionDelay = Math.min(i, 6) * 90 + 'ms';
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });

  // Jumping to a section via the nav: show everything above the target right away.
  window.addEventListener('hashchange', function () {
    var t = document.querySelector(location.hash);
    if (!t) return;
    items.forEach(function (el) {
      if (el.getBoundingClientRect().bottom < window.innerHeight) { el.classList.add('in'); io.unobserve(el); }
    });
  });
})();
