{
const $ = i => document.getElementById(i), KEY = 'phong-ngu-mo';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = { name: '', sex: '', skin: 1, hair: 'long', hairC: 1, outfit: 'silk', looks: {}, st: { f: okSt(null, 'f'), m: okSt(null, 'm') }, mk: okMk(null), dye: {}, acc: [], bed: 'cage', time: 'dusk', rain: false, lamp: true, lampC: '#ffab45', lampB: 40, night: true, nightC: '#ffb066', nightB: 50, tv: true, ch: 0, tvS: 60, snore: true, mz: { role: 'get', style: 'vai', sex: '' }, wall: '', blanket: '', x: .75, z: 1.35, in: false };
const NIGHTC = ['#ffb066', '#ffd766', '#ff7fa0', '#c39bff', '#7fe3dc', '#8fb4ff'], LAMPC = ['#ffab45', '#ffcf87', '#ff8a5c', '#ff7fa0', '#b48cff', '#7fd8e3', '#fff6ea'], STY = [['vai', 'Bóp vai'], ['lung', 'Đấm lưng'], ['dau', 'Xoa đầu']],
  DUO = { om: ['Ôm', 'muốn ôm bạn', .33], ma: ['Hôn má', 'muốn hôn má bạn', .46], hon: ['Hôn', 'muốn hôn bạn', .5], zom: ['Ôm ngủ', 'muốn ôm bạn ngủ', .35], zhon: ['Hôn', 'muốn hôn bạn', .47] };
const okC = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
function load(d) {
  if (!d || typeof d !== 'object') return; const all = ALL;
  if (typeof d.name === 'string') S.name = d.name.slice(0, 16);
  if (SKINS[d.skin]) S.skin = d.skin; if (HAIRC[d.hairC]) S.hairC = d.hairC; if (d.sex === 'f' || d.sex === 'm') S.sex = d.sex; if (HAIRS[S.sex || 'f'].some(h => h[0] === d.hair)) S.hair = d.hair;
  for (const x of ['f', 'm']) { const l = d.looks?.[x]; if (l && HAIRS[x].some(h => h[0] === l.hair) && forSex(all, x).some(o => o.id === l.outfit)) S.looks[x] = { hair: l.hair, outfit: l.outfit, acc: forSex(ACCS, x).map(a => a.id).filter(a => l.acc?.includes?.(a)) }; }
  if (forSex(all, S.sex || 'f').some(o => o.id === d.outfit)) S.outfit = d.outfit; for (const o of all) for (const k of [o.id, 'm:' + o.id]) if (okC(d.dye?.[k])) S.dye[k] = d.dye[k];
  if (Array.isArray(d.acc)) S.acc = forSex(ACCS, S.sex || 'f').map(a => a.id).filter(a => d.acc.includes(a)); if (BEDS.some(b => b.id === d.bed)) S.bed = d.bed; if (TIMES[d.time]) S.time = d.time;
  for (const x of ['f', 'm']) if (d.st?.[x]) S.st[x] = okSt(d.st[x], x); S.mk = okMk(d.mk);
  S.rain = !!d.rain; S.lamp = d.lamp !== false; S.night = d.night !== false; S.tv = d.tv !== false; if (CHANNELS[d.ch]) S.ch = +d.ch; if (d.tvS >= 0 && d.tvS <= 100) S.tvS = +d.tvS; S.snore = d.snore !== false; for (const k of ['lampC', 'nightC']) if (okC(d[k])) S[k] = d[k]; for (const k of ['lampB', 'nightB']) if (d[k] >= 5 && d[k] <= 100) S[k] = +d[k]; if (d.mz) { if (d.mz.role === 'give') S.mz.role = 'give'; if (STY.some(q => q[0] === d.mz.style)) S.mz.style = d.mz.style; if (d.mz.sex === 'f' || d.mz.sex === 'm') S.mz.sex = d.mz.sex; } for (const k of ['wall', 'blanket']) if (okC(d[k])) S[k] = d[k];
  if (Math.abs(d.x) < 3.6 && d.z > -.4 && d.z < 3.2) { S.x = d.x; S.z = d.z; } S.in = !!d.in && !!S.sex;
}
let mine = null, onSave = () => {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...S, ...(mine || {}), in: false })); } catch {} onSave(); };
try { load(JSON.parse(localStorage.getItem(KEY))); } catch {}

let ren;
try { ren = new T.WebGLRenderer({ canvas: $('cv'), antialias: true }); } catch { $('msg').textContent = 'Trình duyệt này chưa bật đồ họa 3D (WebGL). Bạn thử Chrome hoặc Safari, hoặc bật tăng tốc phần cứng rồi tải lại trang.'; }
if (ren) start();

function start() {
  const setup = r => { r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.04; };
  setup(ren); ren.setPixelRatio(Math.min(devicePixelRatio, 1.75)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 60); scene.background = new T.Color('#f6b7b2');
  const hemi = new T.HemisphereLight('#fff', '#e0a090', .6), sun = new T.DirectionalLight('#fff', 1.4); sun.position.set(-4.5, 7.5, 5.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025;
  const fill = new T.DirectionalLight('#ffe9e0', .32); fill.position.set(4, 4, 6); scene.add(hemi, sun, sun.target, fill);
  const R = buildRoom(scene), R2 = buildLounge(scene, R), cat = buildCat(scene);
  let bed, bedG, blanket, me, mode = 'walk', face = .15, emote = null, emoteT = 0, moving = 0, open = null, near = null, preSleep = null, ease = null;
  const pos = new T.Vector3(S.x, 0, S.z), BZ = -1.95;

  const kill = g => { scene.remove(g); g.traverse(o => { if (o.geometry && !Object.values(geoCache).includes(o.geometry)) o.geometry.dispose(); }); };
  let zone = 1; // 1: phòng ngủ, 2: phòng giải trí
  function setZone(z, x, zz) { if (z === zone) return; zone = z; if (x === undefined) { x = z === 2 ? -3.1 : 3.1; zz = z === 2 ? 2.2 : 2.45; face = z === 2 ? 2.2 : -1.8; } pos.set(x, 0, zz); if (z === 1 && cat.zn === 2) { cat.zn = 1; cat.st = 'idle'; cat.g.position.set(2.6, 0, 1.75); cat.t = 1; } showZone(); ease = 1; if (me) place(); hintK = ''; }
  function showZone() { R.room.visible = zone === 1; if (bedG) bedG.visible = zone === 1; R2.g.visible = zone === 2; cat.g.visible = (cat.zn || 1) === zone; }
  function dress() { if (me) kill(me.root); me = buildPerson(S); scene.add(me.root); place(); }
  function setSex(x) {
    if (x === S.sex) return; S.mz.sex = x === 'm' ? 'f' : 'm'; if (S.sex) S.looks[S.sex] = { hair: S.hair, outfit: S.outfit, acc: S.acc };
    Object.assign(S, S.looks[x] || { hair: x === 'm' ? 'short' : 'long', outfit: x === 'm' ? 'tee' : 'silk', acc: S.acc.filter(a => forSex(ACCS, x).some(q => q.id === a)) }); S.sex = x; dress(); save();
  }
  function setBlanket() { if (blanket) { bedG.remove(blanket); blanket.geometry.dispose(); } let sp = bed.theme.blanket; if (S.blanket) sp = sp[0] === 'peacock' ? ['flower', S.blanket, '#fffaf4'] : [sp[0], S.blanket, S.blanket === '#f3efe9' ? '#c2255c' : pale(S.blanket)]; blanket = makeBlanket(bed, sp, sleepers()); bedG.add(blanket); }
  function setBed() { if (bedG) kill(bedG); bed = BEDS.find(b => b.id === S.bed); bedG = grp(scene, 0, 0, BZ); bed.make(bedG); setBlanket(); paint(); showZone(); }
  function paint() { const w = S.wall || bed.theme.wall; R.wallM.color.set(w); R.lowM.color.set(mix(w, '#ffffff', .5)); R.floorM.color.set(bed.theme.floor); R.rugM.color.set(bed.theme.rug); }
  const cur = { bg: new T.Color(), sun: new T.Color(), hemi: new T.Color(), g: new T.Color(), a: 0, b: 0, l: 0, k: 0, n: 0 }, tc = new T.Color(), tl = new T.Color(); let first = true;
  function light(dt) {
    const P = TIMES[S.time], q = first ? 1 : 1 - Math.exp(-dt * 3), sl = mode === 'sleep' ? .35 : 1; first = false;
    // Độ sáng đèn kéo cả phòng sáng tối theo; đèn tắt thì chỉ còn ánh sáng ngoài cửa sổ
    const B = S.lamp ? S.lampB / 100 : 0, day = S.time === 'day' ? .22 : 0, on = S.lamp ? 1 : 0;
    cur.bg.lerp(tc.set(P.bg).multiplyScalar(.3 + .7 * B), q); cur.sun.lerp(tc.set(P.sun[0]).lerp(tl.set(S.lampC), .45 * on), q); cur.hemi.lerp(tc.set(P.hemi[0]).lerp(tl.set(S.lampC), .5 * on), q); cur.g.lerp(tc.set(P.hemi[1]), q);
    const L = (k, v) => cur[k] += (v - cur[k]) * q; L('a', P.sun[1] * (S.rain ? .6 : 1) * (.16 + day + .84 * B)); L('b', P.hemi[2] * (mode === 'sleep' ? .8 : 1) * (.42 + day + .75 * B)); L('l', on * (.3 + 1.15 * B) * (S.time === 'day' ? .6 : 1) * sl); L('k', on ? .25 + P.bulb * B : 0);
    scene.background.copy(cur.bg); sun.color.copy(cur.sun); sun.intensity = cur.a; hemi.color.copy(cur.hemi); hemi.groundColor.copy(cur.g); hemi.intensity = cur.b; fill.intensity = cur.a * .24 + (open === 'mk' ? .85 : open === 'chess' ? .4 : 0);
    L('n', S.night ? S.nightB / 60 * (S.time === 'day' ? .6 : 1) : 0); { const c = CHANNELS[S.ch], on = S.tv ? 1 : 0; R2.tvL.color.set(vid ? '#b8c8dc' : c.c); R2.tvL.intensity += (on * .95 - R2.tvL.intensity) * q; R2.neon.intensity = .35 + cur.k * .25; } R.nightL.color.set(S.nightC); R.nightL.intensity = cur.n * 1.5; R.nightM.emissive.set(S.nightC); R.nightM.emissiveIntensity = .1 + cur.n * .65; if (!S.night) R.nightM.emissiveIntensity = cur.n * .65;
    R.lamps.forEach(([l, m]) => { l.intensity = cur.l * 1.5; l.color.set(S.lampC); m.emissive.set(S.lampC); m.emissiveIntensity = cur.l * .75; }); R.bulbM.emissive.set(S.lampC); R.bulbM.emissiveIntensity = cur.k;
  }
  const drawView = t => paintView(R, S.time, S.rain, t || 0);
  function clock() { $('clk').textContent = `${{ day: '7:30 sáng', dusk: '17:45 chiều', night: '22:15 đêm' }[S.time]}, ${S.rain ? 'mưa' : 'trời quang'}`; $('who').textContent = 'Phòng của ' + (NET.on && !NET.host && others.get('h')?.name || S.name || 'Người ngủ nướng'); $('tagn').textContent = S.name || 'Người ngủ nướng'; }

  // Tư thế
  const BN = r => ({ x: BEAN.x, z: BEAN.z, y: .5, r, ox: 1.1, oz: 2.1 }), STOOL = r => ({ x: 3.13, z: VZ, y: .5, r, ox: 2.6, oz: VZ }), WS = z => ({ x: -3.55, z, y: .5, r: Math.PI / 2, ox: -3.05, oz: z });
  const SEATS = { window: [WS(-.1), WS(.62), WS(-.82)], bean: [BN(-.73)], mk: [STOOL(Math.PI / 2)], love: [-1, 1].map(q => ({ x: LOVE.x - .02, z: LOVE.z + q * .29, y: .47, r: -Math.PI / 2, ox: LOVE.x - .72, oz: LOVE.z + q * .3, lean: q < 0 ? 'lov' : 'lov2' })), tv2: SOFA.map(x => ({ x, z: 1.0, y: .48, r: Math.PI, ox: x, oz: .22 })), cw: [{ x: BOARD.x - .82, z: BOARD.z, y: .48, r: Math.PI / 2, ox: BOARD.x - .82, oz: BOARD.z + .62 }], cb: [{ x: BOARD.x + .82, z: BOARD.z, y: .48, r: -Math.PI / 2, ox: BOARD.x + .82, oz: BOARD.z + .62 }], tv: [BN(2.95), STOOL(3.12), ...POUF.map(([x, z], i) => ({ x, z, y: .4, r: Math.atan2(TVP.x - x, -RZ - z), ox: x, oz: z + .1 }))] };
  let bx = 0, seat = null, mate = null, mT = 0, mN = 0;
  function spot(r, down) { r.rotation.set(0, MS.r, 0); const k = down ? 0 : -.37; r.position.set(MS.x + Math.sin(MS.r) * k, down ? .5 - .77 : 0, MS.z + Math.cos(MS.r) * k); }
  function place() {
    const r = me.root; r.rotation.set(0, face, 0); r.position.set(pos.x, 0, pos.z);
    if (mode === 'sleep') { r.rotation.set(-Math.PI / 2, 0, 0); r.position.set(bx, bed.h + .13, BZ + .84); }
    if (mode === 'duo' && duo.z) { r.rotation.set(-Math.PI / 2, -duo.side * 1.32, 0); r.position.set(duo.side * duo.D / 2, bed.h + .2, BZ + .84); if (mate) { mate.root.rotation.set(-Math.PI / 2, duo.side * 1.32, 0); mate.root.position.set(-duo.side * duo.D / 2, bed.h + .2, BZ + .84); } }
    if (mode === 'lie') { r.rotation.set(-Math.PI / 2, 0, 0); r.position.set(bx, bed.h + .15, BZ + .86); }
    if (mode === 'massage') { spot(r, S.mz.role === 'get'); if (mate) spot(mate.root, S.mz.role !== 'get'); }
    if (mode === 'sit') { r.position.set(seat.x, seat.y - .77, seat.z); r.rotation.y = seat.r; }
  }
  let duo = null; const myAs = () => mode === 'massage' ? (S.mz.role === 'get' ? 'recv' : 'giver') : mode === 'duo' ? duo.as : lovers() ? seat.lean : mode;
  const CX = {}, ctx = () => Object.assign(CX, { t0: duo ? duo.t : 0, moving, run: keys.run, emote, emoteT, face, style: S.mz.style });
  function pose(t, dt, J = me, as = myAs(), c = CX) {
    const lean = as === 'lov' ? 1 : as === 'lov2' ? -1 : 0, bedPair = as === 'zom' || as === 'zom2' || as === 'zhon' || as === 'zhon2'; if (lean) as = 'sit'; if (bedPair) as = as.slice(1);
    const v = { b: 0, bz: 0, h: 0, hz: 0, aL: 0, aR: 0, zL: .1, zR: .1, fL: -.12, fR: -.12, lL: 0, lR: 0, sL: 0, sR: 0, y: 0, tw: 0 }, br = Math.sin(t * 1.8);
    if (as === 'walk') {
      if (c.moving > .05) { const f = c.run ? 11 : 8, s = Math.sin(t * f), a = (c.run ? .75 : .5) * c.moving * (J.long ? .55 : 1); v.lL = -s * a; v.lR = s * a; v.sL = Math.max(0, Math.sin(t * f - 1.9)) * a * 1.5; v.sR = Math.max(0, -Math.sin(t * f - 1.9)) * a * 1.5; v.aL = s * a * .9; v.aR = -s * a * .9; v.fL = v.fR = -.3 - a * .5; v.y = Math.abs(Math.cos(t * f)) * .022; v.b = .04 * a; }
      else { v.aL = br * .02; v.aR = -br * .02; v.hz = Math.sin(t * .6) * .04; v.b = br * .008; v.tw = Math.sin(t * .4) * .05; }
      if (c.emote) { const e = t - c.emoteT; if (e > (c.emote === 'dance' ? 7 : c.emote === 'spin' ? 2.2 : 2.6)) c.emote = null;
        if (c.emote === 'wave') { v.aR = -.35; v.zR = 2.35; v.fR = -.1; J.fR.rotation.z = Math.sin(t * 11) * .45; v.hz = .1; }
        if (c.emote === 'yawn') { const k = Math.sin(Math.min(1, e / 2.6) * Math.PI); v.aL = v.aR = -.3 * k; v.zL = v.zR = .1 + 2.5 * k; v.fL = v.fR = -.6 * k; v.h = -.28 * k; v.b = -.1 * k; v.yawn = k; }
        if (c.emote === 'dance') { const s = Math.sin(t * 7); v.y = Math.abs(s) * .05; v.tw = s * .4; v.bz = Math.sin(t * 3.5) * .1; v.aL = -1.4 + s * .5; v.aR = -1.4 - s * .5; v.fL = v.fR = -1.2; v.zL = v.zR = .5; v.lL = -Math.max(0, s) * .5; v.sL = Math.max(0, s) * .8; v.lR = -Math.max(0, -s) * .5; v.sR = Math.max(0, -s) * .8; }
        if (c.emote === 'spin') { J.root.rotation.y = c.face + TAU * (1 - (1 - Math.min(1, e / 2)) ** 2); v.zL = v.zR = .7; } }
    }
    if (as === 'sit') { v.lL = v.lR = -1.5; v.sL = 1.4 + br * .04; v.sR = 1.3; v.aL = v.aR = -.55; v.fL = v.fR = -.55; v.zL = v.zR = .06; v.hz = Math.sin(t * .5) * .07; }
    if (as === 'sleep') { v.zL = v.zR = .12; v.b = br * .006; v.hz = .22; v.aL = v.aR = -.1; }
    if (as === 'lie') { v.lL = -.62; v.sL = 1.15; v.zL = .42; v.aR = -.12; v.zR = .1; v.fR = -1.35; v.b = br * .008; v.hz = Math.sin(t * .4) * .16; }
    if (lean) { v.hz = -.3 * lean + Math.sin(t * .9) * .03; v.bz = -.1 * lean; v.h = .04; v[lean > 0 ? 'aL' : 'aR'] = -.35; }
    if (as === 'sit' && J === me && clk < dab) { v.aR = -1.55; v.zR = -.12; v.fR = -1.75 + Math.sin(t * 16) * .06; v.hz = 0; }
    if (as === 'recv') { const st = c.style, k = Math.sin(t * (st === 'lung' ? 11 : 4.4)); v.lL = v.lR = -1.5; v.sL = 1.42; v.sR = 1.34; v.aL = v.aR = -.5; v.fL = v.fR = -.6; v.zL = v.zR = .05; v.h = .13 + (st === 'lung' ? k * .03 : 0); v.hz = st === 'dau' ? k * .09 : Math.sin(t * 1.1) * .07; v.b = st === 'lung' ? .1 + k * .02 : k * .012; }
    if (as === 'giver') { const st = c.style, k = Math.sin(t * 4.4), q = Math.sin(t * 11);
      if (st === 'vai') { v.aL = -.46 - k * .05; v.aR = -.46 + k * .05; v.fL = -.98 + k * .13; v.fR = -.98 - k * .13; v.zL = v.zR = -.12; v.b = .03 + k * .015; v.h = .22; }
      if (st === 'lung') { v.aL = -.2 + q * .16; v.aR = -.2 - q * .16; v.fL = -.85 - q * .26; v.fR = -.85 + q * .26; v.zL = v.zR = -.1; v.b = .05; v.h = .28; }
      if (st === 'dau') { v.aL = v.aR = -.62; v.fL = -1.72 + k * .09; v.fR = -1.72 - k * .09; v.zL = -.13 + Math.cos(t * 4.4) * .05; v.zR = -.13 - Math.cos(t * 4.4) * .05; v.h = .2; }
      v.lR = -.08; v.sR = .1; }
    const pair = as.replace('2', ''), dz = { l: 0, r: 0 }; let hy = 0;
    if (DUO[pair]) { // ôm, hôn má, hôn: bản '2' là người choàng tay lên cổ hoặc người được hôn má
      const two = as !== pair, e = t - (c.t0 || 0), ez = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, inn = ez(e / .8), sway = Math.sin(t * 1.3) * .025, k = pair === 'om' ? 0 : ez((e - .5) / .9) * (1 - ez((e - 3.3) / .8)), hi = two && pair !== 'ma';
      v.aL = v.aR = -(hi ? 1.5 : 1.12) * inn; v.zL = v.zR = .1 + .1 * inn; v.fL = v.fR = -.15; dz.l = -1.05 * inn; dz.r = 1.05 * inn; v.bz = sway;
      if (pair === 'om') { v.b = .07 * inn; v.hz = (two ? .24 : .2) * inn; v.h = (two ? -.06 : .1) * inn; hy = -.3 * inn; v.bz = .07 * inn + sway; }
      if (pair === 'hon') { v.aL = v.aR = -(hi ? 1.42 : .95) * inn; dz.l = -.6 * inn; dz.r = .6 * inn; v.b = .04 + .1 * k; v.h = (two ? -.2 : .16) * k; v.hz = .2 * k; v.love = k; }
      if (pair === 'ma') { dz.l = -.45 * inn; dz.r = .45 * inn; if (two) { v.aL = v.aR = -.25; dz.l = dz.r = 0; v.b = .02; hy = .95 * k; v.hz = -.08 * k; v.love = k * .9; } else { v.aL = v.aR = -.95 * inn; v.b = .04 + .19 * k; v.h = (J.male ? .14 : -.16) * k; v.love = k; } }
    }
    if (bedPair) { v.lL = -.35; v.lR = -.2; v.sL = .7; v.sR = .5; v.h = as === 'om' ? .06 : v.h * .5; }
    const free = as === 'giver' || as === 'recv' || !!DUO[pair]; if (J.toy) J.toy.visible = !free;
    if (J.holding && !free && !(c.emote === 'wave' || c.emote === 'yawn')) { v.aL = v.aR = -.75; v.fL = v.fR = -1.15; v.zL = v.zR = -.12; }
    const q = ease ? 1 : 1 - Math.exp(-dt * 13), L = (o, a, x) => o.rotation[a] += (x - o.rotation[a]) * q;
    L(J.body, 'x', v.b); L(J.body, 'z', v.bz); L(J.body, 'y', v.tw); L(J.head, 'x', v.h); L(J.head, 'z', v.hz); L(J.aL, 'x', v.aL); L(J.aR, 'x', v.aR); L(J.aL, 'z', v.zL); L(J.aR, 'z', -v.zR); L(J.fL, 'x', v.fL); L(J.fR, 'x', v.fR); if (c.emote !== 'wave') L(J.fR, 'z', as === 'lie' ? .5 : 0); if (free) { L(J.fL, 'z', dz.l); L(J.fR, 'z', dz.r); } L(J.head, 'y', hy); if (J.holding && !free) { L(J.fL, 'z', -.45); L(J.fR, 'z', .45); } L(J.lL, 'x', v.lL); L(J.lR, 'x', v.lR); L(J.sL, 'x', v.sL); L(J.sR, 'x', v.sR);
    J.hips.position.y = .88 + v.y; const bl = as === 'sleep' || as === 'recv' || v.love > .55 || as === 'om2' || bedPair && as === 'om' || (t % 4.1) < .13 || v.yawn > .4; J.eyes.forEach(e => e.scale.y += ((bl ? .1 : 1) - e.scale.y) * .5); J.mouth.scale.set(v.yawn ? .8 : 1, v.yawn ? 1 + v.yawn * 1.6 : 1, 1);
    if (J.skirt) { const sit = as === 'sit' || as === 'recv'; L(J.skirt, 'x', sit ? -1.25 : 0); J.skirt.scale.y = sit ? Math.min(1, .56 / J.skirtLen) : 1; J.skirt.scale.z = as === 'lie' ? .55 : sit ? .62 : 1 + (c.moving > .1 ? .16 : 0); J.skirt.scale.x = sit ? .86 : 1; J.skirt.visible = as !== 'sleep' && !bedPair; J.hemDiscs?.forEach(d => d.visible = sit); }
    if (J.apron) J.apron.rotation.x = as === 'sit' || as === 'recv' ? -1.2 : 0; if (J.cape) { J.cape.rotation.x = c.moving * .14 + Math.sin(t * 2) * .012; J.cape.visible = as === 'walk'; }
    if (J.wings) { J.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (.25 + Math.sin(t * (c.moving > .1 ? 8 : 2)) * .15)); J.wings.forEach(w => w.visible = as !== 'sleep' && as !== 'lie' && !bedPair && as !== 'recv'); } if (J.tails) J.tails.forEach((g, i) => { g.rotation.x = Math.sin(t * 1.7 + i) * .13; g.visible = as === 'walk'; }); if (J.tail) { J.tail.rotation.z = Math.sin(t * (c.moving > .1 ? 8 : 2)) * .18; J.tail.visible = as === 'walk'; } if (J.veil) J.veil.visible = as !== 'sleep' && as !== 'lie' && !bedPair; if (J.up) J.up.visible = as !== 'sleep' && as !== 'lie' && !bedPair; if (J.toy && !free) J.toy.visible = !(c.emote === 'wave' || c.emote === 'yawn');
  }

  // Máy quay
  let yaw = -.12, pit = .3, dist = 5.6; const V = { x: .3, y: 1, z: .4, yaw, pit, dist, off: 0, offy: 0 }; let auto = null;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function camera(dt) {
    let tx = pos.x * .8, ty = .98, tz = pos.z * .75 - .25, y = yaw, p = pit, d = dist, W = innerWidth, H = innerHeight, small = W <= 640, asp = W / H, fit = 0;
    if (!S.in) { tx = .5; ty = 1.12; tz = .4; y = -.1; p = .17; d = small ? 7 : 5.9; }
    else if (mode === 'massage' && !open) { tx = MS.x + .1; ty = .98; tz = MS.z; d = Math.min(dist, 3.7); y = yaw + 1.25; }
    else if ((mode === 'sleep' || mode === 'lie' || mode === 'duo' && duo.z) && !open) { tx = 0; ty = .95; tz = BZ + .25; y = .5 + Math.sin(performance.now() / 9000) * .15; p = .52; d = 4.1; if (mode === 'duo') { const low = bed.id === 'tent' || bed.id === 'pod'; ty = bed.h + .25; tz = BZ - .45; y = Math.sin(performance.now() / 9000) * .1; p = low ? .5 : bed.id === 'cage' ? .8 : 1.02; d = bed.id === 'cage' ? 1.75 : 2.5; } if (auto === null) auto = 1; }
    else if (open === 'mk') { tx = me.root.position.x + .03; ty = me.root.position.y + 1.555; tz = me.root.position.z; y = me.root.rotation.y + dy; p = .02; d = 1.02; }
    else if (open === 'st' || open === 'sleep' || open === 'cos' || open === 'acc' || open === 'me') { tx = me.root.position.x; ty = open === 'me' || open === 'acc' ? 1.3 : 1.0; tz = me.root.position.z; y = me.root.rotation.y + dy; p = .1; d = open === 'me' || open === 'acc' ? 2.4 : 3.7; }
    else if (open === 'bed') { tx = 0; ty = 1.12; tz = BZ + .2; y = dy + .35; p = .26; d = 5.4; }
    if (open === 'chess') { tx = BOARD.x; ty = BOARD.y; tz = BOARD.z; y = (mySide() === 'b' ? 1 : -1) * Math.PI / 2; p = 1.08; fit = Math.max(1.3, 1.1 * H / (small ? W : W - 400)); }
    else if (watching() && !open && YT.on && S.tv) { const [fx0, fy, w, h] = TVS[seat.k], port = asp < 1, room_ = H - (port ? 330 : H < 520 ? 120 : 235); fit = Math.max(w * H / (.7677 * W * .95), h * H / (.7677 * Math.max(150, room_))); const ppm = H / (.7677 * fit); tx = fx0(); ty = fy() - (port ? -10 : 42) / ppm; tz = -RZ + .09; y = 0; p = 0; }
    else if (watching() && seat.k === 'tv2' && !open) { tx = TV2.x; ty = asp < 1 ? 1.95 : 1.7; tz = -3.4; y = T.MathUtils.clamp(wrap(yaw + .12) * .2, -.3, .3); p = .045; d = (asp < 1 ? 5.4 : 4) * T.MathUtils.clamp(dist / 5.6, .8, 1.2); }
    else if (mode === 'duo' && !duo.z && !open) { tx = duo.cx; ty = 1.3; tz = duo.cz; y = duo.yaw + yaw - duo.y0; p = .1 + (pit - .3) * .5; d = Math.min(dist, 2.9); }
    else if (watching() && !open) { tx = TVP.x - (asp < 1 ? -.02 : .06); ty = asp < 1 ? 1.88 : 1.68; tz = -3.4; y = T.MathUtils.clamp(-.2 + wrap(yaw + .12) * .2, -.5, 0); p = .03; d = (asp < 1 ? 2.95 : 2.3) * T.MathUtils.clamp(dist / 5.6, .8, 1.25); }
    else if (mode === 'sit' && !open) { tx = seat.x * .72; ty = .9; tz = seat.z * .9; } me.root.visible = !!S.sex && !(open === 'bed' && mode === 'walk') && open !== 'chess';
    if (fit) d = fit; else if (asp < 1) d *= Math.min(1.65, 1 + (1 - asp) * .75);
    const q = ease ? 1 : 1 - Math.exp(-dt * 6); V.x += (tx - V.x) * q; V.y += (ty - V.y) * q; V.z += (tz - V.z) * q; V.yaw += wrap(y - V.yaw) * (drag ? 1 - Math.exp(-dt * 22) : q); V.pit += (p - V.pit) * q; V.dist += (d - V.dist) * q;
    let ox = 0, oy = 0; if (!S.in) small ? oy = H * .3 : ox = -Math.min(400, W * .46) / 2; else if (open) small ? oy = H * .2 : ox = 190; V.off += (ox - V.off) * q; V.offy += (oy - V.offy) * q;
    const c = Math.cos(V.pit); cam.position.set(V.x + Math.sin(V.yaw) * c * V.dist, V.y + Math.sin(V.pit) * V.dist, V.z + Math.cos(V.yaw) * c * V.dist); cam.lookAt(V.x, V.y, V.z); cam.setViewOffset(W, H, V.off, V.offy, W, H);
    const P = cam.position; for (const w of [R.walls, R2.walls]) { w.back.visible = P.z > -RZ; w.front.visible = P.z < RZ; w.left.visible = P.x > -RX; w.right.visible = P.x < RX; }
  }
  let dy = 0; const watching = () => mode === 'sit' && (seat.k === 'tv' || seat.k === 'tv2');
  function size() { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); } addEventListener('resize', size); size();

  // Va chạm và tương tác
  const boxes = () => { if (zone === 2) return R2.solids; const w = (bed.id === 'class' ? 1.6 : bed.R ? 1.35 : 1.1); return [[-w, w, -3.5, BZ + (bed.R ? 1.35 : 1.2)], [-4, 4, -3.5, -2.55], ...R.solids.slice(1)]; };
  function step(dx, dz) { const r = .24; let x = T.MathUtils.clamp(pos.x + dx, -RX + r, RX - r), z = T.MathUtils.clamp(pos.z + dz, -RZ + r, RZ - r); for (const [a, b, c, d] of boxes()) { if (x > a - r && x < b + r && z > c - r && z < d + r) { const o = [[x - a + r, () => x = a - r], [b + r - x, () => x = b + r], [z - c + r, () => z = c - r], [d + r - z, () => z = d + r]].sort((p, q) => p[0] - q[0]); for (const [, f] of o) { const ox = x, oz = z; f(); if (Math.abs(x) <= RX - r + .001 && Math.abs(z) <= RZ - r + .001) break; x = ox; z = oz; } } } pos.x = x; pos.z = z; }
  let NL; const ACT = [
    { id: 'door', at: () => [3.35, 2.45, 1.05], n: () => 'Sang phòng giải trí', f: () => { setZone(2); say('Phòng giải trí: ngồi sofa xem TV, hoặc ra bàn đánh cờ vua.', 4200); } }, { z: 2, id: 'door2', at: () => [-3.35, 2.45, 1.1], n: () => 'Về phòng ngủ', f: () => setZone(1) },
    { z: 2, id: 'sofa', at: () => [-1.25, 1.0, 1.75], n: () => 'Ngồi sofa xem TV', f: watchTV }, { z: 2, id: 'chess', at: () => [BOARD.x, BOARD.z, 1.6], n: () => 'Đánh cờ vua', f: chessGo }, { z: 2, id: 'chsee', at: () => G.w && G.b ? [BOARD.x, BOARD.z, 1.55] : [99, 99, 1], n: () => 'Xem ván cờ', f: () => panel('chess') },
    { id: 'bed', at: () => [0, BZ + .5, 2.05], n: () => 'Nằm xuống giường', f: lie }, { id: 'slp', at: () => [0, BZ + .5, 2.05], n: () => 'Đi ngủ', f: sleep }, { id: 'mas', at: () => [MS.x, MS.z, 1.15], n: () => 'Massage', f: () => panel('rest') }, { id: 'love', at: () => [LOVE.x - .4, LOVE.z, 1.0], n: () => 'Ngồi ghế đôi', f: () => sit('love') }, { id: 'sign', at: () => [SIGN.x, SIGN.z + .3, .95], n: () => 'Đọc bảng hiệu', f: () => say('Ở đây có quy trình 14 bước. Bước cuối là bước vào trái tym em.', 6000) }, { id: 'ward', at: () => [3.0, -1.75, .95], n: () => 'Mở tủ 1: quần áo', f: () => { stTab = 1; panel('st'); } }, { id: 'ward2', at: () => [3.0, -.2, .95], n: () => 'Mở tủ 2: khoác, giày, túi', f: () => { stTab = 2; panel('st'); } },
    { id: 'van', at: () => [3.0, VZ, .85], n: () => S.sex === 'f' ? 'Tập makeup' : 'Soi gương', f: () => S.sex === 'f' ? makeup() : panel('me') }, { id: 'win', at: () => [-3.2, -.1, 1.25], n: () => 'Ngồi bên cửa sổ', f: () => sit('window') },
    { id: 'rain', at: () => [-3.2, -.1, 1.25], n: () => S.rain ? 'Cho tạnh mưa' : 'Gọi mưa', f: () => { S.rain = !S.rain; world(); } }, { id: 'bean', at: () => [BEAN.x, BEAN.z, 1.15], n: () => 'Ngồi ghế lười', f: () => sit('bean') },
    { id: 'tv', at: () => pos.z > 0 ? [BEAN.x, BEAN.z, 1.1] : [TVP.x - .1, -2.7, 1.3], n: () => 'Xem TV', f: watchTV }, { id: 'mus', at: () => [3.2, -2.75, 1.25], n: () => music.on ? 'Tắt nhạc' : 'Bật đĩa nhạc', f: () => toggleMusic() }, { id: 'lamp', at: () => [-2.12, -2.6, 1.2], n: () => S.lamp ? 'Tắt đèn phòng' : 'Bật đèn phòng', f: () => { S.lamp = !S.lamp; save(); } }, NL = { id: 'night', at: () => [2.12, -2.6, 1.2], n: () => S.night ? 'Tắt đèn ngủ' : 'Bật đèn ngủ', f: () => { S.night = !S.night; save(); } },
    { id: 'cat', at: () => [cat.g.position.x, cat.g.position.z, .85], n: () => 'Vuốt mèo Mướp', f: pet }];
  let hintK = '';
  function hints() {
    let l = []; if (mode === 'sleep') l = [{ n: () => 'Thức dậy', f: wake }, { n: () => S.snore ? 'Tắt tiếng ngáy' : 'Bật tiếng ngáy', f: () => setSnore(!S.snore) }, NL, ...inBedWith()]; else if (mode === 'lie') l = [{ n: () => 'Đi ngủ', f: sleep }, { n: () => 'Đứng dậy', f: rise }, NL, ...inBedWith()]; else if (mode === 'duo' && duo.z) l = duo.k === 'zom' ? [{ n: () => 'Buông ra', f: rise }, { n: () => 'Hôn', f: () => pairUp('zhon') }, NL] : [{ n: () => 'Dừng lại', f: rise }]; else if (mode === 'duo') l = duo.k === 'om' ? [{ n: () => 'Buông ra', f: rise }, { n: () => 'Hôn', f: () => pairUp('hon') }, { n: () => 'Hôn má', f: () => pairUp('ma') }] : [{ n: () => 'Dừng lại', f: rise }]; else if (mode === 'massage' && !open) l = [{ n: () => 'Kết thúc', f: rise }, { n: () => 'Đổi người làm', f: () => { if (!partner) return massage(S.mz.role === 'get' ? 'give' : 'get'); S.mz.role = S.mz.role === 'get' ? 'give' : 'get'; place(); ease = 1; tellMz('swap'); } }, { n: () => 'Đổi kiểu: ' + STY[(STY.findIndex(q => q[0] === S.mz.style) + 1) % 3][1].toLowerCase(), f: () => { S.mz.style = STY[(STY.findIndex(q => q[0] === S.mz.style) + 1) % 3][0]; save(); tellMz('sty'); } }]; else if (watching()) l = open ? [] : [{ n: () => 'Đứng lên', f: stand }, { n: () => YT.on ? 'Về kênh TV' : 'Đổi kênh', f: () => channel(YT.on ? 0 : 1) }, { n: () => S.tv ? 'Tắt TV' : 'Bật TV', f: () => tvOn(!S.tv) }, { n: () => YT.on ? 'Link YouTube khác' : 'Dán link YouTube', f: () => { panel('room'); $('yturl')?.focus(); } }]; else if (mode === 'sit' && seat.k === 'love') l = [{ n: () => 'Đứng lên', f: stand }, ...(NET.on && others.size || mate ? [] : [{ n: () => 'Rủ bạn ngồi cùng', f: loveMate }])]; else if (mode === 'sit' && 'cwcb'.includes(seat.k)) l = open === 'chess' ? [] : [{ n: () => 'Đánh tiếp', f: () => panel('chess') }, { n: () => 'Đứng lên', f: stand }]; else if (mode === 'sit') l = seat.k === 'mk' && !open ? [{ n: () => 'Đứng lên', f: stand }, { n: () => 'Makeup tiếp', f: () => panel('mk') }] : [{ n: () => 'Đứng lên', f: stand }]; else if (!open) l = [...nearBy(), ...ACT.filter(a => a.id === 'cat' ? (cat.zn || 1) === zone : (a.z || 1) === zone)].map(a => { const [x, z, r] = a.at(); return { ...a, d: Math.hypot(pos.x - x, pos.z - z) / r }; }).filter(a => a.d < 1).sort((a, b) => a.d - b.d).slice(0, 3);
    near = l; const k = l.map(a => a.n()).join('|') + S.in; if (k === hintK) return; hintK = k; const h = $('hint'); h.textContent = ''; l.forEach((a, i) => { const b = document.createElement('button'); const kb = document.createElement('kbd'); kb.textContent = 'EFRTG'[i]; b.append(kb, a.n()); b.onclick = () => { a.f(); b.blur(); }; h.append(b); });
  }
  let sayT; function say(s, ms = 4200) { const e = $('say'); e.textContent = s; e.removeAttribute('data-off'); clearTimeout(sayT); if (ms) sayT = setTimeout(() => e.setAttribute('data-off', ''), ms); }
  const hush = () => $('say').setAttribute('data-off', '');
  function sleep() { if (mode === 'sleep') return; if (mode !== 'lie' && !takeBed()) return; panel(null); endMz(); audio(); snT = clk + 2; mode = 'sleep'; emote = null; preSleep = S.time; if (!NET.on) S.time = 'night'; world(false); setBlanket(); place(); ease = 1; cat.zn = 1; cat.g.visible = true; cat.st = 'nest'; dreamN = Math.floor(Math.random() * 3); dreamT = clk + 3; say('Chúc ngủ ngon.', 2600); }
  function clearMate() { if (mate) { kill(mate.root); mate = null; } }
  function lie() { if (mode === 'lie') return; if (!takeBed()) return; panel(null); endMz(); if (mode === 'sleep' && !NET.on) S.time = preSleep; hush(); mode = 'lie'; emote = null; setBlanket(); place(); ease = 1; }
  function out() { for (let i = 0; i < 3 && mode !== 'walk'; i++) rise(); }
  function rise() {
    if (mode === 'sit') return stand(); if (mode === 'sleep') return wake(); if (mode === 'lie') { mode = 'walk'; pos.set(bx, 0, BZ + (bed.R ? 1.62 : 1.5)); face = 0; }
    if (mode === 'duo') { const z = duo.z, sd = duo.side; endMz(); if (z) { mode = 'lie'; bx = NET.on && others.size ? sd * .38 : 0; duo = null; setBlanket(); place(); ease = 1; return; } mode = 'walk'; }
    if (mode === 'massage') { endMz(); mode = 'walk'; face = MS.r; pos.set(MS.x + Math.sin(MS.r) * .62, 0, MS.z + Math.cos(MS.r) * .62); say('Xong rồi, người nhẹ hẳn.', 2600); } place(); ease = 1;
  }
  const other2 = () => S.mz.sex || (S.sex === 'm' ? 'f' : 'm');
  function massage(role) {
    if (zone !== 1) { out(); setZone(1); } if (role) S.mz.role = role; if (NET.on && others.size) return askMz(); if (busyAt(MS.x, MS.z, .6)) return say('Góc massage đang có người.', 2200); if (mode !== 'massage') { if (mode === 'sleep') wake(); if (mode === 'sit') stand(); mode = 'massage'; } panel(null); emote = null; clearMate(); newMate();
    place(); ease = 1; ctx(); pose(clk, .016, mate, S.mz.role === 'get' ? 'giver' : 'recv'); mT = clk + 2.5; mN = 0; save(); audio();
  }
  function newMate() {
    const x = other2(); mate = buildPerson({ sex: x, skin: (S.skin + 1) % 3, hair: x === 'm' ? 'part' : 'bun', hairC: S.hairC === 0 ? 1 : 0, outfit: x === 'm' ? 'henley' : 'stripe', dye: {}, acc: [] }); scene.add(mate.root);
  }
  // Ôm và hôn: hai người đứng đối diện nhau
  const nearBy = () => NET.on ? [...others].filter(([, o]) => o.s?.m === 'walk' && o.s.zn === zone).flatMap(([id, o]) => { const at = () => [o.s.x, o.s.z, 1.15]; return [{ at, n: () => 'Ôm ' + o.name, f: () => pairUp('om', id) }, { at, n: () => 'Hôn ' + o.name, f: () => pairUp('hon', id) }]; }) : [];
  const freeAt = (x, z) => Math.abs(x) < RX - .3 && Math.abs(z) < RZ - .3 && !boxes().some(([a, b, c, d]) => x > a - .15 && x < b + .15 && z > c - .15 && z < d + .15);
  function pairUp(k, id) { if (mode === 'duo' && partner) id = partner; if (NET.on && others.size) { id = others.has(id) ? id : mzTo(); return ask(id, 'give', k); } startDuo('', k, true); }
  const inBedWith = () => NET.on && others.size ? inBed().map(o => [...others].find(q => q[1] === o)).flatMap(([id, o]) => [{ n: () => 'Ôm ' + o.name, f: () => pairUp('zom', id) }, { n: () => 'Hôn ' + o.name, f: () => pairUp('zhon', id) }]) : [{ n: () => 'Ôm ngủ', f: () => pairUp('zom') }, { n: () => 'Hôn', f: () => pairUp('zhon') }];
  function startBed(id, k, lead) {
    const same = mode === 'duo' && duo.z && partner === id, back = same && duo.k === 'zom' && k !== 'zom', was = duo?.side; if (!same) { if (!takeBed()) return; panel(null); hushSnore(); if (partner) endMz(); if (!id) { clearMate(); newMate(); } } const o = others.get(id);
    partner = id; const him = o ? o.p.sex === 'm' : mate.male, mine_ = S.sex === 'm', two = mine_ === him ? !lead : !mine_, side = same ? was : o?.s && !lead ? (o.s.x < 0 ? 1 : -1) : bx > 0 ? 1 : -1; mode = 'duo'; emote = null; duo = { k, z: true, as: k + (two ? '2' : ''), mas: k + (two ? '' : '2'), t: clk, back, D: DUO[k][2], side, cx: 0, cz: BZ - .7 }; setBlanket(); place(); ease = same ? null : 1; audio(); hush(); hearts = clk + 1.4;
  }
  function startDuo(id, k, lead) {
    if (k[0] === 'z') return startBed(id, k, lead);
    const back = mode === 'duo' && duo.k === 'om' && partner === id && k !== 'om'; panel(null); if (!(mode === 'duo' && partner === id)) { if (mode === 'sleep') wake(); else out(); }
    const o = others.get(id), D = DUO[k][2]; partner = id; if (!id && !mate) newMate(); const him = o ? o.p.sex === 'm' : mate.male, mine_ = S.sex === 'm', two = k === 'ma' ? !lead : mine_ === him ? !lead : !mine_; mode = 'duo'; emote = null;
    // người được mời bước lại chỗ người mời; nếu vướng đồ thì đứng về phía giữa phòng
    const way = (x, z, tx, tz) => { let r = Math.atan2(tx - x, tz - z); if (!freeAt(x + Math.sin(r) * D, z + Math.cos(r) * D)) r = Math.atan2(.2 - x, 1.6 - z); return r; }; let ax = pos.x, az = pos.z, r0;
    if (o?.s && !lead && o.s.zn !== zone) setZone(o.s.zn); if (o && !lead) { ax = o.s?.x ?? 0; az = o.s?.z ?? 1.5; r0 = way(ax, az, pos.x, pos.z); pos.set(ax + Math.sin(r0) * D, 0, az + Math.cos(r0) * D); face = r0 + Math.PI; } else { r0 = o?.s?.zn === zone ? way(ax, az, o.s.x, o.s.z) : way(ax, az, ax + Math.sin(face), az + Math.cos(face)); face = r0; }
    duo = { k, as: k + (two ? '2' : ''), t: clk, back, D, cx: ax + Math.sin(r0) * D / 2, cz: az + Math.cos(r0) * D / 2, yaw: r0 + (Math.cos(r0 + 1.35) > Math.cos(r0 - 1.35) ? 1.35 : -1.35), y0: yaw }; if (!id) { mate.root.position.set(ax + Math.sin(r0) * D, 0, az + Math.cos(r0) * D); mate.root.rotation.set(0, r0 + Math.PI, 0); duo.mas = k + (two ? '' : '2'); }
    place(); audio(); hush(); hearts = clk + (k === 'om' ? 1.2 : 1.5);
  }
  let hearts = 0;
  function duoStep() {
    if (mode !== 'duo') return; const o = others.get(partner), e = clk - duo.t; if (duo.z) { place(); if (clk > hearts && (duo.k === 'zom' || e < 3.4)) { hearts = clk + (duo.k === 'zom' ? 3.4 : .6); fx('♥', { x: 0, z: BZ - .7 }, bed.h + .62, '#ff8fab'); } if (duo.k === 'zhon' && e > 4.3) { if (duo.back) startBed(partner, 'zom', !duo.as.endsWith('2')); else { partner = ''; rise(); } } return; } if (o?.s && DUO[o.s.m.replace('2', '')]) face += wrap(Math.atan2(o.s.x - pos.x, o.s.z - pos.z) - face) * .2; place(); if (mate) mate.root.position.y = 0;
    if (clk > hearts && (duo.k === 'om' || e < 3.4)) { hearts = clk + (duo.k === 'om' ? 2.6 : .55); fx('♥', { x: duo.cx, z: duo.cz }, 1.72, '#ff8fab'); }
    if (duo.k !== 'om' && e > 4.3) { if (duo.back) startDuo(partner, 'om', !duo.as.endsWith('2')); else { partner = ''; clearMate(); mode = 'walk'; duo = null; place(); } }
  }
  const MSAY = { vai: ['Vai cứng như khúc gỗ, thả lỏng nào.', 'Đúng chỗ đó luôn!', 'Mấy tiếng ngồi máy tính tan biến.'], lung: ['Bụp bụp bụp, đều tay ghê.', 'Mạnh hơn chút nữa được không?', 'Lưng thẳng hẳn ra.'], dau: ['Dễ chịu quá, sắp ngủ gật rồi.', 'Bao nhiêu deadline bay hết.', 'Xoa thêm năm phút nữa nhé.'] };
  function setSnore(v) { S.snore = v; if (!v) hushSnore(); else { audio(); snT = clk + .3; } save(); }
  let snT = 0, dreamN = 0, dreamT = 0;
  function wake() { hushSnore(); mode = 'walk'; if (!NET.on) S.time = 'day'; world(); pos.set(bx, 0, BZ + (bed.R ? 1.62 : 1.5)); face = 0; setBlanket(); place(); ease = 1; if (cat.st === 'nest') cat.st = 'idle'; if (cat.st === 'bed') { cat.st = 'idle'; cat.t = 4; } do_('yawn'); say(NET.on ? 'Dậy rồi. Vươn vai một cái nào.' : 'Trời sáng rồi. Vươn vai một cái nào.'); }
  function sit(k) { const zk = k === 'tv2' || k === 'cw' || k === 'cb' ? 2 : 1; if (zk !== zone) { if (mode === 'sleep') wake(); else out(); setZone(zk); } const q = SEATS[k].find(c => !busyAt(c.x, c.z)); if (!q) return say('Chỗ này có người ngồi rồi.', 2200); panel(null); if (mode === 'sleep') wake(); endMz(); seat = { ...q, k }; mode = 'sit'; emote = null; face = seat.r; setBlanket(); place(); ease = 1; }
  const lovers = () => mode === 'sit' && seat?.k === 'love' && (!!mate || busyAt(LOVE.x, LOVE.z + (seat.lean === 'lov' ? .29 : -.29), .2)); let lvT = 0;
  function loveMate() { newMate(); const q = SEATS.love.find(c => c.lean !== seat.lean); mate.root.position.set(q.x, q.y - .77, q.z); mate.root.rotation.set(0, q.r, 0); ease = 1; audio(); }
  function stand() { clearMate(); mode = 'walk'; pos.set(seat.ox, 0, seat.oz); place(); ease = 1; }
  function do_(e) { if (mode === 'sleep') return; out(); emote = e; emoteT = clk; }
  function pet() { cat.st = 'pet'; cat.t = 2.6; cat.g.rotation.y = Math.atan2(pos.x - cat.g.position.x, pos.z - cat.g.position.z); face = Math.atan2(cat.g.position.x - pos.x, cat.g.position.z - pos.z); for (let i = 0; i < 4; i++) setTimeout(() => fx('♥', cat.g.position, .55, '#ff8fab'), i * 330); purr(); }
  function callCat() { if (mode === 'sleep') return; if ((cat.zn || 1) !== zone) { cat.zn = zone; cat.g.position.set(zone === 2 ? -3.1 : 2.6, 0, zone === 2 ? 2.3 : 1.75); showZone(); } cat.st = 'come'; say('Mướp ơi!', 1500); meow(); }
  const pv = new T.Vector3(); const toScreen = (x, y, z) => { pv.set(x, y, z).project(cam); return [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; };
  function fx(s, p, y, col) { const e = document.createElement('span'); e.className = 'fx'; e.textContent = s; if (col) e.style.color = col; e.setAttribute('aria-hidden', 'true'); document.body.append(e); const [x, sy] = toScreen(p.x + (Math.random() - .5) * .25, y, p.z); e.style.transform = `translate(${x}px,${sy}px)`; const a = e.animate([{ transform: `translate(${x}px,${sy}px) scale(.5)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translate(${x + 26}px,${sy - 88}px) scale(1.1)`, opacity: 0 }], { duration: 2000, easing: 'ease-out' }); a.onfinish = () => e.remove(); }

  // Âm thanh tự tổng hợp
  let ac, master, rainG, noiseB; const music = { on: false, n: 0, next: 0 };
  function audio() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .86 + (Math.random() * 2 - 1) * .14; d[i] = l; } const s = ac.createBufferSource(); s.buffer = b; s.loop = true; noiseB = b; rainG = ac.createGain(); rainG.gain.value = 0; s.connect(rainG); rainG.connect(master); s.start(); } catch { ac = null; } ac?.resume?.().catch(() => {}); return ac; }
  function note(f, t, len, g, type = 'sine') { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(a); a.connect(master); o.start(t); o.stop(t + len); }
  const CH = [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], hz = n => 261.63 * 2 ** (n / 12);
  function tune() { if (!music.on || !ac) return; if (music.next < ac.currentTime - 1) music.next = ac.currentTime + .1; while (music.next < ac.currentTime + .4) { const n = music.n++, c = CH[(n >> 3) % 4], t = music.next; if (n % 8 === 0) { note(hz(c[0] - 12), t, 2.6, .16, 'triangle'); c.forEach((x, i) => note(hz(x), t + i * .03, 2.8, .035, 'triangle')); } if (Math.random() < .62) { const f = hz(c[Math.floor(Math.random() * 4)] + 12 + (Math.random() < .3 ? 12 : 0)); note(f, t, 1.5, .085); note(f * 3, t, .5, .014); } music.next += .36; } }
  function toggleMusic() { music.on = !music.on; if (music.on) { audio(); music.next = 0; } $('bMus').setAttribute('aria-pressed', music.on); }
  const wet = () => { if (ac) rainG.gain.setTargetAtTime(S.rain ? .5 : 0, ac.currentTime, .6); };
  function purr() { if (!audio()) return; for (let i = 0; i < 44; i++) note(58, ac.currentTime + i * .05, .045, .2, 'triangle'); }
  let snG = null; const hushSnore = () => { if (snG && ac) { snG.gain.cancelScheduledValues(ac.currentTime); snG.gain.setTargetAtTime(0, ac.currentTime, .05); } snG = null; };
  // Một hơi ngáy: hít vào rung "khò", thở ra "phì"
  function snore(sx = S.sex, vol = 1) {
    if (!ac) return; const t = ac.currentTime + .03, m = sx === 'm', out = ac.createGain(); if (vol === 1) snG = out; out.gain.value = (m ? .95 : .6) * vol; out.connect(master);
    const nz = ac.createBufferSource(); nz.buffer = noiseB; nz.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.3; bp.frequency.setValueAtTime(m ? 210 : 330, t); bp.frequency.linearRampToValueAtTime(m ? 430 : 620, t + 1.25);
    const rat = ac.createGain(); rat.gain.value = .5; const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.type = 'sawtooth'; lfo.frequency.setValueAtTime(m ? 21 : 27, t); lfo.frequency.linearRampToValueAtTime(m ? 31 : 38, t + 1.2); lg.gain.value = .5; lfo.connect(lg); lg.connect(rat.gain);
    const hum = ac.createOscillator(), hg = ac.createGain(); hum.type = 'sawtooth'; hum.frequency.setValueAtTime(m ? 68 : 105, t); hum.frequency.linearRampToValueAtTime(m ? 92 : 140, t + 1.2); hg.gain.value = .22; hum.connect(hg); hg.connect(bp);
    const e = ac.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1.5, t + .3); e.gain.setValueAtTime(1.5, t + 1); e.gain.linearRampToValueAtTime(0, t + 1.35); nz.connect(bp); bp.connect(rat); rat.connect(e); e.connect(out);
    const hp = ac.createBiquadFilter(); hp.type = 'bandpass'; hp.Q.value = .8; hp.frequency.value = 1100; const e2 = ac.createGain(); e2.gain.setValueAtTime(0, t + 1.7); e2.gain.linearRampToValueAtTime(.5, t + 2); e2.gain.linearRampToValueAtTime(0, t + 2.9); nz.connect(hp); hp.connect(e2); e2.connect(out); for (const q of [nz, lfo, hum]) { q.start(t); q.stop(t + 3); }
  }
  function meow() { if (!audio()) return; const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(560, t); o.frequency.linearRampToValueAtTime(860, t + .14); o.frequency.linearRampToValueAtTime(480, t + .48); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.12, t + .06); a.gain.linearRampToValueAtTime(0, t + .5); o.connect(a); a.connect(master); o.start(t); o.stop(t + .52); }
  function world(keep = true) { drawView(clk); clock(); if (S.rain) audio(); wet(); if (keep) save(); if (open === 'room') fillPanel(); }

  // Điều khiển
  const keys = {}, joy = { x: 0, y: 0 }; const MAP = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ShiftLeft: 'run', ShiftRight: 'run' };
  const typing = e => /INPUT|TEXTAREA/.test(e.target.tagName) && !(e.target.type === 'range' && !e.code.startsWith('Arrow'));
  addEventListener('keydown', e => { if (!S.in || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; const inPan = $('pan').contains(e.target) || $('dock').contains(e.target); if (MAP[e.code] && !(inPan && e.code.startsWith('Arrow'))) { keys[MAP[e.code]] = 1; if (mode !== 'walk' && mode !== 'sleep' && MAP[e.code] !== 'run') rise(); e.preventDefault(); return; } if (e.repeat) return; const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code); if (i >= 0) do_(EM[i][0]); if (e.code === 'KeyE' && near?.[0]) near[0].f(); if (e.code === 'KeyF' && near?.[1]) near[1].f(); if (e.code === 'KeyR' && near?.[2]) near[2].f(); if (e.code === 'KeyT' && near?.[3]) near[3].f(); if (e.code === 'KeyG' && near?.[4]) near[4].f(); if (e.code === 'Enter' && NET.on && e.target === cv) { chatOpen(true); e.preventDefault(); return; } if (e.code === 'KeyC') callCat(); if (e.code === 'KeyM') toggleMusic(); if (e.code === 'KeyH') hide(); if (e.code === 'Escape') hidden ? hide() : panel(null); });
  addEventListener('keyup', e => { if (MAP[e.code]) keys[MAP[e.code]] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
  let drag = false; const pts = new Map(); let pinch = 0; const cv = $('cv');
  cv.addEventListener('pointerdown', e => { if (hidden) { hide(); return; } pts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch {} drag = true; pinch = 0; });
  cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dyy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size > 1) { const [a, b] = [...pts.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) dist = T.MathUtils.clamp(dist * pinch / q, 2.6, 8.5); pinch = q; return; } if (open && open !== 'room') dy -= dx * .009; else { yaw -= dx * .0065; pit = T.MathUtils.clamp(pit + dyy * .005, .04, 1.25); } });
  let tap = null; cv.addEventListener('pointerdown', e => { tap = open === 'chess' ? [e.clientX, e.clientY] : null; }); cv.addEventListener('pointerup', e => { if (tap && open === 'chess' && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) < 12) chessTap(e.clientX, e.clientY); tap = null; }); const up = e => { pts.delete(e.pointerId); pinch = 0; drag = pts.size > 0; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { e.preventDefault(); dist = T.MathUtils.clamp(dist * (1 + Math.sign(e.deltaY) * .08), 2.6, 8.5); }, { passive: false });
  { const j = $('joy'), n = j.firstElementChild, mv = e => { const b = j.getBoundingClientRect(); let x = (e.clientX - b.left - 58) / 42, y = (e.clientY - b.top - 58) / 42; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; n.style.transform = `translate(${x * 34}px,${y * 34}px)`; if (mode !== 'walk' && mode !== 'sleep' && l > .5) rise(); }; let on = false; j.addEventListener('pointerdown', e => { on = true; j.setPointerCapture(e.pointerId); mv(e); }); j.addEventListener('pointermove', e => on && mv(e)); const off = () => { on = false; joy.x = joy.y = 0; n.style.transform = ''; }; j.addEventListener('pointerup', off); j.addEventListener('pointercancel', off); }
  let hidden = false; function hide() { hidden = !hidden; panel(null); $('hud').hidden = hidden; if (hidden) { say('Đã ẩn giao diện để chụp màn hình. Bấm vào phòng để hiện lại.', 2200); } else hush(); }

  // Ảnh xem trước: dựng thật từng bộ rồi chụp lại
  const shots = {}; let sr, ss, sc, queue = [];
  function studio() { sr = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); setup(sr); ss = new T.Scene(); ss.add(new T.HemisphereLight('#fff', '#d9a0a0', .75)); const l = new T.DirectionalLight('#fff3e4', 1.5); l.position.set(-2, 3, 4); ss.add(l); sc = new T.PerspectiveCamera(26, 1, .1, 30); }
  const stBase = () => ({ ...okSt(null, S.sex), out: '', bag: '', hat: '' }), stPick = id => { const [k, v] = id.split(':'); return { [k]: v, c: S.st[S.sex][k] === v && S.st[S.sex].c[k] ? { [k]: S.st[S.sex].c[k] } : {} }; };
  const bodyK = () => [S.skin, S.hair, S.hairC, S.sex].join(); const keyO = (id, acc) => id + (S.dye[(S.sex === 'm' ? 'm:' : '') + id] || '') + bodyK() + (acc ? '+' + acc : '');
  function shoot(kind, id) { if (!sr) try { studio(); } catch { return ''; } const bedShot = kind === 'bed'; sr.setSize(bedShot ? 300 : 200, bedShot ? 250 : 224, false); sc.aspect = bedShot ? 1.2 : 200 / 224; let g; if (bedShot) { const b = BEDS.find(q => q.id === id); g = new T.Group(); b.make(g); g.add(makeBlanket(b, b.theme.blanket, false)); sc.fov = 28; sc.position.set(3.6, 3.0, 6.0); sc.lookAt(0, 1.18, -.1); } else { const J = buildPerson({ ...S, ...(kind === 'st' ? { outfit: 'street', acc: [], st: { [S.sex]: { ...stBase(), ...stPick(id) } } } : kind === 'sex' ? { sex: id, hair: id === 'm' ? 'short' : 'long', outfit: id === 'm' ? 'tee' : 'silk', acc: [] } : { outfit: kind === 'acc' ? 'silk' : id, acc: kind === 'acc' ? [id] : [] }) }); g = J.root; J.aL.rotation.z = .16; J.aR.rotation.z = -.16; if (J.holding) { for (const [k, s] of [['L', 1], ['R', -1]]) { J['a' + k].rotation.set(-.75, 0, -.12 * s); J['f' + k].rotation.set(-1.15, 0, -.45 * s); } } g.rotation.y = .32; sc.fov = 24; if (kind === 'acc') { const f = id === 'bunny'; const h = id === 'teddy' || id === 'pillow'; sc.position.set(0, f ? .55 : h ? 1.35 : 1.72, f ? 1.5 : h ? 2.6 : 1.45); sc.lookAt(0, f ? .12 : h ? 1.25 : 1.62, 0); } else if (kind === 'st') { const k = id.split(':')[0], [y, z, dd] = { top: [1.25, 1.2, 2.9], bot: [.62, .55, 2.9], out: [1.2, 1.15, 2.9], shoe: [.4, .14, 1.35], bag: [1.0, .98, 3.4], hat: [1.7, 1.63, 1.55] }[k]; if (FULL.includes(id.slice(4))) { sc.position.set(0, 1.1, 4.4); sc.lookAt(0, .9, 0); } else { sc.position.set(0, y, dd); sc.lookAt(0, z, 0); } if (id === 'bag:pack') g.rotation.y = 2.5; } else if (kind === 'sex') { sc.position.set(0, 1.5, 2.2); sc.lookAt(0, 1.4, 0); } else { sc.position.set(0, 1.2, 4.85); sc.lookAt(0, 1.0, 0); } } sc.updateProjectionMatrix(); ss.add(g); sr.render(ss, sc); ss.remove(g); try { return sr.domElement.toDataURL('image/webp', .86); } catch { return ''; } }
  function askShot(kind, id, img) { const k = kind === 'st' ? 'st' + id + bodyK() + (stPick(id).c[id.split(':')[0]] || '') : kind === 'bed' ? 'bed' + id : keyO(kind === 'acc' ? 'silk' : id, kind === 'acc' ? id : ''); if (shots[k]) { img.src = shots[k]; return; } queue.push([kind, id, img, k]); }

  // Bảng tùy chỉnh
  const EM = [['wave', 'Vẫy tay'], ['yawn', 'Vươn vai'], ['dance', 'Nhảy'], ['spin', 'Xoay khoe đồ']];
  const TABS = [['bed', 'Giường', 'M3 19v-7h18v7M3 16h18M5 12V7h14v5M8 12v-2h8v2'], ['sleep', 'Đồ ngủ', 'M8 4 3 8l2 4 2-1v9h10v-9l2 1 2-4-5-4c-1 3-7 3-8 0zM12 11v.1M12 15v.1'], ['st', 'Dạo phố', 'M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2M9 12a3 3 0 0 0 6 0'], ['cos', 'Cosplay', 'M3 18h18M6 18l4-13 5 2 3 11M8 13h8'], ['rest', 'Nghỉ', 'M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10zM15 4h4l-4 5h4'], ['room', 'Phòng', 'M4 11 12 4l8 7v9H4zM10 20v-6h4v6'], ['me', 'Tôi', 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21c1-9 15-9 16 0']];
  $('dock').innerHTML = TABS.map(([id, n, d]) => `<button id="t-${id}" aria-expanded="false" aria-controls="pan"><svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</button>`).join('');
  TABS.forEach(([id]) => $('t-' + id).onclick = () => panel(open === id ? null : id));
  function panel(id) { if (id && id !== 'net' && mode === 'sleep') wake(); if (id === 'bed' && zone !== 1) { out(); setZone(1); } if (id && id !== 'bed' && id !== 'room' && id !== 'rest' && id !== 'net' && !(id === 'mk' && mode === 'sit' && seat.k === 'mk') && id !== 'chess' && mode !== 'walk') out(); open = id; dy = 0; queue = []; $('pan').hidden = !id; $('pan').classList.toggle('low', id === 'chess'); if (!drag) emote = emote === 'yawn' ? emote : null; TABS.forEach(([k]) => $('t-' + k).setAttribute('aria-expanded', k === id)); if (id) { hush(); fillPanel(); $('pbody').scrollTop = 0; } }
  const el = (t, p, o = {}) => { const e = document.createElement(t); Object.assign(e, o); p.append(e); return e; };
  const seg = (p, h, l, val, f) => { if (h) el('h3', p, { textContent: h }); const g = el('div', p, { className: 'seg' }); l.forEach(([v, n]) => { const b = el('button', g, { textContent: n }); b.setAttribute('aria-pressed', v === val()); b.onclick = () => { f(v); [...g.children].forEach((c, i) => c.setAttribute('aria-pressed', l[i][0] === val())); }; }); };
  const sws = (p, h, l, val, f, names) => { if (h) el('h3', p, { textContent: h }); const g = el('div', p, { className: 'sws' }); l.forEach((c, i) => { const b = el('button', g, { className: 'sw' }); el('i', b).style.background = c || 'linear-gradient(135deg,#fff 46%,#b81f55 46% 54%,#fff 54%)'; const nm = names ? names[i] : c ? '' : 'Theo giường'; b.setAttribute('aria-label', nm ? (names ? h + ': ' + nm : nm) : `${h || 'Màu'} ${i + 1}`); b.title = nm; b.setAttribute('aria-pressed', val() === i || val() === c); b.onclick = () => { f(c, i); [...g.children].forEach((q, k) => q.setAttribute('aria-pressed', val() === k || val() === l[k])); }; }); };
  function cards(p, kind, list, on, f) { const g = el('div', p, { className: 'grid' + (kind === 'bed' ? ' two' : '') }); list.forEach(o => { const b = el('button', g, { className: 'card' }), im = el('img', b, { alt: '' }); im.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; el('b', b, { textContent: nameOf(o, S.sex) }); b.setAttribute('aria-pressed', on(o.id)); b.onclick = () => { f(o.id); [...g.children].forEach((q, i) => q.setAttribute('aria-pressed', on(list[i].id))); }; askShot(kind, o.id, im); }); return g; }
  // Khối chỉnh một loại đèn: bật tắt, màu, độ sáng
  function lampUI(p, title, on, col, br, list) {
    seg(p, title, [[true, 'Bật'], [false, 'Tắt']], () => S[on], v => { S[on] = v; save(); });
    const wake1 = () => { if (!S[on]) { S[on] = true; const g = p.querySelector(`#w-${on}`)?.previousElementSibling; [...g.children].forEach((c, i) => c.setAttribute('aria-pressed', i === 0)); } };
    const w = el('div', p, { className: 'lampx', id: 'w-' + on }); let ci;
    sws(w, '', list, () => S[col], c => { S[col] = c; ci.value = c; wake1(); save(); });
    const lb = el('label', w.lastChild, { className: 'mixc', title: 'Tự chọn màu' }); ci = el('input', lb, { type: 'color', id: 'c-' + on, value: S[col] }); ci.setAttribute('aria-label', title + ': tự chọn màu'); lb.append('Màu khác');
    ci.oninput = () => { S[col] = ci.value; w.querySelectorAll('.sw').forEach((q, i) => q.setAttribute('aria-pressed', list[i] === ci.value)); wake1(); save(); };
    const rl = el('label', w, { className: 'rng' }); el('span', rl, { textContent: 'Độ sáng' }); const ri = el('input', rl, { type: 'range', id: 'r-' + on, min: 5, max: 100, step: 5, value: S[br] }), o = el('output', rl, { textContent: S[br] + '%' });
    ri.oninput = () => { S[br] = +ri.value; o.textContent = S[br] + '%'; wake1(); save(); };
  }
  const lights = p => { lampUI(p, 'Đèn phòng', 'lamp', 'lampC', 'lampB', LAMPC); lampUI(p, 'Đèn ngủ hình thỏ', 'night', 'nightC', 'nightB', NIGHTC); };
  function body(p) { if (p.id !== 'me0') seg(p, 'Nhân vật', [['f', 'Nữ'], ['m', 'Nam']], () => S.sex, v => { setSex(v); fillPanel(); }); sws(p, 'Màu da', SKINS, () => S.skin, (c, i) => { S.skin = i; dress(); save(); }); seg(p, 'Kiểu tóc', HAIRS[S.sex], () => S.hair, v => { S.hair = v; dress(); save(); }); sws(p, 'Màu tóc', HAIRC, () => S.hairC, (c, i) => { S.hairC = i; dress(); save(); }); }
  function accUI(p) { cards(p, 'acc', forSex(ACCS, S.sex), i => S.acc.includes(i), i => { const a = ACCS.find(q => q.id === i); S.acc = S.acc.includes(i) ? S.acc.filter(q => q !== i) : [...S.acc.filter(q => ACCS.find(w => w.id === q).slot !== a.slot), i]; dress(); save(); }); el('p', p, { textContent: 'Đồ đội đầu tạm cất đi khi bộ đồ đã có mũ. Bấm lần nữa để tháo.' });  }
  // Tủ đồ dạo phố
  let stTab = 1, dab = 0;
  function stUI(p) {
    const x = S.sex, st = S.st[x], tb = el('div', p, { className: 'seg' }); [[1, 'Tủ 1: quần áo'], [2, 'Tủ 2: khoác, giày, túi']].forEach(([v, n]) => { const b = el('button', tb, { textContent: n }); b.setAttribute('aria-pressed', stTab === v); b.onclick = () => { stTab = v; fillPanel(); $('pbody').scrollTop = 0; }; });
    const wear = () => { S.outfit = 'street'; dress(); save(); };
    for (const [k, title, tab] of SLOTS) { if (tab !== stTab) continue; el('h3', p, { textContent: title }); const l = STR[x][k].map(([id, n]) => ({ id: k + ':' + id, n })), on = i => S.outfit === 'street' && i === k + ':' + st[k]; const box = el('div', p), dyes = () => { box.textContent = ''; if (!st[k]) return; const c0 = STR[x][k].find(i => i[0] === st[k])[2], cs = DYES.includes(c0) ? DYES : [c0, ...DYES]; sws(box, '', cs, () => stCol(st, x, k), c => { st.c[k] = c; wear(); askShot('st', k + ':' + st[k], g.children[l.findIndex(i => i.id === k + ':' + st[k])].firstChild); }); box.style.marginBottom = '8px'; };
      const g = cards(p, 'st', l, on, i => { st[k] = i.slice(k.length + 1); delete st.c[k]; wear(); dyes(); if (k === 'top' || k === 'bot') tipFull(); }); dyes(); if (k === 'bot') { var tip = el('p', p); } }
    function tipFull() { if (tip) tip.textContent = FULL.includes(st.top) ? 'Đang mặc đầm hoặc áo dài nên quần và váy tạm cất. Chọn áo khác để phối.' : ''; } tipFull();
  }
  // Bàn makeup
  const TASKS = [{ n: 'Dạ tiệc sang trọng', w: { lip: [1, 6], shadow: [3, 4], liner: [2], lash: [1] }, t: 'môi đỏ hoặc rượu vang, mắt khói hoặc vàng nhũ, kẻ mắt mèo, mi cong dài' }, { n: 'Hẹn hò ngọt ngào', w: { lip: [2, 3], blush: [1, 2], shadow: [2], stk: [2, 3] }, t: 'môi hồng dâu hoặc cam san hô, má hồng đào hoặc cam đào, mắt hồng nhũ, thêm tim hoặc đá lấp lánh' }, { n: 'Đi làm thanh lịch', w: { lip: [4], shadow: [1], liner: [1], stk: [0] }, t: 'môi nude, mắt nâu đất, kẻ mắt mảnh, không dán trang trí' }, { n: 'Cô gái cá tính', w: { lip: [5, 6], shadow: [3, 6], liner: [2], lens: [2, 4] }, t: 'môi mận hoặc rượu vang, mắt khói hoặc tím, kẻ mắt mèo, kính áp tròng xanh dương hoặc xám khói' }, { n: 'Nắng mùa hè', w: { lip: [3], blush: [2], shadow: [4, 5], stk: [1, 4] }, t: 'môi cam san hô, má cam đào, mắt vàng nhũ hoặc xanh ngọc, tàn nhang hoặc ngôi sao' }]; let task = 0;
  function makeup() { if (S.sex !== 'f') return; sit('mk'); if (mode === 'sit' && seat.k === 'mk') panel('mk'); }
  function mkUI(p) {
    const put1 = () => { dab = clk + 1.1; dress(); save(); }, bx1 = el('div', p, { className: 'task' }), T0 = TASKS[task]; el('b', bx1, { textContent: 'Đề bài: ' + T0.n }); el('p', bx1, { textContent: 'Gợi ý: ' + T0.t + '.' }); const res = el('p', bx1, { className: 'res' }); res.setAttribute('role', 'status'); const a = el('div', bx1, { className: 'acts' });
    el('button', a, { className: 'big', textContent: 'Chấm điểm' }).onclick = () => { const w = Object.entries(T0.w), miss = w.filter(([k, v]) => !v.includes(S.mk[k])).map(([k]) => MK[k][0].toLowerCase()), n = w.length - miss.length; res.textContent = '★'.repeat(n) + '☆'.repeat(miss.length) + ' ' + (miss.length ? `Sửa thêm: ${miss.join(', ')}.` : 'Chuẩn đẹp, đi thôi!'); if (!miss.length) for (let i = 0; i < 5; i++) setTimeout(() => fx('★', me.root.position, 1.35 + Math.random() * .2, '#ffcf4a'), i * 180); }; el('button', a, { className: 'big alt', textContent: 'Đề khác' }).onclick = () => { task = (task + 1) % TASKS.length; fillPanel(); };
    for (const k in MK) { const [title, l] = MK[k]; if (l.some(i => i[0][0] === '#')) sws(p, title, l.map(i => i[0]), () => S.mk[k], (c, i) => { S.mk[k] = i; put1(); }, l.map(i => i[1])); else seg(p, title, l.map((i, n) => [n, i[1]]), () => S.mk[k], v => { S.mk[k] = v; put1(); }); }
    el('button', el('div', p, { className: 'acts' }), { className: 'big alt', textContent: 'Tẩy trang' }).onclick = () => { S.mk = okMk(null); put1(); fillPanel(); };
  }
  function pickO(id) { S.outfit = id; dress(); save(); do_('spin'); }
  function fillPanel() {
    const p = $('pbody'); p.textContent = ''; queue = []; $('pt').textContent = open === 'net' ? 'Chơi chung' : open === 'mk' ? 'Makeup' : open === 'chess' ? 'Cờ vua' : TABS.find(t => t[0] === open)[1]; $('pr').hidden = open === 'chess' || open === 'mk' || open === 'net' || open === 'me' || open === 'rest';
    if (open === 'bed') { cards(p, 'bed', BEDS, i => S.bed === i, i => { S.bed = i; S.wall = S.blanket = ''; setBed(); save(); }); sws(p, 'Màu chăn', ['', ...DYES], () => S.blanket, c => { S.blanket = c; setBlanket(); save(); }); el('p', p, { textContent: 'Đổi giường thì tường, sàn và chăn đổi theo. Kéo chuột trong phòng để xoay xem.' }); }
    if (open === 'sleep' || open === 'cos') { const l = forSex(open === 'sleep' ? SLEEP : COS, S.sex), dy0 = el('div', p); const dyes = () => { dy0.textContent = ''; const o = l.find(q => q.id === S.outfit); if (!o) return; const c0 = colOf(o, S.sex), dk = dyeKey(o, S.sex), cs = DYES.includes(c0) ? DYES : [c0, ...DYES]; sws(dy0, 'Màu ' + nameOf(o, S.sex).toLowerCase(), cs, () => S.dye[dk] || c0, c => { S.dye[dk] = c; dress(); save(); const i = l.indexOf(o); askShot(open, o.id, g.children[i].firstChild); }); dy0.style.marginBottom = '14px'; }; const g = cards(p, open, l, i => S.outfit === i, i => { pickO(i); dyes(); }); dyes(); }
    if (open === 'st') stUI(p); if (open === 'mk') mkUI(p); if (open === 'chess') chessUI(p);
    if (open === 'room') { seg(p, 'Bạn đang ở', [[1, 'Phòng ngủ'], [2, 'Phòng giải trí']], () => zone, v => { out(); setZone(v); }); el('button', el('div', p, { className: 'acts' }), { className: 'big alt', textContent: 'Đánh cờ vua' }).onclick = chessGo; tvUI(p); seg(p, 'Thời gian', Object.entries(TIMES).map(([k, v]) => [k, v.n]), () => S.time, v => { S.time = v; drawView(clk); clock(); save(); }); seg(p, 'Ngoài cửa sổ', [[false, 'Trời quang'], [true, 'Mưa']], () => S.rain, v => { S.rain = v; drawView(clk); clock(); if (v) audio(); wet(); save(); }); lights(p); sws(p, 'Màu tường', ['', '#f2a7a0', '#e9a3b5', '#f3d08a', '#a9c08f', '#8fc7bb', '#9fcfe0', '#3f6f86', '#f3e6dc'], () => S.wall, c => { S.wall = c; paint(); save(); }); el('h3', p, { textContent: 'Tư thế' }); const g = el('div', p, { className: 'seg' }); EM.forEach(([k, n]) => el('button', g, { textContent: n }).onclick = () => do_(k)); }
    if (open === 'net') netUI(p);
    if (open === 'rest') {
      if (!S.mz.sex) S.mz.sex = other2(); const go = el('div', p, { className: 'acts' }); el('button', go, { className: 'big', textContent: 'Nằm xuống giường' }).onclick = lie; el('button', go, { className: 'big', textContent: 'Đi ngủ' }).onclick = sleep;
      seg(p, 'Tiếng ngáy khi ngủ', [[true, 'Khò khò'], [false, 'Ngủ êm']], () => S.snore, setSnore);
      if (NET.on && others.size) seg(p, 'Với ai', [...others].map(([id, o]) => [id, o.name]), () => mzTo(), v => { mzWho = v; }); else seg(p, 'Người kia là', [['f', 'Nữ'], ['m', 'Nam']], () => S.mz.sex, v => { S.mz.sex = v; save(); });
      el('h3', p, { textContent: 'Ôm và hôn' }); const g3 = el('div', p, { className: 'acts' }); for (const k of ['om', 'ma', 'hon']) el('button', g3, { className: 'big', textContent: DUO[k][0] }).onclick = () => pairUp(k);
      seg(p, 'Massage: ai làm?', [['get', 'Mình được massage'], ['give', 'Mình massage']], () => S.mz.role, v => { S.mz.role = v; save(); }); seg(p, 'Kiểu massage', STY, () => S.mz.style, v => { S.mz.style = v; save(); });
      const g2 = el('div', p, { className: 'acts' }); el('button', g2, { className: 'big', textContent: 'Bắt đầu massage' }).onclick = () => massage();
      lights(p);
    }
    if (open === 'me') { if (S.sex === 'f') el('button', el('div', p, { className: 'acts' }), { className: 'big', textContent: 'Ngồi bàn makeup' }).onclick = makeup; body(p); el('h3', p, { textContent: 'Phụ kiện' }); accUI(p); }
  }
  $('px').onclick = () => { const o = open; panel(null); ($('t-' + o) || $('bNet')).focus(); };
  const pick = a => a[Math.floor(Math.random() * a.length)], other = (a, c) => pick(a.filter(x => x.id !== c)).id;
  $('pr').onclick = () => { if (open === 'st') { const x = S.sex, q = S.st[x]; for (const [k] of SLOTS) { q[k] = pick(STR[x][k])[0]; if (Math.random() < .5) q.c[k] = pick(DYES); else delete q.c[k]; } S.outfit = 'street'; dress(); do_('spin'); } if (open === 'bed') { S.bed = other(BEDS, S.bed); S.wall = S.blanket = ''; setBed(); } if (open === 'sleep' || open === 'cos') { const id = other(forSex(open === 'cos' ? COS : SLEEP, S.sex), S.outfit); S.dye[(S.sex === 'm' ? 'm:' : '') + id] = pick(DYES); pickO(id); } if (open === 'acc') { const t = {}; forSex(ACCS, S.sex).forEach(a => { if (Math.random() < .5) t[a.slot] = a.id; }); S.acc = Object.values(t); dress(); } if (open === 'room') { S.time = pick(Object.keys(TIMES)); S.rain = Math.random() < .4; S.wall = pick(['#f2a7a0', '#e9a3b5', '#f3d08a', '#a9c08f', '#8fc7bb', '#9fcfe0']); paint(); drawView(clk); clock(); if (S.rain) audio(); wet(); } save(); fillPanel(); };
  $('bMus').onclick = toggleMusic; $('bCat').onclick = callCat; $('bHide').onclick = hide; $('bHelp').onclick = () => say(matchMedia('(pointer:coarse)').matches ? 'Kéo cần tròn để đi, vuốt trên phòng để xoay, chụm hai ngón để phóng. Lại gần đồ vật sẽ hiện nút.' : 'WASD hoặc phím mũi tên để đi, Shift để chạy, kéo chuột để xoay, lăn để phóng. E, F, R để dùng đồ vật, 1 đến 4 để tạo dáng, C gọi mèo, H ẩn giao diện.', 9000);

  // Chơi chung
  const others = new Map(), WK = ['bed', 'wall', 'blanket', 'time', 'rain', 'lamp', 'lampC', 'lampB', 'night', 'nightC', 'nightB', 'tv', 'ch']; let partner = '', mzWho = '', asking = null, lastW = '', lastP = '', lastS = '', stT = 0, stA = 0, emN = 0, emWas = null, applying = false, unread = 0;
  const nameNow = () => S.name || 'Người ngủ nướng', profile = () => { const o = ALL.find(q => q.id === S.outfit); return { name: nameNow(), sex: S.sex, skin: S.skin, hair: S.hair, hairC: S.hairC, outfit: S.outfit, acc: S.acc, dye: o && S.dye[dyeKey(o, S.sex)] || '', st: S.outfit === 'street' ? S.st[S.sex] : null, mk: S.sex === 'f' ? S.mk : null }; };
  const worldNow = () => Object.fromEntries(WK.map(k => [k, S[k]]));
  function okP(d) { if (!d || typeof d !== 'object' || (d.sex !== 'f' && d.sex !== 'm')) return null; const x = d.sex, o = forSex(ALL, x).find(q => q.id === d.outfit); if (!o) return null; const n = typeof d.name === 'string' ? d.name.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 16) : ''; return { name: n || 'Người ngủ nướng', sex: x, skin: SKINS[d.skin] ? +d.skin : 1, hair: HAIRS[x].some(h => h[0] === d.hair) ? d.hair : HAIRS[x][0][0], hairC: HAIRC[d.hairC] ? +d.hairC : 0, outfit: o.id, acc: Array.isArray(d.acc) ? forSex(ACCS, x).map(a => a.id).filter(a => d.acc.includes(a)) : [], dye: okC(d.dye) ? { [dyeKey(o, x)]: d.dye } : {}, st: { [x]: okSt(d.st, x) }, mk: okMk(d.mk) }; }
  const num = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : null, STM = ['walk', 'sit', 'sleep', 'lie', 'recv', 'giver', 'lov', 'lov2', ...Object.keys(DUO).flatMap(k => [k, k + '2'])], okSty = v => STY.some(q => q[0] === v) || Object.hasOwn(DUO, v);
  function okMsg(m) {
    if (m.t === 's') { const q = m.s; if (!q || typeof q !== 'object' || !STM.includes(q.m)) return null; const x = num(q.x, -4, 4), y = num(q.y, -1, 2), z = num(q.z, -3.5, 3.5), r = num(q.r, -99, 99), v = num(q.v, 0, 1); if ([x, y, z, r, v].includes(null)) return null; return { t: 's', s: { m: q.m, x, y, z, r, v, run: !!q.run, em: EM.some(e => e[0] === q.em) ? q.em : null, en: num(q.en, 0, 1e9) || 0, st: okSty(q.st) ? q.st : 'vai', sn: !!q.sn, zn: q.zn === 2 ? 2 : 1 } }; }
    if (m.t === 'yt') return m.id === '' || typeof m.id === 'string' && /^[\w-]{11}$/.test(m.id) ? { t: 'yt', id: m.id, at: num(m.at, 0, 86400) || 0 } : null;
    if (m.t === 'ci' && ['sit', 'leave', 'opp', 'mv', 'new', 'resign', 'draw', 'undo'].includes(m.a)) return { t: 'ci', a: m.a, side: m.side === 'b' ? 'b' : 'w', m: typeof m.m === 'string' ? m.m.slice(0, 5) : '', v: ['', 'hot', 'ai0', 'ai1', 'ai2'].includes(m.v) ? m.v : '' }; if (m.t === 'cs') return m.g && typeof m.g === 'object' ? { t: 'cs', g: m.g } : null;
    if (m.t === 'p') { const p = okP(m.p); return p && { t: 'p', p: wireP(p) }; }
    if (m.t === 'c') { const c = typeof m.m === 'string' ? m.m.replace(/\s+/g, ' ').trim().slice(0, 140) : ''; return c && { t: 'c', m: c }; }
    if (m.t === 'w') { const w = okW(m.w); return w && { t: 'w', w }; }
    if (m.t === 'mz' && ['ask', 'yes', 'no', 'end', 'swap', 'sty'].includes(m.a) && typeof m.to === 'string') return { t: 'mz', to: m.to, a: m.a, role: m.role === 'give' ? 'give' : 'get', style: okSty(m.style) ? m.style : 'vai' };
    return null;
  }
  function okW(d) { if (!d || typeof d !== 'object') return null; const w = {}; if (BEDS.some(b => b.id === d.bed)) w.bed = d.bed; if (Object.hasOwn(TIMES, d.time)) w.time = d.time; for (const k of ['wall', 'blanket']) if (d[k] === '' || okC(d[k])) w[k] = d[k]; for (const k of ['lampC', 'nightC']) if (okC(d[k])) w[k] = d[k]; for (const k of ['rain', 'lamp', 'night', 'tv']) if (typeof d[k] === 'boolean') w[k] = d[k]; for (const k of ['lampB', 'nightB']) { const v = num(d[k], 5, 100); if (v !== null) w[k] = v; } if (Number.isInteger(d.ch) && CHANNELS[d.ch]) w.ch = d.ch; return w; }
  function applyWorld(d) { const w = okW(d); if (!w) return; const old = worldNow(); Object.assign(S, w); lastW = JSON.stringify(worldNow()); if (old.ch !== S.ch) { dropVid(); osd = clk + 2.5; } if (old.bed !== S.bed) { setBed(); place(); } else if (old.blanket !== S.blanket) setBlanket(); paint(); drawView(clk); clock(); if (S.rain) audio(); wet(); vplay(); applying = true; save(); applying = false; if ((open === 'room' || open === 'rest') && document.activeElement?.type !== 'range') { const y = $('pbody').scrollTop; fillPanel(); $('pbody').scrollTop = y; } }
  const busyAt = (x, z, r = .3) => [...others.values()].some(o => o.s && o.s.zn === zone && o.s.m !== 'walk' && Math.hypot(o.s.x - x, o.s.z - z) < r);
  const inBed = () => [...others.values()].filter(o => o.s && (o.s.m === 'sleep' || o.s.m === 'lie' || o.s.m[0] === 'z')), sleepers = () => { const l = inBed().filter(o => o.s.m !== 'lie').map(o => o.s.x); if (inBed().some(o => o.s.m[0] === 'z')) l.hi = true; if (mode === 'sleep') l.push(bx); if (mode === 'duo' && duo.z) { l.push(duo.side * duo.D / 2); if (mate) l.push(-duo.side * duo.D / 2); l.hi = true; } return l; };
  function takeBed() { if (zone !== 1) { out(); setZone(1); } if (mode === 'sleep' || mode === 'lie') return true; if (mode === 'duo' && duo.z) { bx = NET.on && others.size ? duo.side * .38 : 0; return true; } const l = inBed(); if (!NET.on || !others.size) { bx = 0; return true; } if (l.length > 1) { say('Giường đủ hai người rồi.', 2200); return false; } bx = l.length && l[0].s.x < 0 ? .38 : -.38; return true; }

  // Massage giữa hai người thật: phải có người kia đồng ý
  const mzTo = () => others.has(mzWho) ? mzWho : others.keys().next().value || '';
  function tellMz(a) { if (partner) NET.send({ t: 'mz', to: partner, a, role: S.mz.role, style: S.mz.style }); }
  function endMz(quiet) { if (partner) { if (!quiet) tellMz('end'); partner = ''; } clearMate(); }
  function askMz() { if (busyAt(MS.x, MS.z, .6)) return say('Góc massage đang có người.', 2200); if (mode === 'massage') return; ask(mzTo(), S.mz.role, S.mz.style); }
  function ask(to, role, style) { const o = others.get(to); if (!o) return; if (asking && clk - asking.t < 8) return say('Đợi người kia trả lời đã nhé.', 2200); asking = { to, t: clk, role, style }; NET.send({ t: 'mz', to, a: 'ask', role, style }); panel(null); say(`Đã hỏi ${o.name}. Đợi đồng ý nhé.`, 5000); }
  function startMz(id, role, style) { if (DUO[style]) return startDuo(id, style, role === 'give'); panel(null); if (mode === 'sleep') wake(); else out(); setZone(1); clearMate(); partner = id; S.mz.role = role; S.mz.style = style; hush(); mode = 'massage'; emote = null; place(); ease = 1; mT = clk + 2.5; mN = 0; audio(); save(); }
  let askT = 0; const askEnd = () => { clearTimeout(askT); $('ask').hidden = true; };
  function onMz(id, m) {
    const o = others.get(id); if (!o) return;
    if (m.a === 'ask') { if (mode === 'massage' || mode === 'duo' && partner !== id || !$('ask').hidden) return NET.send({ t: 'mz', to: id, a: 'no' }); const du = DUO[m.style], sty = du ? '' : STY.find(q => q[0] === m.style)[1].toLowerCase(); $('askm').textContent = du ? `${o.name} ${du[1]}.` : m.role === 'give' ? `${o.name} muốn massage cho bạn (${sty}).` : `${o.name} nhờ bạn massage (${sty}).`; $('ask').hidden = false; const no = () => { askEnd(); NET.send({ t: 'mz', to: id, a: 'no' }); }; clearTimeout(askT); askT = setTimeout(no, 25000); $('askn').onclick = no; $('asky').onclick = () => { askEnd(); if (!others.has(id)) return; if (!du && busyAt(MS.x, MS.z, .6)) { NET.send({ t: 'mz', to: id, a: 'no' }); return say('Góc massage đang có người.', 2200); } NET.send({ t: 'mz', to: id, a: 'yes', style: m.style }); startMz(id, m.role === 'give' ? 'get' : 'give', m.style); }; return; }
    if (m.a === 'yes' && asking?.to === id && clk - asking.t < 40) { const q = asking; asking = null; return startMz(id, q.role, q.style); } if (m.a === 'yes') return NET.send({ t: 'mz', to: id, a: 'end' });
    if (m.a === 'no' && asking?.to === id) { asking = null; return say(`${o.name} chưa muốn lúc này.`, 3000); }
    if (partner !== id) return; if (m.a === 'end') { partner = ''; rise(); } if (mode !== 'massage') return; if (m.a === 'swap') { S.mz.role = m.role === 'get' ? 'give' : 'get'; place(); ease = 1; } if (m.a === 'sty' && !DUO[m.style]) S.mz.style = m.style;
  }

  // Người chơi khác
  function look(o) { if (o.J) kill(o.J.root); o.J = buildPerson(o.p); scene.add(o.J.root); if (o.s) o.snap = true; o.name = o.p.name; o.tag.firstChild.textContent = o.name; }
  function joinO(id, p, st, quiet) { if (others.has(id)) leftO(id, true); const tag = document.createElement('div'); tag.className = 'ptag'; tag.append(document.createElement('b'), document.createElement('span')); $('hud').append(tag); const o = { p, tag, s: null, c: { moving: 0, face: 0 }, y: 0 }; others.set(id, o); look(o); if (st) stateO(o, st); if (!quiet) logc('', `${o.name} đã vào phòng`); netBar(); stA = 9; }
  function leftO(id, quiet) { const o = others.get(id); if (!o) return; kill(o.J.root); o.tag.remove(); others.delete(id); chessGone(id); if (asking?.to === id) asking = null; if (partner === id) { partner = ''; rise(); } if (!quiet) logc('', `${o.name} đã rời phòng`); setBlanket(); netBar(); }
  function stateO(o, q) { const was = o.s; o.s = q; if (!was || was.m !== q.m) { o.snap = !(was && (DUO[q.m.replace('2', '')] || DUO[was.m.replace('2', '')])); o.c.t0 = clk; } if (!was || was.en !== q.en) { o.c.emote = q.em; o.c.emoteT = clk; } if (!q.em) o.c.emote = null; const un = v => !!v && (v.m === 'sleep' || v.m[0] === 'z'); if (un(was) !== un(q) || un(q) && (was.x !== q.x || was.m !== q.m)) setBlanket(); }
  function bubble(tag, m) { const b = tag.lastChild; b.textContent = m; clearTimeout(b.tm); b.tm = setTimeout(() => b.textContent = '', 7000); }
  function onNet(id, m) {
    if (m.t === 'w') return applyWorld(m.w); if (m.t === 'yt') { setYt(m.id, m.at); if (m.id && others.get(id)) say(others.get(id).name + ' vừa mở YouTube trên TV.', 3000); return; } if (m.t === 'ci') { if (NET.host) chessDo(id, m); return; } if (m.t === 'cs') { if (id === 'h') takeG(m.g); return; } const o = others.get(id); if (!o) return;
    if (m.t === 's') stateO(o, m.s); if (m.t === 'p') { const p = okP(m.p); if (p) { o.p = p; look(o); netBar(); } } if (m.t === 'c') { logc(o.name, m.m); bubble(o.tag, m.m); } if (m.t === 'mz') onMz(id, m);
  }
  const wireP = p => ({ ...p, dye: Object.values(p.dye)[0] || '', st: p.st[p.sex] });
  const NET = makeNet({ okP, wire: wireP, yt: y => { if (y === undefined) return YT.snap(); const q = okMsg({ ...y, t: 'yt' }); if (q) setYt(q.id, q.at); }, game: g => g === undefined ? G : takeG(g), ok: okMsg, on: onNet, profile, world: w => w === undefined ? worldNow() : (mine = worldNow(), applyWorld(w)), all: () => [{ id: 'h', p: profile(), s: stNow() }, ...[...others].map(([id, o]) => ({ id, p: wireP(o.p), s: o.s }))], join: (id, p, st) => joinO(id, p, st, !!st), left: leftO, end: k => { backHome(); say(k === 'kick' ? 'Chủ phòng đã mời bạn ra. Bạn đang ở phòng riêng.' : 'Phòng đã đóng vì chủ phòng thoát hoặc mất mạng. Bạn đang ở phòng riêng.', 7000); }, err: () => {} });
  function stNow() { const q = me.root.position; return { m: myAs(), x: +q.x.toFixed(3), y: +q.y.toFixed(3), z: +q.z.toFixed(3), r: +(mode === 'walk' || mode === 'duo' && !duo.z ? face : me.root.rotation.y).toFixed(3), v: +moving.toFixed(1), run: !!keys.run, em: emote, en: emN, st: S.mz.style, sn: S.snore, zn: zone }; }
  onSave = () => { if (!NET.on || applying) return; const w = JSON.stringify(worldNow()); if (w !== lastW) { lastW = w; NET.send({ t: 'w', w: worldNow() }); } const p = JSON.stringify(profile()); if (p !== lastP) { lastP = p; NET.send({ t: 'p', p: profile() }); } };
  function netStep(dt) {
    if (emote !== emWas) { emWas = emote; if (emote) emN++; } R.poufs.forEach((g, i) => g.visible = mode === 'sit' && seat.x === POUF[i][0] || busyAt(...POUF[i], .1)); if (!NET.on) return;
    stT += dt; stA += dt; if (stT > .09) { stT = 0; const q = stNow(), k = JSON.stringify(q); if (k !== lastS || stA > 1.5) { lastS = k; stA = 0; NET.send({ t: 's', s: q }); } }
    for (const o of others.values()) {
      const q = o.s, g = o.J.root; g.visible = !!q && q.zn === zone; if (!g.visible) { if (q) { g.position.set(q.x, q.y, q.z); o.c.face = q.r; o.snap = true; } o.tag.hidden = true; continue; } const c = o.c, bedM = q.m === 'sleep' || q.m === 'lie' || q.m[0] === 'z', k = o.snap ? 1 : 1 - Math.exp(-dt * 11); g.position.x += (q.x - g.position.x) * k; g.position.y += (q.y - g.position.y) * k; g.position.z += (q.z - g.position.z) * k; if (bedM) g.position.y = bed.h + (q.m[0] === 'z' ? .2 : .14); c.face += wrap(q.r - c.face) * k; g.rotation.set(bedM ? -Math.PI / 2 : 0, q.m[0] === 'z' ? q.r : bedM ? 0 : c.face, 0); c.moving += (q.v - c.moving) * Math.min(1, dt * 10); c.run = q.run; c.style = q.st; const e0 = ease; if (o.snap) ease = 1; pose(clk, dt, o.J, q.m, c); ease = e0; o.snap = false;
      if (q.m === 'sleep' && q.sn && clk > (o.zz || 0)) { o.zz = clk + 3.9 + Math.random() * .4; fx('khò', { x: q.x + .1, z: BZ - .7 }, bed.h + .5); snore(o.p.sex, .55); }
      const [x, y] = toScreen(g.position.x, bedM ? bed.h + .75 : (q.m === 'sit' || q.m === 'recv' || q.m.startsWith('lov') ? 1.74 : 2.14), bedM ? BZ - .7 : g.position.z); o.tag.hidden = pv.z > 1 || watching() || x < -60 || x > innerWidth + 60; o.tag.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    }
    const n = $('mybub'); if (n.lastChild.textContent) { const q = me.root.position, [x, y] = toScreen(q.x, mode === 'walk' ? 2.26 : bed.h + 1.25, mode === 'sleep' || mode === 'lie' || mode === 'duo' && duo.z ? BZ - .7 : q.z); n.hidden = false; n.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } else n.hidden = true;
  }
  function backHome() { if (mode === 'sit' && 'cwcb'.includes(seat.k)) stand(); G = newG(); drawG(); YT.set('', 0); if (mine) { const m = mine; mine = null; applyWorld(m); } others.forEach((o, id) => leftO(id, true)); askEnd(); asking = null; if (partner) { partner = ''; rise(); } netBar(); if (open === 'net') fillPanel(); }

  // Chat
  function logc(who, m) { const l = $('clog'), d = document.createElement('p'); if (who) { const b = document.createElement('b'); b.textContent = who; d.append(b, ' ' + m); } else { d.className = 'sys'; d.textContent = m; } l.append(d); while (l.children.length > 60) l.firstChild.remove(); l.scrollTop = 1e6; if ($('chat').hidden && who) { unread++; $('bChat').dataset.n = Math.min(9, unread); } }
  function chatOpen(v) { $('chat').hidden = !v; $('bChat').setAttribute('aria-expanded', v); if (v) { unread = 0; delete $('bChat').dataset.n; $('clog').scrollTop = 1e6; $('cin').focus(); } else cv.focus({ preventScroll: true }); }
  $('bChat').onclick = () => chatOpen($('chat').hidden); $('cx').onclick = () => chatOpen(false); $('cin').addEventListener('keydown', e => { if (e.key === 'Escape') chatOpen(false); });
  $('cform').onsubmit = e => { e.preventDefault(); const m = $('cin').value.replace(/\s+/g, ' ').trim().slice(0, 140); if (!m) return; $('cin').value = ''; NET.send({ t: 'c', m }); logc(nameNow(), m); bubble($('mybub'), m); };
  function netBar() { const on = NET.on; clock(); $('bChat').hidden = !on; $('bNet').setAttribute('aria-pressed', on); if (on) $('bNet').dataset.n = others.size + 1; else { delete $('bNet').dataset.n; $('chat').hidden = true; } if (open === 'net') fillPanel(); if (open === 'rest') fillPanel(); }

  // Tạo phòng, vào phòng
  const canNet = !!window.RTCPeerConnection && /(github\.io|localhost|127\.0\.0\.1)$/.test(location.hostname), HOME = 'https://namlewriter.github.io/14buoc/', link = () => location.origin + location.pathname + '?phong=' + NET.code;
  const why = e => ({ 'peer-unavailable': 'Không tìm thấy phòng này. Chủ phòng cần đang mở game, và mã phải đúng.', full: `Phòng đã đủ ${NET_MAX} người.`, timeout: 'Không nối được. Thử lại, hoặc đổi sang mạng khác (Wi-Fi nhà thường ổn hơn mạng công ty).', lib: 'Chưa tải được phần chơi chung. Kiểm tra mạng rồi thử lại.' })[e?.type || e?.message] || 'Máy chủ ghép phòng đang trục trặc hoặc mạng chặn kết nối. Thử lại sau ít phút nhé.';
  async function hostRoom() { if (NET.busy) return; say('Đang tạo phòng…', 0); lastW = JSON.stringify(worldNow()); lastP = JSON.stringify(profile()); try { await NET.create(); drawG(); $('clog').textContent = ''; logc('', 'Phòng đã mở. Gửi link mời cho bạn bè nhé.'); say('Phòng đã mở. Gửi link mời cho bạn bè nhé.', 3500); netBar(); panel('net'); } catch (e) { say(why(e), 7000); netBar(); } }
  async function joinRoom(code) { if (NET.busy) return; code = netCode(code); if (code.length !== 6) return say('Mã phòng gồm 6 ký tự.', 3000); if (NET.on) leaveRoom(true); if (mode === 'sleep') wake(); else out(); say('Đang vào phòng ' + code + '…', 0); lastP = JSON.stringify(profile()); try { await NET.join(code); $('clog').textContent = ''; logc('', 'Bạn đã vào phòng ' + code); pos.set(-.7 + Math.random() * 1.4, 0, 1.5 + Math.random() * 1.1); place(); say(`Đã vào phòng. Đang có ${others.size + 1} người.`, 3500); panel(null); netBar(); } catch (e) { backHome(); say(why(e), 8000); } }
  function leaveRoom(quiet) { NET.stop(); backHome(); if (!quiet) say('Bạn đã về phòng riêng.', 2600); }
  function netUI(p) {
    if (!canNet) { el('p', p, { textContent: 'Chơi chung chỉ chạy ở bản trên web. Mở link này để rủ bạn bè:' }); el('a', p, { href: HOME, target: '_blank', rel: 'noopener', textContent: HOME }); return; }
    if (NET.on) {
      el('p', p, { textContent: NET.host ? 'Gửi link này cho bạn bè. Họ bấm vào là gặp bạn.' : 'Bạn đang ở phòng của ' + (others.get('h')?.name || 'bạn bè') + '.' }); el('div', p, { className: 'code', textContent: NET.code });
      const u = el('input', p, { className: 'lnk', id: 'lnk', readOnly: true, value: link() }); u.setAttribute('aria-label', 'Link mời'); u.onclick = () => u.select(); const a = el('div', p, { className: 'acts' }), b = el('button', a, { className: 'big', textContent: 'Copy link mời' }); b.onclick = async () => { try { await navigator.clipboard.writeText(link()); b.textContent = 'Đã copy'; } catch { u.select(); b.textContent = 'Bấm giữ link để copy'; } setTimeout(() => b.textContent = 'Copy link mời', 2200); };
      el('h3', p, { textContent: `Trong phòng (${others.size + 1}/${NET_MAX})` }); const ul = el('ul', p, { className: 'ppl' }); el('li', ul, { textContent: nameNow() + ' (bạn)' + (NET.host ? ', chủ phòng' : '') }); others.forEach((o, id) => { const li = el('li', ul); el('span', li, { textContent: o.name + (id === 'h' ? ', chủ phòng' : '') }); if (NET.host) { const k = el('button', li, { textContent: 'Mời ra' }); k.setAttribute('aria-label', 'Mời ' + o.name + ' ra khỏi phòng'); k.onclick = () => NET.kick(id); } });
      el('p', p, { textContent: NET.host ? 'Giữ game mở nhé: bạn thoát là phòng đóng. Đồ đạc và đèn là của chung, ai đổi thì cả phòng đổi theo.' : 'Đồ đạc và đèn là của chung, ai đổi thì cả phòng đổi theo. Phòng riêng của bạn vẫn còn nguyên.' }); el('div', p, { className: 'seg' }).append(Object.assign(document.createElement('button'), { textContent: NET.host ? 'Đóng phòng' : 'Rời phòng', onclick: () => leaveRoom() }));
    } else {
      el('p', p, { textContent: `Rủ bạn bè vào chung phòng, tối đa ${NET_MAX} người: thấy nhau, chat, xem TV, massage cho nhau.` }); el('div', p, { className: 'acts' }).append(Object.assign(document.createElement('button'), { className: 'big', textContent: 'Tạo phòng mời bạn', onclick: hostRoom })); el('h3', p, { textContent: 'Hoặc nhập mã phòng' }); const f = el('form', p, { className: 'jn' }), i = el('input', f, { id: 'jcode', maxLength: 6, autocomplete: 'off', placeholder: 'Mã 6 ký tự' }); i.setAttribute('aria-label', 'Mã phòng'); el('button', f, { className: 'big', textContent: 'Vào' }); f.onsubmit = e => { e.preventDefault(); joinRoom(i.value); }; el('p', p, { textContent: 'Người trong phòng nối thẳng với nhau nên có thể biết địa chỉ mạng (IP) của nhau. Chỉ chơi với người bạn quen.' });
    }
  }
  $('bNet').onclick = () => panel(open === 'net' ? null : 'net');

  // YouTube: cả phòng cùng một video, mỗi người tự điều khiển khung phát của mình
  const YT = makeYT({ vol: () => S.tvS, err: c => say(c === 100 ? 'Video này đã bị xóa hoặc để riêng tư.' : c === 101 || c === 150 ? 'Chủ video không cho phát ở trang khác. Bạn thử video khác nhé.' : 'YouTube không phát được video này. Bạn thử link khác nhé.', 6000) }); let lastYt = 0;
  function setYt(id, at, mine2) { lastYt = 0; YT.set(id, at); if (id) { dropVid(); S.tv = true; } if (mine2) NET.send({ t: 'yt', id, at: Math.floor(at || 0) }); if (open === 'room' && document.activeElement?.id !== 'yturl') fillPanel(); }
  const TVS = { tv: [() => TVP.x, () => TVP.y + .006, 1.24, .6975], tv2: [() => TV2.x, () => TV2.y, TV2.w, TV2.w * 9 / 16] };
  function ytStep() {
    if (!YT.on) return; if (YT.frame && YT.playing) lastYt = YT.pos(); const k = watching() && S.tv && !open && !hidden ? seat.k : ''; if (!k) return YT.place(null); const [fx0, fy, w, h] = TVS[k], x = fx0(), y = fy(), a = toScreen(x - w / 2, y + h / 2, -RZ + .09), b = toScreen(x + w / 2, y - h / 2, -RZ + .09); YT.place({ x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] });
  }
  // TV
  let vid = null, vurl = '', tvT = 0, tvK = '', tvN = 0, osd = 0;
  function watchTV() { sit(zone === 2 ? 'tv2' : 'tv'); if (!watching()) return; if (!S.tv) tvOn(true); audio(); osd = clk + 2.5; vplay(); }
  function vplay() { if (vid) { vid.volume = S.tvS / 100; vid.muted = !S.tvS; if (S.tv) vid.play().catch(() => {}); else vid.pause(); } }
  function tvOn(v) { S.tv = v; osd = clk + 2.5; vplay(); save(); }
  function dropVid() { if (vid) { vid.onerror = vid.onloadeddata = null; vid.pause(); vid.removeAttribute('src'); vid.load(); URL.revokeObjectURL(vurl); vid = null; } }
  function channel(d, i) { if (YT.on) setYt('', 0, true); dropVid(); S.ch = i ?? (S.ch + d + CHANNELS.length) % CHANNELS.length; S.tv = true; osd = clk + 2.5; if (ac && S.tvS) note(880, ac.currentTime, .08, .05); save(); if (open === 'room') fillPanel(); }
  function openVid(f) { if (!f) return; if (YT.on) setYt('', 0, true); dropVid(); const v = vid = document.createElement('video'); v.loop = v.playsInline = true; vurl = v.src = URL.createObjectURL(f); S.tv = true; audio(); v.onerror = () => { dropVid(); say('Trình duyệt không mở được video này. Bạn thử file .mp4 nhé.'); if (open === 'room') fillPanel(); }; v.onloadeddata = () => { say('Đang phát video của bạn trên TV.', 2600); }; vplay(); if (open === 'room') fillPanel(); }
  function tvStep(dt) {
    const k = S.tv ? 1 : 0; R.tvM.color.setScalar(S.tv ? (mode === 'sleep' ? .5 : .95) : 0); R.tvLed.color.set(S.tv ? '#36c9a0' : '#e4572e'); const c = CHANNELS[S.ch]; R.tvL.color.set(vid ? '#b8c8dc' : c.c); R.tvL.intensity += (k * (mode === 'sleep' ? .25 : .6) * (S.ch === 2 && !vid ? .85 + Math.sin(clk * 9) * .1 + Math.sin(clk * 23) * .06 : 1) - R.tvL.intensity) * Math.min(1, dt * 8);
    if (!S.tv || (tvT += dt) < (vid ? .033 : .07)) return; tvT = 0; const g = R.tvC.getContext('2d'); g.textAlign = 'left';
    if (YT.on) { g.fillStyle = '#17121a'; g.fillRect(0, 0, TVW, TVH); g.fillStyle = '#e4302b'; g.beginPath(); g.moveTo(276, 98); g.lineTo(276, 188); g.lineTo(364, 143); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 34px "Be Vietnam Pro",sans-serif'; g.fillText('Đang mở YouTube', TVW / 2, 250); g.font = '500 23px "Be Vietnam Pro",sans-serif'; g.fillText('Ngồi xuống xem TV để phát', TVW / 2, 290); g.textAlign = 'left'; } else if (vid) { g.fillStyle = '#000'; g.fillRect(0, 0, TVW, TVH); const w = vid.videoWidth, h = vid.videoHeight; if (w && vid.readyState > 1) { const q = Math.min(TVW / w, TVH / h); g.drawImage(vid, (TVW - w * q) / 2, (TVH - h * q) / 2, w * q, h * q); } } else c.draw(g, clk);
    if (clk < osd && !YT.on) { g.textAlign = 'left'; g.font = '600 20px "Be Vietnam Pro",sans-serif'; const s = vid ? 'Video của bạn' : `Kênh ${S.ch + 1}: ${c.n}`; g.fillStyle = 'rgba(20,10,16,.78)'; g.fillRect(14, 308, g.measureText(s).width + 28, 38); g.fillStyle = '#fff'; g.fillText(s, 28, 334); }
    R.tvT.needsUpdate = true;
    // tiếng nền của kênh, chỉ khi đang ngồi xem
    if (ac && watching() && S.tvS && !vid && !YT.on && clk > tvN) { const v = S.tvS / 100, n = ac.currentTime; if (S.ch === 2) { tvN = clk + .05 + Math.random() * .22; note(900 + Math.random() * 2400, n, .025, .05 * v, 'square'); } else if (S.ch === 1) { tvN = clk + .3 + Math.random() * .9; const f = 340 + Math.random() * 420; note(f, n, .12, .06 * v); note(f * 1.5, n + .06, .1, .04 * v); } else if (S.ch === 3) { const m = [0, 4, 7, 9, 7, 4, 2, 7], i = Math.floor(clk / .24); tvN = (i + 1) * .24; note(hz(m[i % 8] + (i % 16 > 7 ? 5 : 0)), n, .2, .05 * v, 'triangle'); } else if (S.ch === 4) { tvN = clk + 2.6; [0, 7, 12].forEach((q, i) => note(hz(q), n + i * .22, 1.1, .05 * v)); } else { tvN = clk + 1.4; note(hz([0, 5, 7, 3][Math.floor(clk / 1.4) % 4] - 5), n, 1.3, .04 * v, 'triangle'); note(hz(12), n + .7, .3, .02 * v); } }
  }
  function ytUI(p) {
    el('h3', p, { textContent: 'Xem YouTube' }); if (!canNet) { el('p', p, { textContent: 'YouTube chỉ chạy ở bản trên web:' }); el('a', p, { href: HOME, target: '_blank', rel: 'noopener', textContent: HOME }); return; }
    const f = el('form', p, { className: 'jn' }), i = el('input', f, { id: 'yturl', type: 'text', inputMode: 'url', autocomplete: 'off', placeholder: 'Dán link YouTube' }); i.setAttribute('aria-label', 'Link YouTube'); i.style.textTransform = 'none'; el('button', f, { className: 'big', textContent: 'Phát' }); f.onsubmit = e => { e.preventDefault(); const q = ytParse(i.value); if (!q) return say('Link này không phải video YouTube. Bạn copy link từ nút Chia sẻ nhé.', 4000); i.blur(); setYt(q.id, q.at, true); watchTV(); };
    if (YT.on) { const a = el('div', p, { className: 'acts' }); if (NET.on) el('button', a, { className: 'big', textContent: 'Cả phòng xem từ đoạn này' }).onclick = () => { setYt(YT.id, lastYt || YT.now(), true); watchTV(); say('Đã đưa cả phòng về cùng đoạn.', 2400); }; el('button', a, { className: 'big alt', textContent: 'Tắt YouTube' }).onclick = () => setYt('', 0, true); }
  }
  function tvUI(p) {
    ytUI(p);
    seg(p, 'TV', [[true, 'Bật'], [false, 'Tắt']], () => S.tv, tvOn); seg(p, 'Kênh', CHANNELS.map((c, i) => [i, c.n]), () => vid || YT.on ? -1 : S.ch, i => channel(0, i));
    const a = el('div', p, { className: 'acts' }); const lb = el('label', a, { className: 'big file', textContent: 'Mở video của bạn' }), f = el('input', lb, { type: 'file', accept: 'video/*', id: 'tvfile' }); f.onchange = () => openVid(f.files[0]); el('button', a, { className: 'big', textContent: 'Ngồi xem TV' }).onclick = watchTV;
    const rl = el('label', p, { className: 'rng' }); el('span', rl, { textContent: 'Tiếng TV' }); const ri = el('input', rl, { type: 'range', id: 'r-tv', min: 0, max: 100, step: 5, value: S.tvS }), o = el('output', rl, { textContent: S.tvS + '%' }); ri.oninput = () => { S.tvS = +ri.value; o.textContent = S.tvS + '%'; YT.vol(S.tvS); vplay(); save(); };
  }

  // Cờ vua: chủ phòng giữ ván cờ, người khác gửi ý định; chơi một mình thì mình là chủ phòng
  const newG = () => ({ w: '', b: '', mv: [], res: '', off: '', lv: 1 }); let G = newG(), gm = CHESS.play([]), sel = -1, promo = null, aiT = 0, aiId = 0, aiW = null, aiBusy = '', lastN = 0, lastSide = 'w';
  const myId = () => NET.on ? NET.id : 'h', other3 = s => s === 'w' ? 'b' : 'w', isAi = v => v.startsWith('ai'), turn = () => gm.s.t > 0 ? 'w' : 'b';
  function mySide() { const i = myId(); return G.w === i ? 'w' : G.b === i ? 'b' : ''; }
  const rules = (g, i, s) => g[s] === i || g[s] === 'hot' && g[other3(s)] === i, over = () => !!(gm.end || G.res);
  function takeG(g) { // nhận ván cờ từ chủ phòng, chỉ dùng khi mọi nước đi đều hợp lệ
    if (!g || typeof g !== 'object' || !Array.isArray(g.mv) || g.mv.length > 600 || !g.mv.every(u => typeof u === 'string' && /^[a-h][1-8][a-h][1-8][nbrq]?$/.test(u))) return; const ok = v => typeof v === 'string' && /^(h|g\d{1,4}|hot|ai[012]|)$/.test(v) ? v : ''; const c = CHESS.play(g.mv); if (!c) return;
    G = { w: ok(g.w), b: ok(g.b), mv: g.mv.slice(), res: /^([wb]:resign|draw)$/.test(g.res) ? g.res : '', off: g.off === 'w' || g.off === 'b' ? g.off : '', lv: 1 }; gm = c; drawG();
  }
  function tell(m) { const q = { t: 'ci', ...m }; if (NET.on && !NET.host) NET.send(q); else chessDo('h', okMsg(q)); }
  function chessDo(id, m) { // chỉ chạy ở chủ phòng
    const s = m.side, o = other3(s), human = v => v && v !== 'hot' && !isAi(v), hold = G.w === id || G.b === id;
    if (m.a === 'sit') { if (human(G[s]) && G[s] !== id) return; if (G[o] === id) G[o] = ''; if (G[s] === 'hot' || isAi(G[s])) return; G[s] = id; }
    else if (!hold) return;
    else if (m.a === 'leave') { for (const k of ['w', 'b']) if (G[k] === id) { G[k] = ''; if (!human(G[other3(k)])) G = newG(); } if (over() && !G.w !== !G.b) { G.mv = []; G.res = ''; } }
    else if (m.a === 'opp') { const k = G.w === id ? 'b' : 'w'; if (human(G[k])) return; G[k] = m.v; }
    else if (m.a === 'mv') { if (over() || !G.w || !G.b || !rules(G, id, turn())) return; if (!push(m.m)) return; }
    else if (m.a === 'new') { const k = G.w === id ? 'b' : 'w'; if (human(G[k]) && !over() && G.mv.length > 1) return; if (m.v === 'hot' && !human(G[k])) { } G.mv = []; G.res = ''; G.off = ''; if (m.m === 'swap') [G.w, G.b] = [G.b, G.w]; }
    else if (m.a === 'resign') { if (over() || !G.mv.length) return; G.res = (G[turn()] !== id && rules(G, id, 'w') && rules(G, id, 'b') ? turn() : G.w === id ? 'w' : 'b') + ':resign'; }
    else if (m.a === 'draw') { if (over()) return; const k = G.w === id ? 'w' : 'b'; if (!human(G[other3(k)])) return; if (G.off === other3(k)) { G.res = 'draw'; G.off = ''; } else G.off = k; }
    else if (m.a === 'undo') { const k = G.w === id ? 'w' : 'b', v = G[other3(k)]; if (human(v) || !v || !G.mv.length) return; if (isAi(v) && turn() !== k) { if (G.res || gm.end) G.mv.pop(); else return; } else { G.mv.pop(); if (isAi(v) && G.mv.length % 2 !== (k === 'w' ? 0 : 1)) G.mv.pop(); } G.res = ''; G.off = ''; }
    shareG();
  }
  function push(u) { const c = CHESS.play([...G.mv, u]); if (!c) return false; G.mv.push(u); gm = c; if (G.off) G.off = ''; return true; }
  function shareG() { gm = CHESS.play(G.mv); aiBusy = ''; if (NET.on && NET.host) NET.send({ t: 'cs', g: G }); drawG(); }
  function chessGone(id) { if ((!NET.on || NET.host) && (G.w === id || G.b === id)) { for (const k of ['w', 'b']) if (G[k] === id) { G[k] = ''; if (!G[other3(k)] || G[other3(k)] === 'hot' || isAi(G[other3(k)])) G = newG(); } shareG(); } }
  function whoIs(v) { return !v ? 'Trống' : v === 'hot' ? 'Người ngồi cạnh' : isAi(v) ? 'Máy ' + ['dễ', 'vừa', 'khó'][v[2]] : v === myId() ? nameNow() : others.get(v)?.name || 'Bạn bè'; }
  function chessGo() { const s = mySide() || (!G.w ? 'w' : !G.b ? 'b' : ''); if (!s) { if (zone !== 2) { out(); setZone(2, BOARD.x - .6, BOARD.z + 1.1); } return panel('chess'); } takeSide(s); }
  function takeSide(s) { const k = 'c' + s; if (mode === 'sit' && seat.k === k) return panel('chess'); tell({ a: 'sit', side: s }); sit(k); if (mode === 'sit' && seat.k === k) { seatT = clk + 3; panel('chess'); } }
  let seatT = 0;
  function drawG() {
    const n = G.mv.length, u = n ? G.mv[n - 1] : '', q = t => t.charCodeAt(0) - 97 + (t[1] - 1) * 8, l = []; R2.set.sync(gm.s.b); if (n !== lastN) { sel = -1; promo = null; if (n > lastN && ac && zone === 2) { note(gm.check ? 620 : 300, ac.currentTime, .09, .16, 'triangle'); note(180, ac.currentTime, .06, .12, 'square'); } lastN = n; }
    if (u) l.push([q(u), 'last'], [q(u.slice(2)), 'last']); if (gm.check) l.push([gm.s.b.indexOf(6 * gm.s.t), 'bad']); if (sel >= 0 && open === 'chess') { l.push([sel, 'sel']); const seen = new Set(); for (const m of gm.moves) if (CHESS.F(m) === sel && !seen.has(CHESS.T(m))) { seen.add(CHESS.T(m)); l.push([CHESS.T(m), gm.s.b[CHESS.T(m)] || CHESS.T(m) === gm.s.e && Math.abs(gm.s.b[sel]) === 1 ? 'cap' : 'dot']); } } R2.set.mark(l); if (open === 'chess') { const y = $('pbody').scrollTop; fillPanel(); $('pbody').scrollTop = y; }
  }
  const canMove = () => !over() && G.w && G.b && rules(G, myId(), turn());
  const ray = new T.Raycaster(), rv = new T.Vector2();
  function chessTap(x, y) { rv.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); cam.updateMatrixWorld(); ray.setFromCamera(rv, cam); chessSq(R2.set.pick(ray)); }
  function chessSq(q) {
    if (q < 0 || !canMove()) { if (q >= 0 && mySide() && !over()) say(!G.w || !G.b ? 'Chọn đối thủ ở bảng bên trước đã.' : 'Đợi bên kia đi đã nhé.', 1800); return; } const b = gm.s.b, t = gm.s.t; promo = null;
    if (sel >= 0) { const l = gm.moves.filter(m => CHESS.F(m) === sel && CHESS.T(m) === q); if (l.length > 1) { promo = l; return drawG(); } if (l.length) { sel = -1; return tell({ a: 'mv', m: CHESS.str(l[0]) }); } } sel = b[q] * t > 0 && q !== sel ? q : -1; drawG();
  }
  function chessStep(dt) {
    if (zone === 2) R2.set.step(dt); const s = mySide(); if (s && clk > seatT && !(mode === 'sit' && seat.k === 'c' + s)) { if (mode === 'sit' && 'cwcb'.includes(seat.k)) { seat = { ...SEATS['c' + s][0], k: 'c' + s }; face = seat.r; place(); ease = 1; } else { seatT = clk + 2; tell({ a: 'leave', side: s }); } } if (!s && mode === 'sit' && 'cwcb'.includes(seat.k) && clk > seatT) { say('Ghế này vừa có người ngồi rồi.', 2400); stand(); panel(null); }
    if ((!NET.on || NET.host) && G.w && G.b && !over() && isAi(G[turn()])) { const k = G.mv.join(); if (aiBusy !== k) { aiBusy = k; const id = ++aiId, lv = +G[turn()][2], t0 = performance.now(), done = m => { if (id !== aiId || aiBusy !== k || !m) return; setTimeout(() => { if (id === aiId && aiBusy === k && G.mv.join() === k && isAi(G[turn()] || '') && push(m)) shareG(); }, Math.max(0, 650 - (performance.now() - t0))); }; const slow = () => setTimeout(() => done(CHESS.think(G.mv, Math.min(lv, 1))), 60); try { if (!aiW) aiW = new Worker('chess.js'); aiW.onmessage = e => e.data.id === aiId && done(e.data.m); aiW.onerror = () => { aiW = null; slow(); }; aiW.postMessage({ id, list: G.mv, level: lv }); } catch { aiW = null; slow(); } } }
  }
  const ENDS = { stale: 'Hòa: hết nước đi.', thin: 'Hòa: không đủ quân để chiếu hết.', fifty: 'Hòa: 50 nước không ăn quân.', rep: 'Hòa: lặp lại thế cờ 3 lần.' }, SIDE = { w: 'Trắng', b: 'Đen' };
  function chessUI(p) {
    const me_ = mySide(), t = turn(), end = over(), opp = me_ && G[other3(me_)], person = opp && opp !== 'hot' && !isAi(opp), st = G.res === 'draw' ? 'Hòa: hai bên đồng ý.' : G.res ? `${SIDE[G.res[0]]} đầu hàng. ${SIDE[other3(G.res[0])]} thắng!` : gm.end === 'mate' ? `Chiếu hết. ${SIDE[other3(t)]} thắng!` : gm.end ? ENDS[gm.end] : !G.w || !G.b ? 'Đang chờ đủ hai bên.' : `${gm.check ? 'Chiếu! ' : ''}Lượt ${SIDE[t].toLowerCase()}${canMove() && opp !== 'hot' ? ', tới bạn' : isAi(G[t]) ? ', máy đang nghĩ' : ''}.`;
    const b = el('div', p, { className: 'task' }); el('b', b, { textContent: st }).setAttribute('role', 'status'); for (const s of ['b', 'w']) { const d = el('div', b, { className: 'plr' }); el('i', d).className = s; el('span', d, { textContent: `${SIDE[s]}: ${whoIs(G[s])}` }); const v = [0, 1, 3, 3, 5, 9, 0], pts = gm.s.b.reduce((a, x) => a + Math.sign(x) * v[Math.abs(x)], 0) * (s === 'w' ? 1 : -1); if (pts > 0) el('em', d, { textContent: '+' + pts }); if (!G[s] && !me_) el('button', d, { textContent: 'Ngồi bên này' }).onclick = () => takeSide(s); }
    const big = (d, n, f, alt) => { el('button', d, { className: 'big' + (alt ? ' alt' : ''), textContent: n }).onclick = f; };
    if (promo) { el('h3', p, { textContent: 'Phong cấp thành' }); const a = el('div', p, { className: 'acts' }); for (const m of promo) big(a, ['', '', 'Mã', 'Tượng', 'Xe', 'Hậu'][CHESS.P(m)], () => { promo = null; sel = -1; tell({ a: 'mv', m: CHESS.str(m) }); }); }
    if (G.off && me_ && G.off !== me_ && !end) { const a = el('div', p, { className: 'acts' }); el('p', p, { textContent: 'Đối thủ xin hòa.' }); big(a, 'Đồng ý hòa', () => tell({ a: 'draw' })); }
    if (me_ && !person && (!opp || !G.mv.length || end)) { seg(p, 'Đấu với', [['ai0', 'Máy dễ'], ['ai1', 'Máy vừa'], ['ai2', 'Máy khó'], ['hot', 'Hai người, chung máy này']], () => opp, v => tell({ a: 'opp', v })); if (!opp) { el('p', p, { textContent: NET.on ? 'Hoặc đợi bạn trong phòng ra ngồi ghế bên kia.' : 'Muốn đấu với bạn ở xa thì mở phòng rồi gửi link mời. Bạn ấy vào phòng giải trí và ngồi ghế bên kia.' }); if (!NET.on && canNet) big(el('div', p, { className: 'acts' }), 'Mời bạn bè', () => panel('net'), 1); } }
    const a = el('div', p, { className: 'acts' }); if (me_) { if (end) { big(a, 'Ván mới', () => tell({ a: 'new' })); big(a, 'Ván mới, đổi bên', () => tell({ a: 'new', m: 'swap' }), 1); } else if (G.mv.length || opp) { if (opp && !person) { if (G.mv.length) big(a, 'Đi lại', () => tell({ a: 'undo' }), 1); if (G.mv.length < 2 || opp === 'hot') big(a, 'Đổi bên', () => tell({ a: 'new', m: 'swap' }), 1); } if (person) big(a, G.off === me_ ? 'Đã xin hòa' : 'Xin hòa', () => tell({ a: 'draw' }), 1); if (G.mv.length) big(a, 'Đầu hàng', () => tell({ a: 'resign' })); } big(a, 'Đứng lên', () => { panel(null); stand(); }, 1); }
    if (G.mv.length) { el('h3', p, { textContent: 'Các nước đã đi' }); const o = el('p', p, { className: 'mvs' }); o.textContent = G.mv.reduce((q, u, i) => q + (i % 2 ? ' ' : `${i ? '   ' : ''}${i / 2 + 1}. `) + u.slice(0, 2) + '-' + u.slice(2), ''); } else el('p', p, { textContent: 'Bấm vào quân cờ trên bàn để thấy các ô đi được, rồi bấm ô muốn tới. Trắng đi trước.' });
  }

  // Mèo
  function catStep(dt, t) {
    const g = cat.g, p = g.position; cat.t -= dt; let go = null, sp = .55; if (cat.st === 'bed') { p.set(NEST.x, .1, NEST.z); g.rotation.y = -.7; } else p.y = 0;
    if (cat.st === 'idle' && cat.t < 0) { cat.st = 'walk'; cat.to = [T.MathUtils.lerp(-2.7, 1.1, Math.random()), T.MathUtils.lerp(cat.zn === 2 ? 1.8 : -.2, 2.9, Math.random())]; } if (cat.st === 'walk') go = cat.to; if (cat.st === 'nest') { go = [NEST.x, NEST.z]; sp = 1.1; } if (cat.st === 'come') { go = [pos.x, pos.z]; sp = 1.7; } if (cat.st === 'pet' && cat.t < 0) { cat.st = 'idle'; cat.t = 4; }
    let mv = 0; if (go) { const dx = go[0] - p.x, dz = go[1] - p.z, d = Math.hypot(dx, dz); if (d < (cat.st === 'come' ? .6 : .1)) { cat.st = cat.st === 'nest' ? 'bed' : 'idle'; cat.t = 3 + Math.random() * 6; } else { mv = 1; p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; if (cat.zn !== 2 && p.z < -.35 && Math.abs(p.x) < 1.6) p.z = -.35; g.rotation.y += wrap(Math.atan2(dx, dz) - g.rotation.y) * Math.min(1, dt * 7); } }
    const sl = cat.st === 'bed', si = cat.st === 'idle' || cat.st === 'pet', f = sp * 13; cat.b.rotation.x += ((si ? -.55 : 0) - cat.b.rotation.x) * .12; cat.b.position.y += ((sl ? .05 : si ? .19 : .2) - cat.b.position.y) * .12; cat.h.rotation.x = si ? .5 + (cat.st === 'pet' ? Math.sin(t * 9) * .12 : 0) : sl ? .35 : 0; cat.legs.forEach((l, i) => l.rotation.x = mv ? Math.sin(t * f + (i % 3 ? Math.PI : 0)) * .6 : sl ? (i % 2 ? -1.4 : 1.4) : si ? (i % 2 ? .5 : -1.0) : 0); cat.tail.rotation.z = Math.sin(t * 2.3) * .35; const e = sl || cat.st === 'pet' || t % 5.3 < .12; cat.eyes.forEach(q => q.scale.y = e ? .15 : 1);
  }

  // Vòng lặp
  let clk = 0, last = 0, rainT = 0, zT = 0, slow = 0, frames = 0;
  function tick(dt) {
    clk += dt; let ix = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + joy.x, iz = (keys.d ? 1 : 0) - (keys.u ? 1 : 0) + joy.y; const l = Math.hypot(ix, iz), want = S.in && mode === 'walk' && l > .12;
    if (want) { if (open) panel(null); emote = null; const a = Math.atan2(ix, iz) + V.yaw, v = (keys.run ? 3.1 : 1.75) * Math.min(1, l); step(Math.sin(a) * v * dt, Math.cos(a) * v * dt); face += wrap(a - face) * Math.min(1, dt * 11); } moving += ((want ? 1 : 0) - moving) * Math.min(1, dt * 10);
    if (mode === 'walk') place(); duoStep(); ctx(); pose(clk, dt); emote = CX.emote; if (lovers() && clk > lvT) { lvT = clk + 3; fx('♥', { x: LOVE.x, z: LOVE.z }, 1.5, '#ff8fab'); } if (mate) pose(clk, dt, mate, mode === 'sit' ? (seat.lean === 'lov' ? 'lov2' : 'lov') : mode === 'duo' ? duo.mas : S.mz.role === 'get' ? 'giver' : 'recv'); light(dt); camera(dt); ease = null; catStep(dt, clk); tvStep(dt); ytStep(); netStep(dt); chessStep(dt);
    R.doors.forEach((d, i) => { const o = open === 'sleep' || open === 'cos' || open === 'st' && stTab === 1; d.rotation.y += ((o ? (i ? 1.75 : -1.75) : 0) - d.rotation.y) * Math.min(1, dt * 5); }); R.doors2.forEach((d, i) => { d.rotation.y += ((open === 'st' && stTab === 2 ? (i ? 1.75 : -1.75) : 0) - d.rotation.y) * Math.min(1, dt * 5); }); if (music.on) R.disc.rotation.y -= dt * 3.4; R.arm.rotation.y += ((music.on ? -.62 : 0) - R.arm.rotation.y) * Math.min(1, dt * 4); tune();
    if (!calm) { R.sway.forEach((q, i) => q.rotation.z = Math.sin(clk * .9 + i) * .05); const u = bedG.userData; u.sway?.forEach((q, i) => q.rotation.z = Math.sin(clk * 1.1 + i * 1.7) * .05); u.birds?.forEach((q, i) => q.position.y = 1.16 + Math.max(0, Math.sin(clk * 3 + i * 2) - .8) * .16); if (u.globe) u.globe.rotation.y += dt * .25; }
    if (S.rain && (rainT += dt) > .08) { rainT = 0; drawView(clk); }
    if (mode === 'sleep') { if (S.snore && clk > snT) { snT = clk + 3.9; snore(); fx('khò', { x: bx + .15, z: BZ - .7 }, bed.h + .5); setTimeout(() => mode === 'sleep' && fx('khò', { x: bx + .15, z: BZ - .7 }, bed.h + .5), 750); } if (!S.snore && (zT += dt) > 1.5) { zT = 0; fx('z', { x: bx + .1, z: BZ - .7 }, bed.h + .45); } if (clk > dreamT) { say('Đang mơ: ' + bed.dream[dreamN++ % 3], 7600); dreamT = clk + 11; } }
    if (mode === 'massage' && clk > mT) { mT = clk + 6; say(MSAY[S.mz.style][mN++ % 3], 3600); }
    if (S.in) { hints(); const r = me.root.position, [x, y] = toScreen(r.x, mode === 'sit' || mode === 'massage' && S.mz.role === 'get' ? 1.72 : 2.12, r.z), n = $('tagn'); n.hidden = watching() || mode === 'sleep' || mode === 'lie' || mode === 'duo' && duo.z || !!open; n.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }
  }
  function frame(ms) { requestAnimationFrame(frame); if (window.__hold) return; const raw = (ms - last) / 1000; last = ms; const dt = Math.min(.05, raw || .016); tick(dt); ren.render(scene, cam); if (queue.length) { const [k, i, im, key] = queue.shift(); const s = shots[key] ||= shoot(k, i); if (s) im.src = s; } else if (raw < .5 && ++frames < 400) { slow += raw > .034 ? 1 : 0; if (frames === 120 && slow > 80) { ren.setPixelRatio(1); size(); } } }

  drawG(); dress(); setBed();
  const sexB = [...document.querySelectorAll('#sex button')];
  function showStart() { const x = S.sex; sexB.forEach(b => b.setAttribute('aria-pressed', b.dataset.x === x)); $('more').hidden = $('gos').hidden = !x; $('msg').textContent = x ? 'Tủ đồ ' + (x === 'm' ? 'nam' : 'nữ') + ' đã sẵn sàng. Chỉnh thêm nếu muốn, rồi vào phòng.' : 'Chọn nhân vật của bạn trước nhé.'; $('me0').textContent = ''; if (x) body($('me0')); }
  sexB.forEach(b => { b.onclick = () => { setSex(b.dataset.x); showStart(); }; queue.push(['sex', b.dataset.x, b.firstElementChild, 'sex' + b.dataset.x]); }); $('name').value = S.name; $('name').oninput = e => { S.name = e.target.value.trim(); save(); clock(); };
  function enter() { S.in = true; $('start').hidden = true; $('hud').hidden = false; clock(); save(); cv.focus({ preventScroll: true }); wet(); }
  const invite = netCode(new URLSearchParams(location.search).get('phong')); if (invite.length === 6 && canNet) { $('go').textContent = 'Vào phòng ' + invite; $('inv').hidden = false; }
  $('goH').hidden = !canNet || invite.length === 6; $('goH').onclick = () => { enter(); audio(); wet(); hostRoom(); };
  $('go').onclick = () => { enter(); audio(); wet(); if (invite.length === 6 && canNet) return joinRoom(invite); say(matchMedia('(pointer:coarse)').matches ? 'Kéo cần tròn để đi. Các nút bên dưới để đổi giường và thay đồ.' : 'Dùng WASD để đi, kéo chuột để xoay. Các nút bên dưới để đổi giường và thay đồ.', 6000); };
  $('name').onkeydown = e => { if (e.key === 'Enter' && S.sex) $('go').click(); };
  showStart(); $('go').disabled = false; clock(); drawView(0);
  window.claude?.hot?.snapshot?.(() => ({ ...S, time: mode === 'sleep' && !NET.on ? preSleep : S.time, x: pos.x, z: pos.z }));
  const boot = d => { if (d && d.bed) { load(d); pos.set(S.x, 0, S.z); dress(); setBed(); drawView(0); $('name').value = S.name; showStart(); if (S.in) enter(); } };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data); S.in = S.in && !$('hud').hidden;
  document.fonts?.load?.('74px "Paytone One"', 'Ở đây có quy trình 14 bước. Bước cuối là bước vào trái tym em.').then(() => { const q = R.signT; if (q.redraw) { q.redraw(); q.needsUpdate = true; } }).catch(() => {});
  window.__g = { S, love: () => sit('love'), setYt, YT, duo: () => duo, bed: () => bed, watching, cam, zone: () => zone, setZone, chessGo, takeSide, chessSq, tell, G: () => G, cur: () => gm, makeup, stTab: v => { stTab = v; }, pairUp, cat, face: v => { face = v; }, NET, others, hostRoom, joinRoom, leaveRoom, askMz, partner: () => partner, bx: () => bx, watchTV, channel, openVid, lie, rise, massage, snore, audio, mode: () => mode, tick, render: () => ren.render(scene, cam), panel, setSex, showStart, sleep, wake, sit, stand, pickO, do_, setBed, shoot, enter, pos, drawView, look: (a, b, c) => { yaw = a; pit = b; dist = c; }, step, dress, keys, near: () => near };
  requestAnimationFrame(frame);
}
}
