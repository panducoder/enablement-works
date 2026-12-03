// SCORM 1.2 runtime wrapper (falls back to SCORM 2004 API if that is all the LMS offers, and to no-op standalone).
let api = null, ver = null, live = false, interactionCount = 0;
const startedAt = Date.now();

function find(win, key) {
  let n = 0;
  try {
    while (win && !win[key] && win.parent && win.parent !== win && n < 12) { win = win.parent; n++; }
    return win && win[key] ? win[key] : null;
  } catch (e) { return null; }
}

function locate() {
  let a = find(window, 'API');
  if (!a && window.opener) a = find(window.opener, 'API');
  if (a) { ver = '1.2'; return a; }
  a = find(window, 'API_1484_11');
  if (!a && window.opener) a = find(window.opener, 'API_1484_11');
  if (a) { ver = '2004'; return a; }
  return null;
}

// 1.2 key -> 2004 key
const MAP = {
  'cmi.core.lesson_status': 'cmi.completion_status',
  'cmi.core.lesson_location': 'cmi.location',
  'cmi.core.score.raw': 'cmi.score.raw',
  'cmi.core.score.min': 'cmi.score.min',
  'cmi.core.score.max': 'cmi.score.max',
  'cmi.core.student_name': 'cmi.learner_name',
  'cmi.core.student_id': 'cmi.learner_id',
  'cmi.core.entry': 'cmi.entry',
  'cmi.core.exit': 'cmi.exit',
  'cmi.core.session_time': 'cmi.session_time',
  'cmi.suspend_data': 'cmi.suspend_data',
};

function k(key) { return ver === '2004' ? (MAP[key] || key.replace('student_response', 'learner_response')) : key; }

function fmt12(ms) {
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return String(h).padStart(4, '0') + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
}
function fmt2004(ms) { const s = Math.floor(ms / 1000); return 'PT' + Math.floor(s / 3600) + 'H' + Math.floor((s % 3600) / 60) + 'M' + (s % 60) + 'S'; }

export const SCORM = {
  get connected() { return live; },
  get version() { return ver; },
  init() {
    api = locate();
    if (!api) { console.info('[SCORM] No LMS found: standalone mode (progress saved in this browser).'); return false; }
    const r = ver === '2004' ? api.Initialize('') : api.LMSInitialize('');
    live = r === true || r === 'true';
    if (live) {
      const st = this.get('cmi.core.lesson_status');
      if (ver === '1.2' && (st === 'not attempted' || st === '')) this.set('cmi.core.lesson_status', 'incomplete');
      if (ver === '2004' && (st === 'not attempted' || st === 'unknown' || st === '')) this.set('cmi.completion_status', 'incomplete');
      try { interactionCount = parseInt(this.get('cmi.interactions._count'), 10) || 0; } catch (e) { interactionCount = 0; }
      this.commit();
    }
    return live;
  },
  get(key) { if (!live) return ''; try { return String((ver === '2004' ? api.GetValue(k(key)) : api.LMSGetValue(key)) ?? ''); } catch (e) { return ''; } },
  set(key, val) { if (!live) return false; try { return ver === '2004' ? api.SetValue(k(key), String(val)) : api.LMSSetValue(key, String(val)); } catch (e) { return false; } },
  commit() { if (!live) return false; try { return ver === '2004' ? api.Commit('') : api.LMSCommit(''); } catch (e) { return false; } },
  learnerName() {
    const n = this.get('cmi.core.student_name');
    if (!n) return '';
    const parts = n.split(',').map(s => s.trim()).filter(Boolean);
    return parts.length > 1 ? parts[1] : parts[0];
  },
  // status: 'incomplete' | 'completed' | 'passed' | 'failed'
  setStatus(status, scorePct) {
    if (typeof scorePct === 'number') {
      this.set('cmi.core.score.min', 0); this.set('cmi.core.score.max', 100); this.set('cmi.core.score.raw', Math.round(scorePct));
      if (ver === '2004') this.set('cmi.score.scaled', (Math.round(scorePct) / 100).toFixed(2));
    }
    if (ver === '2004') {
      if (status === 'passed' || status === 'failed') { this.set('cmi.completion_status', 'completed'); this.set('cmi.success_status', status); }
      else this.set('cmi.completion_status', status === 'completed' ? 'completed' : 'incomplete');
    } else this.set('cmi.core.lesson_status', status);
    this.commit();
  },
  interaction({ id, response, correct, latencyMs, description }) {
    if (!live) return;
    const n = interactionCount++;
    const base = 'cmi.interactions.' + n + '.';
    this.set(base + 'id', String(id).replace(/[^A-Za-z0-9_\-.]/g, '_').slice(0, 250));
    this.set(base + 'type', 'choice');
    if (ver === '2004') {
      this.set(base + 'learner_response', response);
      this.set(base + 'result', correct === null ? 'neutral' : correct ? 'correct' : 'incorrect');
      if (description) this.set(base + 'description', description.slice(0, 250));
      this.set(base + 'timestamp', new Date().toISOString().slice(0, 19));
    } else {
      this.set(base + 'student_response', response);
      this.set(base + 'result', correct === null ? 'neutral' : correct ? 'correct' : 'wrong');
      this.set(base + 'time', new Date().toTimeString().slice(0, 8));
      if (latencyMs) this.set(base + 'latency', fmt12(latencyMs));
    }
  },
  finish(suspend) {
    if (!live) return;
    const ms = Date.now() - startedAt;
    this.set('cmi.core.session_time', ver === '2004' ? fmt2004(ms) : fmt12(ms));
    this.set('cmi.core.exit', suspend ? 'suspend' : (ver === '2004' ? 'normal' : ''));
    this.commit();
    try { ver === '2004' ? api.Terminate('') : api.LMSFinish(''); } catch (e) {}
    live = false;
  },
};
