/* Shared helpers used by both the youth app and the admin dashboard.
   Everything hangs off one global (window.TRY) so the app works with plain
   <script> tags: no build step, and it even runs when index.html is opened
   straight from disk. */
window.TRY = window.TRY || {};

(function (TRY) {
  'use strict';

  // Escape text before it goes into HTML. Use this on ANY user/admin text.
  TRY.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // A tiny, safe Markdown subset for admin-written content:
  // paragraphs, "- " bullet lists, "### " sub-headings, **bold**, *italic*, [links](https://...)
  // Text is escaped FIRST, so no raw HTML from content can ever run.
  TRY.md = function (text) {
    var lines = TRY.esc(text || '').split(/\r?\n/);
    var html = '', para = [], inList = false;
    function flush() { if (para.length) { html += '<p>' + para.join(' ') + '</p>'; para = []; } }
    lines.forEach(function (raw) {
      var l = raw.trim();
      if (/^[-*] /.test(l)) {
        flush();
        if (!inList) { html += '<ul>'; inList = true; }
        html += '<li>' + l.slice(2) + '</li>';
        return;
      }
      if (inList) { html += '</ul>'; inList = false; }
      if (!l) { flush(); return; }
      if (/^### /.test(l)) { flush(); html += '<h4>' + l.slice(4) + '</h4>'; return; }
      para.push(l);
    });
    flush();
    if (inList) html += '</ul>';
    return html
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  };

  TRY.uid = function () {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  };

  TRY.pad = function (n) { return (n < 10 ? '0' : '') + n; };

  // "YYYY-MM-DD" for a Date, in local time
  TRY.ymd = function (d) {
    return d.getFullYear() + '-' + TRY.pad(d.getMonth() + 1) + '-' + TRY.pad(d.getDate());
  };
  TRY.ym = function (d) { return d.getFullYear() + '-' + TRY.pad(d.getMonth() + 1); };

  TRY.fmtDate = function (iso, opts) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString(undefined, opts || { month: 'short', day: 'numeric', year: 'numeric' });
  };
  TRY.fmtDateTime = function (iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) +
      ' · ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  };
  TRY.fmtMonth = function (ym) {
    if (!ym) return '';
    var p = ym.split('-');
    var d = new Date(+p[0], +p[1] - 1, 1);
    return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  };
  TRY.timeAgo = function (iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
    if (s < 86400 * 7) return Math.floor(s / 86400) + ' days ago';
    return TRY.fmtDate(iso);
  };

  TRY.prefersReducedMotion = function () {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  };

  // Download a text file (used for .ics calendar files and data export)
  TRY.download = function (filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  TRY.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(TRY._toastTimer);
    TRY._toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  };

  // Simple line icons (stroke = currentColor)
  var ICONS = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    learn: '<path d="M2 7l10-4 10 4-10 4z"/><path d="M6 9v5c0 2 3 3.5 6 3.5s6-1.5 6-3.5V9"/>',
    checkin: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
    skills: '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>',
    community: '<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M2.5 20c.6-3.4 2.8-5 5.5-5s4.9 1.6 5.5 5"/><path d="M14 15.2c.8-.3 1.6-.4 2.5-.4 2.3 0 4 1.4 4.5 4.2"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    support: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4" height="7" rx="1.5"/><rect x="17.5" y="13" width="4" height="7" rx="1.5"/>',
    tracking: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="10.5" opacity=".5"/>',
    resourcing: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
    grounding: '<path d="M3 20h18"/><path d="M6 20c0-5 2.5-9 6-9s6 4 6 9"/><circle cx="12" cy="6" r="2.5"/>',
    gesturing: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10.5V4a1.5 1.5 0 0 1 3 0v7"/><path d="M14 10.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4l-1.8-3.2a1.5 1.5 0 0 1 2.6-1.5L8 14"/>',
    'help-now': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    'shift-stay': '<path d="M4 8h13l-3-3"/><path d="M20 16H7l3 3"/>',
    art: '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M12 21c-1.5-2 0-4 2-4h2.5"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    dance: '<circle cx="13" cy="4" r="2"/><path d="M8 9l4-2 3 3 3 1"/><path d="M12 7l-1 6 3 3-1 5"/><path d="M11 13l-4 3-2 4"/>',
    poetry: '<path d="M20 4c-8 0-14 6-14 14v2"/><path d="M6 14c4 0 8-2 10-6"/>',
    writing: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    megaphone: '<path d="M3 10v4l13 5V5z"/><path d="M7 14.5l1.5 5.5H11l-1-4.6"/><path d="M19 9.5a3 3 0 0 1 0 5"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v16H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M4 20.5A1.5 1.5 0 0 0 5.5 22H20"/>',
    pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    message: '<path d="M4 5h16v11H9l-5 4z"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    logout: '<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'
  };
  TRY.icon = function (name, size, cls) {
    var s = size || 20;
    return '<svg class="ico ' + (cls || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.sparkle) + '</svg>';
  };
})(window.TRY);
