/* Admin dashboard for program leaders
   -----------------------------------
   Content workflow:   Draft  ->  In review  ->  Published  (-> Archived)

   Roles:
     editor - writes drafts and submits them for review
     lead   - reviews, approves/publishes, returns with notes, unpublishes, deletes

   PRIVACY: this page never loads js/private.js, so it has no way to read
   young people's check-ins or reflections.

   DEMO SIGN-IN: the sign-in here has no password and is only for trying the
   app. Before real use, replace it with Supabase Auth (see README) so roles
   are enforced by the database, not by this page. */
(function (TRY) {
  'use strict';
  var esc = TRY.esc, icon = TRY.icon, S = TRY.SCHEMAS;
  var root, user;

  var STATUS_LABEL = { draft: 'Draft', in_review: 'In review', published: 'Published', archived: 'Archived' };
  function statusBadge(s) { return '<span class="status ' + s + '">' + STATUS_LABEL[s] + '</span>'; }
  function $(sel, r) { return (r || document).querySelector(sel); }
  function $all(sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); }
  function isLead() { return user && user.role === 'lead'; }
  function roleName(r) { return r === 'lead' ? 'Program lead' : 'Content editor'; }

  function itemSubtitle(it) {
    if (it.type === 'event') return TRY.fmtDateTime(it.start);
    if (it.type === 'theme') return TRY.fmtMonth(it.month);
    if (it.type === 'announcement') return TRY.fmtDate(it.date + 'T12:00');
    if (it.type === 'activity') return TRY.categoryName('activity', it.category);
    if (it.type === 'resource') return TRY.categoryName('resource', it.category);
    return '';
  }

  function canEdit(it) {
    if (isLead()) return it.status !== 'archived';
    return it.status === 'draft';
  }
  function canDelete(it) {
    if (isLead()) return true;
    return it.status === 'draft' && it.createdBy === user.name;
  }

  function confirmBox(title, text, okLabel, onOk, withNote) {
    var wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cb-title"><div class="modal-head"><h2 id="cb-title">' + esc(title) + '</h2></div>' +
      '<p class="muted">' + esc(text) + '</p>' +
      (withNote ? '<div class="field"><label for="cb-note">' + esc(withNote) + '</label><textarea id="cb-note" class="input" rows="3"></textarea></div>' : '') +
      '<div class="row" style="justify-content:flex-end"><button class="btn secondary" data-x>Cancel</button><button class="btn" data-ok>' + esc(okLabel) + '</button></div></div>';
    document.body.appendChild(wrap);
    function close() { wrap.remove(); }
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.closest('[data-x]')) close(); });
    wrap.querySelector('[data-ok]').addEventListener('click', function () {
      var note = withNote ? wrap.querySelector('#cb-note').value.trim() : '';
      if (withNote && !note) { wrap.querySelector('#cb-note').focus(); TRY.toast('Please add a note'); return; }
      close(); onOk(note);
    });
    (wrap.querySelector('textarea') || wrap.querySelector('[data-ok]')).focus();
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab') return;
      var f = $all('button, textarea', wrap);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }

  /* ---------- Sign in ---------- */
  function loginView() {
    document.body.innerHTML = '<div class="login-wrap"><div class="card login-card">' +
      '<div class="row" style="margin-bottom:14px"><span class="brand-mark">' + icon('shield', 20) + '</span><div><b>Program leader sign-in</b><div class="tiny muted">Resilient Youth admin</div></div></div>' +
      '<form id="login"><div class="field"><label for="l-name">Your name</label><input type="text" id="l-name" required maxlength="40" autocomplete="name"></div>' +
      '<p class="label">Role</p><div class="role-pick">' +
      '<label class="role-opt"><input type="radio" name="role" value="editor" checked><div><b>Content editor</b><span>Write and edit drafts, then submit them for review.</span></div></label>' +
      '<label class="role-opt"><input type="radio" name="role" value="lead"><div><b>Program lead</b><span>Review, approve, and publish content. Manage everything.</span></div></label></div>' +
      '<button class="btn block" type="submit">Sign in</button></form>' +
      '<div class="privacy-note" style="margin-top:16px">' + icon('lock', 18) + '<div><b>Demo sign-in.</b> There’s no password in this prototype, so anyone can open it. Connect real authentication before launch (see README → “Going to production”).</div></div>' +
      '<p class="small center" style="margin:14px 0 0"><a href="index.html">← Back to the youth app</a></p></div></div>';
    $('#login').addEventListener('submit', function (e) {
      e.preventDefault();
      user = { name: $('#l-name').value.trim() || 'Admin', role: $('input[name=role]:checked').value };
      dirty = false;
      TRY._settings.write('admin.session', user);
      shell();
      location.hash = '#/dashboard';
      route();
    });
  }

  /* ---------- Shell ---------- */
  function shell() {
    document.body.className = 'admin-body';
    document.body.innerHTML = '<div class="admin-shell"><aside class="admin-side" aria-label="Admin navigation">' +
      '<div class="side-brand"><a class="brand" href="#/dashboard"><span class="brand-mark">' + icon('shield', 18) + '</span><span class="brand-text">Admin<small>Resilient Youth</small></span></a></div>' +
      '<a class="side-link" href="#/dashboard" data-nav="dashboard">' + icon('home', 18) + 'Dashboard</a>' +
      '<a class="side-link" href="#/review" data-nav="review">' + icon('eye', 18) + 'Review queue<span class="count" id="rq-count" hidden></span></a>' +
      '<div class="side-label">Content</div>' +
      TRY.TYPES.map(function (t) { return '<a class="side-link" href="#/type/' + t + '" data-nav="type-' + t + '">' + icon(S[t].icon, 18) + esc(S[t].plural) + '</a>'; }).join('') +
      '<div class="side-label">Program</div>' +
      '<a class="side-link" href="#/log" data-nav="log">' + icon('list', 18) + 'Activity log</a>' +
      '<a class="side-link" href="#/settings" data-nav="settings">' + icon('lock', 18) + 'Privacy & settings</a>' +
      '<div class="side-foot"><b>' + esc(user.name) + '</b><div class="tiny muted">' + roleName(user.role) + '</div>' +
      '<div class="row" style="margin-top:8px"><a class="btn small secondary" href="index.html" target="_blank" rel="noopener">' + icon('eye', 14) + ' Youth app</a><button class="btn small ghost" id="logout">' + icon('logout', 14) + ' Sign out</button></div></div>' +
      '</aside><main class="admin-main" id="admin-main" tabindex="-1"></main></div>';
    root = $('#admin-main');
    $('#logout').addEventListener('click', function () { TRY._settings.remove('admin.session'); user = null; location.hash = ''; loginView(); });
  }

  function updateCount() {
    var n = TRY.content.all().filter(function (i) { return i.status === 'in_review'; }).length;
    var c = $('#rq-count');
    if (c) { c.hidden = !n; c.textContent = n; }
  }

  /* ---------- Dashboard ---------- */
  function dashboard() {
    var all = TRY.content.all();
    var count = function (s) { return all.filter(function (i) { return i.status === s; }).length; };
    var review = all.filter(function (i) { return i.status === 'in_review'; });
    var upcoming = TRY.content.upcomingEvents();
    var ym = TRY.ym(new Date());
    var nextYm = TRY.ym(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1));
    var themes = TRY.content.all('theme');
    function themeState(m) {
      var t = themes.filter(function (x) { return x.month === m && x.status !== 'archived'; })[0];
      if (!t) return '<span class="status archived">None yet</span>';
      return '<a href="#/edit/' + t.id + '">' + esc(t.title) + '</a> ' + statusBadge(t.status);
    }
    var log = TRY.content.auditLog().slice(0, 6);
    return '<div class="admin-top"><div><div class="eyebrow">Welcome back, ' + esc(user.name) + '</div><h1>Dashboard</h1></div><span class="spacer"></span>' +
      '<div class="row">' + TRY.TYPES.map(function (t) { return '<a class="btn small secondary" href="#/new/' + t + '">' + icon('plus', 14) + ' ' + esc(S[t].label) + '</a>'; }).join('') + '</div></div>' +
      '<div class="stats"><div class="stat"><b>' + count('published') + '</b><span>Published</span></div>' +
      '<div class="stat"><b>' + count('in_review') + '</b><span>Awaiting review</span></div>' +
      '<div class="stat"><b>' + count('draft') + '</b><span>Drafts</span></div>' +
      '<div class="stat"><b>' + upcoming.length + '</b><span>Upcoming events</span></div></div>' +
      '<div class="grid grid-2 section">' +
      '<div class="card"><div class="section-head"><h3 style="margin:0">Review queue</h3><a href="#/review">Open</a></div>' +
      (review.length ? '<ul class="log-list">' + review.slice(0, 5).map(function (i) {
        return '<li><span class="skill-icon" style="width:34px;height:34px;border-radius:10px">' + icon(S[i.type].icon, 16) + '</span><div style="flex:1"><a href="#/edit/' + i.id + '"><b>' + esc(i.title) + '</b></a><div class="tiny muted">' + esc(S[i.type].label) + (i.submittedBy ? ', submitted by ' + esc(i.submittedBy) : '') + '</div></div></li>';
      }).join('') + '</ul>' : '<p class="small muted">Nothing waiting for review. ✨</p>') +
      (!isLead() && review.length ? '<p class="tiny muted" style="margin:8px 0 0">A program lead needs to approve these before they go live.</p>' : '') + '</div>' +
      '<div class="card"><h3>Monthly themes</h3><table class="data" style="font-size:.9rem"><tr><td><b>' + esc(TRY.fmtMonth(ym)) + '</b></td><td>' + themeState(ym) + '</td></tr><tr><td><b>' + esc(TRY.fmtMonth(nextYm)) + '</b></td><td>' + themeState(nextYm) + '</td></tr></table>' +
      '<p class="tiny muted" style="margin:10px 0 0">Young people see the published theme for the current month (or the most recent one).</p></div>' +
      '<div class="card"><div class="section-head"><h3 style="margin:0">Upcoming events</h3><a href="#/type/event">Manage</a></div>' +
      (upcoming.length ? '<ul class="log-list">' + upcoming.slice(0, 4).map(function (e) { return '<li><div style="flex:1"><a href="#/edit/' + e.id + '"><b>' + esc(e.title) + '</b></a><div class="tiny muted">' + esc(TRY.fmtDateTime(e.start)) + (e.format ? ', ' + esc(e.format) : '') + '</div></div></li>'; }).join('') + '</ul>' : '<p class="small muted">No upcoming published events.</p>') + '</div>' +
      '<div class="card"><div class="section-head"><h3 style="margin:0">Recent activity</h3><a href="#/log">Full log</a></div>' + logList(log) + '</div>' +
      '</div>' +
      '<div class="privacy-note section">' + icon('lock', 18) + '<div><b>Youth privacy:</b> check-ins, reflections, and resource kits are stored only on each young person’s own device. This dashboard can’t see them, by design.</div></div>';
  }

  function logList(log) {
    if (!log.length) return '<p class="small muted">No activity yet.</p>';
    return '<ul class="log-list">' + log.map(function (l) {
      return '<li><span class="tiny muted" style="width:86px;flex:none">' + esc(TRY.timeAgo(l.at)) + '</span><div><b>' + esc(l.actor) + '</b> ' + esc(l.action) +
        (l.itemTitle ? ' <a href="#/edit/' + esc(l.itemId) + '">' + esc(l.itemTitle) + '</a>' : '') +
        (l.note ? '<div class="small muted">“' + esc(l.note) + '”</div>' : '') + '</div></li>';
    }).join('') + '</ul>';
  }

  /* ---------- Lists ---------- */
  var listFilter = 'all', listQuery = '';
  function listView(type) {
    var items = TRY.content.all(type);
    var counts = { all: items.length };
    ['draft', 'in_review', 'published', 'archived'].forEach(function (s) { counts[s] = items.filter(function (i) { return i.status === s; }).length; });
    var shown = items.filter(function (i) {
      return (listFilter === 'all' || i.status === listFilter) && (!listQuery || (i.title + ' ' + (i.summary || '')).toLowerCase().indexOf(listQuery.toLowerCase()) > -1);
    });
    return '<div class="admin-top"><div><div class="eyebrow">Content</div><h1>' + esc(S[type].plural) + '</h1></div><span class="spacer"></span><a class="btn" href="#/new/' + type + '">' + icon('plus', 16) + ' New ' + esc(S[type].label.toLowerCase()) + '</a></div>' +
      '<div class="row" style="margin-bottom:14px"><div class="chips">' + ['all', 'draft', 'in_review', 'published', 'archived'].map(function (s) {
        return '<button class="chip" data-filter="' + s + '" aria-pressed="' + (listFilter === s) + '">' + (s === 'all' ? 'All' : STATUS_LABEL[s]) + ' <span class="muted">' + counts[s] + '</span></button>';
      }).join('') + '</div><span class="spacer"></span><label class="sr-only" for="q">Search</label><input id="q" class="input" placeholder="Search…" value="' + esc(listQuery) + '" style="max-width:240px"></div>' +
      (shown.length ? '<div class="table-wrap"><table class="data stack"><thead><tr><th>Title</th><th>Status</th><th>Updated</th><th></th></tr></thead><tbody>' + shown.map(function (i) {
        return '<tr><td class="title-cell"><a href="#/edit/' + i.id + '" style="color:inherit;text-decoration:none"><b>' + esc(i.title) + '</b></a><span>' + esc(itemSubtitle(i)) + (i.sample ? ' (starter content)' : '') + '</span></td>' +
          '<td>' + statusBadge(i.status) + '</td><td class="small muted when" style="white-space:nowrap">' + esc(TRY.timeAgo(i.updatedAt)) + '</td>' +
          '<td style="text-align:right;white-space:nowrap"><a class="btn small ghost" href="#/edit/' + i.id + '">' + (canEdit(i) ? icon('edit', 14) + ' Edit' : icon('eye', 14) + ' View') + '</a></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">Nothing here yet.</div>');
  }
  listView.after = function (type) {
    $all('[data-filter]').forEach(function (b) { b.addEventListener('click', function () { listFilter = b.dataset.filter; route(); }); });
    var q = $('#q');
    q.addEventListener('input', function () {
      listQuery = q.value; route();
      var nq = $('#q'); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length);
    });
  };

  function reviewView() {
    var items = TRY.content.all().filter(function (i) { return i.status === 'in_review'; });
    return '<div class="admin-top"><div><div class="eyebrow">Publishing</div><h1>Review queue</h1></div></div>' +
      '<p class="muted" style="max-width:64ch">Every piece of content is reviewed by a program lead before young people can see it. Check it for accuracy, tone, safety, and alignment with CRM.</p>' +
      (items.length ? '<div class="stack">' + items.map(function (i) {
        return '<div class="card"><div class="row"><span class="skill-icon">' + icon(S[i.type].icon, 20) + '</span><div style="flex:1;min-width:200px"><div class="eyebrow" style="margin:0">' + esc(S[i.type].label) + ': ' + esc(itemSubtitle(i)) + '</div><h3 style="margin:2px 0">' + esc(i.title) + '</h3>' +
          '<div class="tiny muted">Submitted by ' + esc(i.submittedBy || i.createdBy || 'unknown') + ', ' + esc(TRY.timeAgo(i.updatedAt)) + '</div></div>' +
          '<a class="btn small secondary" href="#/edit/' + i.id + '">Open & review</a></div></div>';
      }).join('') + '</div>' : '<div class="empty">The review queue is empty.</div>');
  }

  /* ---------- Editor ---------- */
  var editorMode = 'edit';
  var dirty = false;          // unsaved edits in the open form
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  function fieldHTML(f, item, readonly) {
    var v = item[f.k];
    var id = 'f-' + f.k, dis = readonly ? ' disabled' : '', req = f.req ? ' required' : '';
    var label = '<label for="' + id + '">' + esc(f.label) + (f.req ? '' : ' <span class="muted">(optional)</span>') + '</label>';
    if (f.type === 'textarea') return '<div class="field">' + label + '<textarea id="' + id + '" name="' + f.k + '" rows="' + (f.rows || 5) + '"' + dis + req + '>' + esc(v || '') + '</textarea>' +
      '<span class="hint">Formatting: leave a blank line for a new paragraph. Start a line with "- " for a bullet. Use **bold**, *italic*, ### heading, [link text](https://…)</span></div>';
    if (f.type === 'select') return '<div class="field">' + label + '<select id="' + id + '" name="' + f.k + '"' + dis + req + '>' + f.options.map(function (o) { return '<option value="' + esc(o.v) + '"' + (o.v === (v || '') ? ' selected' : '') + '>' + esc(o.l) + '</option>'; }).join('') + '</select></div>';
    if (f.type === 'checkbox') return '<div class="field"><label class="check"><input type="checkbox" id="' + id + '" name="' + f.k + '"' + (v ? ' checked' : '') + dis + '> ' + esc(f.label) + '</label></div>';
    return '<div class="field">' + label + '<input type="' + f.type + '" id="' + id + '" name="' + f.k + '" value="' + esc(v || '') + '"' + (f.max ? ' maxlength="' + f.max + '"' : '') + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + dis + req + '></div>';
  }

  function editorView(id, newType) {
    var item = id ? TRY.content.get(id) : null;
    if (id && !item) return '<div class="empty">That item no longer exists. <a href="#/dashboard">Back to dashboard</a></div>';
    var type = item ? item.type : newType;
    if (!S[type]) return '<div class="empty">Unknown content type.</div>';
    if (!item) {
      item = { type: type, status: 'draft' };
      if (type === 'announcement') item.date = TRY.ymd(new Date());
      if (type === 'theme') item.month = TRY.ym(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1));
    }
    var readonly = !!item.id && !canEdit(item);
    var st = item.status;
    var steps = ['draft', 'in_review', 'published'];
    var actions = '';
    if (!readonly) actions += '<button class="btn block secondary" data-do="save">Save ' + (st === 'published' ? 'changes (stays live)' : 'draft') + '</button>';
    if (st === 'draft') actions += '<button class="btn block" data-do="submit">Submit for review</button>';
    if (st === 'in_review' && isLead()) {
      actions += '<button class="btn block" data-do="approve">' + icon('checkin', 16) + ' Approve & publish</button><button class="btn block secondary" data-do="return">Return with notes</button>';
    }
    if (st === 'in_review' && !isLead()) actions += '<button class="btn block secondary" data-do="withdraw">Withdraw to draft</button><p class="tiny muted" style="margin:4px 0 0">Waiting for a program lead to review.</p>';
    if (st === 'published' && isLead()) actions += '<button class="btn block secondary" data-do="unpublish">Unpublish</button>';
    if (st === 'published' && !isLead()) actions += '<p class="small muted" style="margin:0">This is live. Ask a program lead to make changes or unpublish it.</p>';
    if (st === 'archived' && isLead()) actions += '<button class="btn block secondary" data-do="restore">Restore to draft</button>';
    if (item.id && canDelete(item)) actions += '<button class="btn block danger" data-do="delete">' + icon('trash', 16) + ' Delete</button>';

    var selfReview = st === 'in_review' && isLead() && (item.submittedBy === user.name);
    return '<a class="btn ghost small" href="#/type/' + type + '" style="margin-left:-10px">' + icon('back', 16) + ' ' + esc(S[type].plural) + '</a>' +
      '<div class="admin-top"><div><div class="eyebrow">' + esc(S[type].label) + '</div><h1>' + (item.id ? esc(item.title) : 'New ' + esc(S[type].label.toLowerCase())) + '</h1></div></div>' +
      '<div class="editor"><div>' +
      '<div class="tabs" role="tablist"><button class="tab" role="tab" data-mode="edit" aria-selected="' + (editorMode === 'edit') + '">' + icon('edit', 15) + (readonly ? 'Details' : 'Edit') + '</button><button class="tab" role="tab" data-mode="preview" aria-selected="' + (editorMode === 'preview') + '">' + icon('eye', 15) + 'Preview as youth</button></div>' +
      '<form id="ed" class="card"' + (editorMode === 'preview' ? ' hidden' : '') + ' novalidate>' + S[type].fields.map(function (f) { return fieldHTML(f, item, readonly); }).join('') + '</form>' +
      '<div id="pv" class="preview-frame"' + (editorMode === 'edit' ? ' hidden' : '') + '></div>' +
      '</div><aside class="editor-side"><div class="card">' +
      '<div class="row"><b>Status</b><span class="spacer"></span>' + statusBadge(st) + '</div>' +
      '<ul class="workflow">' + steps.map(function (s) { return '<li class="' + (steps.indexOf(st) >= steps.indexOf(s) ? 'on' : '') + '">' + STATUS_LABEL[s] + '</li>'; }).join('') + '</ul>' +
      (item.reviewNote && st === 'draft' ? '<div class="review-note"><b>Changes requested:</b><br>' + esc(item.reviewNote) + '</div>' : '') +
      (selfReview ? '<div class="review-note">You submitted this yourself. If possible, have a second program lead approve it.</div>' : '') +
      '<div class="stack">' + actions + '</div>' +
      (item.id ? '<p class="tiny muted" style="margin:14px 0 0">Created by ' + esc(item.createdBy || '—') + ', ' + esc(TRY.fmtDate(item.createdAt)) +
        (item.reviewedBy && st === 'published' ? '<br>Approved by ' + esc(item.reviewedBy) : '') + '<br>Last updated ' + esc(TRY.timeAgo(item.updatedAt)) + '</p>' : '') +
      '</div>' +
      '<div class="card flat" style="margin-top:12px"><b class="small">Review checklist</b><ul class="small muted" style="padding-left:1.1em;margin:6px 0 0"><li>Accurate to CRM and reviewed by a CRM-trained leader</li><li>Warm, youth-friendly, non-judgmental tone</li><li>No names or personal details of young people</li><li>Links go to trusted sites (https)</li><li>Not tied to any one school</li></ul></div>' +
      '</aside></div>';
  }
  editorView.after = function (id, newType) {
    var form = $('#ed');
    if (!form) return;
    var existing = id ? TRY.content.get(id) : null;
    var type = existing ? existing.type : newType;
    var fields = S[type].fields;

    function collect() {
      var it = existing ? JSON.parse(JSON.stringify(existing)) : { type: type, status: 'draft' };
      fields.forEach(function (f) {
        var el = form.elements[f.k];
        if (!el) return;
        it[f.k] = f.type === 'checkbox' ? el.checked : el.value.trim();
      });
      return it;
    }
    function validate(it) {
      for (var i = 0; i < fields.length; i++) {
        var f = fields[i], v = it[f.k];
        if (f.req && !v) { TRY.toast('Please fill in: ' + f.label); form.elements[f.k].focus(); return false; }
        if (f.type === 'url' && v && !/^https:\/\/[^\s]+\.[^\s]+/.test(v)) { TRY.toast(f.label + ' must start with https://'); form.elements[f.k].focus(); return false; }
      }
      if (it.type === 'event' && it.end && it.start && it.end < it.start) { TRY.toast('The event ends before it starts'); form.elements.end.focus(); return false; }
      return true;
    }
    function renderPreview() {
      $('#pv').innerHTML = '<div class="tiny muted" style="margin-bottom:10px">' + icon('eye', 14) + ' This is how young people will see it' + (type !== 'announcement' && type !== 'theme' ? ' when they open it' : '') + '.</div>' +
        TRY.render.detail(collect()) +
        ((type === 'event' || type === 'activity' || type === 'resource') ? '<div class="section"><div class="tiny muted" style="margin-bottom:8px">In lists:</div>' + TRY.render[type + 'Card'](collect()) + '</div>' : '');
      $all('#pv a').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
    }
    $all('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        editorMode = b.dataset.mode;
        $all('[data-mode]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        form.hidden = editorMode !== 'edit';
        $('#pv').hidden = editorMode !== 'preview';
        if (editorMode === 'preview') renderPreview();
      });
    });
    if (editorMode === 'preview') renderPreview();

    function persist() {
      var it = collect();
      if (!validate(it)) return null;
      dirty = false;
      return TRY.content.save(it, user);
    }
    form.addEventListener('input', function () {
      if (dirty) return;
      dirty = true;
      var n = document.createElement('div');
      n.className = 'dirty-note'; n.setAttribute('role', 'status');
      n.textContent = 'You have unsaved changes.';
      var side = $('.editor-side .card'); if (side) side.insertBefore(n, side.firstChild);
    });
    $all('[data-do]').forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.dataset.do, saved;
        if (act === 'save') {
          saved = persist(); if (!saved) return;
          TRY.toast('Saved'); location.hash = '#/edit/' + saved.id; route();
        } else if (act === 'submit') {
          saved = persist(); if (!saved) return;
          TRY.content.setStatus(saved.id, 'in_review', user);
          TRY.toast('Submitted for review'); location.hash = '#/edit/' + saved.id; route();
        } else if (act === 'approve') {
          if (form.elements[fields[0].k] && !form.elements[fields[0].k].disabled) { saved = persist(); if (!saved) return; }
          confirmBox('Publish this?', 'It will be visible to every young person using the app right away.', 'Approve & publish', function () {
            TRY.content.setStatus(id, 'published', user);
            TRY.toast('Published'); route();
          });
        } else if (act === 'return') {
          confirmBox('Return for changes', 'The item goes back to draft with your note so the author can revise it.', 'Return to author', function (note) {
            TRY.content.setStatus(id, 'draft', user, note);
            TRY.toast('Returned with notes'); route();
          }, 'What needs to change?');
        } else if (act === 'withdraw') {
          TRY.content.setStatus(id, 'draft', user); TRY.toast('Moved back to draft'); route();
        } else if (act === 'unpublish') {
          confirmBox('Unpublish?', 'Young people will no longer see this. You can restore it later.', 'Unpublish', function () {
            TRY.content.setStatus(id, 'archived', user); TRY.toast('Unpublished'); route();
          });
        } else if (act === 'restore') {
          TRY.content.setStatus(id, 'draft', user); TRY.toast('Restored to draft'); route();
        } else if (act === 'delete') {
          confirmBox('Delete permanently?', 'This can’t be undone. To hide it but keep it, unpublish it instead.', 'Delete', function () {
            TRY.content.remove(id, user); TRY.toast('Deleted'); location.hash = '#/type/' + type;
          });
        }
      });
    });
  };

  /* ---------- Log & settings ---------- */
  function logView() {
    return '<div class="admin-top"><div><div class="eyebrow">Accountability</div><h1>Activity log</h1></div></div>' +
      '<p class="muted">Every change to program content is recorded here. Youth activity is never logged.</p><div class="card">' + logList(TRY.content.auditLog().slice(0, 150)) + '</div>';
  }

  function settingsView() {
    return '<div class="admin-top"><div><div class="eyebrow">Program</div><h1>Privacy & settings</h1></div></div>' +
      '<div class="card"><h3>' + icon('lock', 18) + ' What admins can and can’t see</h3><div class="grid grid-2" style="margin-top:10px">' +
      '<div><b class="small">You can manage</b><ul class="small"><li>Educational resources</li><li>Monthly wellness themes</li><li>Announcements</li><li>Creative activities</li><li>Events and workshops</li></ul></div>' +
      '<div><b class="small">You can’t see (by design)</b><ul class="small"><li>Individual check-ins or zones</li><li>Reflections and journal entries</li><li>Personal resource kits</li><li>Which young person did what</li></ul></div></div>' +
      '<p class="small muted" style="margin:0">Young people’s data never leaves their device, so there is nothing for this dashboard to load. If the program later wants anonymous, aggregate insights (e.g. “60% of check-ins this month were in the Resilient Zone”), that must be opt-in, anonymous, and reviewed with families and the program’s advisors first.</p></div>' +
      '<div class="card section"><h3>Sign-in</h3><p class="small">You’re signed in as <b>' + esc(user.name) + '</b> (' + roleName(user.role) + '). This prototype uses a demo sign-in with no password. Before launch, switch to real accounts so only authorized program leaders can sign in (README → “Going to production”).</p></div>' +
      (isLead() ? '<div class="card section"><h3>Starter content</h3><p class="small">Replace everything with the original starter content. This removes all your changes in this browser.</p><button class="btn danger" id="reset">' + icon('refresh', 16) + ' Reset to starter content</button></div>' : '');
  }
  settingsView.after = function () {
    var r = $('#reset');
    if (r) r.addEventListener('click', function () {
      confirmBox('Reset all content?', 'All content edits made in this browser will be replaced with the starter content.', 'Reset', function () {
        TRY.content.resetToStarter(user); TRY.toast('Content reset'); route();
      });
    });
  };

  /* ---------- router ---------- */
  var ROUTES = [
    [/^\/?(dashboard)?$/, dashboard, 'dashboard'],
    [/^\/review$/, reviewView, 'review'],
    [/^\/type\/(\w+)$/, listView, 'type'],
    [/^\/edit\/([\w-]+)$/, editorView, 'edit'],
    [/^\/new\/(\w+)$/, function (t) { return editorView(null, t); }, 'new'],
    [/^\/log$/, logView, 'log'],
    [/^\/settings$/, settingsView, 'settings']
  ];
  var lastPath = '';
  function route() {
    if (!user) return;
    var path = (location.hash || '#/dashboard').slice(1);
    if (dirty && path !== lastPath) {
      if (!window.__leaveOk) {
        var target = location.hash;
        history.replaceState(null, '', '#' + lastPath);
        confirmBox('Leave without saving?', 'Your changes to this item haven\u2019t been saved.', 'Leave anyway', function () {
          dirty = false; window.__leaveOk = true; location.hash = target;
        });
        return;
      }
    }
    window.__leaveOk = false;
    dirty = false;
    if (path !== lastPath && !/^\/(edit|new)\//.test(path)) editorMode = 'edit';
    if (path !== lastPath && /^\/type\//.test(path) && !/^\/type\//.test(lastPath)) { listFilter = 'all'; listQuery = ''; }
    lastPath = path;
    var view = null, args = [], nav = '';
    for (var i = 0; i < ROUTES.length; i++) {
      var m = path.match(ROUTES[i][0]);
      if (m) { view = ROUTES[i][1]; args = m.slice(1); nav = ROUTES[i][2]; break; }
    }
    if (!view) { view = dashboard; nav = 'dashboard'; args = []; }
    if (nav === 'type') nav = 'type-' + args[0];
    if (nav === 'edit') { var it = TRY.content.get(args[0]); nav = it ? 'type-' + it.type : ''; }
    if (nav === 'new') nav = 'type-' + args[0];
    if (view === dashboard) args = [];
    root.innerHTML = view.apply(null, args);
    var after = view.after || (nav.indexOf('type-') === 0 && /^\/(edit|new)\//.test(path) ? editorView.after : null);
    if (/^\/new\//.test(path)) editorView.after(null, args[0]);
    else if (after) after.apply(null, args);
    $all('[data-nav]').forEach(function (a) { a.classList.toggle('active', a.dataset.nav === nav); });
    updateCount();
    document.title = 'Admin | Resilient Youth';
  }

  function init() {
    user = TRY._settings.read('admin.session', null);
    if (!user) { loginView(); }
    else { shell(); route(); }
    window.addEventListener('hashchange', function () { route(); window.scrollTo(0, 0); });
  }
  document.addEventListener('DOMContentLoaded', init);
})(window.TRY);
