/* Private, on-device data for young people
   -----------------------------------------
   Check-ins, reflections, resource kit, and practice log are stored ONLY in
   this browser on the young person's own device. Nothing here is ever sent to a
   server, and the admin dashboard (admin.html) does not load this file.
   If you ever add accounts or sync, keep this data end-to-end private and get
   clear consent first (see README, "Privacy design"). */
window.TRY = window.TRY || {};

(function (TRY) {
  'use strict';
  var read = TRY._settings.read, write = TRY._settings.write, remove = TRY._settings.remove;

  var P = 'private.';
  TRY.private = {
    checkins: function () { return read(P + 'checkins', []); },
    addCheckin: function (c) {
      var list = this.checkins();
      c.id = TRY.uid(); c.at = new Date().toISOString();
      list.unshift(c);
      write(P + 'checkins', list.slice(0, 500));
      return c;
    },
    deleteCheckin: function (id) {
      write(P + 'checkins', this.checkins().filter(function (c) { return c.id !== id; }));
    },
    reflections: function () { return read(P + 'reflections', []); },
    addReflection: function (r) {
      var list = this.reflections();
      r.id = TRY.uid(); r.at = new Date().toISOString();
      list.unshift(r);
      write(P + 'reflections', list);
      return r;
    },
    deleteReflection: function (id) {
      write(P + 'reflections', this.reflections().filter(function (r) { return r.id !== id; }));
    },
    kit: function () {
      return read(P + 'kit', { people: [], places: [], memories: [], strengths: [], gestures: [] });
    },
    saveKit: function (kit) { write(P + 'kit', kit); },
    practiceLog: function () { return read(P + 'practice', []); },
    logPractice: function (entry) {
      var list = this.practiceLog();
      entry.id = TRY.uid(); entry.at = new Date().toISOString();
      list.unshift(entry);
      write(P + 'practice', list.slice(0, 500));
    },
    profile: function () { return read(P + 'profile', { nickname: '', welcomed: false }); },
    saveProfile: function (p) { write(P + 'profile', p); },
    exportAll: function () {
      return {
        exportedAt: new Date().toISOString(),
        note: 'Your private data from the youth resilience app. Only you have this file.',
        profile: this.profile(), checkins: this.checkins(), reflections: this.reflections(),
        resourceKit: this.kit(), practice: this.practiceLog()
      };
    },
    wipe: function () {
      ['checkins', 'reflections', 'kit', 'practice', 'profile'].forEach(function (k) { remove(P + k); });
    }
  };
})(window.TRY);
