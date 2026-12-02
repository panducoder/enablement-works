/* Minimal SCORM 1.2 wrapper. Finds the LMS API, falls back to a no-op when run outside an LMS. */
(function (w) {
  var api = null, initialized = false;

  function findAPI(win) {
    var tries = 0;
    while (win && !win.API && win.parent && win.parent !== win && tries < 10) { win = win.parent; tries++; }
    return win && win.API ? win.API : null;
  }

  function getAPI() {
    if (api) return api;
    api = findAPI(w);
    if (!api && w.opener) api = findAPI(w.opener);
    return api;
  }

  var SCORM = {
    connected: false,
    init: function () {
      var a = getAPI();
      if (!a) { console.info('[SCORM] No LMS found - running standalone.'); return false; }
      var r = a.LMSInitialize('');
      initialized = r === 'true' || r === true;
      this.connected = initialized;
      if (initialized && this.get('cmi.core.lesson_status') === 'not attempted') {
        this.set('cmi.core.lesson_status', 'incomplete');
      }
      return initialized;
    },
    get: function (k) { return initialized ? getAPI().LMSGetValue(k) : ''; },
    set: function (k, v) { return initialized ? getAPI().LMSSetValue(k, String(v)) : false; },
    commit: function () { return initialized ? getAPI().LMSCommit('') : false; },
    finish: function () {
      if (!initialized) return false;
      this.commit();
      var r = getAPI().LMSFinish('');
      initialized = false; this.connected = false;
      return r;
    }
  };

  w.SCORM = SCORM;
})(window);
