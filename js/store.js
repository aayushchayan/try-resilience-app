/* Data layer
   ----------
   Two completely separate stores:

   1. TRY.content  - shared program content (themes, events, activities...).
                     Managed by admins, read by youth. In this prototype it lives
                     in the browser's localStorage; in production it should come
                     from a database (see supabase/schema.sql + README).
                     >>> This object is the ONE place to swap in a real backend. <<<

   Private youth data lives in a separate file, js/private.js, which the
   admin dashboard never loads. */
window.TRY = window.TRY || {};

(function (TRY) {
  'use strict';

  var NS = 'try.v1.';
  var memory = {}; // fallback if localStorage is blocked (private mode, some embeds)

  function read(key, fallback) {
    try {
      var v = window.localStorage.getItem(NS + key);
      if (v == null) return key in memory ? memory[key] : fallback;
      return JSON.parse(v);
    } catch (e) {
      return key in memory ? memory[key] : fallback;
    }
  }
  function write(key, value) {
    memory[key] = value;
    try { window.localStorage.setItem(NS + key, JSON.stringify(value)); } catch (e) { /* memory only */ }
  }
  function remove(key) {
    delete memory[key];
    try { window.localStorage.removeItem(NS + key); } catch (e) { /* ignore */ }
  }
  TRY._settings = { read: read, write: write, remove: remove };

  /* ------------------------------------------------------------------ */
  /* 1. Shared program content                                           */
  /* ------------------------------------------------------------------ */
  function ensureSeeded() {
    if (!read('content.seeded.v2', false)) {
      write('content.items', TRY.buildSeed());
      write('content.audit', []);
      write('content.seeded.v2', true);
    }
  }
  function allItems() { ensureSeeded(); return read('content.items', []); }
  function saveAll(items) { write('content.items', items); }

  function audit(actor, action, item, note) {
    var log = read('content.audit', []);
    log.unshift({
      id: TRY.uid(), at: new Date().toISOString(),
      actor: actor ? actor.name + ' (' + (actor.role === 'lead' ? 'Program lead' : 'Editor') + ')' : 'System',
      action: action, itemId: item && item.id, itemTitle: item && item.title, itemType: item && item.type,
      note: note || ''
    });
    write('content.audit', log.slice(0, 300));
  }

  function sortFor(type, list) {
    var copy = list.slice();
    if (type === 'event') copy.sort(function (a, b) { return String(a.start).localeCompare(String(b.start)); });
    else if (type === 'announcement') copy.sort(function (a, b) {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      return String(b.date).localeCompare(String(a.date));
    });
    else if (type === 'theme') copy.sort(function (a, b) { return String(b.month).localeCompare(String(a.month)); });
    else copy.sort(function (a, b) { return String(a.title).localeCompare(String(b.title)); });
    return copy;
  }

  TRY.content = {
    // Everything, any status (admin only)
    all: function (type) {
      var items = allItems();
      return type ? sortFor(type, items.filter(function (i) { return i.type === type; })) : items;
    },
    // What young people see
    published: function (type) {
      return sortFor(type, allItems().filter(function (i) { return i.type === type && i.status === 'published'; }));
    },
    get: function (id) {
      var items = allItems();
      for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
      return null;
    },
    upcomingEvents: function () {
      var now = new Date();
      return this.published('event').filter(function (e) {
        return new Date(e.end || e.start) >= now;
      });
    },
    // The theme for this month, or the most recent published one
    currentTheme: function () {
      var ym = TRY.ym(new Date());
      var themes = this.published('theme');
      for (var i = 0; i < themes.length; i++) if (themes[i].month === ym) return themes[i];
      var past = themes.filter(function (t) { return t.month <= ym; });
      return past[0] || themes[0] || null;
    },

    // --- write operations (admin) ---
    save: function (item, actor) {
      var items = allItems();
      var now = new Date().toISOString();
      var existing = null;
      for (var i = 0; i < items.length; i++) if (items[i].id === item.id) { existing = i; break; }
      if (existing === null) {
        item.id = item.id || TRY.uid();
        item.createdAt = now;
        item.createdBy = actor ? actor.name : 'Unknown';
        item.status = item.status || 'draft';
        item.updatedAt = now;
        items.push(item);
        audit(actor, 'created', item);
      } else {
        item.updatedAt = now;
        item.updatedBy = actor ? actor.name : 'Unknown';
        items[existing] = item;
        audit(actor, 'edited', item);
      }
      saveAll(items);
      return item;
    },
    setStatus: function (id, status, actor, note) {
      var items = allItems();
      for (var i = 0; i < items.length; i++) {
        if (items[i].id !== id) continue;
        var it = items[i];
        var before = it.status;
        it.status = status;
        it.updatedAt = new Date().toISOString();
        if (status === 'published') {
          it.publishedAt = it.updatedAt;
          it.reviewedBy = actor ? actor.name : '';
          it.reviewNote = '';
        }
        if (status === 'in_review') it.submittedBy = actor ? actor.name : '';
        if (status === 'draft' && before === 'in_review' && note) it.reviewNote = note;
        saveAll(items);
        var verb = {
          published: 'approved and published', in_review: 'submitted for review',
          archived: 'unpublished (archived)', draft: before === 'in_review' ? 'returned with changes requested' : 'moved to draft'
        }[status] || status;
        audit(actor, verb, it, note);
        return it;
      }
      return null;
    },
    remove: function (id, actor) {
      var items = allItems();
      var it = this.get(id);
      saveAll(items.filter(function (i) { return i.id !== id; }));
      audit(actor, 'deleted', it);
    },
    auditLog: function () { ensureSeeded(); return read('content.audit', []); },
    resetToStarter: function (actor) {
      remove('content.seeded.v2');
      ensureSeeded();
      audit(actor, 'reset all content to starter content', null);
    },
    // Lets the youth app pick up admin changes made in another tab
    onChange: function (fn) {
      window.addEventListener('storage', function (e) {
        if (e.key && e.key.indexOf(NS + 'content.') === 0) fn();
      });
    }
  };

})(window.TRY);
