// How often to draw: every screen refresh while someone plays, 30 a second when nobody is looking closely. 30 is the floor: App.start() counts at most 0.05 s per frame, so below 20 the city would run in slow motion.
export const IDLE = 30, SLOW = 30, PANELS = new Set(['map', 'pass', 'set']);
/** s: { saver, focus, open: name of the open panel, mode: the player's, idle: seconds without input } */
export const slow = s => !!s.saver || !s.focus || PANELS.has(s.open) || (s.idle > IDLE && s.mode !== 'ride'); // passengers watch the view without touching anything
export class Pace {
  constructor(app) {
    this.app = app; this.saver = localStorage.getItem('odc.saver') === '1'; this.touched = performance.now(); this.last = -1e9; this.slow = this.held = false; const wake = () => { this.touched = performance.now(); };
    for (const e of ['keydown', 'keyup', 'mousemove', 'mousedown', 'wheel', 'touchstart', 'touchmove', 'touchend', 'focus']) addEventListener(e, wake, { capture: true, passive: true });
  }
  setSaver(v) { this.saver = v; localStorage.setItem('odc.saver', v ? '1' : '0'); }
  /** true when this screen refresh (ms) should be drawn */
  due(now) {
    const A = this.app, I = A.input; if (A.shot || A.booting) { this.slow = this.held = false; return true; }
    if (I && (I.move.x || I.move.y || I.look.x || I.look.y || I.gas || I.keys?.size)) this.touched = now; // a held key, stick or finger sends no events
    const s = { saver: false, focus: document.hasFocus(), open: A.ui?.open, mode: A.player?.mode, idle: (now - this.touched) / 1000 }, away = slow(s);
    this.slow = away || this.saver; this.held = this.saver && !away; // held: someone is playing at 30, so a computer that cannot keep up still has to give up quality
    if (this.slow && now - this.last < 1000 / SLOW - 3) return false; // 3 ms early is fine: refreshes do not come at exact times
    this.last = now; return true;
  }
}
