/* Youth app: router + screens
   ---------------------------
   Each screen is a function that returns HTML and (optionally) wires up
   events afterward. URLs look like  index.html#/skills/grounding  so the app
   works on any static host (GitHub Pages, Netlify...) with no server setup. */
(function (TRY) {
  'use strict';
  var esc = TRY.esc, icon = TRY.icon, R = TRY.render;
  var main, cleanups = [];

  function onCleanup(fn) { cleanups.push(fn); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function go(hash) { location.hash = hash; }

  var CONCERN = /(kill myself|suicid|end my life|want to die|don'?t want to (be alive|live)|hurt myself|self[- ]?harm|cut myself|cutting myself)/i;

  /* ---------- small shared UI ---------- */
  function zoneSwatchIcon(z) {
    return { high: 'help-now', rz: 'checkin', low: 'grounding', unsure: 'sparkle' }[z] || 'sparkle';
  }
  function zoneChoices(selected, compact) {
    return '<div class="zone-choices">' + ['high', 'rz', 'low', 'unsure'].map(function (z) {
      var Z = TRY.ZONES[z];
      return '<button type="button" class="zone-choice ' + z + '" data-zone="' + z + '" aria-pressed="' + (selected === z) + '">' +
        '<div class="swatch">' + icon(zoneSwatchIcon(z), 22) + '</div><div><b>' + esc(Z.name) + '</b>' +
        (compact ? '' : '<span>' + esc(Z.feel) + '</span>') + '</div><span class="tick">' + icon('checkin', 22) + '</span></button>';
    }).join('') + '</div>';
  }
  function skillTile(s, href) {
    return '<a class="card link" href="' + (href || '#/skills/' + s.id) + '"><div class="skill-tile"><div class="skill-icon">' + icon(s.id, 24) + '</div><div><h3>' + esc(s.name) + '</h3><p>' + esc(s.tag) + '</p></div></div></a>';
  }
  function privacyNote(text) {
    return '<div class="privacy-note">' + icon('lock', 18) + '<div>' + (text || 'Private to you. This is saved only on this device. T.R.Y. staff can’t see it.') + '</div></div>';
  }
  function backLink(href, label) {
    return '<a class="btn ghost small" href="' + href + '" style="margin-left:-10px;margin-bottom:8px">' + icon('back', 16) + ' ' + esc(label || 'Back') + '</a>';
  }

  function modal(html, opts) {
    var wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' + html + '</div>';
    document.body.appendChild(wrap);
    var prev = document.activeElement;
    function close() { wrap.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('[data-close]')) close();
    });
    var first = wrap.querySelector('button, a, input, textarea');
    if (first) first.focus();
    wrap.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $all('button, a[href], input, textarea', wrap);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    if (opts && opts.onOpen) opts.onOpen(wrap, close);
    return close;
  }
  TRY.confirmBox = function (title, text, okLabel, onOk) {
    modal('<div class="modal-head"><h2 id="modal-title">' + esc(title) + '</h2></div><p class="muted">' + esc(text) + '</p>' +
      '<div class="row" style="justify-content:flex-end"><button class="btn secondary" data-close>Cancel</button><button class="btn danger" data-ok>' + esc(okLabel) + '</button></div>', {
      onOpen: function (w, close) { w.querySelector('[data-ok]').addEventListener('click', function () { close(); onOk(); }); }
    });
  };

  function supportModal() {
    modal('<div class="modal-head"><h2 id="modal-title">You don’t have to carry this alone</h2><button class="icon-btn" data-close aria-label="Close">' + icon('close', 18) + '</button></div>' +
      '<p>It sounds like things might be really heavy right now. Talking to someone can help, and you can reach someone right now.</p>' +
      supportLinks() +
      '<p class="small muted" style="margin-top:14px">If you’re in immediate danger, call 911. This app can’t see what you write or contact anyone for you.</p>' +
      '<div class="row" style="justify-content:flex-end"><a class="btn secondary" href="#/support" data-close>More support options</a></div>');
  }
  function supportLinks() {
    return '<div class="stack">' +
      '<a class="support-big" href="tel:988"><div class="ic">' + icon('phone', 22) + '</div><div><b>Call or text 988</b><span>988 Suicide &amp; Crisis Lifeline: free, confidential, 24/7 (US)</span></div></a>' +
      '<a class="support-big" href="sms:741741?&body=HOME"><div class="ic">' + icon('message', 22) + '</div><div><b>Text HOME to 741741</b><span>Crisis Text Line: text with a trained counselor, 24/7 (US)</span></div></a>' +
      '</div>';
  }

  /* ---------- screens ---------- */

  function viewHome() {
    var prof = TRY.private.profile();
    var last = TRY.private.checkins()[0];
    var theme = TRY.content.currentTheme();
    var events = TRY.content.upcomingEvents().slice(0, 2);
    var news = TRY.content.published('announcement').slice(0, 1);
    var hour = new Date().getHours();
    var hello = hour < 5 ? 'Hey, night owl' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    var name = prof.nickname ? ', ' + esc(prof.nickname) : ', Champion of Change';

    var bands = [
      ['high', 'High Zone', 'Wired, edgy, racing'],
      ['rz', 'Resilient Zone', 'Okay, steady, I can handle it'],
      ['low', 'Low Zone', 'Heavy, numb, shut down']
    ];
    var hero = '<section class="hero" aria-labelledby="hero-title">' +
      '<div class="hero-copy"><div class="motto">Awareness. Regulation. Resilience.</div>' +
      '<h1 id="hero-title">' + hello + name + '.</h1>' +
      '<p>Your body is always telling you something. Notice it, find your balance, and bounce back.</p>' +
      '<p class="pick-hint" aria-hidden="true">Where are you right now? Tap a zone to check in.</p>' +
      '<div class="row" style="margin-top:16px"><a class="btn ghost" href="#/learn">How the zones work</a></div></div>' +
      '<div class="wave-pick" role="group" aria-label="Where are you right now? Pick a zone to start a check-in">' +
      bands.map(function (b) {
        return '<button class="zone-band ' + b[0] + '" data-start="' + b[0] + '"><div><b>' + b[1] + '</b><span>' + b[2] + '</span></div><span class="go" aria-hidden="true">' + icon('arrow', 18) + '</span></button>';
      }).join('') +
      '<svg viewBox="0 0 600 330" preserveAspectRatio="none" aria-hidden="true"><path id="hero-wave" d="" fill="none" stroke="#1f1c4d" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".35"/></svg>' +
      '</div></section>';

    var welcome = prof.welcomed ? '' :
      '<form class="card section" id="welcome" style="margin-top:20px">' +
      '<h2>This space is yours</h2>' +
      '<div class="field" style="max-width:420px"><label for="nick">What should we call you? <span class="muted">(optional)</span></label><input type="text" id="nick" maxlength="24" autocomplete="off" placeholder="A nickname is fine"></div>' +
      privacyNote('No account and no email. Your check-ins and notes stay on this device.') +
      '<div class="row" style="margin-top:14px"><button class="btn" type="submit">Save</button><button class="btn ghost" type="button" data-action="skip-welcome">Skip</button></div></form>';

    var lastLine = last ?
      '<a href="#/me/history"><span class="skill-icon" style="background:var(--' + last.zone + '-soft);color:var(--' + (last.zone === 'unsure' ? 'unsure' : last.zone) + ')">' + icon('checkin', 22) + '</span><div><b>Last check-in: ' + esc(TRY.ZONES[last.zone].name) + '</b><span>' + esc(TRY.timeAgo(last.at)) + '. See your history</span></div></a>' :
      '<a href="#/checkin"><span class="skill-icon">' + icon('checkin', 22) + '</span><div><b>Not sure which zone?</b><span>Take the 1-minute check-in</span></div></a>';

    return hero + welcome +
      '<div class="quick">' + lastLine +
      '<a href="#/practice/help-now"><span class="skill-icon" style="background:var(--high-soft);color:var(--high)">' + icon('help-now', 22) + '</span><div><b>Help Now!</b><span>Quick ways back when it’s too much</span></div></a>' +
      '<a href="#/me/reflect"><span class="skill-icon" style="background:var(--rz-soft);color:var(--rz)">' + icon('writing', 22) + '</span><div><b>Reflect</b><span>A private place to write</span></div></a>' +
      '</div>' +
      (theme ? '<div class="section">' + R.themeCard(theme) + '</div>' : '') +
      '<div class="section"><div class="section-head"><h2>Your six skills</h2><a href="#/skills">Practice</a></div>' +
      '<div class="grid grid-3">' + TRY.SKILLS.map(function (s) { return skillTile(s); }).join('') + '</div></div>' +
      '<div class="grid grid-2 section">' +
      '<div><div class="section-head"><h2>Coming up</h2><a href="#/community/events">All events</a></div>' +
      (events.length ? '<div class="stack">' + events.map(R.eventCard).join('') + '</div>' : '<div class="empty">No upcoming events yet.</div>') + '</div>' +
      '<div><div class="section-head"><h2>News</h2><a href="#/community/news">All news</a></div>' +
      (news.length ? news.map(R.announcement).join('') : '<div class="empty">No announcements yet.</div>') + '</div>' +
      '</div>' +
      '<section class="champion-band section"><div><h2>Be a Champion of Change</h2><p>T.R.Y. calls young people Champions of Change. Lead, create, and help others build resilience with LIFT Youth Health Ambassadors and other T.R.Y. programs.</p></div>' +
      '<div class="row"><a class="btn" href="#/community/involved">Ways to get involved</a></div></section>' +
      '<div class="motto-row">' +
      '<div><b>Awareness</b><span>Notice what’s happening inside your body.</span></div>' +
      '<div><b>Regulation</b><span>Use skills to find your balance again.</span></div>' +
      '<div><b>Resilience</b><span>Grow your ability to bounce back.</span></div></div>';
  }
  viewHome.after = function () {
    $all('[data-start]').forEach(function (b) {
      b.addEventListener('click', function () { go('#/checkin/' + b.dataset.start); });
    });
    var f = $('#welcome');
    function finish(nick) {
      var p = TRY.private.profile();
      p.nickname = (nick || '').trim().slice(0, 24);
      p.welcomed = true;
      TRY.private.saveProfile(p);
      route();
      TRY.toast(p.nickname ? 'Nice to meet you, ' + p.nickname + '!' : 'Welcome!');
    }
    if (f) {
      f.addEventListener('submit', function (e) { e.preventDefault(); finish($('#nick').value); });
      $('[data-action="skip-welcome"]').addEventListener('click', function () { finish(''); });
    }
    // the signature wave, drifting slowly through the Resilient Zone
    var path = $('#hero-wave'), phase = 0, raf;
    if (!path) return;
    function draw() {
      var d = '';
      for (var x = 0; x <= 600; x += 10) {
        var y = 170 + 30 * Math.sin(x / 70 + phase) + 8 * Math.sin(x / 23 + phase * 1.7);
        d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      path.setAttribute('d', d);
    }
    function loop() { phase += 0.012; draw(); raf = requestAnimationFrame(loop); }
    if (TRY.prefersReducedMotion()) draw(); else loop();
    onCleanup(function () { cancelAnimationFrame(raf); });
  };

  /* ---------- Learn ---------- */
  function viewLearn() {
    var myths = [
      ['Feeling stressed means something is wrong with me.', 'Stress reactions are your nervous system doing its job: trying to protect you. It’s biology, not weakness.'],
      ['Strong people don’t get knocked out of their zone.', 'Everyone gets bumped out. Resilience is about noticing it and finding your way back.'],
      ['I have to talk about what happened to feel better.', 'The CRM skills focus on what you notice in your body right now. You don’t have to share your story to use them.'],
      ['These skills only work if you do them perfectly.', 'There’s no perfect. Even noticing one neutral sensation for a few seconds counts.']
    ];
    return '<div class="eyebrow">Learn</div><h1>Your nervous system, explained</h1>' +
      '<p class="prose" style="max-width:62ch">Before you think, your body reacts. Learning to read those reactions is the first step to handling stress, and it’s a skill anyone can build.</p>' +

      '<section class="section card"><div class="eyebrow">Part 1: Awareness</div><h2>Your body is always talking</h2>' +
      '<p class="prose">Your heartbeat, breathing, muscles, and stomach constantly send signals. Noticing them is called <strong>tracking</strong>. Some sensations feel unpleasant (tight, shaky, heavy), some feel pleasant (warm, loose, steady), and some feel neutral. Learning their language helps you know what you need.</p>' +
      '<p class="label">Tap the system that’s running right now:</p>' +
      '<div class="gas-brake"><button class="gb gas" data-gb="gas" aria-pressed="false"><b>The gas pedal</b><span>Speeds you up to deal with danger.</span></button>' +
      '<button class="gb brake" data-gb="brake" aria-pressed="false"><b>The brakes</b><span>Slows you down to rest and recover.</span></button></div>' +
      '<p class="small" id="gb-out" style="margin:12px 0 0" aria-live="polite"></p></section>' +

      '<section class="section card"><div class="eyebrow">Part 2: The three zones</div><h2>Where are you on the wave?</h2>' +
      '<p class="prose">In the Community Resiliency Model, your <strong>Resilient Zone</strong> is the range where you can handle life’s ups and downs. Stress can bump you <strong>high</strong> (wired, edgy) or <strong>low</strong> (numb, heavy). Move the slider to explore.</p>' +
      '<div class="zone-explorer"><div><div class="wave-box"><svg id="wave" viewBox="0 0 600 260" preserveAspectRatio="none" role="img" aria-label="A wave moving between the High, Resilient, and Low zones">' +
      '<rect x="0" y="0" width="600" height="80" fill="var(--high-soft)"/><rect x="0" y="80" width="600" height="100" fill="var(--rz-soft)"/><rect x="0" y="180" width="600" height="80" fill="var(--low-soft)"/>' +
      '<path id="wave-path" d="" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/></svg><span class="band-label" style="top:6%">High Zone</span><span class="band-label" style="top:36%">Resilient Zone</span><span class="band-label" style="top:74%">Low Zone</span></div>' +
      '<label class="sr-only" for="activation">Activation level</label><input id="activation" class="range" type="range" min="0" max="100" value="50">' +
      '<div class="range-labels"><span>Shut down</span><span>Steady</span><span>Wired</span></div></div>' +
      '<div id="zone-info" aria-live="polite"></div></div></section>' +

      '<section class="section card"><div class="eyebrow">Part 3: Getting bumped out</div><h2>What pushes us out of our zone?</h2>' +
      '<p class="prose">Stressful things, like a fight with a friend, a bad grade, scary news, or not enough sleep, can bump you out. Sometimes it’s a reminder of something hard from before. When stress is <em>too much, too fast, or for too long</em>, you can get <strong>stuck</strong> on high or low.</p>' +
      '<p class="prose" style="margin:0">The good news: your nervous system can learn its way back. That’s what the six skills are for. The more you practice, the wider your Resilient Zone can grow.</p></section>' +

      '<section class="section"><div class="section-head"><h2>Myth or fact? Tap to flip</h2></div><div class="grid grid-2">' +
      myths.map(function (m, i) {
        return '<button class="flip" aria-pressed="false" data-flip="' + i + '"><div class="flip-inner"><div class="flip-face"><div class="tag">Myth</div><b>' + esc(m[0]) + '</b><span class="tiny muted" style="margin-top:8px">Tap to see the truth</span></div><div class="flip-face back"><div class="tag">Actually…</div>' + esc(m[1]) + '</div></div></button>';
      }).join('') + '</div></section>' +

      '<section class="section"><div class="section-head"><h2>Part 4: The six skills</h2><a href="#/skills">Practice</a></div>' +
      '<div class="grid grid-3">' + TRY.SKILLS.map(function (s) { return skillTile(s); }).join('') + '</div></section>' +
      '<p class="tiny muted section">These skills are adapted from the Community Resiliency Model (CRM)®, developed by the Trauma Resource Institute.</p>';
  }
  viewLearn.after = function () {
    var gbText = {
      gas: '<strong>Gas pedal (sympathetic nervous system):</strong> heart beats faster, breathing quickens, muscles get ready to act. Great for a race or an emergency. If it stays on too long, you can get stuck in the High Zone.',
      brake: '<strong>Brakes (parasympathetic nervous system):</strong> heart slows, digestion turns on, body rests and repairs. When the brakes slam too hard, you can feel numb or shut down: the Low Zone.'
    };
    $all('[data-gb]').forEach(function (b) {
      b.addEventListener('click', function () {
        $all('[data-gb]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        $('#gb-out').innerHTML = gbText[b.dataset.gb];
      });
    });
    $all('[data-flip]').forEach(function (b) {
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
    });

    var slider = $('#activation'), path = $('#wave-path'), info = $('#zone-info');
    var phase = 0, raf, lastZone = null;
    function zoneFor(v) { return v > 72 ? 'high' : v < 28 ? 'low' : 'rz'; }
    function draw() {
      var v = +slider.value;
      var base = 230 - v * 2;
      var amp = 18 + Math.abs(v - 50) * 0.25;
      var d = '';
      for (var x = 0; x <= 600; x += 8) {
        var y = base + amp * Math.sin(x / 42 + phase);
        y = Math.max(8, Math.min(252, y));
        d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      path.setAttribute('d', d);
      var z = zoneFor(v);
      if (z !== lastZone) {
        lastZone = z;
        var Z = TRY.ZONES[z];
        info.innerHTML = '<span class="pill ' + z + '"><span class="dot ' + z + '"></span>' + esc(Z.name) + '</span>' +
          '<h3 style="margin-top:10px">' + esc(Z.feel) + '</h3><p class="small muted" style="margin-bottom:6px">What it can look like:</p><ul class="prose small" style="padding-left:1.1em;margin:0 0 10px">' +
          Z.signs.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
          '<p class="small" style="margin:0">Skills that can help: ' + Z.skills.map(function (id) { var s = TRY.skill(id); return '<a href="#/skills/' + id + '">' + esc(s.name) + '</a>'; }).join(', ') + '</p>';
      }
    }
    function loop() { phase += 0.035; draw(); raf = requestAnimationFrame(loop); }
    slider.addEventListener('input', draw);
    if (TRY.prefersReducedMotion()) draw(); else loop();
    onCleanup(function () { cancelAnimationFrame(raf); });
  };

  /* ---------- Skills ---------- */
  function viewSkills() {
    return '<div class="eyebrow">Practice</div><h1>Six skills for your nervous system</h1>' +
      '<p class="prose" style="max-width:60ch">Each skill takes a minute or two. Practice them when you’re calm so they’re easier to use when you’re not.</p>' +
      '<div class="card flat row" style="margin-bottom:18px"><div style="flex:1;min-width:200px"><b>Not sure which one to try?</b><div class="small muted">A quick check-in will suggest skills that fit how you feel.</div></div><a class="btn small" href="#/checkin">Check in</a></div>' +
      '<div class="grid grid-2">' + TRY.SKILLS.map(function (s) {
        return '<div class="card"><div class="skill-tile"><div class="skill-icon">' + icon(s.id, 24) + '</div><div><h3>' + esc(s.name) + '</h3><p>' + esc(s.tag) + '</p></div></div>' +
          '<p class="small" style="margin:12px 0">' + esc(s.what) + '</p>' +
          '<div class="row"><a class="btn small" href="#/practice/' + s.id + '">Practice</a><a class="btn small ghost" href="#/skills/' + s.id + '">Learn more</a></div></div>';
      }).join('') + '</div>';
  }

  function viewSkill(id) {
    var s = TRY.skill(id);
    if (!s) return notFound();
    var count = TRY.private.practiceLog().filter(function (p) { return p.skill === id; }).length;
    var extra = '';
    if (s.words) extra = '<div class="card flat section"><h3>Sensation words</h3><p class="small muted">Having words for sensations makes them easier to notice.</p><div class="chips">' + s.words.map(function (w) { return '<span class="chip static">' + esc(w) + '</span>'; }).join('') + '</div></div>';
    if (s.strategies) extra = '<div class="card flat section"><h3>Help Now! strategies</h3><ul class="prose">' + s.strategies.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    var steps = s.steps.length ? '<div class="card flat section"><h3>How it goes</h3><ol class="prose" style="padding-left:1.2em;margin:0">' + s.steps.map(function (st) { return '<li>' + esc(st.t) + '</li>'; }).join('') + '</ol></div>' : '';
    return backLink('#/skills', 'All skills') +
      '<div class="row" style="margin-bottom:10px"><div class="skill-icon lg">' + icon(s.id, 32) + '</div><div><div class="eyebrow" style="margin:0">CRM skill</div><h1 style="margin:0">' + esc(s.name) + '</h1></div></div>' +
      '<p class="prose" style="font-size:1.1rem;max-width:60ch">' + esc(s.what) + '</p>' +
      '<div class="grid grid-2"><div class="card flat"><h3>Why it helps</h3><p class="small">' + esc(s.why) + '</p></div><div class="card flat"><h3>When to use it</h3><p class="small">' + esc(s.when) + '</p></div></div>' +
      steps + extra +
      '<div class="row section"><a class="btn" href="#/practice/' + s.id + '">Start guided practice</a>' + (count ? '<span class="small muted">You’ve practiced this ' + count + ' time' + (count > 1 ? 's' : '') + '.</span>' : '') + '</div>';
  }

  /* ---------- Guided practice ---------- */
  function viewPractice(id) {
    var s = TRY.skill(id);
    if (!s) return notFound();
    return '<div class="practice" id="practice"><div class="practice-top"><span class="eyebrow" style="margin:0">Guided practice: ' + esc(s.name) + '</span>' +
      '<a class="btn small ghost" href="#/skills/' + s.id + '">' + icon('close', 16) + ' Exit</a></div><div id="p-body"></div></div>';
  }
  viewPractice.after = function (id) {
    var s = TRY.skill(id);
    if (!s) return;
    var steps = s.steps.slice();
    if (s.id === 'help-now') {
      var pool = s.strategies.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 4);
      steps = [{ t: 'You’re going to try a few quick actions. Do as many as you want. You can skip any of them.' }]
        .concat(pool.map(function (x) { return { t: x, p: 20 }; }))
        .concat([{ t: 'Pause. Notice what’s different inside, even a little.', p: 15 }]);
    }
    var i = -1, timer = null;
    var body = $('#p-body');
    onCleanup(function () { clearInterval(timer); });

    function intro() {
      body.innerHTML = '<div class="skill-icon lg" style="margin:10px auto 0">' + icon(s.id, 32) + '</div>' +
        '<h1 style="margin-top:14px">' + esc(s.name) + '</h1><p class="muted">' + esc(s.tag) + '</p>' +
        '<div class="breathe" aria-hidden="true"></div>' +
        '<p class="small muted">Find a spot where you can pause for a minute or two. You can stop anytime, and there’s no wrong way to do this.</p>' +
        '<button class="btn" id="p-start">Begin</button>';
      $('#p-start').addEventListener('click', function () { i = 0; step(); });
    }
    function step() {
      clearInterval(timer);
      var st = steps[i];
      var dots = '<div class="stepper" aria-hidden="true">' + steps.map(function (_, k) { return '<span class="' + (k <= i ? 'on' : '') + '"></span>'; }).join('') + '</div>';
      var ring = st.p ? '<div class="timer-ring" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" stroke-width="8"/><circle id="p-arc" cx="60" cy="60" r="52" fill="none" stroke="var(--brand)" stroke-width="8" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0"/></svg><div class="num" id="p-num">' + st.p + '</div></div>' : '<div class="breathe" aria-hidden="true"></div>';
      body.innerHTML = dots + '<p class="tiny muted">Step ' + (i + 1) + ' of ' + steps.length + '</p>' +
        '<div class="prompt" aria-live="polite">' + esc(st.t) + '</div>' + ring +
        '<div class="row" style="justify-content:center">' + (i > 0 ? '<button class="btn secondary" id="p-prev">Back</button>' : '') +
        '<button class="btn" id="p-next">' + (i === steps.length - 1 ? 'Finish' : 'Next') + '</button></div>';
      $('#p-next').addEventListener('click', function () { i++; if (i >= steps.length) finish(); else step(); });
      var prev = $('#p-prev'); if (prev) prev.addEventListener('click', function () { i--; step(); });
      if (st.p) {
        var left = st.p, arc = $('#p-arc'), num = $('#p-num');
        timer = setInterval(function () {
          left--;
          if (num) num.textContent = Math.max(0, left);
          if (arc) arc.setAttribute('stroke-dashoffset', (326.7 * (1 - left / st.p)).toFixed(1));
          if (left <= 0) { clearInterval(timer); if (num) num.textContent = '✓'; }
        }, 1000);
      }
    }
    function finish() {
      clearInterval(timer);
      body.innerHTML = '<h1 style="margin-top:10px">Nice work.</h1><p class="muted">Where are you now? Noticing the change, or no change, is part of the skill.</p>' +
        zoneChoices(null, true) + '<p class="small muted" style="margin-top:12px"><button class="btn ghost small" id="p-skip">Skip</button></p>';
      $all('.zone-choice', body).forEach(function (b) {
        b.addEventListener('click', function () { done(b.dataset.zone); });
      });
      $('#p-skip').addEventListener('click', function () { done(null); });
    }
    function done(zone) {
      TRY.private.logPractice({ skill: s.id, after: zone });
      var msg = zone === 'rz' ? 'You found your way back to your zone. Remember what that feels like.' :
        zone === 'high' || zone === 'low' ? 'Still bumped out? That’s okay. Try another skill, or reach out to someone you trust.' :
          'Every bit of practice helps your nervous system learn.';
      var others = TRY.SKILLS.filter(function (x) { return x.id !== s.id; }).slice(0, 3);
      body.innerHTML = '<div class="skill-icon lg" style="margin:10px auto 0">' + icon('sparkle', 32) + '</div><h1 style="margin-top:14px">Practice saved</h1><p class="muted">' + esc(msg) + '</p>' +
        '<div class="row" style="justify-content:center;margin-bottom:20px"><button class="btn" id="p-again">Do it again</button><a class="btn secondary" href="#/">Home</a></div>' +
        '<div class="grid" style="text-align:left">' + others.map(function (x) { return skillTile(x, '#/practice/' + x.id); }).join('') + '</div>' +
        ((zone === 'high' || zone === 'low') ? '<p class="small" style="margin-top:18px"><a href="#/support">Need to talk to someone? See support options.</a></p>' : '');
      $('#p-again').addEventListener('click', function () { intro(); });
    }
    intro();
  };

  /* ---------- Check-in ---------- */
  var ck;
  function viewCheckin(zone) {
    ck = { step: 0, zone: TRY.ZONES[zone] ? zone : null, intensity: null, sensations: [], bumps: [], note: '' };
    return '<div style="max-width:640px;margin:0 auto"><div class="eyebrow">Check-in</div><div id="ck"></div></div>';
  }
  viewCheckin.after = function () {
    var root = $('#ck');
    var STEP_NAMES = ['Your zone', 'Body sensations', 'What bumped you', 'What might help'];
    function stepper() {
      return '<div class="stepper" aria-hidden="true">' + [0, 1, 2, 3].map(function (k) { return '<span class="' + (k <= ck.step ? 'on' : '') + '"></span>'; }).join('') + '</div>' +
        '<div class="step-count">Step ' + (ck.step + 1) + ' of 4: ' + STEP_NAMES[ck.step] + '</div>';
    }
    var moveFocus = false;
    function render() {
      var h = stepper();
      if (ck.step === 0) {
        h += '<h1>Which zone are you in right now?</h1><p class="muted">Go with your first guess. There’s no wrong answer.</p>' + zoneChoices(ck.zone) +
          (ck.zone && ck.zone !== 'rz' && ck.zone !== 'unsure' ?
            '<div class="section" style="margin-top:20px"><p class="label" id="int-label">How strong is it?</p><div class="intensity" role="group" aria-labelledby="int-label">' +
            [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-int="' + n + '" aria-pressed="' + (ck.intensity === n) + '">' + n + '</button>'; }).join('') + '</div><div class="intensity-labels" aria-hidden="true"><span>A little</span><span>A lot</span></div></div>' : '') +
          '<div class="flow-actions"><span class="spacer"></span><button class="btn" data-next>Next</button></div>';
      } else if (ck.step === 1) {
        h += '<h1>What do you notice inside?</h1><p class="muted">Pick any that fit. Noticing is the skill. You don’t have to change anything.</p>' +
          '<p class="label">Unpleasant or uncomfortable</p><div class="chips">' + TRY.SENSATIONS.unpleasant.map(chip).join('') + '</div>' +
          '<p class="label" style="margin-top:16px">Neutral or pleasant</p><div class="chips">' + TRY.SENSATIONS.neutralPleasant.map(chip).join('') + '</div>' +
          '<div class="flow-actions"><button class="btn ghost" data-back>Back</button><span class="spacer"></span><button class="btn" data-next>' + (ck.sensations.length ? 'Next' : 'Skip') + '</button></div>';
      } else if (ck.step === 2) {
        h += '<h1>Anything bump you today?</h1><p class="muted">Optional. Knowing what bumps you out of your zone helps you spot patterns.</p>' +
          '<div class="chips">' + TRY.BUMPS.map(function (b) { return '<button type="button" class="chip" data-bump="' + esc(b) + '" aria-pressed="' + (ck.bumps.indexOf(b) > -1) + '">' + esc(b) + '</button>'; }).join('') + '</div>' +
          '<div class="field" style="margin-top:18px"><label for="ck-note">Anything else? <span class="muted">(optional)</span></label><textarea id="ck-note" class="input" maxlength="1000" placeholder="Write as much or as little as you want">' + esc(ck.note) + '</textarea></div>' +
          privacyNote() +
          '<div class="flow-actions"><button class="btn ghost" data-back>Back</button><span class="spacer"></span><button class="btn" data-next>See what might help</button></div>';
      } else {
        var Z = TRY.ZONES[ck.zone];
        var strong = (ck.zone === 'high' || ck.zone === 'low') && ck.intensity >= 4;
        var pleasant = ck.sensations.filter(function (s) { return TRY.SENSATIONS.neutralPleasant.indexOf(s) > -1; });
        var intro = {
          high: 'Your gas pedal is pressed down. That’s your body trying to protect you. Let’s help it ease off.',
          low: 'Your brakes are on hard. That’s your body conserving energy. Let’s help it come back online, gently.',
          rz: 'You’re in your Resilient Zone. This is a great time to practice, so the skills are ready when you need them.',
          unsure: 'Not knowing is okay. Tracking can help you figure out what’s going on inside.'
        }[ck.zone];
        h += '<div class="row" style="margin-bottom:10px"><span class="pill ' + ck.zone + '"><span class="dot ' + ck.zone + '"></span>' + esc(Z.name) + (ck.intensity ? ', ' + ck.intensity + ' of 5' : '') + '</span></div>' +
          '<h1>Here’s what might help</h1><p class="prose">' + esc(intro) + '</p>' +
          (pleasant.length ? '<div class="card flat" style="margin-bottom:14px"><b>You noticed something neutral or pleasant: ' + esc(pleasant.join(', ').toLowerCase()) + '.</b><div class="small muted">Try shifting your attention there and staying with it for a few breaths.</div></div>' : '') +
          '<div class="grid">' + Z.skills.map(function (id) { return skillTile(TRY.skill(id), '#/practice/' + id); }).join('') + '</div>' +
          (strong ? '<div class="gentle section"><b>That sounds like a lot.</b><p class="small" style="margin:6px 0 10px">If it feels like too much to handle with skills alone, reaching out to a trusted adult or a support line is a strong move.</p><a class="btn small accent" href="#/support">See support options</a></div>' : '') +
          '<div class="row section"><a class="btn secondary" href="#/me/history">See my check-ins</a><a class="btn ghost" href="#/">Done</a></div>';
      }
      root.innerHTML = h;
      bind();
      if (moveFocus) { moveFocus = false; var h1 = root.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus(); } }
    }
    function chip(s) { return '<button type="button" class="chip" data-sens="' + esc(s) + '" aria-pressed="' + (ck.sensations.indexOf(s) > -1) + '">' + esc(s) + '</button>'; }
    function toggle(arr, v) { var k = arr.indexOf(v); if (k > -1) arr.splice(k, 1); else arr.push(v); }
    function save() {
      TRY.private.addCheckin({ zone: ck.zone, intensity: ck.intensity, sensations: ck.sensations.slice(), bumps: ck.bumps.slice(), note: ck.note });
      TRY.toast('Check-in saved privately on this device');
      if (CONCERN.test(ck.note)) setTimeout(supportModal, 400);
    }
    function bind() {
      $all('.zone-choice', root).forEach(function (b) {
        b.addEventListener('click', function () {
          ck.zone = b.dataset.zone;
          if (ck.zone === 'rz' || ck.zone === 'unsure') ck.intensity = null;
          render();
          var focusBtn = root.querySelector('.zone-choice[data-zone="' + ck.zone + '"]');
          if (focusBtn) focusBtn.focus();
        });
      });
      $all('[data-int]', root).forEach(function (b) { b.addEventListener('click', function () { ck.intensity = +b.dataset.int; render(); }); });
      $all('[data-sens]', root).forEach(function (b) {
        b.addEventListener('click', function () {
          toggle(ck.sensations, b.dataset.sens);
          b.setAttribute('aria-pressed', ck.sensations.indexOf(b.dataset.sens) > -1);
          var n = root.querySelector('[data-next]'); if (n) n.textContent = ck.sensations.length ? 'Next' : 'Skip';
        });
      });
      $all('[data-bump]', root).forEach(function (b) {
        b.addEventListener('click', function () { toggle(ck.bumps, b.dataset.bump); b.setAttribute('aria-pressed', ck.bumps.indexOf(b.dataset.bump) > -1); });
      });
      var note = $('#ck-note', root);
      if (note) note.addEventListener('input', function () { ck.note = note.value; });
      var next = root.querySelector('[data-next]');
      if (next) next.addEventListener('click', function () {
        if (!ck.zone) { TRY.toast('Pick the zone that fits best first'); return; }
        ck.step++;
        moveFocus = true;
        if (ck.step === 3) save();
        render();
        window.scrollTo(0, 0);
      });
      var back = root.querySelector('[data-back]');
      if (back) back.addEventListener('click', function () { ck.step--; moveFocus = true; render(); });
    }
    render();
  };

  /* ---------- Community ---------- */
  var COMM_TABS = [['theme', 'This month', 'sparkle'], ['create', 'Create', 'art'], ['events', 'Events', 'calendar'], ['news', 'News', 'megaphone'], ['library', 'Library', 'book'], ['involved', 'Get involved', 'community']];
  function viewCommunity(tab, sub) {
    tab = tab || 'theme';
    var h = '<div class="eyebrow">Community</div><h1>Learn and grow together</h1>' +
      '<p class="prose" style="max-width:62ch">Monthly themes, creative challenges, workshops, and resources from the T.R.Y. team.</p>' +
      '<div class="tabs" role="tablist">' + COMM_TABS.map(function (t) {
        return '<a class="tab" role="tab" href="#/community/' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + icon(t[2], 16) + t[1] + '</a>';
      }).join('') + '</div>';

    if (tab === 'theme') {
      var theme = TRY.content.currentTheme();
      var past = TRY.content.published('theme').filter(function (t) { return !theme || t.id !== theme.id; });
      h += R.themeDetail(theme);
      if (past.length) h += '<div class="section"><h2>Other themes</h2><div class="grid grid-3">' + past.map(function (t) {
        return '<div class="card flat"><div class="eyebrow">' + esc(TRY.fmtMonth(t.month)) + '</div><h3>' + esc(t.title) + '</h3><p class="small muted">' + esc(t.summary) + '</p></div>';
      }).join('') + '</div></div>';
    } else if (tab === 'create') {
      var cat = sub || 'all';
      var acts = TRY.content.published('activity').filter(function (a) { return cat === 'all' || a.category === cat; });
      h += '<div class="chips" style="margin-bottom:16px">' + [{ id: 'all', name: 'All' }].concat(TRY.CATEGORIES.activity).map(function (c) {
        return '<a class="chip" href="#/community/create/' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + (c.id !== 'all' ? icon(c.id, 16) : '') + esc(c.name) + '</a>';
      }).join('') + '</div>' +
        (acts.length ? '<div class="grid grid-2">' + acts.map(R.activityCard).join('') + '</div>' : '<div class="empty">No activities here yet. Check back soon!</div>');
    } else if (tab === 'events') {
      var ev = TRY.content.upcomingEvents();
      h += ev.length ? '<div class="grid grid-2">' + ev.map(R.eventCard).join('') + '</div>' : '<div class="empty">No upcoming events right now.</div>';
    } else if (tab === 'news') {
      var news = TRY.content.published('announcement');
      h += news.length ? '<div class="stack" style="max-width:720px">' + news.map(R.announcement).join('') + '</div>' : '<div class="empty">No announcements yet.</div>';
    } else if (tab === 'involved') {
      h += '<p class="prose" style="max-width:62ch">' + esc(TRY.ORG.name) + ' (' + esc(TRY.ORG.short) + ') runs programs where young people and families lead change in their communities. These links open T.R.Y.\u2019s website.</p>' + involvedCards();
    } else if (tab === 'library') {
      var res = TRY.content.published('resource');
      h += TRY.CATEGORIES.resource.map(function (c) {
        var list = res.filter(function (r) { return r.category === c.id; });
        if (!list.length) return '';
        return '<div class="section" style="margin-top:22px"><h2>' + esc(c.name) + '</h2><div class="grid grid-3">' + list.map(R.resourceCard).join('') + '</div></div>';
      }).join('') || '<div class="empty">No resources yet.</div>';
    }
    return h;
  }

  function viewItem(type, id) {
    var it = TRY.content.get(id);
    var tabFor = { activity: 'create', event: 'events', resource: 'library', announcement: 'news' };
    if (!it || it.type !== type || it.status !== 'published') {
      return backLink('#/community', 'Community') + '<div class="empty">This item isn’t available anymore.</div>';
    }
    return '<div style="max-width:760px">' + backLink('#/community/' + tabFor[type], 'Back') + R.detail(it) + '</div>';
  }
  viewItem.after = function () {
    var b = $('[data-action="ics"]');
    if (b) b.addEventListener('click', function () {
      var e = TRY.content.get(b.dataset.id);
      TRY.download((e.title || 'event').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.ics', R.ics(e), 'text/calendar');
    });
  };

  /* ---------- My space ---------- */
  var ME_TABS = [['history', 'Check-ins', 'checkin'], ['reflect', 'Reflections', 'writing'], ['kit', 'Resource kit', 'resourcing'], ['data', 'Privacy', 'lock']];
  var KIT = [['people', 'People', 'Someone who makes you feel safe or supported'], ['places', 'Places', 'Somewhere you feel calm or like yourself'], ['memories', 'Memories', 'A moment you felt proud, happy, or at peace'], ['strengths', 'My strengths', 'Something you’re good at or like about yourself'], ['gestures', 'Gestures', 'A movement that comforts you, like a hand on your heart']];
  var promptIdx = Math.floor(Math.random() * 8);

  function viewMe(tab) {
    tab = tab || 'history';
    var prof = TRY.private.profile();
    var h = '<div class="eyebrow">My space</div><h1>' + (prof.nickname ? esc(prof.nickname) + '’s space' : 'Your space') + '</h1>' +
      privacyNote('Everything here is private and saved only on this device. T.R.Y. staff and admins cannot see it.') +
      '<div class="tabs" role="tablist" style="margin-top:18px">' + ME_TABS.map(function (t) {
        return '<a class="tab" role="tab" href="#/me/' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + icon(t[2], 16) + t[1] + '</a>';
      }).join('') + '</div><div id="me-body"></div>';
    return h;
  }
  viewMe.after = function (tab) {
    tab = tab || 'history';
    var body = $('#me-body');
    function draw() {
      if (tab === 'history') body.innerHTML = historyHTML();
      else if (tab === 'reflect') body.innerHTML = reflectHTML();
      else if (tab === 'kit') body.innerHTML = kitHTML();
      else body.innerHTML = dataHTML();
    }
    function historyHTML() {
      var list = TRY.private.checkins();
      if (!list.length) return '<div class="empty"><p>Your check-ins will show up here, so you can see how you move between zones over time.</p><a class="btn small" href="#/checkin">Start your first check-in</a></div>';
      var weekAgo = Date.now() - 7 * 86400000;
      var week = list.filter(function (c) { return new Date(c.at).getTime() > weekAgo; });
      var inZone = week.filter(function (c) { return c.zone === 'rz'; }).length;
      var practice = TRY.private.practiceLog().filter(function (p) { return new Date(p.at).getTime() > weekAgo; }).length;
      var recent = list.slice(0, 14).reverse();
      var rows = [['high', 'High'], ['rz', 'Resilient'], ['low', 'Low']];
      var xFor = function (k) { return recent.length > 1 ? 4 + k * (92 / (recent.length - 1)) : 50; };
      var chart = '<div class="hchart" role="img" aria-label="Your last ' + recent.length + ' check-ins: ' + esc(recent.map(function (c) { return TRY.ZONES[c.zone].name; }).join(', ')) + '">' +
        rows.map(function (r) {
          return '<div class="hrow"><span class="hlabel">' + r[1] + '</span><div class="htrack ' + r[0] + '">' +
            recent.map(function (c, k) {
              var z = c.zone === 'unsure' ? 'rz' : c.zone;
              return z === r[0] ? '<span class="hdot ' + c.zone + '" style="left:' + xFor(k).toFixed(1) + '%"></span>' : '';
            }).join('') + '</div></div>';
        }).join('') + '</div>';
      return '<div class="stats" style="margin-bottom:16px">' +
        '<div class="stat"><b>' + week.length + '</b><span>check-ins this week</span></div>' +
        '<div class="stat"><b>' + inZone + '</b><span>in your Resilient Zone</span></div>' +
        '<div class="stat"><b>' + practice + '</b><span>skills practiced this week</span></div></div>' +
        '<div class="card" style="margin-bottom:16px"><h3>' + (recent.length === 1 ? 'Your first check-in' : 'Your last ' + recent.length + ' check-ins') + '</h3>' + chart + '<p class="tiny muted" style="margin:8px 0 0">Oldest on the left, newest on the right. Moving between zones is normal. What matters is finding your way back.</p></div>' +
        '<div class="card"><ul class="history-list">' + list.slice(0, 40).map(function (c) {
          var Z = TRY.ZONES[c.zone];
          return '<li><span class="dot ' + c.zone + '" style="margin-top:7px"></span><div style="flex:1;min-width:0"><b>' + esc(Z.name) + (c.intensity ? ', ' + c.intensity + ' of 5' : '') + '</b> <span class="tiny muted">' + esc(TRY.fmtDateTime(c.at)) + '</span>' +
            (c.sensations && c.sensations.length ? '<div class="small muted">' + esc(c.sensations.join(', ')) + '</div>' : '') +
            (c.bumps && c.bumps.length ? '<div class="small muted">Bumped by: ' + esc(c.bumps.join(', ')) + '</div>' : '') +
            (c.note ? '<div class="small" style="margin-top:4px">' + esc(c.note) + '</div>' : '') +
            '</div><button class="icon-btn" style="width:34px;height:34px" data-del-ck="' + esc(c.id) + '" aria-label="Delete this check-in">' + icon('trash', 16) + '</button></li>';
        }).join('') + '</ul></div>';
    }
    function reflectHTML() {
      var list = TRY.private.reflections();
      var prompt = TRY.REFLECTION_PROMPTS[promptIdx % TRY.REFLECTION_PROMPTS.length];
      return '<div class="card"><div class="eyebrow">Prompt</div><h3 id="r-prompt">' + esc(prompt) + '</h3>' +
        '<div class="field"><label class="sr-only" for="r-text">Your reflection</label><textarea id="r-text" class="input" rows="5" maxlength="4000" placeholder="Write freely. Only you can see this."></textarea></div>' +
        '<div class="row"><button class="btn" id="r-save">Save reflection</button><button class="btn ghost" id="r-new">' + icon('refresh', 16) + ' New prompt</button></div></div>' +
        '<div class="section">' + (list.length ? '<h2>Past reflections</h2><div class="stack">' + list.map(function (r) {
          return '<div class="card flat"><div class="row"><span class="tiny muted">' + esc(TRY.fmtDateTime(r.at)) + '</span><span class="spacer"></span><button class="icon-btn" style="width:34px;height:34px" data-del-r="' + esc(r.id) + '" aria-label="Delete reflection">' + icon('trash', 16) + '</button></div>' +
            (r.prompt ? '<p class="small muted" style="margin:4px 0"><em>' + esc(r.prompt) + '</em></p>' : '') + '<p style="white-space:pre-wrap;margin:0">' + esc(r.text) + '</p></div>';
        }).join('') + '</div>' : '<div class="empty">Your saved reflections will show up here.</div>') + '</div>';
    }
    function kitHTML() {
      var kit = TRY.private.kit();
      return '<p class="prose">Your resource kit is a collection of things that help you feel stronger. Use it with the <a href="#/skills/resourcing">Resourcing</a> skill, especially on hard days.</p>' +
        '<div class="grid grid-2">' + KIT.map(function (k) {
          var items = kit[k[0]] || [];
          return '<div class="card"><h3>' + esc(k[1]) + '</h3><p class="small muted">' + esc(k[2]) + '</p>' +
            '<form class="row" data-kit-form="' + k[0] + '"><label class="sr-only" for="kit-' + k[0] + '">Add to ' + esc(k[1]) + '</label><input class="input" id="kit-' + k[0] + '" maxlength="60" placeholder="Add one…" style="flex:1;min-width:140px"><button class="btn small" type="submit">' + icon('plus', 16) + ' Add</button></form>' +
            (items.length ? '<ul class="kit-list">' + items.map(function (x, n) { return '<li>' + esc(x) + '<button data-kit-del="' + k[0] + ':' + n + '" aria-label="Remove ' + esc(x) + '">' + icon('close', 14) + '</button></li>'; }).join('') + '</ul>' : '') +
            '</div>';
        }).join('') + '</div>';
    }
    function dataHTML() {
      return '<div class="card"><h3>Where your information lives</h3>' +
        '<ul class="prose"><li>Your check-ins, reflections, resource kit, and practice history are saved <strong>only in this browser on this device</strong>.</li>' +
        '<li>Nothing you write is sent to T.R.Y., your school, or anyone else.</li>' +
        '<li>If you clear your browser data or switch devices, it won’t come with you, so download a copy if you want to keep it.</li>' +
        '<li>On a shared computer, delete your data when you’re done.</li></ul>' +
        '<div class="row"><button class="btn secondary" id="d-export">' + icon('download', 16) + ' Download my data</button><button class="btn danger" id="d-wipe">' + icon('trash', 16) + ' Delete everything</button></div></div>';
    }
    body.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.delCk) { TRY.private.deleteCheckin(t.dataset.delCk); draw(); TRY.toast('Check-in deleted'); }
      else if (t.dataset.delR) { TRY.private.deleteReflection(t.dataset.delR); draw(); TRY.toast('Reflection deleted'); }
      else if (t.dataset.kitDel) {
        var parts = t.dataset.kitDel.split(':'), kit = TRY.private.kit();
        kit[parts[0]].splice(+parts[1], 1); TRY.private.saveKit(kit); draw();
      }
      else if (t.id === 'r-new') { promptIdx++; $('#r-prompt').textContent = TRY.REFLECTION_PROMPTS[promptIdx % TRY.REFLECTION_PROMPTS.length]; }
      else if (t.id === 'r-save') {
        var txt = $('#r-text').value.trim();
        if (!txt) { TRY.toast('Write something first'); return; }
        TRY.private.addReflection({ text: txt, prompt: $('#r-prompt').textContent });
        draw(); TRY.toast('Saved privately');
        if (CONCERN.test(txt)) setTimeout(supportModal, 400);
      }
      else if (t.id === 'd-export') {
        TRY.download('my-resilience-data.json', JSON.stringify(TRY.private.exportAll(), null, 2), 'application/json');
      }
      else if (t.id === 'd-wipe') {
        TRY.confirmBox('Delete everything?', 'This permanently removes all your check-ins, reflections, resource kit, and practice history from this device. It can’t be undone.', 'Delete everything', function () {
          TRY.private.wipe(); TRY.toast('All your data was deleted from this device'); go('#/');
        });
      }
    });
    body.addEventListener('submit', function (e) {
      var f = e.target.closest('[data-kit-form]');
      if (!f) return;
      e.preventDefault();
      var input = f.querySelector('input'), v = input.value.trim();
      if (!v) return;
      var kit = TRY.private.kit(), key = f.dataset.kitForm;
      kit[key] = (kit[key] || []).concat([v]);
      TRY.private.saveKit(kit); draw();
      var again = $('#kit-' + key); if (again) again.focus();
    });
    draw();
  };

  /* ---------- Support & About ---------- */
  function viewSupport() {
    return '<div style="max-width:720px"><div class="eyebrow">Get support</div><h1>You don’t have to handle it alone</h1>' +
      '<p class="prose">Skills help, and so do people. If you’re struggling, reaching out is a strong move.</p>' +
      '<div class="card support-card" style="margin-bottom:16px"><h3>In danger right now?</h3><p style="margin:0">Call <a href="tel:911"><strong>911</strong></a> or go to the nearest emergency room.</p></div>' +
      '<h2 class="section">Talk to someone now (free, 24/7)</h2>' + supportLinks() +
      '<p class="small muted" style="margin-top:10px">These services are for people in the United States. If you’re somewhere else, search for a crisis line in your country, or tell a trusted adult.</p>' +
      '<h2 class="section">Other people who can help</h2>' +
      '<div class="card flat"><ul class="prose" style="margin:0"><li>A parent, guardian, or family member you trust</li><li>A school counselor, coach, teacher, or mentor</li><li>A doctor, nurse, or therapist</li><li>A faith or community leader</li><li>A friend, who can help you reach one of the people above</li></ul></div>' +
      '<div class="card flat section"><div class="skill-tile"><div class="skill-icon">' + icon('help-now', 22) + '</div><div><h3>Bumped out but safe?</h3><p>Try a quick Help Now! strategy to settle your body first.</p></div><span class="spacer"></span><a class="btn small" href="#/practice/help-now">Try it</a></div></div>' +
      '<p class="tiny muted section">This app is a wellness and education tool. It is not therapy, medical care, or an emergency service, and nobody monitors what you write here.</p></div>';
  }

  function involvedCards() {
    return '<div class="grid grid-2">' + TRY.ORG.involved.map(function (p) {
      return '<a class="card link" href="' + esc(p.url) + '" target="_blank" rel="noopener"><div class="involve"><div class="skill-icon">' + icon(p.icon, 22) + '</div><div>' +
        '<div class="who">' + esc(p.who) + '</div><h3>' + esc(p.name) + '</h3><p class="small muted" style="margin:0 0 6px">' + esc(p.text) + '</p>' +
        '<span class="small" style="color:var(--brand);font-weight:700">Visit on T.R.Y.’s site</span></div></div></a>';
    }).join('') + '</div>';
  }

  function viewAbout() {
    var O = TRY.ORG;
    return '<div style="max-width:860px"><div class="eyebrow">About ' + esc(O.short) + '</div><h1>' + esc(O.name) + '</h1>' +
      '<p class="lede">' + esc(O.reach) + ' T.R.Y. calls the young people it works with <strong>' + esc(O.youthName) + '</strong>.</p>' +
      '<section class="section"><h2>Our mission</h2><p class="mission">' + esc(O.mission) + '</p></section>' +
      '<section class="section"><h2>Our vision</h2><p class="prose" style="font-size:1.1rem;max-width:62ch">' + esc(O.vision) + '</p></section>' +
      '<section class="section"><h2>Our values</h2><div class="values">' + O.values.map(function (v) {
        return '<div><b>' + esc(v[0]) + '</b><span>' + esc(v[1]) + '</span></div>';
      }).join('') + '</div></section>' +
      '<section class="section"><h2>About this app</h2>' +
      '<p class="prose">This app is part of T.R.Y.’s work to build resilience. It helps young people understand their nervous systems, recognize what they’re feeling, and practice skills for everyday challenges: <strong>Awareness. Regulation. Resilience.</strong> It’s open to young people in any community, school, or organization.</p>' +
      '<div class="grid grid-2"><div class="card flat"><h3>Where the skills come from</h3><p class="small">The skills are adapted from the <strong>Community Resiliency Model (CRM)®</strong>, developed by the Trauma Resource Institute. <a href="https://www.traumaresourceinstitute.com" target="_blank" rel="noopener">Learn more about CRM</a>.</p></div>' +
      '<div class="card flat"><h3>Your privacy</h3><p class="small">No account is needed. Your check-ins and notes stay on your device, and T.R.Y. staff can’t see them. You can download or delete them anytime in <a href="#/me/data">My space</a>.</p></div>' +
      '<div class="card flat"><h3>Not an emergency service</h3><p class="small">This app is for learning and wellness. It isn’t therapy or medical care. If you need help now, visit <a href="#/support">Get support</a>.</p></div>' +
      '<div class="card flat"><h3>Contact T.R.Y.</h3><p class="small">Email <a href="mailto:' + esc(O.email) + '">' + esc(O.email) + '</a> or visit <a href="' + esc(O.site) + '" target="_blank" rel="noopener">try4resilience.org</a>.</p></div></div></section>' +
      '<section class="section"><h2>T.R.Y. programs</h2><div class="values">' + O.programs.map(function (p) {
        return '<div><b><a href="' + esc(p[2]) + '" target="_blank" rel="noopener">' + esc(p[0]) + '</a></b><span>' + esc(p[1]) + '</span></div>';
      }).join('') + '</div></section>' +
      '<p class="small muted section">Program leader? <a href="admin.html">Open the admin dashboard</a>.</p></div>';
  }

  function notFound() { return '<div class="empty"><h2>Page not found</h2><a class="btn small" href="#/">Go home</a></div>'; }

  /* ---------- router ---------- */
  var ROUTES = [
    [/^\/?$/, viewHome, 'home'],
    [/^\/learn$/, viewLearn, 'learn'],
    [/^\/checkin(?:\/(\w+))?$/, viewCheckin, 'checkin'],
    [/^\/skills$/, viewSkills, 'skills'],
    [/^\/skills\/([\w-]+)$/, viewSkill, 'skills'],
    [/^\/practice\/([\w-]+)$/, viewPractice, 'skills'],
    [/^\/community\/(activity|event|resource|announcement)\/([\w-]+)$/, viewItem, 'community'],
    [/^\/community(?:\/(\w+))?(?:\/([\w-]+))?$/, viewCommunity, 'community'],
    [/^\/me(?:\/(\w+))?$/, viewMe, 'me'],
    [/^\/support$/, viewSupport, 'support'],
    [/^\/about$/, viewAbout, 'about']
  ];

  function route() {
    cleanups.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } });
    cleanups = [];
    var path = (location.hash || '#/').slice(1).split('?')[0];
    var view = notFound, args = [], section = '';
    for (var i = 0; i < ROUTES.length; i++) {
      var m = path.match(ROUTES[i][0]);
      if (m) { view = ROUTES[i][1]; args = m.slice(1); section = ROUTES[i][2]; break; }
    }
    main.innerHTML = view.apply(null, args);
    if (view.after) view.after.apply(null, args);
    $all('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.dataset.nav === section);
      if (a.dataset.nav === section) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var titles = { home: 'Home', learn: 'Learn', checkin: 'Check-in', skills: 'Skills', community: 'Community', me: 'My space', support: 'Get support', about: 'About' };
    document.title = (titles[section] ? titles[section] + ' | ' : '') + 'T.R.Y.';
  }

  function init() {
    main = document.getElementById('main');
    var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
    window.addEventListener('hashchange', function () { route(); window.scrollTo(0, 0); main.focus({ preventScroll: true }); });
    TRY.content.onChange(function () {
      if (!document.querySelector('.modal-backdrop') && !/checkin|practice/.test(location.hash)) route();
    });
    route();
  }
  document.addEventListener('DOMContentLoaded', init);
})(window.TRY);
