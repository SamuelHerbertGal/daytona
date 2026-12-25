// The Intense version: a six-race season with a rival who holds a grudge, police, the figure-8 crossing,
// and two players on one screen. Fills in the hooks that game.js, extras.js and ui.js call if they exist.
const SEASON = [['oval', 'day'], ['eight', 'sunset'], ['oval', 'storm'], ['eight', 'night'], ['oval', 'snow'], ['eight', 'storm']];
const POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], PRIZES = [150000, 60000, 25000], TRACKS = { oval: 'Speedway', eight: 'Figure-8', ...Object.fromEntries(ROADLIST.map(r => [r.id, r.name])) }, NEM = 'Viper Kane';
const TAUNTS = { start: ['Stay out of my way.', 'You again? Good.', 'I remember what you did.', 'Today you walk home.'], hit: ['That was for last time!', 'Too slow!', 'Read my bumper.'], hurt: ['You will pay for that!', 'Now it is personal.', 'I am coming for you!'] };
KILLS.tbone = ['T-boned', 3500]; Object.assign(EARN, { cop: 'Police cars wrecked', nem: `Wrecking ${NEM}`, taxi: 'Taxis wrecked', away: 'Got away from the police', season: 'Season purse, half extra' });
const pick = L => L[Math.random() * L.length | 0];

const newSeason = () => { const names = [...RIVALS].sort(() => Math.random() - .5).slice(0, 8), nums = [3, 7, 11, 21, 24, 42, 48, 88].sort(() => Math.random() - .5); return { round: 0, grudge: 1, pts: {}, prize: 0, cal: mixRoads(), roster: [{ name: NEM, num: 13, tier: 2, nem: 1 }, ...names.map((name, i) => ({ name, num: nums[i], tier: (Math.random() * 4 | 0) - 1, hue: Math.random() * 4 | 0 }))] }; };
// a season swaps in any roads that are open when it starts
const mixRoads = () => { const L = SEASON.map(q => [...q]), open = ROADLIST.filter(r => roadOpen(r.id)).sort(() => Math.random() - .5); open.forEach((r, i) => { L[[2, 3, 5, 4][i]][0] = r.id; }); return L; }, calOf = S => S?.cal || SEASON;
const table = S => ['You', ...S.roster.map(r => r.name)].map(n => [n, S.pts[n] || 0]).sort((a, b) => b[1] - a[1] || (a[0] === 'You' ? -1 : 0));

const basePay = Game.payday;
Object.defineProperty(Game, 'stars', { get() { return Math.min(5, this.heat / 2 | 0); } }); // Object.assign would freeze a getter
Object.assign(Game, {
  mode: 'single', heat: 0,
  // swap one of the generated cars for a chosen one, keeping its place on the grid
  recast(i, id, paint, num, o) { const c = this.cars[i], keep = {}; for (const k of ['s', 'd', 'v', 'lane', 'laneT', 'st', 'skill', 'gun', 'spec']) keep[k] = c[k]; this.dropCar(c); this.addCar(id, paint, num, { ...keep, me: false, spec: CARS.find(q => q.id === id), ...o }); const n = this.cars.pop(); this.cars[i] = n; return n; },
  fieldReady(old) {
    const own = CARS.findIndex(c => c.id === Save.car), car = t => CARS[clamp(own + t, 0, 7)], S = Save.season, G = this.mode === 'season' && S ? S.grudge : 2; carModel('maxima');
    if (!old) {
      if (this.mode === 'season') S.roster.forEach((r, i) => { const c = car(r.tier + (S.round >> 1) - 1); if (!r.nem) this.recast(i, c.id, c.colors[r.hue], r.num, { name: r.name }); });
      const n = this.mode === 'season' ? 0 : 1, v = car(1); this.recast(n, v.id, 0xb00012, 13, { name: NEM, nem: 1, gun: true, heavy: G >= 4 ? 1 : 0, skill: 1.014 + Math.min(.012, G * .002), st: { ...this.cars[n].st, hp: 100 + G * 9 } });
      if (this.mode === 'two') { const id = Save.cars[Save.opt.car2] ? Save.opt.car2 : Save.car, spec = CARS.find(c => c.id === id), a = spec.colors[1]; this.players[0].name = 'Player 1'; this.recast(8, id, a, 2, { me: true, name: 'Player 2', st: carStats(id), skill: 1, gun: false }); }
      if (TRK.cross || ROAD) { const g = this.players[0].st.grip; for (const c of this.cars) if (!c.me) c.st = { ...c.st, grip: g * 1.02 }; } // tight corners: keep rivals catchable
    }
    for (const c of this.cars) c.wild = !c.me && (c.nem || Math.random() < .25); // these ones never brake for the crossing
  },
  raceReady(old) {
    this.heat = old ? old.heat || 0 : 0; this.calm = 0; this.copT = 3; this.blockT = 14; this.fined = 0; this.nemHits = old ? old.nemHits || 0 : 0; this.sirenT = 0; this.taxiT = 1; this.busts = 0; this.bust = 0; this.said = {}; this.offender = this.players[0];
    for (const c of this.cars) if (c.nem) { if (!c.mark) { c.mark = this.beacon(0xff1a1a); c.mark.position.y = c.top + 1.2; c.G.add(c.mark); } this.nem = c; }
  },
  snapMore() { return { mode: this.mode, heat: this.heat, nemHits: this.nemHits }; },
  stopped() { this.nem = null; },
  payday(place) {
    if (this.play) return []; if (!place && this.stars && this.P === this.offender) { if (this.stars >= 3) this.feat('getaway'); if (TRACK === 'city' && this.robbed) this.feat('heist'); } const L = basePay.call(this, place), first = this.P === this.players[0]; if (this.mode === 'season' && PAY[place]) L.splice(1, 0, [EARN.season, PAY[place] / 2]); if (this.stars && this.P === this.offender) L.push([`${EARN.away} (${this.stars} stars)`, 1500 * this.stars]); if (this.nem && !this.nem.fin && place < this.rank.indexOf(this.nem)) L.push([`Finishing ahead of ${NEM}`, 2000]); if (this.fined && first) L.push(['Police fines', -this.fined]); return L;
  },

  // ---- the crossing on the figure-8 ----
  yields(c) { // slow down if someone will reach the crossing just before you
    if (c.wild || c.cop) return false; for (const i of [0, 1]) { const x = lapGap(TRK.cross[i], c.s); if (x < 14 || x > 120) continue; const t = x / Math.max(c.v, 12); for (const o of this.cars) { if (o === c || o.wreck) continue; const y = lapGap(TRK.cross[1 - i], o.s); if (y < -8 || y > 140) continue; const q = y / Math.max(o.v, 12); if (t >= q && t - q < .34) return true; } } return false;
  },
  crossing() {
    const near = [0, 1].map(i => this.cars.filter(c => !c.wreck && !(c.inv > 0) && Math.abs(lapGap(c.s, TRK.cross[i])) < 20)); for (const a of near[0]) for (const b of near[1]) {
      if (a.wreck || b.wreck || Math.abs(a.h - b.h) > 1.6 || Math.hypot(a.wpos.x - b.wpos.x, a.wpos.z - b.wpos.z) > 3.3 * Math.max(a.big || 1, b.big || 1)) continue; const me = a.me ? a : b.me ? b : null, o = me === a ? b : a; Snd.play('crash', this.near(a));
      if (!me) { this.hurt(a.v < b.v ? a : b, 9999, null, 0, 'tbone'); (a.v < b.v ? b : a).v *= .7; continue; }
      if (o.me) { for (const p of [a, b]) { this.hurt(p, 55, p === a ? b : a, 1, 'tbone'); p.v *= .6; p.inv = Math.max(p.inv, .8); this.jolt(p, 1); } continue; }
      this.hurt(o, 9999, me, 0, 'tbone'); this.hurt(me, 45, null, 1); if (!(me.jug > 0 || me.rkt > 0)) me.v *= .65; this.jolt(me, 1);
    }
  },

  // ---- drivers who are out to get you ----
  hunt(c, P, tgt) {
    if (c.cop && !this.stars) return tgt; if (P.wreck || P.out || P.inv > 0) return tgt; const g = this.gap(P, c), wait = c.nem && Math.sin(this.time * .7 + c.num) < -.35; if (wait) return tgt;
    if (Math.abs(g) < 6.5) return clamp(P.d + Math.sign(P.d - c.d || 1) * 1.6, -11, 11); return (g > 0 && g < 70) || (g < 0 && g > -40) ? clamp(P.d, -11, 11) : tgt;
  },
  dropCops() { this.heat = this.calm = this.bust = 0; },
  copPace(c, P) { if (!this.stars) return c.st.top; /* called off: drive away */ const g = this.gap(P, c); if (P.v < 22 && Math.abs(g) < 60) return clamp(g * .9, 0, 24); /* pull up beside a slow car */ return clamp(P.v + clamp(this.gap(P, c) * .35, -5, 24), 24, 124); },
  crime(c) { // called whenever a player wrecks someone; true if it was a police car
    this.offender = this.P; this.calm = 0; const was = this.stars; this.heat = Math.min(11, this.heat + (c.civ ? .7 : c.cop ? 1.4 : 1) * (this.P.id === 'interceptor' ? .5 : 1)); if (this.stars > was) { UI.msg(this.stars === 1 ? 'Police! They are after you' : `Wanted level ${this.stars}!`, 1); this.copT = Math.min(this.copT, 1.2); }
    if (c.nem) { this.nemHits++; this.award('nem', `Got ${NEM}`, 3000 * Math.pow(.6, this.nemHits - 1)); setTimeout(() => { if (this.state === 'race') UI.msg(`${NEM}: "${pick(TAUNTS.hurt)}"`); }, 1500); }
    if (c.cop) { this.busts = (this.busts || 0) + 1; if (this.busts >= 5) this.feat('copper'); this.award('cop', 'Police car wrecked', this.busts > 5 ? 200 : 1200, false); } if (c.taxi) this.award('taxi', 'Taxi wrecked', 400, false); return !!(c.cop || c.taxi || c.civ);
  },
  spawnCop(s, d, park) {
    const big = this.stars >= 4, c = makeCar(big ? 'ram' : 'maxima', big ? 0x0c0e14 : 0xf0f2f4, 'P'); this.scene.add(c.G); Object.assign(c, this.blankCar(), { cop: 1, npc: 1, park, wild: 1, name: 'Police', spec: CARS[0], st: { hp: big ? 150 : 95, top: 124, acc: 2.3, grip: 1.7 }, skill: 1, s, d, v: park ? 0 : this.offender.v + 6, mass: big ? 1.7 : 1.3, wid0: c.wid, len0: c.len, gun: !park && this.stars >= 3, fireT: 3 + Math.random() * 3 }); c.hp = c.hpMax = c.st.hp;
    const box = this.cbg || (this.cbg = new THREE.BoxGeometry(.52, .16, .3)); this.copM = this.copM || [0xff1010, 0x1040ff].map(q => new THREE.MeshBasicMaterial({ color: q, fog: false })); this.copM.forEach((m, i) => { const b = new THREE.Mesh(box, m); b.position.set(i ? .32 : -.32, c.top + .07, 0); c.body.add(b); }); this.cars.push(c); this.place(c, 0); return c;
  },
  spawnTaxi(s) { // cross traffic on the figure-8, so the crossing is never safe
    const c = makeCar('maxima', 0xffb800, 'T'); this.scene.add(c.G); Object.assign(c, this.blankCar(), { taxi: 1, npc: 1, wild: 1, name: 'Taxi', spec: CARS[0], st: { hp: 45, top: 60, acc: 1, grip: 1.3 }, pace: 38 + Math.random() * 8, skill: 1, s, d: Math.random() * 10 - 5, v: 40, mass: 1, wid0: c.wid, len0: c.len }); c.hp = c.hpMax = 45; const b = new THREE.Mesh(this.txg || (this.txg = new THREE.BoxGeometry(.75, .22, .3)), this.txm || (this.txm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, .5) }))); b.position.set(0, c.top + .09, 0); c.body.add(b); this.cars.push(c); this.place(c, 0);
  },
  intenseStep(dt) {
    if (TRK.cross) { this.taxiT = (this.taxiT || 0) - dt; const n = this.cars.filter(c => c.taxi).length; if (n < 4 && this.taxiT < 0) { this.taxiT = 4; this.spawnTaxi(this.players[0].s + TRK.LEN * (.36 + Math.random() * .3)); }
      const T = this.hauler; if (T) for (const c of this.cars) if (c.taxi && Math.abs(this.gap(c, T)) < 110 && Math.abs(c.d - T.d) < 6) { c.lane = T.d + (c.d < T.d ? -7 : 7); c.laneT = 2; } } // taxis keep clear of the ramp truck
    const P = this.offender, st = this.stars, cops = this.cars.filter(c => c.cop); this.calm += dt;
    if (this.copM) { const on = this.time * 5 % 1 < .5; this.copM[0].color.setRGB(on ? 7 : .3, .1, .1); this.copM[1].color.setRGB(.1, .3, on ? .4 : 8); }
    for (const c of cops) { if (!st) c.gun = c.park = false; /* called off: roadblocks drive away too */ const g = this.gap(c, this.nearest(c)); if ((c.park ? g < -90 : Math.abs(g) > 420) || (!st && Math.abs(g) > 70)) c.gone = 1; }
    if (st && !P.out) {
      this.copT -= dt; if (this.copT < 0 && cops.filter(c => !c.park).length < Math.min(4, st)) { this.copT = 5; this.spawnCop(P.s - 95, P.d > 0 ? -4 : 4); }
      const away = P.space || P.heli || P.lift || P.ride || P.roof || P.inPit || P.wreck || P.h > 8; /* nobody can block a road you are not on */ this.blockT -= dt; if (st >= 3 && this.blockT < 0 && !away && P.v > 25 && P.s + 700 < TRK.END && this.time - (UI.saidAt ?? -9) > 2.2 /* the warning has to be seen */) { this.blockT = 24; const open = Math.random() * 4 | 0; for (let i = 0; i < 4; i++) if (i !== open) this.spawnCop(P.s + 480, -6.6 + i * 4.4, 1); this.as(P, () => UI.msg('Roadblock ahead! Find the gap')); }
      if (this.calm > 16 && !cops.some(c => !c.wreck && Math.abs(this.gap(c, P)) < 55)) { this.calm = 6; this.heat = Math.max(0, (this.stars - 1) * 2 + .5); this.as(P, () => { if (!this.stars) { this.heat = 0; UI.msg('You lost the police!'); this.award('away', 'Lost the police', 2500); } }); }
      this.sirenT -= dt; const close = Math.max(0, ...cops.filter(c => !c.wreck).map(c => this.near(c))); if (this.sirenT < 0 && close > .2) { this.sirenT = .62; Snd.tone(620, 1150, .3, .07 * close, 'triangle'); setTimeout(() => Snd.tone(1150, 620, .3, .07 * close, 'triangle'), 310); }
      // stopped with police right beside you: busted
      if (!away && !(P.inv > 0) && P.v < 15 && P.v > -2 && cops.some(c => !c.wreck && c.wpos.distanceTo(P.wpos) < 11)) { this.bust = (this.bust || 0) + dt; if (this.bust > 1.6) this.as(P, () => { this.bust = 0; const f = Math.round(this.earned * .25 / 10) * 10; this.earned -= f; this.fined += P === this.players[0] ? f : 0; this.heat = 0; P.inv = 2; UI.msg(f ? `Busted! Fined ${cash(f)}` : 'Busted!', 1); Snd.play('beep'); }); } else this.bust = 0;
    }
    const n = this.nem; if (n) { if (this.time > 5 && !this.said.a) { this.said.a = 1; UI.msg(`${NEM}: "${pick(TAUNTS.start)}"`); } for (const p of this.players) { if (p.wreck > 3 && p.lastBy === n && !this.said[p.name]) { this.said[p.name] = 1; setTimeout(() => { if (this.state === 'race') this.as(p, () => UI.msg(`${NEM}: "${pick(TAUNTS.hit)}"`)); }, 900); } if (!p.wreck && p.lastBy) { p.lastBy = null; this.said[p.name] = 0; } } }
  },
  raceOver(rank) {
    const S = Save.season; if (this.mode !== 'season' || !S) return; rank.forEach((c, i) => { const n = c.me ? 'You' : c.name; S.pts[n] = (S.pts[n] || 0) + POINTS[i]; }); S.grudge = Math.min(8, S.grudge + this.nemHits + (rank.findIndex(c => c.me) < rank.findIndex(c => c.nem) ? 1 : 0)); S.round++;
    if (S.round >= SEASON.length) { S.place = table(S).findIndex(q => q[0] === 'You'); S.prize = PRIZES[S.place] || 0; Save.money += S.prize; if (!S.place) Save.titles = (Save.titles || 0) + 1; } save();
  },
});

// ---- cheat codes: type one anywhere in the menu ----
if (['highway', 'pass'].includes(Save.race?.track) && !Save.race.long) Save.race = null; // a race saved when these two roads were still loops
const CODES = { OPENROAD: ['highway'], BIGCITY: ['city'], MUDPIE: ['dirt'], EVEREST: ['pass'], ALLROADS: ROADLIST.map(r => r.id) };
let typed = ''; const tryCode = t => { const k = Object.keys(CODES).find(k => t.endsWith(k)); if (!k) return false; typed = ''; Save.roads = { ...Save.roads }; for (const r of CODES[k]) Save.roads[r] = 1; Save.opt.track = CODES[k][0]; save(); UI.tab = 'race'; UI.render(); UI.toast(CODES[k].length > 1 ? 'All four roads are open!' : `New road open: ${TRACKS[CODES[k][0]]}`); Snd.start(); Snd.play('go'); return true; };
addEventListener('keydown', e => { if (Game.state === 'menu' && e.key?.length === 1) { typed = (typed + e.key.toUpperCase()).slice(-12); tryCode(typed); } });
addEventListener('input', e => { if (e.target.id === 'code') tryCode(e.target.value.toUpperCase().trim()); });

// ---- menus, second display, second set of keys ----
const SPARE = /^(Key[BEFGHJKLNVZ]|Digit[1-8]|ShiftRight)$/, baseLaunch = UI.launch, baseResults = UI.results;
Object.assign(UI, {
  booted() { let go; try { go = JSON.parse(sessionStorage.getItem('thunder-go')); sessionStorage.removeItem('thunder-go'); } catch (e) { } this.render(); if (go) { if (go.play) this.launch(Save.opt.time, null, 1); else if (go.old && Save.race) this.launch(Save.race.tod, Save.race); else if (!go.old) this.launch(Save.opt.time); } },
  launch(time, old, play) {
    if (play) { const t = roadOpen(Save.opt.track) ? Save.opt.track || 'oval' : 'oval'; if (t !== TRACK) { sessionStorage.setItem('thunder-go', '{"play":1}'); location.href = `index.html?track=${t}`; return; } Game.mode = 'single'; baseLaunch.call(this, time || 'day', null, 1); return; } const O = Save.opt; O.mode = O.mode || 'single'; let mode = old ? old.mode || 'single' : O.mode, track = old ? old.track : O.track || 'oval'; if (!old && mode === 'season') { if (!Save.season || Save.season.round >= SEASON.length) Save.season = newSeason(); [track, time] = calOf(Save.season)[Save.season.round]; } if (!old && !roadOpen(track)) { this.toast(`Still locked: ${TRACKS[track]}`); return; } save();
    if (track !== TRACK) { sessionStorage.setItem('thunder-go', JSON.stringify({ old: !!old })); location.href = `index.html?track=${track}`; return; } // the other track loads with a fresh page
    Game.mode = mode; baseLaunch.call(this, time, old);
  },
  more(a, v) { const O = Save.opt; if (a === 'mode') O.mode = v; else if (a === 'track') O.track = v; else if (a === 'car2') O.car2 = v; else if (a === 'newseason') { Save.season = newSeason(); O.mode = 'season'; if (Save.race?.mode === 'season') Save.race = null; } else return false; return true; },
  keyList2() { const W = !Save.opt.gas, row = (n, K) => `<div class="keys two"><b>Player ${n}</b>${K.map(([k, t]) => `<span><kbd>${k}</kbd> ${t}</span>`).join('')}</div>`, arms = Object.keys(Save.weapons).length > 1; return row(1, [[W ? 'W A S D' : 'A S D', 'drive'], ['Left Shift', 'nitro'], ['Space', 'fire'], ['R', 'fire back'], ['X', 'special'], ...(arms ? [['Q', 'switch weapon']] : [])]) + row(2, [['Arrows', 'drive'], ['/', 'nitro'], ['Enter', 'fire'], ['.', 'fire back'], ['\\', 'special'], ...(arms ? [[',', 'switch weapon']] : [])]); },
  keys2(e, down) {
    const p = Game.players[1]; if (!p) return false; const k = { ArrowUp: 'gas', ArrowDown: 'brk', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'fire', Numpad0: 'fire', Slash: 'nitro', NumpadDecimal: 'nitro', Period: 'rear' }[e.code], once = { Backslash: () => Game.useSpecial(), Comma: () => { if (p.arms.length) Game.setWeapon((p.wi + 1) % p.arms.length); } }[e.code]; if (!k && !once) return SPARE.test(e.code) || (e.code === 'KeyW' && !!Save.opt.gas); /* with two at the keyboard, player 1's spare keys are off, so nobody presses the other one's by mistake */ e.preventDefault();
    Game.as(p, () => { if (k) Game.keys[k] = down; else if (down && !e.repeat) once(); }); return true;
  },
  splitHud(on) {
    $('hud2')?.remove(); const two = on && Game.players.length > 1; document.body.classList.toggle('split', two); Game.views = two ? 2 : 1; Game.zoom = two ? .62 : 1; if (two !== !!this.lite) { this.lite = two; Game.bloom.enabled = !two; if (two) { this.full = [Game.scale, Game.msaa]; Game.setAA(2); Game.scale = Math.min(Game.scale, .75); } else { Game.scale = this.full[0]; if (this.full[1]) Game.setAA(this.full[1]); } const m = Game.sun.shadow; m.mapSize.setScalar(two ? 1024 : 2048); m.map?.dispose(); m.map = null; } Game.resize(); if (two) { const w = document.createElement('div'); w.id = 'hud2'; const h = $('hud').cloneNode(true); h.hidden = false; w.append(h); $('hud').after(w); }
  },
  intenseTick(G) { const e = $('heat'); e.innerHTML = G.stars && G.P === G.offender ? `<b>${'★'.repeat(G.stars)}<i>${'★'.repeat(5 - G.stars)}</i></b><span>${G.bust > .2 ? 'Get moving!' : 'Wanted'}</span>` : ''; },
  standings(S) { return `<ol class="stand">${table(S).map(([n, p]) => `<li class="${n === 'You' ? 'me' : n === NEM ? 'nem' : ''}">${n}<b>${p}</b></li>`).join('')}</ol>`; },
  raceTab(cur, photo) {
    const O = Save.opt, mode = O.mode || 'single', S = Save.season, two = mode === 'two', over = S && S.round >= SEASON.length, n = S ? Math.min(S.round, 5) : 0, R = Save.race;
    const type = ['mode', 'Race', [['single', 'Single race'], ['season', 'Six-race season']], mode], track = ['track', 'Track', Object.entries(TRACKS).map(([k, n]) => [k, roadOpen(k) ? n : `${n} (locked)`]), O.track || 'oval'], shut = mode !== 'season' && !roadOpen(O.track); let text, L = [track, this.pickTime()], side = '', go = 'Start race';
    if (two) { text = 'One screen, shared money and weapons.'; L.push(['car2', 'Player 2 drives', CARS.filter(c => Save.cars[c.id]).map(c => [c.id, c.name]), Save.cars[O.car2] ? O.car2 : Save.car]); }
    else if (mode === 'season') { L = [type]; go = S && !over && S.round ? 'Next race' : 'Start season'; text = over ? `You finished the season in ${ORD[S.place]}${S.prize ? ` and won ${cash(S.prize)}` : ''}.` : `Race ${n + 1} of 6: ${TRACKS[calOf(S)[n][0]]}, ${TIMES[calOf(S)[n][1]].name}. The champion wins ${cash(PRIZES[0])}.`; if (S && S.round) side = `<section class="season">${this.standings(S)}<ol class="cal">${calOf(S).map(([t, w], i) => `<li class="${i < S.round ? 'done' : i === S.round ? 'now' : ''}"><b>${i + 1}</b>${TRACKS[t]}<span>${TIMES[w].name}</span></li>`).join('')}</ol></section>`; }
    else { L.unshift(type); text = `Watch out for ${NEM}, and for the police.`; } if (shut) text = `<b>This road is locked.</b> ${howTo(roadLegend(O.track)).how}`;
    const keys = two ? this.keyList2() : this.keyList();
    return `<section class="hero">${photo(cur)}<div class="pane"><h1>${two ? 'Two players' : cur.name}</h1><p>${text}</p>${this.picks(L)}${mode !== 'season' && TIMES[O.time]?.note ? `<p class="note">${TIMES[O.time].note}</p>` : ''}<div class="btns">${R ? '<button class="go" data-do="continue">Resume race</button>' : ''}<button class="${R ? '' : 'go'}" data-do="go" ${shut ? 'disabled' : ''}>${shut ? 'Locked' : R ? 'New race' : go}</button></div>${keys}<p class="vers">${two ? '<button class="link" data-do="mode" data-v="single">Back to one player</button>' : '<button class="link" data-do="mode" data-v="two">Two players</button>'}${mode === 'season' && S && S.round ? ' <button class="link" data-do="newseason">Restart season</button>' : ''} <button class="link" data-do="tab" data-v="more">Settings and help</button></p></div></section>${side}`;
  },
  resultTop() { const [a, b] = Game.players; return b ? `<p><b>Player 1: ${ORD[a.result.place]}, ${cash(a.result.pay)}. Player 2: ${ORD[b.result.place]}, ${cash(b.result.pay)}.</b></p>` : ''; },
  resultMore() { const S = Save.season; return Game.mode === 'season' && S ? `<h2>${S.round >= SEASON.length ? (S.place ? `Season over: you finished ${ORD[S.place]}` : 'You are the champion!') : `After race ${S.round} of 6`}</h2>${S.round >= SEASON.length && S.prize ? `<p>Season prize: ${cash(S.prize)}</p>` : ''}${this.standings(S)}` : ''; },
  resultGo() { const S = Save.season; return Game.mode === 'season' && S ? `<button class="go" data-do="go">${S.round >= SEASON.length ? 'New season' : 'Next race'}</button>` : ''; },
  results(r, rank) { baseResults.call(this, r, rank); const h = $('hud2'); if (h) h.hidden = true; },
});
