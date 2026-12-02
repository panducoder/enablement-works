import { Globe } from './globe.js';
import { G } from './app.js';
import { load, S, setLocation } from './state.js';
import { Audio } from './audio.js';

const resumed = load();
Audio.setMuted(S.muted);
try { G.globe = new Globe(document.getElementById('globe')); }
catch (e) { console.error('WebGL unavailable', e); document.getElementById('globe').style.background = 'radial-gradient(circle at 60% 50%, #0a2246, #02040a 60%)'; G.globe = null; }
if (G.globe) { G.globe.setLayout('boot'); G.syncGlobe(true); }
window.__G = G; // for debugging and automated tests
G.go('boot', { resumed });
