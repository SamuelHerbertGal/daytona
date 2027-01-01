// Everything beyond lapping: prize money for style, jumps, the pit lane, special weapons, the money truck,
// weather, and saving a race part-way through. These methods are added to Game (game.js).
const SPECIALS = [
  { id: 'jug', name: 'Juggernaut', blurb: 'Your car grows huge and cannot be hurt. Crush everything you touch for 8 seconds.' },
  { id: 'rocket', name: 'Rocket engine', blurb: 'Almost 300 mph for 5 seconds. Anything in the way is flattened.' },
  { id: 'strike', name: 'Airstrike', blurb: 'Calls a bomb down on each of the five cars ahead of you.' },
  { id: 'shock', name: 'Shockwave', blurb: 'Blasts every car around you into the air.' },
  { id: 'slow', name: 'Time warp', blurb: 'Everyone else drives in slow motion for 6 seconds.' },
];
const KILLS = { gun: ['Shot down', 1500], blast: ['Blown up', 1500], crush: ['Crushed', 1500], ram: ['Takedown', 2500], pin: ['Wall crush', 3000], stomp: ['Stomped from above', 4000], zap: ['Electrocuted', 2500], barrel: ['Barrel bomb', 2000] };
const EARN = { purse: 'Finishing place', time: 'Beat the target time', margin: 'Winning margin', clean: 'Never wrecked', kill: 'Wrecks and takedowns', bounty: 'Bounty', truck: 'Money truck', stunt: 'Jumps and stunts', pass: 'Overtakes', cash: 'Cash picked up', smash: 'Things smashed', weather: 'Bad weather bonus' };
// Money in a race: every stunt, takedown and pickup is paid at STYLE of its listed value, and the more of it you
// have made, the slower it grows: it never passes about STYLE_MAX. Winning, and winning fast, is where the money is.
const STYLE = .4, STYLE_MAX = 36000;
const BOUNTY = 8000, TRUCK_PAY = 10000, LAKE_PAY = [6000, 4000, 2500, 2500], PAR = TRK.par, GRAV = 20;
const SKIP_V = 87, SONIC_V = 134.1, DECK = 31; // metres per second: 195 mph to skip on water, 300 mph for the sonic boom. DECK is the height of the blimp's back.
const BLIMP = { s: 2200, d: -71, top: DECK }; // where it hangs
const FEATS = [
  { id: 'sonic', name: 'Sound barrier', how: 'Hit 300 mph.', pay: 6000 },
  { id: 'skip', name: 'Stone skipper', how: 'Skip off the lake three times, like a stone.', pay: 4000 },
  { id: 'water', name: 'Walk on water', how: 'Skip all the way across the lake.', pay: 12000 },
  { id: 'blimp', name: 'Stowaway', how: 'Land on the blimp.', pay: 16000 },
  { id: 'drop', name: 'Death from above', how: 'Drop off the blimp onto a rival.', pay: 24000 },
  { id: 'hop', name: 'Hopscotch', how: 'Bounce off two cars without touching the ground.', pay: 10000 },
  { id: 'roll', name: 'Corkscrew', how: 'Land three barrel rolls in one jump.', pay: 8000 },
  { id: 'chain', name: 'Unstoppable', how: 'Build a chain all the way to triple pay.', pay: 4000 },
  { id: 'truck', name: 'Bank robber', how: 'Bust open a money truck.', pay: 4000 },
  { id: 'vault', name: 'Bank heist', how: 'Smash through the steel vault. Bring something heavy.', pay: 16000 },
  { id: 'surf', name: 'Truck surfer', how: 'Stay on top of the catapult truck for five seconds.', pay: 6000 },
  { id: 'roof', name: 'Raise the roof', how: 'Drive the whole grandstand roof.', pay: 30000 },
  { id: 'boom', name: 'Boomtown', how: 'Wreck two cars with one set of red barrels.', pay: 8000 },
  { id: 'zap', name: 'Thunderbolt', how: 'Catch lightning in the air, then land beside two rivals.', pay: 16000 },
  { id: 'twist', name: 'Twister', how: 'Let a desert tornado carry you to the blimp.', pay: 20000 },
  { id: 'ice', name: 'Ice dancer', how: 'Hold a long drift on the frozen lake.', pay: 8000 },
  { id: 'snow', name: 'Snow king', how: 'Win a race in the snow.', pay: 6000 },
  // These four open the locked roads, and the four after them are done on those roads
  { id: 'getaway', name: 'Getaway driver', how: 'Win with three police stars or more.', pay: 6000 },
  { id: 'copper', name: 'Cop trouble', how: 'Wreck five police cars in one race.', pay: 6000 },
  { id: 'marathon', name: 'Sideways', how: 'Hold one drift for five seconds, in the bends.', pay: 4000 },
  { id: 'high', name: 'Mountain air', how: 'Fly 100 feet high and land in one piece.', pay: 6000 },
  { id: 'grain', name: 'Against the grain', how: 'Drive a whole mile on the wrong side of the highway.', pay: 12000 },
  { id: 'heist', name: 'Clean getaway', how: 'Rob the city bank, then win with the police still after you.', pay: 16000 },
  { id: 'barn', name: 'Over the barn', how: 'Jump over the barn on the dirt road.', pay: 10000 },
  { id: 'faith', name: 'Leap of faith', how: 'Jump off the Himalayan cliff and land two roads below.', pay: 16000 },
];
const BARS = { glass: { need: 45, h: 3.4, pay: 400, back: 1e9, label: 'Glass smashed' }, brick: { need: 115, h: 3.4, pay: 2000, back: 1e9, label: 'Wall demolished' }, vault: { need: 200, h: 4.2, pay: 15000, back: 1e9, label: 'Vault cracked open' }, gate: { need: 45, h: 1.5, pay: 400, back: 1e9, label: 'Road opened', soft: 1 }, hay: { need: 30, h: 1.7, pay: 200, back: 1e9, label: 'Hay bale', soft: 1 }, rock: { need: 60, h: 2.4, pay: 600, back: 1e9, label: 'Rock smashed' }, hydrant: { need: 20, h: 1, pay: 300, back: 1e9, label: 'Fire hydrant', soft: 1 } };
const ROOF = { y: 40.7, d: 53, s0: 3452, s1: 548 };
const LEGEND_PAY = 100000, GOLD = 0xffb000;
const lapGap = (a, b) => { const g = a - b; return g - Math.round(g / TRK.MOD) * TRK.MOD; };

// v = how it falls (m/s), share = how much of the car's own speed shows in it, blur = length of the streak in seconds
const WX = {
  rain: { v: [1.5, -30, 1], share: .12, blur: .026, size: .011, sway: 0, n: 2600, col: [.80, .85, .92, .42] },
  snow: { v: [.7, -5.5, .5], share: .035, blur: .008, size: .045, sway: .45, n: 2600, col: [1, 1, 1, .95] },
  dust: { v: [0, -1.6, 0], share: .12, blur: .012, size: .04, sway: .5, n: 2300, col: [.90, .76, .56, .75] },
};
Object.assign(Game, {
  // ---- money ----
  // Actions close together build a chain that multiplies the next payout, up to triple.
  award(kind, label, amt, chain = true) {
    if (this.state !== 'race' || !this.P || this.P.out) return;
    if (chain) { this.chain = (this.chainT > 0 ? this.chain : 0) + 1; this.chainT = 6; if (this.chain >= 9) this.feat('chain'); }
    if ((kind === 'stunt' || kind === 'pass') && label !== 'Overtake') { const r = this.P.rep = this.P.rep || {}, k = label.replace(/[\d.]+/g, '').replace(/:.*/, ''); r[k] = (r[k] || 0) + 1; amt *= Math.max(.3, Math.pow(.82, r[k] - 1)); } // the same trick over and over is worth less and less: mix it up
    const m = this.chainT > 0 ? Math.min(3, 1 + .25 * (this.chain - 1)) : 1; const had = Object.values(this.led).reduce((a, q) => a + q[1], 0); amt = Math.max(10, Math.round(Math.max(0, STYLE_MAX - had) * (1 - Math.exp(-amt * m * STYLE / STYLE_MAX)) / 10) * 10);
    const L = this.led[kind] = this.led[kind] || [0, 0]; L[0]++; L[1] += amt; this.earned += amt; UI.pop(label, amt, m);
  },
  feat(id) { // first time only: paid straight into the bank
    if (this.auto && !this.testing) return; if (Save.feats[id]) return; const f = FEATS.find(q => q.id === id); Save.feats[id] = 1; Save.money += f.pay; UI.pop(`Legend: ${f.name}`, f.pay, 1); UI.msg(`Legend! ${f.name}`, 1); Snd.play('go'); setTimeout(() => Snd.play('cash'), 350);
    if (FEATS.every(q => Save.feats[q.id])) { Save.money += LEGEND_PAY; UI.pop('Every legend done!', LEGEND_PAY, 1); goldPaint(); } this.unlock(f); save();
  },
  payday(place) { // itemised winnings: [label, amount]
    const P = this.P, T = this.T, L = [], add = (k, v, n) => { if (v > 0) L.push([EARN[k] + (n ? ` (${n})` : ''), Math.round(v / 10) * 10]); };
    add('purse', PAY[place], ORD[place]); const par = PAR + (T.par || 0); add('time', Math.min(10000, (par - this.time) * 300), `${clock(par)} target`);
    if (place === 0 && this.rank[1]) { const s = clamp((P.s - this.rank[1].s) / Math.max(this.rank[1].v, 45), 0, 20); add('margin', Math.min(10000, s * 500), `${s.toFixed(1)}s clear`); }
    if (!P.wrecks) add('clean', 2000); if (place === 0 && T.snow) this.feat('snow'); for (const k in this.led) add(k, this.led[k][1], k === 'bounty' ? '' : 'x' + this.led[k][0]);
    if (T.pay) add('weather', L.reduce((a, q) => a + q[1], 0) * (T.pay - 1), T.name); return L;
  },
  passes() { // overtakes, worth more when you squeeze through
    const P = this.P, M = P.seen = P.seen || new Map(); for (const o of this.cars) { if (o === P || o.npc) continue; const g = this.gap(o, P), was = M.get(o); M.set(o, g); if (was == null || !(was > 0 && g <= 0 && g > -8) || o.wreck || P.wreck || this.time < (M.get(o.name) || 0)) continue; M.set(o.name, this.time + 15);
      const side = Math.abs(o.d - P.d) - (o.wid + P.wid) / 2, close = side < .8 && this.time - (o.touchT || -9) > 1.5; const aside = P.lift?.sim && P.lift.down, over = P.h > 1.5 && !aside; this.award('pass', over ? 'Flew over a rival' : close && !aside ? 'Close pass' : 'Overtake', over ? 900 : close && !aside ? 400 : 150); }
  },

  // ---- drifting: more grip and a tighter turn while sliding, then a kick of speed on the way out ----
  drifting(c, dt, inp, off) {
    const turn = Math.abs(inp.steer) > .3, tight = ROAD ? this.tight(c) : 0, auto = tight && inp.drift, ok = inp.drift && c.v > (c.me ? 12 : 28) && (c.me || !off), push = c.me && inp.push; /* S and the gas, without steering */ const bend = TRK.k(c.s), held = inp.drift && c.drift; if (ok && (turn || auto || held || push)) c.driftHold = .7; else c.driftHold = Math.max(0, (c.driftHold || 0) - dt); // short gaps are fine, so you can tap to steer the slide
    const on = ok && c.driftHold > 0; if (on) { if (!c.drift) { c.drift = 1; c.driftT = c.driftL = c.driftOwn = c.brink = 0; } c.driftOwn = 1; if (c.driftOwn && (Math.abs(bend) > .0008 || (this.icy() && c.d < -50))) c.driftL += dt; if (TRACK === 'pass' && this.T.snow && c.driftL > 6) this.feat('ice'); if (c.driftL > 5) this.feat('marathon'); c.driftWay = c.driftWay || 1; if (tight) c.driftWay = tight; else if (turn) c.driftWay = Math.sign(inp.steer); else if (Math.abs(bend) > .0008) c.driftWay = -Math.sign(bend); const ice = this.icy() && c.d < -50; if (ice) { if (this.time - (c.iceAt || 0) > 3.5) c.iceT = 0; c.iceAt = this.time; c.iceT = (c.iceT || 0) + dt; if (c.iceT > 4) this.feat('ice'); } /* a hop off the ramp does not break an ice drift */ if (ice || Math.abs(TRK.k(c.s)) > .0012) c.driftT += dt; }
    else if (c.drift) { c.drift = 0; const t = c.driftT; if (c.iceT > 1) this.award('stunt', `Ice drift ${c.iceT.toFixed(1)}s`, c.iceT * 600); if (t > .7) { c.kick = t > 2 ? 1.6 : Math.min(1.1, t * .5); c.nitro = Math.min(1, c.nitro + Math.min(.2, t * .05)); Snd.play('nitro'); if (c.brink > .35) this.award('stunt', 'Slid along the edge', 500); else if (c.driftOwn) this.award('stunt', `Drift ${t.toFixed(1)}s`, Math.min(5, t) * 120); } }
    if (c.drift && c.me) this.driftSpray(c);
    c.slide = damp(c.slide || 0, c.drift ? c.driftWay * (tight ? clamp(.38 + Math.abs(TRK.k(c.s)) * c.v * .3, .46, .85) : .52) : 0, c.drift ? 5 : 7, dt);
  },

  // ---- ground, ramps and flight ----
  onRoad(s, d) { if (ROAD) return true; if (this.icy() && d < -50) { const p = TRK.pos(s, d, 0, this.gv = this.gv || new THREE.Vector3()); if (LAKE.inside(p.x, p.z)) return true; } return d > -TRK.W / 2 - TRK.APRON || PIT.on(s, d) || DIRT.on(s, d) || this.onSpur(s, d); },
  onSpur(s, d) { s = TRK.wrap(s); return s > 1800 && s < DIRT.a && d < DIRT.d(s) - 5 && d > -100; }, // dirt patch left of the lake ramp, leading into the water
  infield(s) { // how far down the infield you can drive here
    if (TRK.both) return .53 - TRK.W / 2;
    const m = TRK.wrap(s), h = foldS(s); return h < PIT.half ? PIT.wall + 1.4 : BANK.lim(m); // the whole infield is open: come and go where you like
  },
  roadAim(c) { // off the oval, the car straightens up along the road it is on instead of along the speedway
    if (ROAD) return this.sideAim(c); if (c.d > -14) return 0; const m = TRK.wrap(c.s); if (this.onSpur(c.s, c.d) && c.d < DIRT.d(c.s) - 6.5) return 0; if (m > DIRT.b && m < DIRT.s3 && c.d < DIRT.d(m) - 6) return clamp((DIRT.d(m) - c.d) * .012, .05, .42); const f = DIRT.on(c.s, c.d, 9) ? s => DIRT.d(s) : foldS(c.s) >= PIT.half && PIT.on(c.s, c.d, 9) ? s => PIT.c(s) : null; if (!f) return 0; const h = c.v * .25, turn = (f(c.s + h + 1) - f(c.s + h - 1)) / 2; if (!this.onPath(c, turn)) return 0; return clamp(turn + (f(c.s) - c.d) * .02, -.4, .4);
  },
  onPath(c, turn) { // the car follows a side road by itself only once you have pointed it along that road. Until then it goes straight on
    if (Math.abs(turn) > .05 && c.psi * turn <= 0 || Math.abs(c.psi) < Math.abs(turn) * .45) { if (Math.abs(turn) > .05) c.follow = 0; } else if (Math.abs(turn) > .05) c.follow = this.time + 1.5; if (c.follow > this.time) c.follow = this.time + 1.5; return Math.abs(turn) <= .05 || c.follow > this.time;
  },
  groundY(s, d) { // the grass sits lower than the raised roads
    if (TRACK !== 'oval' || d > -19 || (foldS(s) < PIT.half && d < -41)) return 0; const y = TRK.pos(s, d, 0, this.gv = this.gv || new THREE.Vector3()).y, m = TRK.wrap(s); let e = 99; if (m > DIRT.s0 && m < DIRT.s3) e = Math.abs(d - DIRT.d(m)); else if (foldS(s) < PIT.end) e = Math.abs(d - PIT.c(s)); return (-.6 - y) * smooth(-19, -29, d) * smooth(6.5, 9, e) + BANK.y(s, d);
  },
  airPush(c, dt) { // nitro in the air. If the blimp is on its way to you, it moves along with it
    const v = c.v; c.v = Math.min(Math.max(v, this.airTop(c)), v + 13 * dt); const dv = c.v - v; if (!c.me || !(dv > 0)) return;
    if (this.catchAt && !c.aimB && !this.rider && (c.from?.lake || c.from?.tw)) this.catchAt = Math.min(2480, this.catchAt + dv * Math.max(0, this.predict(c, DECK)));
  },
  fly(c, dt, inp) {
    if (inp.nitro) this.airPush(c, dt); else c.v = Math.max(0, c.v - 1.5 * dt); c.steer = damp(c.steer, inp.steer, 9, dt); const aim = c.me && !c.homing && !inp.roll ? c.steer * .08 : 0; c.psi = damp(c.psi, aim, aim * c.psi < 0 ? 5 : aim ? 3 : 1.5, dt); c.slip = c.ax = c.yaw = 0; c.drift = 0; c.slide = damp(c.slide || 0, 0, 6, dt); c.brk = 0; c.thr = inp.thr;
    c.dive = c.wing > 0 && inp.brk; if (c.dive) c.dived = 1; else if (c.wing > 0) { c.vh = Math.max(c.vh, -2.5); c.v = Math.max(c.v, Math.min(92, c.v + 14 * dt)); c.d += c.steer * 7 * dt; }
    if (c.homing) c.d = damp(c.d, 1, 1.7, dt);
    c.s += c.v * dt / (1 + TRK.k(c.s) * c.d * .92); c.d += (c.v * Math.sin(c.psi) + c.steer * 5) * dt;
    if (c.skims) { c.d += c.steer * 8 * dt; c.tr = 0; } else if (c.wing > 0) c.tr = damp(c.tr, c.steer * .5, 5, dt); else if (inp.roll) c.tr += inp.steer * 7.2 * dt; else c.tr = damp(c.tr, Math.round(c.tr / TAU) * TAU + (c.me ? c.steer * .2 : 0), 5.5, dt); /* left or right alone steers and leans a little. Only with S does it roll */
  },
  backStop(c, dt) { // the tall end of a jump is solid: back into it and you stand against it
    for (const r of this.ramps || RAMPS) { if (r === c.onr || r.haul || r.roof || r.perch) continue; const end = r.len + (r.flat || 0) + (r.back || 0), L = end + (r.look === 'ledge' ? 3 : 0) /* its lowest layers stick out */, x = lapGap(c.s, r.s) - c.len / 2 * (c.big || 1) - .1; if (x > L || x < L - 6 || Math.abs(c.d - r.d) > r.w / 2 + (this.tightBy(c, r) ? c.wid : c.wid / 2 - .15) || rampH(r, end, c.d) - c.h < .5) continue; if (c.v < -4) { this.jolt(c, Math.min(.35, -c.v * .025)); Snd.play('crash', Math.min(.5, -c.v / 30)); } c.s += Math.min(L - x, .1 - c.v * dt); c.v = 0; return; }
  },
  solidJump(c, dt) { // a jump is a solid thing: a car that is not driving onto it cannot turn, drift or back into its side, it glances off
    const d = c.d + (c.sk || 0), z = c.big || 1, half = (Math.abs(Math.cos(c.psi)) * c.len + Math.abs(Math.sin(c.psi)) * c.wid) / 2 * z;
    for (const r of this.ramps || RAMPS) {
      if (r === c.onr || r.haul || r.roof || r.perch) continue; const x = d - r.d, q = Math.sign(x), end = r.len + (r.flat || 0) + (r.back || 0), g = lapGap(c.s, r.s);
      if (g > end && g - half < end && Math.abs(x) <= r.w / 2 + .3 && !this.tightBy(c, r) && rampH(r, end, d) - c.h > .85) { c.s += Math.min(end - g + half, 6 * dt); continue; } /* nor does its tail slide in under the tall end */
      if (Math.abs(x) <= r.w / 2 + .3 || Math.abs(x) > r.w / 2 + 5 || g + half < 0 || g - half > end || this.tightBy(c, r)) continue;
      const need = r.w / 2 + this.reach(c, -q)[0] - x * q; if (need <= 0 || rampH(r, clamp(r.len, Math.max(0, g - half), Math.min(end, g + half)), r.d + q * r.w / 2) - c.h < .85) continue;
      c.d += q * Math.min(need, (Math.abs(c.v * Math.sin(c.psi)) + 6) * dt); if (c.psi * q < 0) c.psi = damp(c.psi, 0, 8, dt);
    }
  },
  terrain(c, dt) {
    let gh = 0, R = null, X = 0; if (c.haul) return; if (c.me && c.v < 0 && !c.air) this.backStop(c, dt); if (c.me) this.solidJump(c, dt); for (const r of this.ramps || RAMPS) { const x = lapGap(c.s, r.s); if (x < 0 || x > r.len + (r.flat || 0) + (r.back || 0) || Math.abs(c.d - r.d) > r.w / 2 + (this.tightBy(c, r) ? 3 : .5) || (r.haul && !this.hauler) || (r.roof && c.h < r.hgt - 1.2)) continue; gh = rampH(r, x, c.d); R = r; X = x; if (c.me && !c.air && c.v <= 0 && c.onr !== r && gh - c.h > .95 && this.tightBy(c, r)) { c.s -= c.v * dt; c.d -= c.v * Math.sin(c.psi) * dt; c.v = 0; R = null; gh = 0; continue; } /* into the side of a high jump that stands by the wall: backing, you stop, and you are not lifted on to it */ if (!c.air && gh - c.h > .95 && !this.tightBy(c, r)) { c.d = r.d + (c.d < r.d ? -1 : 1) * (r.w / 2 + .6); c.camTurn = (c.camTurn || 0) + c.psi; /* the camera turns back bit by bit */ c.psi = 0; R = null; gh = 0; } }
    if (R?.top && c.onr?.kick && c.onr !== R && c.v > 20) { R = null; gh = 0; } // the sloping end of a barrier throws you up. Only when you crawl do you roll on along the top
    let lip = 0; if (R) { if (R.back && X > R.len && c.onr === R && c.rx <= R.len && c.v > 14) { R = null; lip = 1; } /* over the top: fly, do not roll down the far side */ c.rx = X; }
    if (c.air) { if (c.loft && c.from?.look) this.lakeArc(c, dt); c.airT += dt; c.vh -= this.gravity(c) * dt; c.h += c.vh * dt; if (c.me) { this.hoops(c); if (this.boardBlimp(c)) return; } if (c.h <= gh && c.vh < 0) { c.h = gh; this.land(c); if (R?.top && !c.air) c.onr = R; } }
    else if (R && !(c.onr && c.onr !== R && c.h - gh > .5)) { c.h = gh; c.vh = X > R.len && !R.back ? 0 : Math.min(R.cap || 99, (c.v - (R.v || 0)) * rampUp(R, X)); if (c.onr !== R) c.surf = c.surfPay = 0; c.onr = R; if (R.haul) this.onHauler(c, X, dt); }
    else if (!lip && c.onr?.back && !c.onr.box && c.rx > c.onr.len && c.h < .9) { c.onr = null; c.h = c.vh = 0; }
    else if (c.onr) { const L = c.onr.lean || 0; c.air = 1; c.airT = c.rollT = c.rollS = 0; c.tr = -Math.atan(L) * 3; c.psi -= L * .35; /* a crooked ramp throws you sideways */ c.from = c.onr; c.onr = null; c.hooped = 0; if (c.from.haul && lapGap(c.s, c.from.s) > 26) { c.vh = 15; c.v += 14; if (c.me) { UI.msg('CATAPULT!', 1); this.award('stunt', 'Catapult', 1000); } } c.loft = 0; if (c.me) { if (!c.from.plank) Snd.play('nitro'); this.callBlimp(c); if (c.from.lake) this.lakeArc(c, 0); } }
    else { c.h = 0; c.glide = Math.max(0, (c.glide || 0) - dt); if (c.me && c.d < -50 && !c.wreck) { const p = TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()); if (LAKE.inside(p.x, p.z)) { if (FLOATS[c.id]) this.boating(c, dt); else if (!this.icy()) this.water(c); else if (!this.iced) { this.iced = 1; UI.msg('Ice! Hold it straight.'); } } } }
  },
  lakeArc(c, dt) { // too slow to clear the lake or to skip on it: the jump hangs just long enough to reach the far bank, like every other big jump. No prize for that
    const left = DIRT.b + 14 - TRK.wrap(c.s); if (!c.loft && (this.icy() || FLOATS[c.id] || c.aimB || c.v * .96 >= SKIP_V || c.v * .96 * this.predict(c, 0) > left - 8)) return; if (left < 1 || c.wing > 0) return;
    if (c.v < 45) c.v = Math.min(45, c.v + 15 * dt); const T = left / Math.max(c.v, 45) + (45 - Math.min(45, c.v)) ** 2 / 1350; c.loft = clamp(2 * (c.h + c.vh * T) / T / T, .2, c.v > 45.5 && c.loft || GRAV); /* nitro still carries you further */
  },
  hoops(c) { const r = c.from; if (!r || !r.hoop || c.hooped) return; const x = lapGap(c.s, r.s) - r.hoop.x; if (Math.abs(x) > 3 || Math.hypot(c.d - r.d, c.h + .7 - r.hoop.h) > r.hoop.r) return; c.hooped = 1; if (Math.abs(Math.sin(c.tr / 2)) > .4) this.secret('flame'); this.fx.boom(c.wpos.clone().setY(c.wpos.y + c.h), c.vel, .6); Snd.play('cash'); this.award('stunt', 'Ring of fire', r.lake ? 2500 : 600); if (r.lake) this.giveSpecial(); },
  land(c) {
    c.air = 0; const hard = -c.vh; c.vh = 0; const rolls = Math.abs(Math.round(c.tr / TAU)), off = Math.abs(c.tr - Math.round(c.tr / TAU) * TAU), r = c.from, T = c.airT; c.tr = 0; c.from = null; if (!c.me) return;
    const p = TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()); if (!this.icy() && !FLOATS[c.id] && c.d < -50 && LAKE.inside(p.x, p.z)) { if (c.meteor) { c.meteor = c.homing = 0; this.wave(c, 220); } this.water(c); return; }
    if (c.meteor) this.slam(c, c.meteor); if (c.charged > 0 && c.jug > 0) { this.secret('thor'); for (const o of this.cars) if (o !== c && !o.wreck && !o.haul && Math.abs(this.gap(o, c)) < 150) { this.bolt(c.wpos, o.wpos); this.hurt(o, 999, c, 0, 'zap'); } } if (c.wing > 0 && c.dived) this.diveBomb(c); c.wing = c.dived = 0; if (c.charged > 0) this.discharge(c); const fell = c.drop; if (fell && this.T.snow) for (const o of this.cars) if (o !== c && Math.abs(this.gap(o, c)) < 50) this.freeze(o); c.drop = c.stomps = c.homing = 0; if (c.skims) { const n = Math.round(c.s - c.skim0); c.skims = 0; c.glide = 4; this.award('stunt', `Skipped ${n}m of water`, n * 12); if (n >= 120) this.feat('water'); }
    this.shake = Math.min(1, .3 + hard * .03); Snd.play('crash', .5); for (let i = 0; i < 10; i++) this.fx.smoke(c.wpos, { x: c.vel.x * .5 + (Math.random() - .5) * 8, y: 0, z: c.vel.z * .5 + (Math.random() - .5) * 8 }, 1, .5, .3); this.fx.sparks(c.wpos, c.vel, 14, 8);
    if (off > 1.1 && !r?.jump) { UI.msg('Bad landing!'); c.v *= .78; this.hurt(c, 24, null, 1); return; }
    if (c.peak > 30.5) this.feat('high'); if (ROAD && r?.tw) this.feat('twist'); c.peak = 0; if (off > 1.1) return; /* a small bump just settles */ if (rolls >= 3) this.feat('roll'); if (fell) this.award('stunt', 'Sky dive', 2500);
    if (!r || (r.jump && T < 1.3 && !rolls)) return; if (T > .7) this.award('stunt', `Air time ${T.toFixed(1)}s`, T * 300); if (rolls) this.award('stunt', rolls > 1 ? `${rolls} barrel rolls` : 'Barrel roll', 800 * trick(rolls));
    if (r.lake && TRK.wrap(c.s) > DIRT.b + (c.loft ? c.loft < 14 ? 1e9 : 30 : 0)) { /* carried over: no prize, unless your own nitro took you well past the bank */ this.award('stunt', 'Lake jump', LAKE_PAY[Math.min(3, this.lakes++)]); UI.msg('You cleared the lake! The blimp is only a little higher'); }
  },
  // Fast enough and the car skips off the water like a stone, losing a little speed each time. Too slow and it sinks.
  water(c) {
    if (c.v < SKIP_V) { this.splash(c); return; } if (!c.skims) { c.skims = 0; c.skim0 = c.s; } c.skims++; c.air = 1; c.airT = 0; c.tr = 0; c.onr = null; c.h = .02; c.vh = 4.6 + (c.v - SKIP_V) * .06; c.v *= .984; this.shake = Math.max(this.shake, .5); Snd.noise(3200, 500, .5, .7);
    for (let i = 0; i < 46; i++) { const q = i % 2 ? 1 : -1; this.fx.p(0, c.wpos, { x: c.vel.x * .45 + (Math.random() - .5) * 9 + q * 5, y: 3 + Math.random() * 10, z: c.vel.z * .45 + (Math.random() - .5) * 9 + q * 5 }, .7 + Math.random() * .7, .8, 3.6, [.78, .88, .95], .7, 15, .5); }
    this.award('stunt', c.skims > 1 ? `Water skip x${c.skims}` : 'Water skip', 300 * Math.min(6, c.skims)); if (c.skims === 3) this.feat('skip'); if (this.T.wet && !(c.charged > 0)) this.charge(c, 'The storm water charged you up!');
  },

  // ---- things weapons can destroy ----
  buildBarrels() {
    const g = new Geo(), R = { color: 0xd8231c, rough: .4, glow: .25 }; for (const [x, z] of [[-.45, 0], [.45, .1], [0, .8]]) { g.cyl(.4, .4, 1.15, 16, { at: [x, .58, z], ...R }); for (const y of [.3, .85]) g.cyl(.42, .42, .08, 16, { at: [x, y, z], color: 0xffd21f, glow: .4 }); } const geo = g.build(), O = TRACK === 'oval';
    this.barrels = (ROAD ? RD.barrels : O ? [[480, 7.9], [1010, -8.4], [1290, 7.9], [1700, -8.4], [2330, 7.9], [2800, -8.4], [3080, 7.9], [3480, 7.9]] : [[120, 11], [330, -11], [640, 11], [900, -11], [TRK.H + 130, 11], [TRK.H + 330, -11], [TRK.H + 640, 11], [TRK.H + 900, -11]]).flatMap(([s, d]) => [0, 5].map(o => { const m = new THREE.Mesh(geo, this.stuntM), M = TRK.basis(s + o, d); m.quaternion.setFromRotationMatrix(M); TRK.pos(s + o, d, 0, m.position); m.castShadow = true; this.scene.add(m); return { s: TRK.wrap(s + o), d, m, t: 0, fuse: 0 }; }));
  },
  dress() { // subtle on purpose: each race gets one pair of barrels, one wall and the vault
    const pair = Math.random() * this.barrels.length / 2 | 0, walls = this.bars.filter(q => q.k !== 'vault'), w = walls[Math.random() * walls.length | 0]; this.barrels.forEach((q, i) => { q.fuse = 0; const on = (i >> 1) === pair; q.t = on ? 0 : 1e9; q.m.visible = on; }); for (const q of this.bars) { const on = ROAD || q === w || q.k === 'vault'; q.gone = !on; q.need = BARS[q.k].need; q.t = on ? 0 : 1e9; q.m.visible = on; }
    const x = this.play ? .5 : Math.random(); this.haulLap = x < .45 || this.play ? (this.play ? 0 : 2) : 0; this.noHaul = (ROAD && TRACK !== 'highway') || (!this.play && x >= .45); // the catapult truck only turns up in some races
  },
  propAhead(c, back, range) { // nearest barrel or barrier in the line of fire
    let best = null, bg = Math.min(range, this.T.sight || 1e9); for (const q of [...this.barrels, ...this.bars]) { if (q.t > 0) continue; const g = lapGap(q.s, c.s) * (back ? -1 : 1); if (g < 3 || g > bg || Math.abs(q.d - c.d - c.psi * g * (back ? -1 : 1)) > (q.w ? q.w / 2 : 1.6) + g * .035) continue; bg = g; best = q; } return best && { q: best, g: bg };
  },
  hitProp(q, w, c) { // bullets and plasma. Explosives go through blast()
    if (!q.k) { q.fuse = q.fuse || .01; q.by = c; } else this.weaken(q, { pistol: .97, mg: .98, blaster: .88, tesla: .85, frost: .72 }[w.id] || 1, c);
  },
  weaken(q, by, c) { if (q.t > 0) return; q.need = q.k === 'glass' ? 0 : q.need * by; if (q.need > 35) { this.fx.sparks(q.m.position, { x: 0, y: 0, z: 0 }, 8, 7); return; } const B = BARS[q.k]; q.t = B.back; q.need = B.need; q.m.visible = false; const p = q.m.position.clone(), v = { x: 0, y: 0, z: 0 }; if (q.k !== 'glass') this.fx.boom(p, v, 1); for (let i = 0; i < 40; i++) this.fx.p(1, p, { x: (Math.random() - .5) * 16, y: Math.random() * 13, z: (Math.random() - .5) * 16 }, 1, .3, .1, q.k === 'vault' ? [3.4, 2.3, .4] : [.8, 1.8, 2.4], .9, 13, .4); Snd.noise(5000, 900, .6, .5); this.as(c, () => this.award('smash', q.k === 'vault' ? 'Vault blown open' : B.label, B.pay * .6)); this.as(c, () => this.smashed(q.k)); },
  smashed(k) { this.broke = this.broke || {}; this.broke[k] = 1; if ((this.broke.glass || this.broke.brick) && this.broke.vault) this.secret('demo'); if (k === 'vault' && this.pad) setTimeout(() => { if (this.state === 'race') UI.msg('The vault hid a roof lift! Look for green arrows before the line', 1); }, 2400); },
  blastProps(s, d, r, dmg, c) { if (!c.me) return; for (const q of this.barrels) if (!(q.t > 0) && !q.fuse && Math.hypot(lapGap(q.s, s), q.d - d) < r + 2 && this.inReach(this.blastAt, q.m.position, r)) { q.fuse = .16; q.by = c; } for (const q of this.bars) if (Math.hypot(lapGap(q.s, s), Math.max(0, Math.abs(q.d - d) - q.w / 2)) < r && this.inReach(this.blastAt, q.m.position, r + q.w / 2 + 3)) this.weaken(q, dmg < 60 ? .5 : .3, c); },
  shotProps(q, dt) { // did a flying shot reach something breakable?
    for (const p of [...this.barrels, ...this.bars]) { if (p.t > 0 || Math.abs(lapGap(p.s, q.s)) > 1.6 + Math.abs(q.v) * dt || Math.abs(p.d - q.d) > (p.w ? p.w / 2 : 1.3) || q.h > 4) continue; if (q.w.id === 'blaster') this.hitProp(p, q.w, q.c); return true; } return false;
  },
  barrelStep(dt) {
    for (const q of this.barrels) { if (q.t > 0) { q.t -= dt; if (q.t <= 0) q.m.visible = true; continue; } for (const p of this.players) if (!q.fuse && !p.wreck && !p.ride && Math.abs(p.h) < 1.4 && Math.abs(lapGap(p.s, q.s)) < 2.8 && Math.abs(p.d - q.d) < p.wid / 2 + .7) { q.fuse = .001; q.by = p; if (p.nOn && p.v > 60) { p.air = 1; p.airT = 0; p.tr = 0; p.onr = null; p.from = null; p.vh = 20; p.inv = Math.max(p.inv, .3); this.as(p, () => this.secret('bounce')); } else this.hurt(p, 18, null, 1); }
      if (!q.fuse) continue; q.fuse -= dt; if (q.fuse > 0) continue; q.fuse = 0; q.t = 1e9; q.m.visible = false; const c = q.by || this.players[0], up = this.cars.filter(o => !o.me && !o.civ && !o.wreck), p = q.m.position.clone(); p.y += .8; this.blastKind = 'barrel'; this.blast(p, q.s, q.d, c, 150, 13); this.blastKind = null; if (this.time - (c.barT || -9) > 3) c.barN = 0; c.barT = this.time; c.barN += up.filter(o => o.wreck).length; /* rivals and police */ if (c.barN >= 2) this.as(c, () => this.feat('boom'));
      if (this.T === TIMES.night) this.fireworks(p); // at night they are fireworks
    }
  },

  // ---- where weather, weapons and stunts meet ----
  charge(c, why) { c.charged = 30; c.nitro = 1; UI.msg(why, 1); Snd.tone(200, 1600, .5, .25, 'sawtooth'); },
  bolt(a, b, far) { const sky = a.distanceTo(b) > 60, w = far ? .7 : sky ? .075 : .06; for (let i = 0; i < (sky ? 3 : 2); i++) this.fx.arc(a, b, { w: i ? w * .7 : w, life: sky ? .28 : .2, jag: sky ? .11 : .15, fork: sky ? 7 : 2, late: i * .09 }); }, // it strikes two or three times, never quite the same way
  strike(p) { this.bolt(p.clone().add(new THREE.Vector3((Math.random() - .5) * 50, 130, (Math.random() - .5) * 50)), p); this.fx.shine(p, 1, 60); },
  crackle(P) { // a charged car: little arcs crawl over the body, and now and then one jumps off
    const b = P.body, S = P.S, T = P.top || 1.25, L = S.L / 2, W = P.wid / 2 || 1, r = () => Math.random() * 2 - 1, pt = () => { const q = Math.random(); return b.localToWorld(q < .4 ? new THREE.Vector3(r() * W * .6, T + .03, r() * L * .4) : q < .75 ? new THREE.Vector3(r() * W * .85, T * .68, (Math.random() < .5 ? 1 : -1) * L * (.5 + Math.random() * .45)) : new THREE.Vector3(Math.sign(r()) * W, T * (.3 + Math.random() * .4), r() * L * .9)); }; b.updateWorldMatrix(true, false);
    const a = pt(), q = Math.random(); if (q < .68) { const e = pt(); if (e.distanceTo(a) < 3.2) { const m = a.clone().lerp(e, .5); m.y += .12 + Math.random() * .3; this.fx.arc(a, m, { w: .016, life: .09, jag: .2, fork: 0, vel: P.vel }); this.fx.arc(m, e, { w: .016, life: .09, jag: .2, fork: 1, vel: P.vel }); } } else { const e = a.clone().add(new THREE.Vector3(r() * 1.1, .3 + Math.random() * 1.2, r() * 1.1)); if (q > .88 && P.h < .5) e.y = P.wpos.y + .02; this.fx.arc(a, e, { w: .02, life: .1, jag: .24, fork: 2, thin: 1, vel: P.vel }); if (q > .8) this.fx.sparks(e, P.vel, 1, 3, 1); }
    if (Math.random() < .3) this.fx.shine(a, 1, 7);
  },
  discharge(c) { // a charged car lands: everyone nearby gets the shock
    c.charged = 0; this.flash = 1; const a = c.wpos.clone().setY(c.wpos.y + 1); this.fx.boom(a, c.vel, .6); this.fx.rings[this.fx.ri].s = 4; Snd.noise(6000, 200, .8, .9, 'bandpass'); let n = 0; for (const o of [...this.cars]) { if (o === c || o.wreck || o.haul || Math.abs(this.gap(o, c)) > 60) continue; this.bolt(a, o.wpos.clone().setY(o.wpos.y + 1)); this.hurt(o, 999, c, 0, 'zap'); if (o.wreck > 0 && !o.civ) n++; } if (n >= 2) this.feat('zap'); else UI.msg(n ? 'Zap! One down. Two at once is the trick' : 'Zap! Nobody close enough');
  },
  freeze(o) { if (o.haul || o.wreck) return; o.frozen = 5; for (let i = 0; i < 14; i++) this.fx.p(0, o.wpos, { x: o.vel.x + (Math.random() - .5) * 8, y: 2 + Math.random() * 6, z: o.vel.z + (Math.random() - .5) * 8 }, .9, .6, 2.6, [.92, .96, 1], .8, 8); },
  plasmaHop(o, w, c) { // plasma jumps between wet cars
    if (!this.T.wet) return; this.cars.filter(q => q !== o && q !== c && !q.wreck && !q.haul && Math.abs(this.gap(q, o)) < 40).sort((a, b) => Math.abs(this.gap(a, o)) - Math.abs(this.gap(b, o))).slice(0, 2).forEach(q => { this.bolt(o.wpos.clone().setY(o.wpos.y + 1), q.wpos.clone().setY(q.wpos.y + 1)); this.hurt(q, w.dmg * .7, c, 0, 'zap'); });
  },
  funnel(s, d) {
    for (let i = 0; i < 7; i++) { const u = Math.random(), a = this.time * 9 + u * 14 + i * .9, q = 1 + u * u * 9, p = TRK.pos(s, d, 0, new THREE.Vector3()); p.x += Math.cos(a) * q; p.z += Math.sin(a) * q; p.y += u * 34; this.fx.p(0, p, { x: -Math.sin(a) * 14, y: 5, z: Math.cos(a) * 14 }, .7, 1.6 + u * 2, 3 + u * 5, [.62, .46, .28], .4, 0, .2); }
  },
  fireworks(p) {
    for (let j = 0; j < 4; j++) setTimeout(() => { if (this.state === 'menu') return; const a = p.clone(); a.y += 22 + Math.random() * 26; a.x += (Math.random() - .5) * 30; a.z += (Math.random() - .5) * 30; const col = [[4, .6, 1], [.6, 2, 5], [4, 3, .6], [.8, 4, 1]][j]; this.fx.p(1, a, { x: 0, y: 0, z: 0 }, .09, 5, 8, col, 1); for (let i = 0; i < 120; i++) { const t = Math.random() * TAU, u = Math.acos(Math.random() * 2 - 1), v = i % 3 ? 15 + Math.random() * 3 : 7 + Math.random() * 6; this.fx.p(1, a, { x: Math.sin(u) * Math.cos(t) * v, y: Math.cos(u) * v, z: Math.sin(u) * Math.sin(t) * v }, 1.3, .7, .2, col, 1, 5, .9); } Snd.play('boom', .3); }, 250 + j * 280);
  },
  weatherStunts(dt) {
    for (const p of this.players) if (p.charged > 0) { p.charged -= dt; if (Math.random() < .55) this.crackle(p); }
    const farm = TRACK === 'dirt', plain = TRACK === 'highway'; if (!this.T.wind || !(farm || plain || TRACK === 'oval')) return; const w = this.tw = this.tw || {}; w.s = (farm ? 900 : plain ? 14250 : 2005) + Math.sin(this.time * .31) * 28; w.d = farm || plain ? Math.sin(this.time * .53) * 5 : -11 + Math.sin(this.time * .53) * 4.5; const near = this.players.some(p => Math.abs(lapGap(p.s, w.s)) < 420);
    if (near) this.funnel(w.s, w.d);
    for (const c of this.cars) if (!c.air && !c.wreck && !c.ride && !c.haul && c.h < 2 && Math.abs(lapGap(c.s, w.s)) < 5 && Math.abs(c.d - w.d) < 4) { c.air = 1; c.airT = 0; c.tr = 0; c.onr = null; c.vh = c.me ? 36.5 : 15; c.from = { tw: 1 }; if (c.me) this.as(c, () => { UI.msg('TORNADO!', 1); this.shake = 1; Snd.noise(200, 1400, 2, .8, 'bandpass'); this.award('stunt', 'Tornado launch', 2000); this.callBlimp(c); }); }
  },

  // ---- barriers ----
  force(c) { return c.v * c.mass * (1 + .15 * Save.shield) * (c.jug > 0 ? 2.2 : 1); },
  buildBars(put) {
    const O = TRACK === 'oval', L = ROAD ? RD.bars : O ? [['glass', 660, -12.7], ['glass', 850, -12.7], ['brick', 1080, -12.7], ['vault', 2690, -12.7], ['glass', 2960, -12.7], ['brick', 3160, -12.7]] : [['glass', 70, -9.8], ['brick', 420, -9.8], ['glass', 700, -9.8], ['vault', TRK.cross[1] + 215, 9.8], ['glass', TRK.H + 420, 9.8], ['brick', TRK.H + 700, 9.8]];
    const brick = canvasTex(512, 320, (c, W, H) => { const R = rng(21); c.fillStyle = '#b9b0a4'; c.fillRect(0, 0, W, H); for (let y = 0; y < 10; y++) for (let x = -1; x < 8; x++) { c.fillStyle = `hsl(${8 + R() * 10},${42 + R() * 14}%,${27 + R() * 13}%)`; c.fillRect(x * 68 + (y % 2) * 34 + 3, y * 32 + 3, 62, 26); } });
    const vault = canvasTex(512, 384, (c, W, H) => { c.fillStyle = '#7e868e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#4a5056'; c.lineWidth = 10; c.strokeRect(12, 12, W - 24, H - 24); c.fillStyle = '#59616a'; for (let i = 0; i < 9; i++) for (const y of [28, H - 28]) { c.beginPath(); c.arc(40 + i * 54, y, 8, 0, TAU); c.fill(); } const g = c.createRadialGradient(W / 2 - 40, H / 2 - 50, 10, W / 2, H / 2, 150); g.addColorStop(0, '#dfe5ea'); g.addColorStop(1, '#737c85'); c.fillStyle = g; c.beginPath(); c.arc(W / 2, H / 2, 138, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#ffc21a'; c.lineWidth = 16; for (let i = 0; i < 3; i++) { const a = i * TAU / 6; c.beginPath(); c.moveTo(W / 2 - Math.cos(a) * 74, H / 2 - Math.sin(a) * 74); c.lineTo(W / 2 + Math.cos(a) * 74, H / 2 + Math.sin(a) * 74); c.stroke(); } c.beginPath(); c.arc(W / 2, H / 2, 52, 0, TAU); c.stroke(); c.fillStyle = '#ffc21a'; c.font = '900 64px "Saira Condensed",Arial'; c.textAlign = 'center'; c.fillText('BANK', W / 2, 66); });
    const mats = { glass: new THREE.MeshStandardMaterial({ color: 0x8fd8ff, transparent: true, opacity: .42, roughness: .04, metalness: .3, emissive: 0x2a90c0, emissiveIntensity: .35, side: THREE.DoubleSide }), brick: new THREE.MeshStandardMaterial({ map: brick, roughness: .9 }), vault: new THREE.MeshStandardMaterial({ map: vault, roughness: .35, metalness: .55, emissive: 0xffffff, emissiveMap: vault, emissiveIntensity: .12 }) };
    this.bars = L.map(([k, s, d, w = O ? 5.6 : 4]) => { const B = BARS[k], m = put(ROAD && this.propMesh(k, w) || new THREE.Mesh(new THREE.BoxGeometry(w, B.h, k === 'glass' ? .12 : k === 'brick' ? .7 : 3), mats[k]), TRK.wrap(s), d, B.h / 2); m.castShadow = k !== 'glass'; m.receiveShadow = true; return { k, s: TRK.wrap(s), d, w, h: B.h, need: B.need, m, t: 0 }; });
  },
  hitBars(c, dt) {
    if (c.shove) { c.shove.t -= dt; c.d = damp(c.d, c.shove.d, 9, dt); if (c.shove.t <= 0) c.shove = null; return; }
    for (const q of this.bars) { const x = lapGap(c.s, q.s); if (q.t > 0 || x < -2.6 || x > 2.2 || Math.abs(c.d - q.d) > (q.w + c.wid) / 2 - .2 || c.h > q.h) continue; const B = BARS[q.k], p = c.wpos.clone(); p.y += 1.4;
      if (this.force(c) >= q.need) {
        q.t = B.back; q.m.visible = false; q.need = B.need; const v = c.vel, glass = q.k === 'glass' || !!B.soft; this.shake = glass ? .4 : 1; Snd.noise(glass ? 7000 : 1600, glass ? 2500 : 60, glass ? .5 : 1.2, glass ? .6 : 1.2, glass ? 'highpass' : 'lowpass'); if (!glass) { Snd.play('boom', .7); c.v *= .93; }
        for (let i = 0; i < 40; i++) this.fx.p(glass ? 1 : 0, p, { x: v.x * .8 + (Math.random() - .5) * 18, y: Math.random() * 10, z: v.z * .8 + (Math.random() - .5) * 18 }, .5 + Math.random() * .8, glass ? .25 : 1, glass ? .1 : 4, glass ? [.8, 1.8, 2.4] : q.k === 'vault' ? [.5, .5, .52] : [.42, .24, .18], .8, 12, .6);
        if (!glass) for (let i = 0; i < 26; i++) { const e = this.fx.deb[this.fx.di = (this.fx.di + 1) % 50]; e.b.visible = true; e.t = 1.9; e.b.position.copy(p).add(new THREE.Vector3((Math.random() - .5) * 5, Math.random() * 2, (Math.random() - .5) * 5)); e.b.scale.setScalar(.25 + Math.random() * .6); e.v.set(v.x * .9 + (Math.random() - .5) * 22, 5 + Math.random() * 12, v.z * .9 + (Math.random() - .5) * 22); e.w.set(Math.random() * 14, Math.random() * 14, 0); e.y0 = c.wpos.y + .2; }
        if (q.k === 'vault') for (let i = 0; i < 90; i++) this.fx.p(1, p, { x: v.x * .95 + (Math.random() - .5) * 20, y: 4 + Math.random() * 14, z: v.z * .95 + (Math.random() - .5) * 20 }, 1 + Math.random() * 1.3, .4, .2, [3.4, 2.3, .4], 1, 13, .3);
        this.award('smash', B.label, B.pay); this.smashed(q.k); if (q.k === 'vault') { UI.msg('BANK HEIST!', 1); this.feat('vault'); } else if (q.k === 'brick' && Math.random() < .5) this.giveSpecial(); if (ROAD) this.broken(q, c);
      } else { const f = this.force(c) / q.need; q.need *= .68; Snd.play('crash'); this.shake = 1; this.fx.sparks(p, c.vel, 26, 12); c.v *= .4; c.psi = 0; c.shove = { t: .6, d: q.d + (q.d < 0 ? 1 : -1) * (q.w / 2 + c.wid / 2 + .8) }; UI.msg(f > .66 ? 'Cracked it! Hit it again' : 'Too strong! Come back faster or heavier'); this.hurt(c, 26, null, 1); } return; }
  },

  // ---- the catapult truck: a moving ramp with a flat deck. Drive up the back, get thrown off the front ----
  spawnHauler() {
    const P = this.players[0], c = makeCar('ram', 0xd8231c, 'C'); this.scene.add(c.G); Object.assign(c, this.blankCar(), { npc: 1, haul: 1, wild: 1, pace: 50, name: 'Catapult truck', spec: CARS[2], st: { hp: 1e9, top: 70, acc: 1, grip: 1.6 }, skill: 1, s: P.s + 900, d: TRK.cross ? 0 : 4, v: 50, lane: TRK.cross ? 0 : 4, laneT: 1e9, mass: 6, wid0: c.wid, len0: c.len }); c.hp = c.hpMax = 1e9; this.cars.push(c); this.place(c, 0); this.hauler = c;
    if (!this.trail) { const g = new Geo(), W = 4.6, S = { color: 0x2a2d32, rough: .5, metal: .5 }; for (let i = 0; i < 6; i++) { const a = 14 - i * 2, b = a - 2, h0 = i * .4 + .04, h1 = h0 + .4; g.quad([W / 2, h0, a], [W / 2, h1, b], [-W / 2, h1, b], [-W / 2, h0, a], i % 2 ? { color: 0xffc400, glow: .4 } : { color: 0x15171b }); } g.box(W, .3, 16, { at: [0, 2.29, -6], ...S }); for (let i = 0; i < 4; i++) g.box(1.6, .03, .5, { at: [0, 2.46, .5 - i * 4], color: 0x20e070, glow: 1.8 }); g.box(W, .34, 1.4, { at: [0, 2.6, -13.2], rot: [.25, 0, 0], color: 0xff3a10, glow: 1 }); for (const x of [-2.2, 2.2]) { g.box(.2, .5, 16, { at: [x, 1.9, -6], color: 0xd8231c, glow: .2 }); for (const z of [2, -1, -10, -12.5]) g.cyl(.55, .55, .4, 18, { at: [x * .92, .55, z], rot: [0, 0, 1.571], color: 0x0c0c0d, rough: .8 }); } for (const x of [-1.6, 1.6]) g.box(.3, 1.5, 14, { at: [x, 1.4, -6], ...S }); this.trail = new THREE.Mesh(g.build(), this.stuntM); this.trail.castShadow = this.trail.receiveShadow = true; this.scene.add(this.trail); this.hramp = { w: 5, len: 12, flat: 16, hgt: 2.44, haul: 1, s: 0, d: 0, v: 0 }; this.ramps = [...RAMPS, this.hramp]; }
    this.trail.visible = true; this.haulStep();
  },
  haulStep() { const c = this.hauler, r = this.hramp; if (!c) return; r.s = c.s - 31; r.d = c.d; r.v = c.v; const m = this.trail; TRK.basis(c.s - 17, c.d, this.M); m.quaternion.setFromRotationMatrix(this.M); TRK.pos(c.s - 17, c.d, 0, m.position); },
  onHauler(c, x, dt) { // on the deck: brake to match speed and ride
    if (!c.me) return; if (Math.abs(c.steer) < .3) { c.psi = damp(c.psi, 0, 5, dt); c.d = damp(c.d, this.hramp.d, 1.5, dt); } const lat = c.d - this.hramp.d; if (Math.abs(lat) > 2.2) { c.d = this.hramp.d + Math.sign(lat) * 2.2; if (c.psi * lat > 0) c.psi = 0; } /* the side rails keep you on through a turn */ if (x < 11) return; if (this.rage > 0 && c.thr) c.v = this.hramp.v + (20 - x) * .8; if (c.brk && c.v - this.hramp.v < 45) c.v = damp(c.v, this.hramp.v, 9, dt); c.surf = (c.surf || 0) + dt; c.hp = Math.min(c.hpMax, c.hp + c.hpMax * .06 * dt); if (c.surf - (c.surfPay || 0) > 1) { c.surfPay = c.surf; this.award('stunt', 'Truck surfing', 300, false); } if (c.surf >= 5) this.feat('surf');
  },

  // ---- the grandstand roof ----
  roofing(c, dt, inp) {
    const at = TRK.wrap(c.s); c.v = damp(c.v, inp.nitro ? 112 : 96, 1.2, dt); c.s += c.v * dt / (1 + TRK.k(c.s) * c.d * .92); c.steer = damp(c.steer, inp.steer, 9, dt); c.d = clamp(c.d + c.steer * 9 * dt, ROOF.d - 7, ROOF.d + 6); c.psi = c.steer * .06; c.ax = c.yaw = c.slip = 0; c.roofUp = Math.max(0, c.roofUp - 9 * dt); c.h = ROOF.y + c.roofUp - TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()).y;
    c.roofT += dt; if (c.roofT > .7) { c.roofT = 0; this.award('stunt', 'Roof run', 400, false); } if (at > ROOF.s1 && at < 2000) { c.roof = 0; c.air = 1; c.airT = 0; c.vh = 7; c.homing = 1; c.drop = 1; c.stomps = 0; this.award('stunt', 'Grandstand roof', 12000); this.feat('roof'); UI.msg('Aim for a car!', 1); Snd.play('nitro'); }
  },

  // ---- the blimp: hovers past the lake ramp, too high for a normal jump. Land on it and it carries you round the last turns ----
  blimpSpot(s, d, y, dt, k = 3) { const R = !dt && this.rider?.ride; if (R?.bs != null) { const q = Math.exp(-R.t * 1.5); s += R.bs * q; d += R.bd * q; } /* you may land a little off its middle: it moves under you gently */ const b = this.world.blimp, p = TRK.pos(s, d, 0, this.bv = this.bv || new THREE.Vector3()); p.y += y - 10.4; b.userData.busy = 1; if (dt) b.position.lerp(p, 1 - Math.exp(-k * dt)); else b.position.copy(p); const w = TRK.head(s), q = b.rotation.y; b.rotation.set(0, q + Math.atan2(Math.sin(w - q), Math.cos(w - q)) * (dt ? 1 - Math.exp(-k * dt) : 1), 0); b.scale.setScalar(1.6); },
  callBlimp(c, grav = GRAV) { // it swings round to where a fast enough jump will come down
    c.aimB = 0; if (!this.world.blimp || !(c.from?.lake || c.from?.tw) || this.rider) return; if (c.from.lake && grav === GRAV) { if (!this.aimBlimp(c)) this.catchAt = 0; return; } const up = c.vh * c.vh - 2 * grav * (DECK - c.h); this.catchAt = up > 0 ? clamp(c.s + c.v * (c.vh + Math.sqrt(up)) / grav, c.from.tw ? 2060 : 2140, 2480) : 0; this.catchD = c.d; this.catchT = 5;
  },
  aimBlimp(c) { // the blimp hangs still, and the jump is made as strong as it takes to come down on it. False if that would change the jump too much
    const q = this.hopTo(c, BLIMP); if (!q || q.up - c.vh > 8 || q.up - c.vh < -14 || Math.abs(c.d - BLIMP.d) > 12) return false; c.vh = q.up; c.aimB = 1; this.catchAt = BLIMP.s; this.catchD = BLIMP.d; this.catchT = 5; return true;
  },
  boardBlimp(c) {
    if (!this.catchAt || this.rider || !(c.from?.lake || c.from?.tw) || c.vh > 0 || c.h > DECK || c.h < DECK - 3) return false; if (Math.abs(lapGap(c.s, this.catchAt)) > 40 || (c.aimB && Math.abs(c.d - this.catchD) > 9)) return false; const x = clamp(c.d - this.catchD, -4, 4);
    if (c.from.tw) this.feat('twist'); c.ride = { t: 0, d0: c.d - x, x, cash: 0, bs: lapGap(this.catchAt, c.s), bd: this.catchD - c.d + x }; c.aimB = 0; this.rider = c; c.air = 0; c.h = DECK; c.vh = 0; c.psi = 0; c.from = null; const a = c.tr; c.tr = 0; if (Math.abs(a - Math.round(a / TAU) * TAU) < 1.1 && Math.abs(Math.round(a / TAU)) >= 3) this.feat('roll');
    this.shake = .7; Snd.play('crash', .6); UI.msg(this.T === TIMES.fog ? 'Above the fog! You can see everything' : this.T.snow ? 'Icy blimp! Careful' : 'You are riding the blimp!', 1); this.award('stunt', 'Landed on the blimp', 10000); this.feat('blimp'); return true;
  },
  riding(c, dt, inp) {
    const R = c.ride; R.t += dt; c.v = damp(c.v, inp.nitro ? 145 : 118, 2, dt); c.s += c.v * dt; c.steer = damp(c.steer, inp.steer, 9, dt); R.x = clamp((R.x || 0) + (c.steer * 6 + (this.T.snow ? Math.sin(R.t * 2.1) * 4 : 0)) * dt, -4, 4); if (this.T.wet && !R.zap && R.t > 2.2) { R.zap = 1; this.flash = 1; Snd.noise(700, 40, 2.2, 1); const p = c.wpos.clone(); p.y += c.h + 1; this.bolt(p.clone().add(new THREE.Vector3(6, 90, 4)), p); this.charge(c, 'Lightning hit the blimp. You are charged!'); } const at = TRK.wrap(c.s); c.d = lerp(R.d0, 0, smooth(2400, 3000, at)) + R.x; c.h = lerp(DECK, 42, smooth(0, 3, R.t)) - Math.abs(R.x) * .12; c.psi = c.ax = c.yaw = c.slip = 0; c.nitro = Math.min(1, c.nitro + dt * .1); this.blimpSpot(c.s, c.d - R.x, c.h + Math.abs(R.x) * .12, 0);
    if (R.t - R.cash > .8) { R.cash = R.t; this.award('cash', 'Blimp cash', this.T === TIMES.fog ? 800 : 400, false); this.fx.sparks(c.wpos.clone().setY(c.wpos.y + c.h + 1), c.vel, 10, 9); }
    if (at > 2950 && !R.told) { R.told = 1; UI.msg('Steer RIGHT for the grandstand roof!', 1); } if (at > 2850 && at < 3330 && R.x > 1.8 && !R.roof) R.roof = Math.max(3080, at); if (R.roof) { R.up = (R.up || 0) + dt; c.d = lerp(c.d, ROOF.d, smooth(R.roof, 3448, at)); c.h += 6 * smooth(3000, 3300, at); this.blimpSpot(c.s, c.d, c.h, 0); if (at > ROOF.s0) { c.ride = null; this.rider = null; this.catchAt = 0; c.roof = 1; c.roofT = 0; c.roofUp = Math.max(0, c.h - ROOF.y); UI.msg('ROOF RUN!', 1); return; } if (at > 3000) return; }
    if (at > 3420 || R.t > 14) { c.ride = null; this.rider = null; this.catchAt = 0; c.air = 1; c.airT = 0; c.vh = 5; c.drop = 1; c.stomps = 0; UI.msg('Aim for a roof!', 1); Snd.play('nitro'); }
  },
  blimpStep(dt) {
    const b = this.world.blimp; if (!b) return; if (this.rider && !this.rider.ride) this.rider = null; if (this.rider) return; this.catchT = Math.max(0, (this.catchT || 0) - dt); if (!this.catchT) this.catchAt = 0;
    this.blimpSpot(this.catchAt || 2200, this.catchAt ? this.catchD : -71, DECK, dt, this.catchAt ? 5 : .8);
  },
  sonic(P, dt) { // 300 mph, and 400
    P.warpT = Math.max(0, (P.warpT || 0) - dt); if (P.v >= 178.8 && !P.warpT && !P.ride && !P.space && !P.heli) { P.warpT = 20; this.shake = 1; this.flash = .3; Snd.noise(200, 2600, 1.8, 1); this.big('400 MPH!'); this.award('stunt', '400 mph', 10000); this.secret('warp'); }
    P.boomT = Math.max(0, (P.boomT || 0) - dt); if (P.v > 118 && !P.ride && !P.heli) { const p = P.wpos.clone(); p.y += P.h + .8; this.fx.p(0, p, { x: P.vel.x * .9 + (Math.random() - .5) * 14, y: (Math.random() - .3) * 10, z: P.vel.z * .9 + (Math.random() - .5) * 14 }, .22, .6, 3, [.9, .95, 1], .28); }
    if (P.v < SONIC_V || P.boomT || P.ride || P.space || P.heli) return; P.boomT = 15; const p = P.wpos.clone(); p.y += P.h + 1; for (let i = 0; i < 2; i++) { this.fx.boom(p, P.vel, .5); this.fx.rings[this.fx.ri].s = 3 + i * 3; } this.shake = 1; Snd.noise(900, 30, 1.8, 1.4); Snd.tone(70, 22, 1.2, .9, 'sine'); UI.msg('SONIC BOOM!', 1); if (P.skims || this.onLake(P)) this.secret('sound'); this.award('stunt', '300 mph', 4000); this.feat('sonic');
    for (const o of this.cars) if (o !== P && !o.wreck && !o.haul && Math.abs(this.gap(o, P)) < 60) { o.air = 1; o.airT = 0; o.tr = 0; o.vh = 9; o.psi = (Math.random() - .5) * .4; this.hurt(o, 45, P, 0, 'blast'); }
  },
  splash(c) {
    c.skims = 0; c.sunk = 1; this.wreck(c, null, 'lake'); const v = { x: 0, y: 0, z: 0 }; for (let i = 0; i < 90; i++) { const a = Math.random() * TAU, q = Math.random() * 11; this.fx.p(0, c.wpos, { x: c.vel.x * .25 + Math.cos(a) * q, y: 6 + Math.random() * 14, z: c.vel.z * .25 + Math.sin(a) * q }, 1 + Math.random() * .9, 1, 4, [.72, .84, .92], .75, 16, .6); }
    Snd.noise(2400, 200, 1.3, .9); this.shake = 1;
  },

  // ---- pit lane: slower, but four seconds in it makes the car good as new, and the police give up ----
  pit(c, dt) {
    const inLane = c.me && !c.air && (ROAD ? this.inLane(c) : foldS(c.s) < PIT.half && c.d < PIT.wall), lim = ROAD ? RD.pit.lim : 62; if (!c.me) return; if (inLane && !c.inPit) { c.pitS = 0; const lost = this.stars > 0 && c === this.offender; const five = this.stars >= 5; if (lost) this.dropCops(); UI.msg(lost ? 'New paint. Never saw you.' : 'Pit stop: full service'); if (lost && five) setTimeout(() => { if (this.state === 'race') this.as(c, () => this.secret('wrong')); }, 1500); Snd.play('pick'); } c.inPit = inLane; if (ROAD && !c.air && this.pullIn(c)) c.d = damp(c.d, laneC(c.s), 1.2, dt); // a guiding hand, only for as long as you steer that way
    if (inLane && c.v > lim && !(c.rkt > 0)) c.v = Math.max(lim, c.v - 32 * dt); // the speed limiter works inside the lane and nowhere else
    if (!inLane) return; const was = c.pitS || 0; c.pitS = was + dt;
    if (c.pitS >= 4) { this.goodAsNew(c); if (was < 4) { UI.msg('Good as new!', 1); Snd.play('go'); } return; } c.hp = Math.min(c.hpMax, c.hp + c.hpMax * .25 * dt); c.nitro = Math.min(1, c.nitro + .25 * dt);
    this.pitT = (this.pitT || 0) + dt; if (this.pitT > .5) { this.pitT = 0; for (const a of c.arms) { a.left = Math.min(a.ammo, a.left + Math.max(1, Math.round(a.ammo * .125))); a.told = 0; } UI.ammo(c); this.fx.sparks(c.wpos, c.vel, 6, 5); }
  },

  goodAsNew(c) { const low = c.arms.some(a => a.left < a.ammo); c.hp = c.hpMax; c.nitro = 1; c.frozen = 0; for (const a of c.arms) { a.left = a.ammo; a.told = 0; } if (low) UI.ammo(c); },

  // ---- special weapons ----
  giveSpecial(id) { const P = this.P; if (P.sp) { this.award('cash', 'Spare crate', 500, false); return; } const L = this.crateIds(); P.sp = id || L[Math.random() * L.length | 0]; Snd.play('go'); UI.msg(`${SPECIALS.find(q => q.id === P.sp).name} ready! Press X`); },
  useSpecial() {
    const P = this.P; if (!P || !P.sp || P.wreck || P.out || this.state !== 'race' || this.paused ) return; const id = P.sp, c = P.wpos.clone(); P.sp = null; this.shake = Math.max(this.shake, .6); Snd.play('missile'); UI.msg(SPECIALS.find(q => q.id === id).name + '!', 1);
    this.useSecret(id, P); if (id === 'jug') P.jug = 8; if (id === 'rocket') P.rkt = 5; if (id === 'slow') { P.slow = 6; Snd.tone(900, 80, 1.1, .3, 'sine'); }
    if (id === 'strike') { const T = this.cars.filter(o => o !== P && !o.wreck && !o.civ).map(o => [this.gap(o, P), o]).filter(q => q[0] > 0 && !q[1].haul).sort((a, b) => a[0] - b[0]).slice(0, 5); T.forEach(([, o], i) => this.strikes.push({ t: .7 + i * .4, o })); if (!T.length) { this.award('cash', 'Nobody ahead. Refund', 1000, false); } }
    if (id === 'shock') { this.fx.boom(c, P.vel, 1.5); this.fx.rings[this.fx.ri].s = 5; Snd.play('boom'); for (const o of this.cars) { if (o === P || o.wreck || o.haul) continue; const g = Math.abs(this.gap(o, P)); if (g > 75) continue; o.air = 1; o.airT = 0; o.tr = 0; o.vh = 11; o.psi = (Math.random() - .5) * .4; this.hurt(o, g < 40 ? 999 : 60, P, 0, 'blast'); } }
  },
  specials(dt) {
    const P = this.P; for (const k of ['jug', 'rkt', 'slow']) if (P[k] > 0) { P[k] -= dt; if (P[k] <= 0) { P[k] = 0; P.inv = Math.max(P.inv, k === 'slow' ? 0 : 1); } } if (P.wreck) P.jug = P.rkt = 0;
    P.big = damp(P.big || 1, P.jug > 0 ? 1.8 : 1, 6, dt); if (P.big < 1.01 && !P.jug) P.big = 1; P.wid = P.wid0 * P.big; P.len = P.len0 * P.big;
    if (P.rkt > 0) for (let i = 0; i < 3; i++) this.fx.p(1, P.G.localToWorld(new THREE.Vector3((Math.random() - .5) * .8, .6, -P.S.L / 2)), { x: P.vel.x * .55, y: Math.random() * 2, z: P.vel.z * .55 }, .3, 1.6, .3, i ? [4, 1.6, .3] : [1.2, 2.4, 6], .9);
    for (const k of this.strikes) { k.t -= dt; if (k.t <= 0 && !k.done) { k.done = 1; const p = k.o.G.position.clone(); this.fx.arcs.add(p.clone().setY(p.y + 70), p.clone().setY(p.y + 1), .09, .09, null, 0, [2.6, 1.1, .3], 2); this.blast(p, k.o.s, k.o.d, P, 130, 6); } } this.strikes = this.strikes.filter(k => !k.done);
  },

  // ---- money truck ----
  spawnTruck() {
    const P = this.P, c = makeCar('ram', 0xffb400, '$'); this.scene.add(c.G); Object.assign(c, this.blankCar(), { truck: 1, npc: 1, name: 'Money truck', spec: CARS.find(q => q.id === 'ram'), st: { hp: 260, top: 66, acc: 1, grip: 1.3 }, skill: 1, s: P.s + 300, d: 0, v: 62, mass: 2.6, spill: 0, bornT: this.time });
    c.hp = c.hpMax = 260; c.wid0 = c.wid; c.len0 = c.len; const m = this.beacon(0x35e070); m.position.y = c.top + 1.4; c.G.add(m); c.mark = m; this.cars.push(c); this.place(c, 0); UI.msg('Money truck ahead! Bust it open'); Snd.play('cash');
  },
  beacon(col) { return new THREE.Mesh(this.bcg || (this.bcg = new THREE.OctahedronGeometry(.5)), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.2), fog: false })); },
  blankCar() { return { me: false, lap: 0, psi: 0, wreck: 0, inv: 0, steer: 0, spin: 0, lane: 0, laneT: 2, nitro: 1, arms: [], fireT: 99, thr: 1, brk: 0, roll: 0, pitch: 0, kills: 0, prog: 0, h: 0, vh: 0, tr: 0, wpos: new THREE.Vector3(), vel: new THREE.Vector3(), gun: false }; },
  dropCar(c) { this.scene.remove(c.G); c.mat.userData.u.uNum.value?.dispose(); c.mat.dispose(); },
  killed(c, by, kind) { // money for wrecking someone
    if (c.truck) { this.award('truck', 'Money truck busted', TRUCK_PAY); this.feat('truck'); return; } if (kind === 'stomp') { by.stomps = (by.stomps || 0) + 1; if (by.stomps === 2) this.feat('hop'); if (by.drop && !c.npc) this.feat('drop'); } if (this.crime?.(c)) return; const [n, w] = KILLS[kind] || KILLS.gun, v = w * Math.pow(.6, by.hits?.[c.name] || 0) * ((this.kt || []).filter(t => this.time - t < 3).length >= 2 ? .3 : 1); by.hits = by.hits || {}; by.hits[c.name] = (by.hits[c.name] || 0) + 1; // wrecking the same rival again pays less each time
    this.award('kill', `${n}: ${c.name}`, v);
    if (c.bounty) { c.bounty = 0; c.G.remove(c.mark); c.mark = null; this.award('bounty', 'Bounty collected', BOUNTY); }
  },

  // ---- pickups off the racing line, crates, signs, ramps ----
  buildStunts() {
    const S = this.scene, V = new THREE.Vector3(), M = new THREE.Matrix4(), dbl = makeVMat({ side: THREE.DoubleSide }); dbl.userData.glow.value = 1; this.stuntM = dbl;
    const put = (m, s, d, h) => { TRK.basis(s, d, M); m.quaternion.setFromRotationMatrix(M); m.position.copy(TRK.pos(s, d, h, V)); S.add(m); return m; };
    // dirt road, with a skirt so it meets the grass
    const dirt = canvasTex(256, 256, (c, w, h) => { const R = rng(5); c.fillStyle = '#7d5a38'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = `hsla(${26 + R() * 10},${30 + R() * 16}%,${20 + R() * 28}%,.35)`; c.fillRect(R() * w, R() * h, 1 + R() * 4, 1 + R() * 10); } c.fillStyle = 'rgba(40,24,12,.3)'; c.fillRect(56, 0, 34, h); c.fillRect(166, 0, 34, h); }, { repeat: 1 });
    const dm = new THREE.MeshLambertMaterial({ map: dirt, side: THREE.DoubleSide }), road = (s0, s1) => { const p = [], uv = [], ix = [], C = [[-10, -.62, -.3], [-6.8, .03, 0], [0, .05, .5], [6.8, .03, 1], [10, -.62, 1.3]], n = Math.round((s1 - s0) / 5); for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), d0 = DIRT.d(s); for (const [o, u, t] of C) { TRK.pos(s, d0 + o, 0, V); p.push(V.x, u < 0 ? Math.min(-.62, V.y + u) : V.y + u, V.z); uv.push(t, s / 14); } if (i < n) for (let j = 0; j < 4; j++) { const a = i * 5 + j; ix.push(a, a + 1, a + 5, a + 5, a + 1, a + 6); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, dm); m.receiveShadow = true; S.add(m); };
    if (TRACK === 'oval') { road(DIRT.s0, DIRT.a - 1); road(DIRT.b + 1, DIRT.s3);
      const p = [], uv = [], ix = []; let n = 0; for (let s = 1800; s <= 1920; s += 4) { const a = DIRT.d(s) - 5; let b = lerp(a, -98, smooth(1800, 1845, s)); while (b < a - .5 && (TRK.pos(s, b, 0, V), LAKE.inside(V.x, V.z))) b += .5; for (const d of [a, b]) { TRK.pos(s, d, 0, V); p.push(V.x, .02, V.z); uv.push(d / 13, s / 14); } if (n++) { const k = n * 2 - 4; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, dm); m.receiveShadow = true; S.add(m);
      }
    // the jumps (what they look like is in ramps.js), some with a ring of fire past them
    this.rings = []; const g = new Geo(), pt = (s, d, h) => { TRK.pos(s, d, 0, V); const y = V.y; return [V.x, y + h + (d < -30 ? this.groundY(s, d) : 0), V.z]; };
    for (const r of RAMPS) {
      if (r.top || r.roof) continue; // the barrier itself, or a roof
      this.buildRamp(r, pt); if (!r.hoop) continue; const hs = r.s + r.hoop.x, t = put(new THREE.Mesh(new THREE.TorusGeometry(r.hoop.r + .35, .13, 10, 60), new THREE.MeshStandardMaterial({ color: 0x1c1a19, roughness: .8, metalness: .5, emissive: 0xff3808, emissiveIntensity: .7 })), hs, r.d, r.hoop.h); this.rings.push({ m: t, r });
      if (!r.lake && !TRK.cross) for (const q of [-1, 1]) { const a = pt(hs, r.d + q * (r.hoop.r + .4), 0); g.cyl(.09, .13, r.hoop.h + .7, 8, { at: [a[0], a[1] + r.hoop.h / 2, a[2]], color: 0x55595d, metal: .7, rough: .4 }); }
    }
    // glowing guide studs down the pit road
    if (TRACK === 'oval') for (let s = -420; s <= 420; s += 20) for (const d of [-42.2, -56.5]) { const a = pt(s, d, .08); g.box(.5, .1, .5, { at: a, color: 0x20e070, glow: 1.6 }); }
    const mesh = new THREE.Mesh(g.build(), dbl); mesh.castShadow = mesh.receiveShadow = true; S.add(mesh);
    // overhead signs
    const sign = (s, d, w, lines, bg, fg, y = 6.2, up) => { const t = canvasTex(1024, 256, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 12; c.strokeRect(14, 14, W - 28, H - 28); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 900 128px "Saira Condensed",Arial'; c.fillText(lines[0], W / 2, 84, W - 80); c.font = '800 82px "Saira Condensed",Arial'; c.fillText(lines[1], W / 2, 190, W - 80); }), m = put(new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, color: 0xdddddd })), s, d, y); const q = new Geo(); for (const x of [-w / 2, w / 2]) q.box(.3, y + (up ? 4.6 : 1.6), .3, { at: [x, -y / 2 + (up ? -.9 : .6), -.2], color: 0x4a4e54, metal: .6, rough: .4 }); const post = new THREE.Mesh(q.build(), vmat()); post.castShadow = true; m.add(post); if (up) m.rotation.set(0, TRK.head(s) - Math.PI / 2, 0); /* beside a banked bend it still stands straight */ };
    if (ROAD) this.roadSigns(sign); else if (TRACK === 'eight') { for (const r of RAMPS) if (r.hoop) sign(r.s - 60, r.d, 6.6, r.look === 'tyres' ? ['USED TIRES', 'HELP YOURSELF'] : ['NO UNLOADING', 'ON THE TRACK'], '#111318', '#ffd21f', 5.6); for (const r of RAMPS) if (r.roofs) sign(r.s - 46, 15.6, 5.6, ['ROOF PARKING', 'KEEP RIGHT'], '#0b4a8a', '#ffffff', 5.4, 1); for (const c of TRK.cross) sign(c - 150, 9, 6, ['CROSSING', 'LOOK BOTH WAYS'], '#b3140c', '#ffffff', 5.4); } else {
    sign(DIRT.s0 + 70, DIRT.d(DIRT.s0 + 70), 15, ['BOAT RAMP', 'LAUNCH SLOWLY'], '#7a1410', '#ffd21f'); sign(TRK.LEN - 560, PIT.c(560), 14, ['PIT LANE', 'GOOD AS NEW'], '#0b5a3c', '#ffffff'); sign(240, -12.6, 6.6, ['DELIVERIES', 'KEEP CLEAR'], '#111318', '#ffd21f', 5.6); }
    // cash: lines of it wherever driving is harder
    const cg = new Geo(); cg.cyl(.55, .55, .12, 24, { rot: [Math.PI / 2, 0, 0], color: 0xffc21a, rough: .25, metal: .6, glow: .5 }); cg.box(.14, .62, .16, { color: 0x2a8a3a, glow: .6 }); const coin = cg.build(), pm = this.picks[0].m.material, add = (s, d, h = 0) => { const m = new THREE.Mesh(coin, pm); S.add(m); this.picks.push({ k: 'cash', m, s, d, h, t: 0 }); };
    if (ROAD) for (const [s, d] of RD.cash) add(s, d); else if (TRACK === 'eight') for (let i = 0; i < 4; i++) { add(TRK.cross[0] + 330 + i * 14, 9.5); add(TRK.cross[1] + 330 + i * 14, -9.5); } else
    for (let i = 0; i < 3; i++) { add(1600 + i * 60, DIRT.d(1600 + i * 60)); add(2350 + i * 45, DIRT.d(2350 + i * 45)); }
    // special-weapon crates turn up at random places
    const kg = new Geo(); kg.rbox(1.1, 1.1, 1.1, .12, { color: 0x8a2be2, rough: .25, glow: .8 }); for (const a of [0, 1.571]) kg.box(1.16, .2, 1.16, { rot: [a, 0, 0], color: 0xffd21f, glow: 1.2 }); kg.add(new THREE.TorusGeometry(1.25, .07, 8, 40), { color: 0xd070ff, glow: 1.8 }); const crate = kg.build(); for (let i = 0; i < 1; i++) { const m = new THREE.Mesh(crate, pm); S.add(m); this.picks.push({ k: 'crate', m, s: 900 + i * 1900, d: 0, h: 0, t: 0 }); }
    this.buildBars(put); this.buildBarrels(); if (TRACK === 'oval') for (let i = 0; i < 8; i++) add(3520 + i * 125, ROOF.d + (i % 3 - 1) * 4, ROOF.y + .5);
    this.buildWeather();
  },
  moveCrate(q) { q.s = TRK.long ? Math.min(TRK.LEN - 300, Math.max(0, this.P?.s || 0) + 500 + Math.random() * 1500) : Math.random() * TRK.LEN; q.d = [-7.5, -3, 3, 7][Math.random() * 4 | 0]; },
  crateStep(dt) { // figure-8: the next package turns up on the road ahead, a while after you take one or drive past it
    if (TRACK === 'oval') return; const q = this.picks.find(p => p.k === 'crate'), on = this.players.filter(p => !p.out); if (!q || !on.length) return;
    if (q.m.visible) { if (on.every(p => { const g = lapGap(p.s, q.s); return g > 40 && g < 400; })) { q.m.visible = false; q.t = 1e9; q.wait = 12; } return; }
    q.wait -= dt; if (q.wait > 0) return; const P = on[Math.random() * on.length | 0]; q.s = TRK.wrap(P.s + 280 + Math.random() * 150); q.d = Math.random() < .5 ? -4 : 4; q.t = 0; q.m.visible = true;
  },
  grab(q) {
    const P = this.P; q.m.visible = false; Snd.play(q.k === 'cash' ? 'cash' : 'pick'); q.t = { cash: 40, crate: 60 }[q.k] || 16;
    if (q.k === 'cash') this.award('cash', 'Cash', 100, false); else if (q.k === 'crate') { this.giveSpecial(); this.moveCrate(q); if (TRACK !== 'oval') { q.t = 1e9; q.wait = 25; } }
    else if (q.k === 'ammo') { P.arms.forEach(a => { a.left = Math.min(a.ammo, a.left + Math.ceil(a.ammo * .4)); a.told = 0; }); UI.msg(P.arms.length ? 'Ammo +40%' : 'Ammo, but no weapon yet'); UI.ammo(P); } else if (q.k === 'repair') { P.hp = Math.min(P.hpMax, P.hp + P.hpMax * .3); UI.msg('Repaired +30%'); } else { P.nitro = Math.min(1, P.nitro + .5); UI.msg('Nitro +50%'); }
  },

  // ---- weather ----
  // Rain, snow and dust: soft streaks, flakes and grains in a box around the camera. Each player has a place in it (P.wxO), because most of the weather travels along with the car: only a share of its speed shows, so it falls down instead of flying at you
  buildWeather() {
    const N = 2600, p = new Float32Array(N * 3), r = new Float32Array(N); for (let i = 0; i < N * 3; i++) p[i] = Math.random(); for (let i = 0; i < N; i++) r[i] = Math.random(); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('at', new THREE.InstancedBufferAttribute(p, 3)); g.setAttribute('rnd', new THREE.InstancedBufferAttribute(r, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { off: { value: new THREE.Vector3() }, cam: { value: new THREE.Vector3() }, tail: { value: new THREE.Vector3() }, col: { value: new THREE.Vector4() }, size: { value: .01 }, gray: { value: 0 }, sway: { value: 0 }, t: { value: 0 }, asp: { value: 1.8 } },
      vertexShader: `attribute vec3 at;attribute float rnd;uniform vec3 off,cam,tail;uniform float size,sway,t,asp;varying float a;varying vec2 k;varying float cap;
        void main(){vec3 b=vec3(44.,26.,44.),q=mod(at*b+off-cam,b)-b*.5;a=smoothstep(1.5,5.,length(q))*smoothstep(1.,.75,length(q/b*2.));
        q+=sway*vec3(sin(t*(.9+rnd)+rnd*40.),.3*sin(t*1.7+rnd*70.),cos(t*(1.2+rnd*.6)+rnd*90.));
        vec4 h=viewMatrix*vec4(cam+q,1.),e=viewMatrix*vec4(cam+q-tail,1.);if(h.z>-1.||e.z>-1.){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec4 H=projectionMatrix*h,E=projectionMatrix*e;vec2 A=H.xy/H.w,B=E.xy/E.w,d=(A-B)*vec2(asp,1.);float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);
        float w=size*(.6+.8*rnd)*projectionMatrix[1][1]/H.w,m=max(w,.0014);a*=max(w/m,.45);vec2 n=vec2(-d.y,d.x);
        k=vec2(position.x,position.y*2.-1.);cap=(l*.5+m)/m;vec2 P=mix(B,A,position.y)+((position.y*2.-1.)*d+position.x*n)*m/vec2(asp,1.);gl_Position=vec4(P*H.w,H.z,H.w);}`,
      fragmentShader: 'uniform vec4 col;uniform float gray;varying float a;varying vec2 k;varying float cap;void main(){float y=max(abs(k.y)*cap-(cap-1.),0.);float f=1.-smoothstep(.35,1.,length(vec2(k.x,y)));if(f*a<.01)discard;gl_FragColor=vec4(mix(col.rgb,vec3(dot(col.rgb,vec3(.2126,.7152,.0722))*.82),gray),col.a*a*f);}' });
    this.wx = new THREE.Mesh(g, m); this.wx.frustumCulled = false; this.wx.visible = false; this.wxS = new THREE.Scene(); this.wxB = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ colorWrite: false })); this.wxB.matrixAutoUpdate = false; this.wxB.renderOrder = -1; this.wxS.add(this.wx, this.wxB); this.wxV = new THREE.Vector3();
  },
  drawWeather(hid) { // drawn after the speed blur, which would chop thin drops into dashes. The box stands in for your own car: what falls behind it stays hidden
    const P = this.P; if (!this.wx.visible) return; const B = this.wxB, G = P.G; B.visible = G.visible && !hid.includes(P); if (B.visible) { G.updateWorldMatrix(true, false); B.matrix.makeScale(P.wid * .92, (P.top || 1.3) - .35, P.len * .94).setPosition(0, .3 + ((P.top || 1.3) - .35) / 2, 0).premultiply(G.matrixWorld); }
    this.wx.material.uniforms.gray.value = this.fin.uniforms.gray.value; /* a crash turns the picture grey */ const keep = this.r.autoClear; this.r.autoClear = false; this.r.clearDepth(); this.r.render(this.wxS, this.camera); this.r.autoClear = keep;
  },
  setWeather(T) {
    ENV.wet.value = T.wet || 0; ENV.snow.value = T.snow || 0; ENV.amt.value = T.amt || 0; ENV.tint.value.set(T.tint || 0xffffff); this.world.trees.color.set(T.tree || 0xffffff); const w = this.world.water; w.color.set(T.ice ? 0xbfd8e4 : 0x16394a); w.roughness = T.ice ? .35 : .08; w.metalness = T.ice ? 0 : .35;
    for (const m of typeof FLOODS === 'undefined' ? [] : FLOODS) floodLook(m, T);
    if (this.wx) { this.wx.visible = !!T.wx; const W = WX[T.wx], u = this.wx.material.uniforms; if (W) { this.wx.geometry.instanceCount = W.n; u.col.value.set(...W.col); u.size.value = W.size; u.sway.value = W.sway; } this.players?.forEach(p => { p.wxC = null; }); } if (this.stuntM) this.stuntM.userData.glow.value = 1 + (T.lamps || 0) * .6; this.boltT = 7 + Math.random() * 9; this.flash = 0; this.gust = this.gustTo = 0; this.gustT = 6;
  },
  weatherStep(dt) { // the parts that change the race
    const T = this.T; if (this.state !== 'race') return;
    if (T.wind) { this.gustT -= dt; if (this.gustT < 0) { if (this.gustTo) { this.gustTo = 0; this.gustT = 4 + Math.random() * 5; } else { this.gustTo = 1; this.gustT = 3 + Math.random() * 1.5; if (!this.tips.wind) { this.tips.wind = 1; UI.msg('Tailwind! More speed, longer jumps'); } Snd.noise(300, 900, 1.6, .4, 'bandpass'); } } this.gust = damp(this.gust, this.gustTo, 2.5, dt); for (const c of this.cars) if (!c.wreck && !c.civ && !c.brk && c.v > 25 && c.v < c.st.top * 1.12) c.v += this.gust * 5.5 * dt; } /* the wind only ever pushes you forwards */
    if (T.wet) { this.boltT -= dt; if (this.boltT < 0) { this.boltT = 11 + Math.random() * 14; this.flash = 1; const near = this.cars.filter(o => !o.wreck && !o.space && !o.lift && Math.abs(this.gap(o, this.P)) < 260), o = Math.random() < .2 && near[Math.random() * near.length | 0]; Snd.noise(700, 40, 2.2, o ? 1 : .5);
      if (!o) { const C = this.camera, d = C.getWorldDirection(new THREE.Vector3()), a = Math.atan2(d.z, d.x) + (Math.random() - .5) * 1.1, D = 380 + Math.random() * 350, p = C.position.clone().add(new THREE.Vector3(Math.cos(a) * D, 0, Math.sin(a) * D)); p.y -= 6; this.bolt(p.clone().add(new THREE.Vector3((Math.random() - .5) * 120, 260, (Math.random() - .5) * 120)), p, 1); } // somewhere out over the hills
      if (o) { const p = o.wpos.clone(); this.strike(p); this.fx.sparks(p, o.vel, 30, 14); if (o.me) { o.nitro = 1; this.charge(o, 'Struck by lightning! Land a jump to unleash it'); this.hurt(o, 12, null, 0); this.shake = .8; } else { this.hurt(o, 55, null, 0); UI.msg(`Lightning hit ${o.name}!`); } } } }
  },
  weatherView(dt) {
    const T = this.T, C = this.camera.position; if (T === TIMES.fog) this.scene.fog.density = T.fd * (this.P.ride || this.P.roof ? .2 : 1); this.flash = Math.max(0, (this.flash || 0) - dt * 2.6); this.fin.uniforms.ex.value = T.expo * (1 + this.flash * 1.6); const W = WX[T.wx], P = this.P; if (!W || !this.wx.visible) return;
    const u = this.wx.material.uniforms, slow = (this.rate || 1) * (this.totT > 0 ? .35 : 1), v = this.wxV.set(...W.v), O = P.wxO = P.wxO || new THREE.Vector3(), k = this.wxK = this.wxK || new THREE.Vector3(), R = P.wxR = P.wxR || new THREE.Vector3(); if (T.wind) { const h = TRK.head(P.s), w = 4 + 20 * (this.gust || 0), a = P.v > w ? w * W.share : w - P.v * (1 - W.share); v.x += Math.cos(h) * a; v.z -= Math.sin(h) * a; } // the dust shows the wind along the road, but only next to your own speed: standing still it blows past you from behind, and as soon as you drive faster than the wind it comes towards you
    k.set(0, 0, 0); if (P.wxC) k.subVectors(C, P.wxC); else P.wxC = new THREE.Vector3(); P.wxC.copy(C); const jump = k.length() > 12; O.add(k); if (dt > 0 && !jump) { O.addScaledVector(v, dt * slow).addScaledVector(k, -W.share); R.copy(v).addScaledVector(k, -W.share / (dt * slow)); }
    O.x %= 44; O.y %= 26; O.z %= 44; u.off.value.copy(O); u.cam.value.copy(C); u.tail.value.copy(R).multiplyScalar(W.blur); u.t.value += dt * slow / this.views; u.asp.value = this.camera.aspect;
    const w = P.way?.W, dry = w ? w.roofAt && w.roofAt(P.way.u) < 20 : typeof GALLERY !== 'undefined' && GALLERY && P.s > GALLERY.a && P.s < GALLERY.b && P.h < GALLERY.h - 1; P.wxD = clamp((P.wxD || 0) + (dry ? 5 : -5) * dt, 0, 1); u.col.value.w = W.col[3] * (1 - P.wxD); // no rain under a roof
  },

  // ---- once per simulation step ----
  extraStep(dt) {
    const P = this.P; this.weatherStep(dt); if (this.state !== 'race' || !P) return; this.each(P => { this.chainT = Math.max(0, this.chainT - dt); this.specials(dt); this.passes(); this.sonic(P, dt); if (P.air || P.space) P.peak = Math.max(P.peak || 0, P.h); else if (!P.ride && !P.roof && !P.heli && !P.lift) P.peak = 0; }); this.blimpStep(dt); this.crateStep(dt); this.barrelStep(dt); this.weatherStunts(dt); this.secretStep(dt); this.comboStep(dt); if (!this.hauler && !this.noHaul && this.players[0].lap >= this.haulLap) this.spawnHauler(); this.haulStep(); for (const q of this.bars) if (q.t > 0) { q.t -= dt; if (q.t <= 0) q.m.visible = true; } this.intenseStep?.(dt);
    if (this.truckLap && P.lap === this.truckLap && !P.out) { this.truckLap = 0; this.spawnTruck(); }
    const gone = this.cars.filter(c => c.gone || (c.truck && (this.time - c.bornT > 50 && Math.abs(this.gap(c, P)) > 60))); if (gone.length) { gone.forEach(c => this.dropCar(c)); this.cars = this.cars.filter(c => !gone.includes(c)); }
    if (TRACK === 'oval') this.each(P => { const at = TRK.wrap(P.s), tip = (k, a, t) => { if (!this.tips[k] && at > a && at < a + 60) { this.tips[k] = 1; UI.msg(t); } }; if (P.lap < 2 && Save.races < 3 && !P.wreck && P.h < 3) { tip('v', 2480, this.force(P) * 1.05 >= BARS.vault.need ? 'Bank vault ahead on the inside. That door looks flimsy' : 'Bank vault ahead on the inside. That door looks solid'); tip('r', 60, 'Car transporter ahead on the left, with its ramp down'); tip('l', 1200, P.sp === 'rocket' && !this.icy() ? 'Dirt road on the left. That blimp over the lake looks close...' : 'Dirt road on the left, straight at the lake. Save your nitro'); } if (P.hp < P.hpMax * .55) tip('p' + P.lap, 3130, 'Pit lane on the left makes you good as new'); });
    for (const r of this.rings) if (Math.abs(lapGap(r.r.s + r.r.hoop.x, P.s)) < 260) for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, q = r.r.hoop.r + .35, p = r.m.localToWorld(new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q, 0)); this.fx.p(1, p, { x: Math.random() - .5, y: 1.5 + Math.random() * 2.5, z: Math.random() - .5 }, .35 + Math.random() * .35, .8, 1.5, [3.4, 1.1, .2], .7, -2); if (i < 1 && Math.random() < .4) this.fx.hot.add(p.x, p.y, p.z, Math.random() * 2 - 1, 2 + Math.random() * 4, Math.random() * 2 - 1, .8, .006); }
  },

  // ---- game controllers: written into the same fields the touch buttons use ----
  pads() {
    const L = [...(navigator.getGamepads?.() || [])].filter(Boolean), T = this.touch, i = this.players.indexOf(this.P), g = this.players.length > 1 && L.length === 1 ? (i ? L[0] : null) : L[i]; if (!g) { if (T.pad) this.P.gasN = 0, Object.assign(T, { pad: 0, on: 0, steer: 0, drift: 0, brk: 0, nitro: 0, fire: 0, back: 0 }); return; } /* the controller is gone: let go of everything, and the gas setting counts again */ const b = n => g.buttons[n]?.pressed || g.buttons[n]?.value > .3, x = g.axes[0] || 0, was = this.P.padWas || {}, now = { sp: b(1) || b(3), w: b(5), st: b(9) };
    T.on = T.pad = 1; T.steer = b(14) ? -1 : b(15) ? 1 : Math.abs(x) > .15 ? x : 0; T.drift = b(4); T.brk = b(6); T.nitro = b(7); T.fire = b(0); T.back = b(2); if (now.sp && !was.sp) this.useSpecial(); if (now.w && !was.w && this.P.arms.length) this.setWeapon((this.P.wi + 1) % this.P.arms.length); this.P.padWas = now; if (now.st && !was.st) UI.pause(true);
  },

  // ---- saving a race part-way ----
  snap() {
    if (!this.P || this.P.out || !['race', 'grid'].includes(this.state)) return null; if (this.players.length > 1) return null; /* two-player races are not saved part-way */ const K = ['id', 'me', 'num', 'paint', 'name', 'st', 'skill', 's', 'v', 'lap', 'hp', 'hpMax', 'nitro', 'kills', 'gun', 'fin', 'place', 'bounty', 'wrecks', 'sp', 'jug', 'rkt', 'slow', 'sp2', 'nem', 'heavy', 'hits'];
    return { v: 1, tod: Save.opt.playing || 'day', time: this.time, led: this.led, earned: this.earned, lakes: this.lakes, tips: this.tips, truckLap: this.truckLap, wi: this.P.wi || 0, arms: this.P.arms.map(a => [a.id, a.left]), place: this.rank ? this.rank.indexOf(this.P) : 9, track: TRACK, long: TRK.long, leaps: this.leaps, leapt: this.leapt && RAMPS.flatMap((r, i) => this.leapt.has(r.leap) ? [i] : []), ...this.snapMore?.(), cars: this.cars.filter(c => !c.npc).map(c => { const o = {}; for (const k of K) if (c[k] !== undefined) o[k] = c[k]; o.d = clamp(c.d, -9, 7); if (c.wreck) o.hp = c.hpMax * .75; return o; }) };
  },
  autosave() { const s = this.snap(); if (s) { Save.race = s; save(); } },
});
