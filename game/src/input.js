// Input: keyboard and mouse, one map, every control the HUD promises.

const CONTROL_MAP = [
  ['W / S', 'throttle up / down'],
  ['A / D', 'bank left / right'],
  ['Q / E', 'rudder trim — centre the slip ball'],
  ['↑ / ↓', 'pitch climb / sink'],
  ['F', 'flaps'],
  ['G', 'floats down / up'],
  ['Space', 'drop the mail'],
  ['1 / 2', 'choose the priced fork'],
  ['C', 'chase / cockpit camera'],
  ['M', 'emberlight atlas'],
  ['T', 'jetty turnaround'],
  ['V', 'cowl flaps — cool the engine, pay drag'],
  ['L', 'pre-landing checklist card'],
  ['Enter', 'fly again from the debrief'],
];

function bindInput(state, keys, canvas) {
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    startAudio();
    if (k === 'f') { state.flaps = !state.flaps; say(state, state.flaps ? 'FLAPS DOWN — SLOW AND STEADY' : 'FLAPS UP'); }
    if (k === 'g') { state.gear = !state.gear; say(state, state.gear ? 'FLOATS DOWN' : 'FLOATS UP — LESS DRAG'); }
    if ((k === '1' || k === '2') && state.screen === 'fly') { chooseFork(state, Number(k)); ringChime(state.rings); }
    if (k === ' ') { e.preventDefault(); dropMail(state); harbourBell(); }
    if (k === 'v') { state.cowl = !state.cowl; say(state, state.cowl ? 'COWL OPEN — HEAT FALLING, DRAG UP' : 'COWL CLOSED — SLICK AND HOT'); }
    if (k === 'l') state.checklistOpen = !state.checklistOpen;
    if (k === 'c') state.camera = state.camera === 'chase' ? 'cockpit' : 'chase';
    if (k === 'm') state.screen = state.screen === 'atlas' ? 'fly' : 'atlas';
    if (k === 't') state.screen = state.screen === 'turnaround' ? 'fly' : 'turnaround';
    if (state.screen === 'turnaround' && (k === '1' || k === '2')) {
      const done = applyTurnaround(state, state.campaign, Number(k));
      if (done) { state.screen = 'fly'; say(state, done.label + ' — AIRBORNE AGAIN'); }
    }
    if (k === 'enter' && state.screen === 'debrief') Object.assign(state, newSortie());
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointerdown', (e) => {
    startAudio();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    state.bank = x < 0.5 ? -0.38 : 0.38;
    say(state, x < 0.5 ? 'BANK LEFT — TOWARD THE SUN LANE' : 'BANK RIGHT — TOWARD THE WALL');
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    state.throttle = clamp(state.throttle - Math.sign(e.deltaY) * 0.06, 0, 1);
  }, { passive: false });
}

function controlsLine() {
  return CONTROL_MAP.map(([key]) => key).join(' · ');
}
