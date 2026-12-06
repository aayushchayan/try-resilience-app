/* HTML for program content (themes, events, activities, resources,
   announcements). Shared by the youth app and the admin "preview" so admins
   see exactly what young people will see. */
window.TRY = window.TRY || {};

(function (TRY) {
  'use strict';
  var esc = TRY.esc, icon = TRY.icon;

  function dateBadge(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '<div class="event-date"><b>?</b></div>';
    return '<div class="event-date"><span>' + esc(d.toLocaleDateString(undefined, { month: 'short' })) + '</span><b>' + d.getDate() + '</b></div>';
  }

  var R = {};

  R.themeCard = function (t, opts) {
    if (!t) return '';
    var sk = t.skill ? TRY.skill(t.skill) : null;
    return '<div class="theme-card">' +
      '<div class="eyebrow">' + esc(TRY.fmtMonth(t.month)) + ' theme</div>' +
      '<h2 style="margin-bottom:4px">' + esc(t.title) + '</h2>' +
      '<p class="muted" style="margin-bottom:6px">' + esc(t.summary) + '</p>' +
      (t.affirmation ? '<p class="affirm">“' + esc(t.affirmation) + '”</p>' : '') +
      '<div class="row">' +
      (sk ? '<a class="btn small" href="#/skills/' + esc(sk.id) + '">' + icon(sk.id, 16) + ' Skill of the month: ' + esc(sk.name) + '</a>' : '') +
      ((opts && opts.full) ? '' : '<a class="btn small secondary" href="#/community/theme">Explore the theme</a>') +
      '</div></div>';
  };

  R.themeDetail = function (t) {
    if (!t) return '<div class="empty">No theme published yet.</div>';
    return R.themeCard(t, { full: true }) + '<div class="card flat prose" style="margin-top:16px">' + TRY.md(t.body) + '</div>';
  };

  R.announcement = function (a) {
    return '<article class="card flat">' +
      '<div class="row" style="margin-bottom:6px">' +
      (a.pinned ? '<span class="pill">' + icon('pin', 13) + ' Pinned</span>' : '') +
      '<span class="tiny muted">' + esc(TRY.fmtDate(a.date + 'T12:00')) + '</span></div>' +
      '<h3>' + esc(a.title) + '</h3><div class="prose">' + TRY.md(a.body) + '</div></article>';
  };

  R.activityCard = function (a) {
    return '<a class="card link" href="#/community/activity/' + esc(a.id) + '">' +
      '<div class="skill-tile"><div class="skill-icon">' + icon(a.category, 24) + '</div><div>' +
      '<div class="eyebrow" style="margin:0">' + esc(TRY.categoryName('activity', a.category)) + '</div>' +
      '<h3>' + esc(a.title) + '</h3><p>' + esc(a.summary) + '</p>' + (a.duration ? '<div class="meta" style="margin:8px 0 0"><span>' + icon('clock', 15) + esc(a.duration) + '</span></div>' : '') + '</div></div></a>';
  };

  R.activityDetail = function (a) {
    var sk = a.skill ? TRY.skill(a.skill) : null;
    return '<div class="row" style="margin-bottom:12px"><div class="skill-icon lg">' + icon(a.category, 30) + '</div><div>' +
      '<div class="eyebrow" style="margin:0">' + esc(TRY.categoryName('activity', a.category)) + '</div>' +
      '<h1 style="margin:0">' + esc(a.title) + '</h1></div></div>' +
      '<p class="muted">' + esc(a.summary) + '</p>' +
      '<div class="meta">' +
      (a.duration ? '<span>' + icon('clock', 15) + esc(a.duration) + '</span>' : '') +
      (a.materials ? '<span>' + icon('list', 15) + esc(a.materials) + '</span>' : '') +
      '</div>' +
      '<div class="card flat prose">' + TRY.md(a.body) + '</div>' +
      (sk ? '<div class="card flat" style="margin-top:14px"><div class="skill-tile"><div class="skill-icon">' + icon(sk.id, 22) + '</div><div><div class="eyebrow" style="margin:0">Connected skill</div><h3>' + esc(sk.name) + '</h3><p>' + esc(sk.tag) + '</p></div><span class="spacer"></span><a class="btn small secondary" href="#/practice/' + esc(sk.id) + '">Practice</a></div></div>' : '');
  };

  R.eventCard = function (e) {
    return '<a class="card link" href="#/community/event/' + esc(e.id) + '"><div class="event-row">' + dateBadge(e.start) +
      '<div style="min-width:0"><h3>' + esc(e.title) + '</h3>' +
      '<div class="meta"><span>' + icon('clock', 14) + esc(TRY.fmtDateTime(e.start)) + '</span>' +
      (e.format ? '<span>' + icon('pin', 14) + esc(e.format) + '</span>' : '') + '</div>' +
      '<p class="small muted" style="margin:0">' + esc(e.summary) + '</p></div></div></a>';
  };

  var KIND = { workshop: 'Wellness workshop', community: 'Community event', education: 'Educational initiative', creative: 'Creative session' };
  R.eventDetail = function (e) {
    var past = new Date(e.end || e.start) < new Date();
    var reg = e.registrationUrl && /^https:\/\//.test(e.registrationUrl);
    return '<div class="eyebrow">' + esc(KIND[e.kind] || 'Event') + '</div><h1>' + esc(e.title) + '</h1>' +
      '<div class="meta" style="font-size:.95rem">' +
      '<span>' + icon('calendar', 16) + esc(TRY.fmtDateTime(e.start)) + (e.end ? ' – ' + esc(new Date(e.end).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })) : '') + '</span>' +
      (e.format ? '<span>' + icon('pin', 16) + esc(e.format) + (e.location ? ': ' + esc(e.location) : '') + '</span>' : '') +
      (e.audience ? '<span>' + icon('community', 16) + esc(e.audience) + '</span>' : '') +
      '</div>' +
      '<p class="prose">' + esc(e.summary) + '</p>' +
      (e.body ? '<div class="card flat prose">' + TRY.md(e.body) + '</div>' : '') +
      '<div class="row" style="margin-top:16px">' +
      (past ? '<span class="pill">This event has ended</span>' :
        (reg ? '<a class="btn" href="' + esc(e.registrationUrl) + '" target="_blank" rel="noopener">Register</a>' : '<span class="pill">Registration details coming soon</span>') +
        '<button class="btn secondary" data-action="ics" data-id="' + esc(e.id) + '">' + icon('download', 16) + ' Add to calendar</button>') +
      '</div>';
  };

  R.resourceCard = function (r) {
    return '<a class="card link" href="#/community/resource/' + esc(r.id) + '">' +
      '<div class="eyebrow">' + esc(TRY.categoryName('resource', r.category)) + '</div>' +
      '<h3>' + esc(r.title) + '</h3><p class="small muted">' + esc(r.summary) + '</p>' + (r.readTime ? '<div class="meta" style="margin:8px 0 0"><span>' + icon('clock', 15) + esc(r.readTime) + ' read</span></div>' : '') + '</a>';
  };

  R.resourceDetail = function (r) {
    var link = r.url && /^https:\/\//.test(r.url);
    return '<div class="eyebrow">' + esc(TRY.categoryName('resource', r.category)) + (r.readTime ? ', ' + esc(r.readTime) + ' read' : '') + '</div>' +
      '<h1>' + esc(r.title) + '</h1><p class="muted">' + esc(r.summary) + '</p>' +
      (r.body ? '<div class="card flat prose">' + TRY.md(r.body) + '</div>' : '') +
      (link ? '<p style="margin-top:14px"><a class="btn secondary" href="' + esc(r.url) + '" target="_blank" rel="noopener">Learn more (opens a new site) ' + icon('arrow', 16) + '</a></p>' : '');
  };

  // Full-page view of any item (used by admin preview)
  R.detail = function (item) {
    switch (item.type) {
      case 'theme': return R.themeDetail(item);
      case 'announcement': return R.announcement(item);
      case 'activity': return R.activityDetail(item);
      case 'event': return R.eventDetail(item);
      case 'resource': return R.resourceDetail(item);
    }
    return '';
  };

  // .ics calendar file for an event
  R.ics = function (e) {
    function stamp(local) {
      var d = new Date(local);
      return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    }
    function clean(s) { return String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n'); }
    var end = e.end || new Date(new Date(e.start).getTime() + 3600000).toISOString();
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Youth Resilience App//EN', 'BEGIN:VEVENT',
      'UID:' + e.id + '@youth-resilience-app', 'DTSTAMP:' + stamp(new Date()),
      'DTSTART:' + stamp(e.start), 'DTEND:' + stamp(end),
      'SUMMARY:' + clean(e.title), 'DESCRIPTION:' + clean(e.summary),
      'LOCATION:' + clean((e.format || '') + (e.location ? ' - ' + e.location : '')),
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
  };

  TRY.render = R;
})(window.TRY);
