// Shared app context (filled in by main.js) so screens can navigate and drive the globe.
import { S, regionLevels } from './state.js';
import { closeDash } from './hud.js';
import { Audio } from './audio.js';

export const G = {
  globe: null,
  current: null,
  cleanups: [],
  syncGlobe(instant) {
    if (!G.globe) return;
    G.globe.setLevels(regionLevels(), instant);
    G.globe.setAll(S.finished ? 1 : 0, instant);
  },
  onLeave(fn) { G.cleanups.push(fn); },
  async go(name, params) {
    closeDash();
    G.cleanups.forEach(fn => { try { fn(); } catch (e) {} }); G.cleanups = [];
    document.getElementById('beacons').innerHTML = '';
    Audio.stopVO();
    G.current = name;
    const mod = await import(`./screens/${name}.js`);
    await mod.default(params || {});
  },
};
