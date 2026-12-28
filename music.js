// Nhạc R&B đêm khuya tự soạn, tổng hợp bằng WebAudio. Mọi thứ tính theo số bước nên cả phòng nghe giống nhau.
// root: nốt gốc (MIDI), pr: 4 hợp âm (quãng so với gốc), 16 bước mỗi ô nhịp
const BEATS = [
  { n: 'Neon lúc 2 giờ', s: 'Chậm, trầm, synth tối', bpm: 66, root: 42, pr: [[0, 7, 15, 19, 22], [-4, 3, 12, 15, 19], [3, 10, 14, 19, 22], [-2, 5, 14, 17, 20]], k: 'x......x..x.....', sn: '........x.......', h: 'x.x.x.xxx.x.xxxx', b: 'x......x..x...g.', keys: 'pad', lead: 'voice', mel: [[4, 31], [7, 29], [10, 26], [20, 24], [26, 26], [30, 29]], mel2: [[2, 34], [6, 31], [12, 29], [18, 31], [28, 26]] },
  { n: 'Khiêu vũ trong bếp', s: 'Đàn điện mềm, ấm áp', bpm: 72, root: 45, pr: [[0, 7, 16, 19, 23], [-3, 4, 12, 16, 19], [-7, 5, 12, 16, 21], [-5, 2, 12, 17, 21]], k: 'x.....x...x.....', sn: '....x.......x...', h: 'x.x.x.x.x.x.x.xx', b: 'x.....x...x.x...', keys: 'ep', lead: 'bell', mel: [[0, 28], [6, 31], [10, 28], [16, 26], [22, 24], [28, 23]], mel2: [[4, 35], [8, 33], [14, 31], [20, 28], [24, 31]] },
  { n: 'Mưa trên kính xe', s: 'Buồn buồn, trap chậm', bpm: 62, root: 41, pr: [[-4, 3, 12, 15, 19], [-2, 5, 14, 17, 21], [0, 7, 15, 19, 26], [0, 7, 15, 17, 22]], k: 'x..x......x.....', sn: '........x.......', h: 'x.xxx.xxx.xxxrx.', b: 'x..x......x..g..', keys: 'pluck', lead: 'voice', mel: [[2, 27], [8, 26], [12, 24], [18, 22], [24, 24]], mel2: [[0, 31], [6, 29], [10, 27], [20, 26], [28, 24]] },
  { n: 'Ga giường lụa', s: 'Slow jam, đàn điện và chuông', bpm: 68, root: 44, pr: [[-7, 5, 12, 16, 19], [-8, 4, 11, 14, 19], [-3, 7, 12, 16, 23], [0, 7, 16, 19, 26]], k: 'x......x.x......', sn: '....x.......x...', h: 'x.x.x.x.x.xxx.x.', b: 'x......x.x....g.', keys: 'ep', lead: 'voice', mel: [[4, 28], [8, 31], [14, 28], [20, 26], [26, 28]], mel2: [[0, 35], [6, 33], [12, 31], [18, 28], [24, 26], [30, 28]] },
  { n: 'Còn thức không em', s: 'Rất nhẹ, hợp để ngủ', bpm: 58, root: 43, pr: [[0, 7, 16, 19, 23], [4, 11, 19, 23, 26], [-3, 4, 12, 19, 23], [-7, 5, 12, 16, 23]], k: 'x.........x.....', sn: '........r.......', h: '....x.......x...', b: 'x.........x.....', keys: 'pad', lead: 'bell', mel: [[0, 31], [8, 28], [14, 26], [24, 23]], mel2: [[4, 35], [12, 31], [20, 28], [28, 26]] }
];
// Bố cục mỗi đoạn 8 ô: tr trống, ba trầm, le giai điệu (1, 2), ke hợp âm
const FORM = [{ ke: 1 }, { ke: 1, tr: 1, ba: 1 }, { ke: 1, tr: 1, ba: 1, le: 1 }, { ke: 1, ba: 1, le: 2 }, { ke: 1, tr: 1, ba: 1, le: 1 }, { ke: 1, tr: 1, ba: 1, le: 2 }, { ke: 1, le: 1 }];
const beatStep = k => 15 / BEATS[k].bpm, beatLen = k => FORM.length * 8 * 16 * beatStep(k);
// Tới giây thứ at kể từ lúc mở bài k thì đang ở bài nào, giây mấy
function beatAt(k, at) { while (at >= beatLen(k)) { at -= beatLen(k); k = (k + 1) % BEATS.length; } return [k, at]; }
function makeBeats(ac, out) {
  const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, F = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; try { b.frequency.automationRate = b.Q.automationRate = b.detune.automationRate = b.gain.automationRate = 'k-rate'; } catch {} b.connect(to); return b; };
  const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .012; comp.release.value = .22; const vol = G(.5, out); comp.connect(G(1.7, vol));
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ir = ac.createBuffer(2, ac.sampleRate * 2.8 | 0, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, a = .9 - t * .72; l += ((Math.random() * 2 - 1) - l) * a; d[i] = l * (1 - t) ** 3.2; } }
  const rev = ac.createConvolver(); rev.buffer = ir; const revO = G(.55, comp); rev.connect(revO);
  const dl = ac.createDelay(2), fb = G(.36), dlf = F('lowpass', 1900, .3, dl); dl.connect(fb); fb.connect(dlf); const dlO = G(.34, comp); dl.connect(dlO); dl.connect(G(.25, rev));
  let ses = null;
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + a, d); };
  const osc = (type, f, t, end, to, det = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(end); return o; };
  const hiss = (t, len, v, type, f, q, to, d) => { const s = ac.createBufferSource(); s.buffer = nb; const g = G(0, to); env(g, t, .001, v, d); s.connect(F(type, f, q, g)); s.start(t, rnd(t * 13) * 1.5); s.stop(t + len); };
  function open() {
    const main = G(1, comp), duck = G(1, main), wet = G(1, rev), echo = G(1, dlf), keys = G(2.1, duck); const lp = F('lowpass', 2600, .4, keys), trem = G(1, lp); trem.connect(G(.32, wet));
    const lfo = ac.createOscillator(), lg = G(.13); lfo.frequency.value = 4.1; lfo.connect(lg); lg.connect(trem.gain); lfo.start();
    const cr = ac.createBufferSource(), cb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), cd = cb.getChannelData(0); let hold = 0; for (let i = 0; i < cd.length; i++) { if (Math.random() < 5 / ac.sampleRate) hold = .5 + Math.random() * .5; cd[i] = (Math.random() * 2 - 1) * (.012 + hold); hold *= .93; } cr.buffer = cb; cr.loop = true; cr.connect(F('bandpass', 2600, .5, G(.05, main))); cr.start();
    return { main, duck, wet, echo, trem, stop(t) { for (const g of [main, wet, echo]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .12); } lfo.stop(t + 1.5); cr.stop(t + 1.5); setTimeout(() => { for (const g of [main, wet, echo]) g.disconnect(); }, 1900); } };
  }
  // Nhạc cụ
  const ep = (m, t, len, v, to) => { const f = hz(m), g = G(0, to), c = osc('sine', f, t, t + len + 1.4, g), mg = G(0, c.frequency), bg = G(0, c.frequency); env(g, t, .006, v, len * .5); env(mg, t, .003, f * 1.25, .5); env(bg, t, .001, f * 1.1, .05); osc('sine', f, t, t + len + 1.4, mg); osc('sine', f * 7, t, t + .5, bg); };
  const pad = (m, t, len, v, to) => { const g = G(0, to), f = F('lowpass', 520, .8, g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .7); g.gain.setValueAtTime(v, t + len - .2); g.gain.linearRampToValueAtTime(0, t + len + .9); f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1250, t + len * .55); f.frequency.linearRampToValueAtTime(560, t + len + .9); for (const d of [-9, 8]) osc('sawtooth', hz(m), t, t + len + 1, f, d); };
  const pluck = (m, t, v, to) => { const g = G(0, to), f = F('lowpass', 2400, 1, g); env(g, t, .003, v, .42); f.frequency.setTargetAtTime(480, t, .16); osc('triangle', hz(m), t, t + 2.4, f); osc('sawtooth', hz(m), t, t + 2.4, G(.28, f), 5); };
  const bell = (m, t, len, v, to, ec) => { const f = hz(m), g = G(0, to); g.connect(ec); const c = osc('sine', f, t, t + 3.2, g), mg = G(0, c.frequency); env(g, t, .004, v, .55); env(mg, t, .002, f * 1.6, .22); osc('sine', f * 3.5, t, t + 1.8, mg); };
  // Giọng "u" ngân, không lời
  const voice = (m, t, len, v, to, ec) => { const g = G(0, to); g.connect(ec); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .11); g.gain.setTargetAtTime(v * .7, t + .2, .4); g.gain.setTargetAtTime(0, t + len, .13); const a = F('bandpass', 430, 3.2, g), b = F('bandpass', 980, 5, G(.5, g)), c = F('bandpass', 2500, 7, G(.12, g)), en = t + len + 1.1; for (const d of [-7, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = d; const f = hz(m); o.frequency.setValueAtTime(f * .955, t); o.frequency.exponentialRampToValueAtTime(f, t + .1); const l = ac.createOscillator(), lg = G(0, o.frequency); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t + .22); lg.gain.linearRampToValueAtTime(f * .011, t + .6); l.connect(lg); l.start(t); l.stop(en); o.connect(a); o.connect(b); o.connect(c); o.start(t); o.stop(en); } };
  const sub = (m, t, len, v, to, slide) => { const g = G(0, to); env(g, t, .008, v, len * .45); const o = osc('sine', hz(m), t, t + len + 1.2, g), q = osc('triangle', hz(m) * 2, t, t + len + 1.2, G(.34, g)); if (slide) for (const [x, y] of [[o, 1], [q, 2]]) { x.frequency.setValueAtTime(hz(m) * y, t); x.frequency.exponentialRampToValueAtTime(hz(m + slide) * y, t + len * .8); } };
  const kick = (t, S) => { const g = G(0, S.main); env(g, t, .002, .52, .1); const o = osc('sine', 130, t, t + .7, g); o.frequency.setValueAtTime(135, t); o.frequency.exponentialRampToValueAtTime(43, t + .09); const d = S.duck.gain; d.setTargetAtTime(.62, t, .012); d.setTargetAtTime(1, t + .1, .13); };
  const snare = (t, S, rim) => { if (rim) { const g = G(0, S.main); g.connect(G(.5, S.wet)); env(g, t, .001, .16, .022); osc('triangle', 1650, t, t + .2, g); return; } const g = G(1, S.main); g.connect(G(.42, S.wet)); for (const o of [0, .011, .021]) hiss(t + o, .1, .26, 'bandpass', 1500, .9, g, .007); hiss(t + .024, .6, .46, 'bandpass', 1900, .6, g, .085); };
  const hat = (t, v, S, o) => hiss(t, o ? .5 : .12, v, 'highpass', 8200, .5, S.main, o ? .1 : .018);
  // Đặt nốt của bước n
  function step(S, q, n, t, dt) {
    const bar = n >> 4, s = n & 15, sec = FORM[Math.min(FORM.length - 1, bar >> 3)], c = q.pr[bar & 3], fill = (bar & 7) === 7, sw = s & 1 ? dt * .14 : 0, T = t + sw, hu = rnd(n);
    if (sec.ke) {
      if (q.keys === 'pad') { if (!s) c.slice(1).forEach(x => pad(q.root + x + 12, t, dt * 16, .042, S.trem)); }
      else if (q.keys === 'ep') { if (s === 0 || s === 10) c.slice(1).forEach((x, i) => ep(q.root + x + 12, t + i * .016, s ? 1 : 2, s ? .055 : .085, S.trem)); }
      else if (!(s & 1)) pluck(q.root + 12 + c[[1, 2, 3, 4, 3, 2, 4, 3][s >> 1]], T, .11 + hu * .03, S.trem);
      if (!s && q.keys !== 'pad') { pad(q.root + c[1] + 12, t, dt * 16, .022, S.trem); pad(q.root + c[3] + 12, t, dt * 16, .018, S.trem); }
    }
    if (sec.ba) { const b = q.b[s]; if (b === 'x' || b === 'g') { let g = 1; while (s + g < 16 && q.b[s + g] === '.') g++; let r = q.root + c[0]; while (r > 45) r -= 12; while (r < 33) r += 12; sub(r, T, Math.min(g * dt, 1.3), .19, S.main, b === 'g' ? 12 : 0); } }
    else if (!s) { let r = q.root + c[0]; while (r > 47) r -= 12; sub(r, t, 2, .09, S.main); }
    if (sec.tr) {
      if (q.k[s] === 'x' && !(fill && s > 11)) kick(T, S); if (q.sn[s] !== '.') snare(T, S, q.sn[s] === 'r'); if (fill && s === 15) snare(T, S, true);
      const h = q.h[s]; if (h === 'x') hat(T, (s % 4 ? .1 : .16) * (.75 + hu * .5), S, s === 14 && (bar & 1)); if (h === 'r' || fill && s === 11) for (let i = 0; i < 3; i++) hat(T + i * dt / 3, .07 + i * .03, S);
    }
    if (sec.le) { const m2 = sec.le === 2 ? q.mel2 : q.mel, p = n & 31, half = (bar >> 1) & 1, i = m2.findIndex(x => x[0] === p); if (i >= 0 && !(half && i > 3)) { let m = q.root + m2[i][1] + 12; if (half && i === 3) m -= 0; const len = ((m2[i + 1]?.[0] ?? 32) - p) * dt; (q.lead === 'voice' ? voice : bell)(fit(m, q, c), t, len * .82, q.lead === 'voice' ? .27 : .11, G(1, S.main), S.echo); } }
  }
  // Kéo nốt giai điệu về nốt gần nhất của hợp âm (hoặc quãng 9) để không chỏi
  function fit(m, q, c) { const pc = [...c, c[0] + 14].map(x => ((q.root + x) % 12 + 12) % 12); for (const d of [0, -1, 1, -2, 2, -3, 3]) if (pc.includes(((m + d) % 12 + 12) % 12)) return m + d; return m; }
  return {
    vol: v => vol.gain.setTargetAtTime(v, ac.currentTime, .08), get k() { return ses ? ses.k : -1; },
    // Phát bài k từ giây at; feed đặt trước nốt cho look giây tới
    play(k, at) { this.stop(); const q = BEATS[k], dt = beatStep(k), S = open(), t0 = ac.currentTime + .08 - at; dl.delayTime.setValueAtTime(dt * 3, ac.currentTime); ses = { k, S, q, dt, t0, n: Math.ceil(at / dt), end: FORM.length * 128 }; if (at > dt) { const b = Math.floor(at / dt / 16) * 16, c = q.pr[(b >> 4) & 3]; c.slice(1).forEach(x => pad(q.root + x + 12, ac.currentTime + .1, Math.max(.3, (ses.n - b < 16 ? 16 - ses.n + b : 1) * dt), .04, S.trem)); } },
    stop() { if (ses) { ses.S.stop(ac.currentTime); ses = null; } },
    at: () => ses ? ac.currentTime - ses.t0 : 0,
    feed(look) { if (!ses) return; while (ses.n < ses.end && ses.t0 + ses.n * ses.dt < ac.currentTime + look) { const t = ses.t0 + ses.n * ses.dt; if (t > ac.currentTime - .05) step(ses.S, ses.q, ses.n, Math.max(t, ac.currentTime), ses.dt); ses.n++; } }
  };
}
// Bài thật trên YouTube, phát bằng khung chính thức
const YTMUS = [
  ['The Weeknd', 'Earned It', 'waU75jdUnYw'], ['The Weeknd', 'Call Out My Name', 'M4ZoCHID9GI'], ['The Weeknd', 'Die For You', 'QLCpqdqeoII'], ['The Weeknd', 'Out of Time', 'kxgj5af8zg4'], ['The Weeknd', 'I Feel It Coming', '5v1TOFULOWA'],
  ['Daniel Caesar, H.E.R.', 'Best Part', 'vBy7FaapGRo'], ['Daniel Caesar, Kali Uchis', 'Get You', 'uQFVqltOXRg'], ['Giveon', 'Heartbreak Anniversary', 'nja_0BaQcNg'], ['SZA', 'Snooze', 'Sv5yCzPCkv8'], ['H.E.R.', 'Focus', 'Uj9y5xkHZaU'], ['Brent Faiyaz', 'All Mine', 'CHtfJ-UZJM4'], ['Brent Faiyaz', 'butterflies.', 'ndrlynZUP-g']
];
