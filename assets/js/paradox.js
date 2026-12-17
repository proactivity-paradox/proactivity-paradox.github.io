/* ProDox hero visuals. No dependencies.
   1. #sky       — slow starfield behind the hero.
   2. #pdx       — the proactivity paradox as one everyday scenario (a calendar clash)
                   handled at four levels of AI initiative: abstain, defer, ask, act.
                   Each level shows what the agent says and what happens to you; the chart
                   shows help from the agent rising while your control over the decision falls.
                   Autoplays; clicking a level takes over for a while.
   3. #countdown — days/hours/minutes to the next deadline in Important Dates (submission, notification, registration). */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* ---------------- 1. Starfield ---------------- */
  var sky = document.getElementById('sky');
  var stars = [], skyDims = null;
  function seedStars(w, h) {
    var n = Math.round(clamp(w * h / 5200, 60, 320));
    stars = [];
    for (var i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() < 0.08 ? 1.1 + Math.random() * 1.1 : 0.3 + Math.random() * 0.8,
        ph: Math.random() * Math.PI * 2, sp: 0.4 + Math.random() * 1.2,
        vy: -(0.6 + Math.random() * 2.2)
      });
    }
  }
  function drawSky(t, dt) {
    if (!sky) return;
    var r = sky.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (sky.width !== w * DPR || sky.height !== h * DPR) { sky.width = w * DPR; sky.height = h * DPR; }
    var ctx = sky.getContext('2d');
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!skyDims || skyDims.w !== w || skyDims.h !== h) { skyDims = { w: w, h: h }; seedStars(w, h); }
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!reduce) { s.y += s.vy * dt; if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; } }
      var a = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
      ctx.fillStyle = 'rgba(255,255,255,' + (a * (s.r > 1 ? 0.95 : 0.7)).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      if (s.r > 1.5) {
        ctx.strokeStyle = 'rgba(255,255,255,' + (a * 0.25).toFixed(3) + ')';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(s.x - 6, s.y); ctx.lineTo(s.x + 6, s.y);
        ctx.moveTo(s.x, s.y - 6); ctx.lineTo(s.x, s.y + 6);
        ctx.stroke();
      }
    }
  }

  var heroVisible = true, running = false, last = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    drawSky(now / 1000, dt);
    if (reduce || !heroVisible || document.hidden) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function startSky() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  window.addEventListener('resize', function () { if (reduce) startSky(); });

  /* ---------------- 2. The paradox scenario ---------------- */
  var fig = document.getElementById('pdx');
  var pausePdx = null; // set below; called when the hero scrolls out of view
  var STEPS = [
    { verdict: 'Missed chance', cls: 'miss', ms: 4200,
      bubble: '<span class="silent">The agent notices the clash, and says nothing.</span>',
      outcome: 'You find out five minutes before the call.' },
    { verdict: 'Helpful', cls: 'help', ms: 4200,
      bubble: 'Heads up: your team sync and the new client call overlap on Tuesday at 3:00 pm.',
      outcome: 'You decide what to do about it.' },
    { verdict: 'Helpful', cls: 'help', ms: 4600,
      bubble: 'Want me to move the team sync to 4:00 pm and let everyone know?<span class="pdx-choices"><span>Yes, move it</span><span>No</span></span>',
      outcome: 'You approve with one tap.' },
    { verdict: 'Help, or overstep?', cls: 'over', ms: 6200,
      bubble: 'Done! I moved the team sync to 4:00 pm and emailed all 8 attendees.',
      outcome: 'Solved instantly. But 4:00 pm was your only focus block, and nobody asked you.' }
  ];
  // chart points (SVG units) for abstain, defer, ask, act
  var HELP = [[40, 158], [123, 128], [207, 82], [290, 32]];
  var CTRL = [[40, 28], [123, 36], [207, 74], [290, 150]];

  if (fig) {
    var bubble = document.getElementById('pdx-bubble');
    var outcome = document.getElementById('pdx-outcome');
    var verdict = document.getElementById('pdx-verdict');
    var tabs = Array.prototype.slice.call(fig.querySelectorAll('.pdx-steps [data-step]'));
    var guide = document.getElementById('pdx-guide');
    var dotH = document.getElementById('pdx-dot-help');
    var dotC = document.getElementById('pdx-dot-ctrl');
    var curveH = document.getElementById('pdx-help');
    var curveC = document.getElementById('pdx-ctrl');

    // smooth curves through the four points (Catmull-Rom → cubic Bézier)
    function smoothPath(p) {
      var d = 'M' + p[0][0] + ' ' + p[0][1];
      for (var i = 0; i < p.length - 1; i++) {
        var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
        var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
        var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2[0] + ' ' + p2[1];
      }
      return d;
    }
    [[curveH, HELP], [curveC, CTRL]].forEach(function (c) {
      if (!c[0]) return;
      c[0].setAttribute('d', smoothPath(c[1]));
      if (!reduce) { // draw the lines in when the page opens
        var len = c[0].getTotalLength();
        c[0].style.strokeDasharray = len;
        c[0].style.strokeDashoffset = len;
        c[0].getBoundingClientRect();
        c[0].style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.4,0,.2,1) .3s';
        c[0].style.strokeDashoffset = 0;
      }
    });

    var current = -1, timer = null, typing = null, resumeAt = 0, paused = false;

    function show(i, fromUser) {
      current = i;
      var s = STEPS[i];
      fig.setAttribute('data-step', i);
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var bar = t.querySelector('i');
        if (bar) { // progress bar on the active level while autoplaying
          bar.style.animation = 'none';
          bar.getBoundingClientRect();
          bar.style.animation = on && !fromUser && !reduce ? 'pdx-progress ' + s.ms + 'ms linear forwards' : 'none';
        }
      });
      verdict.textContent = s.verdict;
      verdict.className = 'verdict ' + s.cls;
      // markers on the chart
      var x = HELP[i][0];
      guide.style.transform = 'translate(' + x + 'px,0)';
      dotH.style.transform = 'translate(' + x + 'px,' + HELP[i][1] + 'px)';
      dotC.style.transform = 'translate(' + x + 'px,' + CTRL[i][1] + 'px)';
      // message: a short "typing" beat, then the bubble, then the outcome
      clearTimeout(typing);
      outcome.classList.remove('in');
      if (reduce) {
        bubble.innerHTML = s.bubble; bubble.className = 'pdx-bubble in'; outcome.textContent = s.outcome; outcome.classList.add('in');
        return;
      }
      bubble.className = 'pdx-bubble typing';
      bubble.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
      typing = setTimeout(function () {
        bubble.innerHTML = s.bubble;
        bubble.className = 'pdx-bubble in';
        outcome.textContent = s.outcome;
        typing = setTimeout(function () { outcome.classList.add('in'); }, 450);
      }, i === 0 ? 900 : 650);
    }

    function schedule() {
      clearTimeout(timer);
      if (reduce || paused) return;
      var wait = Math.max(STEPS[current].ms, resumeAt - Date.now());
      timer = setTimeout(function () {
        if (Date.now() < resumeAt) { schedule(); return; }
        show((current + 1) % STEPS.length);
        schedule();
      }, wait);
    }

    tabs.forEach(function (t, j) {
      t.addEventListener('click', function () {
        resumeAt = Date.now() + 15000; // the visitor is exploring: hold autoplay for a while
        show(j, true);
        schedule();
      });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!k) return;
        e.preventDefault();
        var n = (j + k + tabs.length) % tabs.length;
        tabs[n].focus(); tabs[n].click();
      });
    });

    // pause the story while the hero is off screen or the tab is hidden
    function setPaused(p) {
      if (p === paused) return;
      paused = p;
      if (p) clearTimeout(timer); else schedule();
    }
    pausePdx = setPaused;
    document.addEventListener('visibilitychange', function () { setPaused(document.hidden || !heroVisible); });

    show(reduce ? 3 : 0, reduce);
    schedule();
  }

  if ('IntersectionObserver' in window) {
    var hero = document.querySelector('.hero');
    if (hero) new IntersectionObserver(function (es) {
      heroVisible = es[0].isIntersecting;
      if (heroVisible) startSky();
      if (pausePdx) pausePdx(!heroVisible || document.hidden);
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) startSky(); });
  startSky();

  /* ---------------- 3. Countdown ---------------- */
  // Counts down to the next Important Dates deadline that hasn't passed, shown inside that card.
  var cd = document.getElementById('countdown');
  var next = Array.prototype.filter.call(document.querySelectorAll('.dates-top [data-deadline]'), function (el) {
    return Date.parse(el.dataset.deadline) > Date.now();
  })[0];
  if (cd && next) { next.appendChild(cd); next.classList.add('next'); }
  var deadline = next ? Date.parse(next.dataset.deadline) : 0;
  function tick() {
    if (!cd) return;
    var ms = deadline - Date.now();
    if (ms <= 0) { cd.innerHTML = ''; return; }
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    cd.innerHTML = '<div><b>' + d + '</b><small>days</small></div><div><b>' + String(h).padStart(2, '0') + '</b><small>hrs</small></div><div><b>' + String(m).padStart(2, '0') + '</b><small>mins</small></div>';
  }
  tick();
  setInterval(tick, 30000);
})();
