{
const $ = i => document.getElementById(i), KEY = 'phong-ngu-mo';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = { name: '', sex: '', skin: 1, hair: 'long', hairC: 1, outfit: 'silk', looks: {}, dye: {}, acc: [], bed: 'cage', time: 'dusk', rain: false, lamp: true, lampC: '#ffab45', lampB: 40, night: true, nightC: '#ffb066', nightB: 50, tv: true, ch: 0, tvS: 60, snore: true, mz: { role: 'get', style: 'vai', sex: '' }, wall: '', blanket: '', x: .75, z: 1.35, in: false };
const NIGHTC = ['#ffb066', '#ffd766', '#ff7fa0', '#c39bff', '#7fe3dc', '#8fb4ff'], LAMPC = ['#ffab45', '#ffcf87', '#ff8a5c', '#ff7fa0', '#b48cff', '#7fd8e3', '#fff6ea'], STY = [['vai', 'Bóp vai'], ['lung', 'Đấm lưng'], ['dau', 'Xoa đầu']];
const okC = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
function load(d) {
  if (!d || typeof d !== 'object') return; const all = [...SLEEP, ...COS];
  if (typeof d.name === 'string') S.name = d.name.slice(0, 16);
  if (SKINS[d.skin]) S.skin = d.skin; if (HAIRC[d.hairC]) S.hairC = d.hairC; if (d.sex === 'f' || d.sex === 'm') S.sex = d.sex; if (HAIRS[S.sex || 'f'].some(h => h[0] === d.hair)) S.hair = d.hair;
  for (const x of ['f', 'm']) { const l = d.looks?.[x]; if (l && HAIRS[x].some(h => h[0] === l.hair) && forSex(all, x).some(o => o.id === l.outfit)) S.looks[x] = { hair: l.hair, outfit: l.outfit, acc: forSex(ACCS, x).map(a => a.id).filter(a => l.acc?.includes?.(a)) }; }
  if (forSex(all, S.sex || 'f').some(o => o.id === d.outfit)) S.outfit = d.outfit; for (const o of all) for (const k of [o.id, 'm:' + o.id]) if (okC(d.dye?.[k])) S.dye[k] = d.dye[k];
  if (Array.isArray(d.acc)) S.acc = forSex(ACCS, S.sex || 'f').map(a => a.id).filter(a => d.acc.includes(a)); if (BEDS.some(b => b.id === d.bed)) S.bed = d.bed; if (TIMES[d.time]) S.time = d.time;
  S.rain = !!d.rain; S.lamp = d.lamp !== false; S.night = d.night !== false; S.tv = d.tv !== false; if (CHANNELS[d.ch]) S.ch = +d.ch; if (d.tvS >= 0 && d.tvS <= 100) S.tvS = +d.tvS; S.snore = d.snore !== false; for (const k of ['lampC', 'nightC']) if (okC(d[k])) S[k] = d[k]; for (const k of ['lampB', 'nightB']) if (d[k] >= 5 && d[k] <= 100) S[k] = +d[k]; if (d.mz) { if (d.mz.role === 'give') S.mz.role = 'give'; if (STY.some(q => q[0] === d.mz.style)) S.mz.style = d.mz.style; if (d.mz.sex === 'f' || d.mz.sex === 'm') S.mz.sex = d.mz.sex; } for (const k of ['wall', 'blanket']) if (okC(d[k])) S[k] = d[k];
  if (Math.abs(d.x) < 3.6 && d.z > -.4 && d.z < 3.2) { S.x = d.x; S.z = d.z; } S.in = !!d.in && !!S.sex;
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...S, in: false })); } catch {} };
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
  const R = buildRoom(scene), cat = buildCat(scene);
  let bed, bedG, blanket, me, mode = 'walk', face = .15, emote = null, emoteT = 0, moving = 0, open = null, near = null, preSleep = null, ease = null;
  const pos = new T.Vector3(S.x, 0, S.z), BZ = -1.95;

  const kill = g => { scene.remove(g); g.traverse(o => { if (o.geometry && !Object.values(geoCache).includes(o.geometry)) o.geometry.dispose(); }); };
  function dress() { if (me) kill(me.root); me = buildPerson(S); scene.add(me.root); place(); }
  function setSex(x) {
    if (x === S.sex) return; S.mz.sex = x === 'm' ? 'f' : 'm'; if (S.sex) S.looks[S.sex] = { hair: S.hair, outfit: S.outfit, acc: S.acc };
    Object.assign(S, S.looks[x] || { hair: x === 'm' ? 'short' : 'long', outfit: x === 'm' ? 'tee' : 'silk', acc: S.acc.filter(a => forSex(ACCS, x).some(q => q.id === a)) }); S.sex = x; dress(); save();
  }
  function setBlanket() { if (blanket) { bedG.remove(blanket); blanket.geometry.dispose(); } let sp = bed.theme.blanket; if (S.blanket) sp = sp[0] === 'peacock' ? ['flower', S.blanket, '#fffaf4'] : [sp[0], S.blanket, S.blanket === '#f3efe9' ? '#c2255c' : pale(S.blanket)]; blanket = makeBlanket(bed, sp, mode === 'sleep'); bedG.add(blanket); }
  function setBed() { if (bedG) kill(bedG); bed = BEDS.find(b => b.id === S.bed); bedG = grp(scene, 0, 0, BZ); bed.make(bedG); setBlanket(); paint(); }
  function paint() { const w = S.wall || bed.theme.wall; R.wallM.color.set(w); R.lowM.color.set(mix(w, '#ffffff', .5)); R.floorM.color.set(bed.theme.floor); R.rugM.color.set(bed.theme.rug); }
  const cur = { bg: new T.Color(), sun: new T.Color(), hemi: new T.Color(), g: new T.Color(), a: 0, b: 0, l: 0, k: 0, n: 0 }, tc = new T.Color(), tl = new T.Color(); let first = true;
  function light(dt) {
    const P = TIMES[S.time], q = first ? 1 : 1 - Math.exp(-dt * 3), sl = mode === 'sleep' ? .35 : 1; first = false;
    // Độ sáng đèn kéo cả phòng sáng tối theo; đèn tắt thì chỉ còn ánh sáng ngoài cửa sổ
    const B = S.lamp ? S.lampB / 100 : 0, day = S.time === 'day' ? .22 : 0, on = S.lamp ? 1 : 0;
    cur.bg.lerp(tc.set(P.bg).multiplyScalar(.3 + .7 * B), q); cur.sun.lerp(tc.set(P.sun[0]).lerp(tl.set(S.lampC), .45 * on), q); cur.hemi.lerp(tc.set(P.hemi[0]).lerp(tl.set(S.lampC), .5 * on), q); cur.g.lerp(tc.set(P.hemi[1]), q);
    const L = (k, v) => cur[k] += (v - cur[k]) * q; L('a', P.sun[1] * (S.rain ? .6 : 1) * (.16 + day + .84 * B)); L('b', P.hemi[2] * (mode === 'sleep' ? .8 : 1) * (.42 + day + .75 * B)); L('l', on * (.3 + 1.15 * B) * (S.time === 'day' ? .6 : 1) * sl); L('k', on ? .25 + P.bulb * B : 0);
    scene.background.copy(cur.bg); sun.color.copy(cur.sun); sun.intensity = cur.a; hemi.color.copy(cur.hemi); hemi.groundColor.copy(cur.g); hemi.intensity = cur.b; fill.intensity = cur.a * .24;
    L('n', S.night ? S.nightB / 60 * (S.time === 'day' ? .6 : 1) : 0); R.nightL.color.set(S.nightC); R.nightL.intensity = cur.n * 1.5; R.nightM.emissive.set(S.nightC); R.nightM.emissiveIntensity = .1 + cur.n * .65; if (!S.night) R.nightM.emissiveIntensity = cur.n * .65;
    R.lamps.forEach(([l, m]) => { l.intensity = cur.l * 1.5; l.color.set(S.lampC); m.emissive.set(S.lampC); m.emissiveIntensity = cur.l * .75; }); R.bulbM.emissive.set(S.lampC); R.bulbM.emissiveIntensity = cur.k;
  }
  const drawView = t => paintView(R, S.time, S.rain, t || 0);
  function clock() { $('clk').textContent = `${{ day: '7:30 sáng', dusk: '17:45 chiều', night: '22:15 đêm' }[S.time]}, ${S.rain ? 'mưa' : 'trời quang'}`; $('who').textContent = 'Phòng của ' + (S.name || 'Người ngủ nướng'); $('tagn').textContent = S.name || 'Người ngủ nướng'; }

  // Tư thế
  const SEATS = { tv: { x: 2.3, z: 1.72, y: .5, r: 2.95 }, window: { x: -3.55, z: -.1, y: .5, r: Math.PI / 2 }, bean: { x: 2.3, z: 1.72, y: .5, r: -2.3 + Math.PI * .5 } };
  let seat = null, mate = null, mT = 0, mN = 0;
  function spot(r, down) { r.rotation.set(0, MS.r, 0); const k = down ? 0 : -.37; r.position.set(MS.x + Math.sin(MS.r) * k, down ? .5 - .77 : 0, MS.z + Math.cos(MS.r) * k); }
  function place() {
    const r = me.root; r.rotation.set(0, face, 0); r.position.set(pos.x, 0, pos.z);
    if (mode === 'sleep') { r.rotation.set(-Math.PI / 2, 0, 0); r.position.set(0, bed.h + .13, BZ + .84); }
    if (mode === 'lie') { r.rotation.set(-Math.PI / 2, 0, 0); r.position.set(0, bed.h + .15, BZ + .86); }
    if (mode === 'massage') { spot(r, S.mz.role === 'get'); if (mate) spot(mate.root, S.mz.role !== 'get'); }
    if (mode === 'sit') { r.position.set(seat.x, seat.y - .77, seat.z); r.rotation.y = seat.r; }
  }
  function pose(t, dt, J = me, as = mode === 'massage' ? (S.mz.role === 'get' ? 'recv' : 'giver') : mode) {
    const v = { b: 0, bz: 0, h: 0, hz: 0, aL: 0, aR: 0, zL: .1, zR: .1, fL: -.12, fR: -.12, lL: 0, lR: 0, sL: 0, sR: 0, y: 0, tw: 0 }, br = Math.sin(t * 1.8);
    if (as === 'walk') {
      if (moving > .05) { const f = keys.run ? 11 : 8, s = Math.sin(t * f), a = (keys.run ? .75 : .5) * moving * (J.long ? .55 : 1); v.lL = -s * a; v.lR = s * a; v.sL = Math.max(0, Math.sin(t * f - 1.9)) * a * 1.5; v.sR = Math.max(0, -Math.sin(t * f - 1.9)) * a * 1.5; v.aL = s * a * .9; v.aR = -s * a * .9; v.fL = v.fR = -.3 - a * .5; v.y = Math.abs(Math.cos(t * f)) * .022; v.b = .04 * a; }
      else { v.aL = br * .02; v.aR = -br * .02; v.hz = Math.sin(t * .6) * .04; v.b = br * .008; v.tw = Math.sin(t * .4) * .05; }
      if (emote) { const e = t - emoteT; if (e > (emote === 'dance' ? 7 : emote === 'spin' ? 2.2 : 2.6)) emote = null;
        if (emote === 'wave') { v.aR = -.35; v.zR = 2.35; v.fR = -.1; J.fR.rotation.z = Math.sin(t * 11) * .45; v.hz = .1; }
        if (emote === 'yawn') { const k = Math.sin(Math.min(1, e / 2.6) * Math.PI); v.aL = v.aR = -.3 * k; v.zL = v.zR = .1 + 2.5 * k; v.fL = v.fR = -.6 * k; v.h = -.28 * k; v.b = -.1 * k; v.yawn = k; }
        if (emote === 'dance') { const s = Math.sin(t * 7); v.y = Math.abs(s) * .05; v.tw = s * .4; v.bz = Math.sin(t * 3.5) * .1; v.aL = -1.4 + s * .5; v.aR = -1.4 - s * .5; v.fL = v.fR = -1.2; v.zL = v.zR = .5; v.lL = -Math.max(0, s) * .5; v.sL = Math.max(0, s) * .8; v.lR = -Math.max(0, -s) * .5; v.sR = Math.max(0, -s) * .8; }
        if (emote === 'spin') { me.root.rotation.y = face + TAU * (1 - (1 - Math.min(1, e / 2)) ** 2); v.zL = v.zR = .7; } }
    }
    if (as === 'sit') { v.lL = v.lR = -1.5; v.sL = 1.4 + br * .04; v.sR = 1.3; v.aL = v.aR = -.55; v.fL = v.fR = -.55; v.zL = v.zR = .06; v.hz = Math.sin(t * .5) * .07; }
    if (as === 'sleep') { v.zL = v.zR = .12; v.b = br * .006; v.hz = .22; v.aL = v.aR = -.1; }
    if (as === 'lie') { v.lL = -.62; v.sL = 1.15; v.zL = .42; v.aR = -.12; v.zR = .1; v.fR = -1.35; v.b = br * .008; v.hz = Math.sin(t * .4) * .16; }
    if (as === 'recv') { const st = S.mz.style, k = Math.sin(t * (st === 'lung' ? 11 : 4.4)); v.lL = v.lR = -1.5; v.sL = 1.42; v.sR = 1.34; v.aL = v.aR = -.5; v.fL = v.fR = -.6; v.zL = v.zR = .05; v.h = .13 + (st === 'lung' ? k * .03 : 0); v.hz = st === 'dau' ? k * .09 : Math.sin(t * 1.1) * .07; v.b = st === 'lung' ? .1 + k * .02 : k * .012; }
    if (as === 'giver') { const st = S.mz.style, k = Math.sin(t * 4.4), q = Math.sin(t * 11);
      if (st === 'vai') { v.aL = -.46 - k * .05; v.aR = -.46 + k * .05; v.fL = -.98 + k * .13; v.fR = -.98 - k * .13; v.zL = v.zR = -.12; v.b = .03 + k * .015; v.h = .22; }
      if (st === 'lung') { v.aL = -.2 + q * .16; v.aR = -.2 - q * .16; v.fL = -.85 - q * .26; v.fR = -.85 + q * .26; v.zL = v.zR = -.1; v.b = .05; v.h = .28; }
      if (st === 'dau') { v.aL = v.aR = -.62; v.fL = -1.72 + k * .09; v.fR = -1.72 - k * .09; v.zL = -.13 + Math.cos(t * 4.4) * .05; v.zR = -.13 - Math.cos(t * 4.4) * .05; v.h = .2; }
      v.lR = -.08; v.sR = .1; }
    const free = as === 'giver' || as === 'recv'; if (J.toy) J.toy.visible = !free;
    if (J.holding && !free && !(emote === 'wave' || emote === 'yawn')) { v.aL = v.aR = -.75; v.fL = v.fR = -1.15; v.zL = v.zR = -.12; }
    const q = ease ? 1 : 1 - Math.exp(-dt * 13), L = (o, a, x) => o.rotation[a] += (x - o.rotation[a]) * q;
    L(J.body, 'x', v.b); L(J.body, 'z', v.bz); L(J.body, 'y', v.tw); L(J.head, 'x', v.h); L(J.head, 'z', v.hz); L(J.aL, 'x', v.aL); L(J.aR, 'x', v.aR); L(J.aL, 'z', v.zL); L(J.aR, 'z', -v.zR); L(J.fL, 'x', v.fL); L(J.fR, 'x', v.fR); if (emote !== 'wave') L(J.fR, 'z', as === 'lie' ? .5 : 0); if (free) L(J.fL, 'z', 0); if (J.holding && !free) { L(J.fL, 'z', -.45); L(J.fR, 'z', .45); } L(J.lL, 'x', v.lL); L(J.lR, 'x', v.lR); L(J.sL, 'x', v.sL); L(J.sR, 'x', v.sR);
    J.hips.position.y = .88 + v.y; const bl = as === 'sleep' || as === 'recv' || (t % 4.1) < .13 || v.yawn > .4; J.eyes.forEach(e => e.scale.y += ((bl ? .1 : 1) - e.scale.y) * .5); J.mouth.scale.set(v.yawn ? .8 : 1, v.yawn ? 1 + v.yawn * 1.6 : 1, 1);
    if (J.skirt) { const sit = as === 'sit' || as === 'recv'; L(J.skirt, 'x', sit ? -1.25 : 0); J.skirt.scale.y = sit ? Math.min(1, .56 / J.skirtLen) : 1; J.skirt.scale.z = as === 'lie' ? .55 : sit ? .62 : 1 + (moving > .1 ? .16 : 0); J.skirt.scale.x = sit ? .86 : 1; J.skirt.visible = as !== 'sleep'; J.hemDiscs.forEach(d => d.visible = sit); }
    if (J.apron) J.apron.rotation.x = as === 'sit' || as === 'recv' ? -1.2 : 0; if (J.cape) { J.cape.rotation.x = moving * .14 + Math.sin(t * 2) * .012; J.cape.visible = as === 'walk'; }
    if (J.wings) { J.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (.25 + Math.sin(t * (moving > .1 ? 8 : 2)) * .15)); J.wings.forEach(w => w.visible = as !== 'sleep' && as !== 'lie' && as !== 'recv'); } if (J.tails) J.tails.forEach((g, i) => { g.rotation.x = Math.sin(t * 1.7 + i) * .13; g.visible = as === 'walk'; }); if (J.tail) { J.tail.rotation.z = Math.sin(t * (moving > .1 ? 8 : 2)) * .18; J.tail.visible = as === 'walk'; } if (J.up) J.up.visible = as !== 'sleep' && as !== 'lie'; if (J.toy && !free) J.toy.visible = !(emote === 'wave' || emote === 'yawn');
  }

  // Máy quay
  let yaw = -.12, pit = .3, dist = 5.6; const V = { x: .3, y: 1, z: .4, yaw, pit, dist, off: 0, offy: 0 }; let auto = null;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function camera(dt) {
    let tx = pos.x * .8, ty = .98, tz = pos.z * .75 - .25, y = yaw, p = pit, d = dist, W = innerWidth, H = innerHeight, small = W <= 640, asp = W / H;
    if (!S.in) { tx = .5; ty = 1.12; tz = .4; y = -.1; p = .17; d = small ? 7 : 5.9; }
    else if (mode === 'massage' && !open) { tx = MS.x + .1; ty = .98; tz = MS.z; d = Math.min(dist, 3.7); y = yaw + 1.25; }
    else if ((mode === 'sleep' || mode === 'lie') && !open) { tx = 0; ty = .95; tz = BZ + .25; y = .5 + Math.sin(performance.now() / 9000) * .15; p = .52; d = 4.1; if (auto === null) auto = 1; }
    else if (open === 'sleep' || open === 'cos' || open === 'acc' || open === 'me') { tx = me.root.position.x; ty = open === 'me' || open === 'acc' ? 1.3 : 1.0; tz = me.root.position.z; y = me.root.rotation.y + dy; p = .1; d = open === 'me' || open === 'acc' ? 2.4 : 3.7; }
    else if (open === 'bed') { tx = 0; ty = 1.12; tz = BZ + .2; y = dy + .35; p = .26; d = 5.4; }
    if (watching() && !open) { tx = TVP.x - (asp < 1 ? -.02 : .06); ty = asp < 1 ? 1.88 : 1.68; tz = -3.4; y = T.MathUtils.clamp(-.2 + wrap(yaw + .12) * .2, -.5, 0); p = .03; d = (asp < 1 ? 2.95 : 2.3) * T.MathUtils.clamp(dist / 5.6, .8, 1.25); }
    else if (mode === 'sit' && !open) { tx = seat.x * .72; ty = .9; tz = seat.z * .9; } me.root.visible = !!S.sex && !(open === 'bed' && mode === 'walk');
    if (asp < 1) d *= Math.min(1.65, 1 + (1 - asp) * .75);
    const q = ease ? 1 : 1 - Math.exp(-dt * 6); V.x += (tx - V.x) * q; V.y += (ty - V.y) * q; V.z += (tz - V.z) * q; V.yaw += wrap(y - V.yaw) * (drag ? 1 - Math.exp(-dt * 22) : q); V.pit += (p - V.pit) * q; V.dist += (d - V.dist) * q;
    let ox = 0, oy = 0; if (!S.in) small ? oy = H * .3 : ox = -Math.min(400, W * .46) / 2; else if (open) small ? oy = H * .2 : ox = 190; V.off += (ox - V.off) * q; V.offy += (oy - V.offy) * q;
    const c = Math.cos(V.pit); cam.position.set(V.x + Math.sin(V.yaw) * c * V.dist, V.y + Math.sin(V.pit) * V.dist, V.z + Math.cos(V.yaw) * c * V.dist); cam.lookAt(V.x, V.y, V.z); cam.setViewOffset(W, H, V.off, V.offy, W, H);
    const P = cam.position; R.walls.back.visible = P.z > -RZ; R.walls.front.visible = P.z < RZ; R.walls.left.visible = P.x > -RX; R.walls.right.visible = P.x < RX;
  }
  let dy = 0; const watching = () => mode === 'sit' && seat === SEATS.tv;
  function size() { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); } addEventListener('resize', size); size();

  // Va chạm và tương tác
  const boxes = () => { const w = (bed.id === 'class' ? 1.6 : bed.R ? 1.35 : 1.1); return [[-w, w, -3.5, BZ + (bed.R ? 1.35 : 1.2)], [-4, 4, -3.5, -2.55], ...R.solids.slice(1)]; };
  function step(dx, dz) { const r = .24; let x = T.MathUtils.clamp(pos.x + dx, -RX + r, RX - r), z = T.MathUtils.clamp(pos.z + dz, -RZ + r, RZ - r); for (const [a, b, c, d] of boxes()) { if (x > a - r && x < b + r && z > c - r && z < d + r) { const o = [[x - a + r, () => x = a - r], [b + r - x, () => x = b + r], [z - c + r, () => z = c - r], [d + r - z, () => z = d + r]].sort((p, q) => p[0] - q[0]); for (const [, f] of o) { const ox = x, oz = z; f(); if (Math.abs(x) <= RX - r + .001 && Math.abs(z) <= RZ - r + .001) break; x = ox; z = oz; } } } pos.x = x; pos.z = z; }
  let NL; const ACT = [
    { id: 'bed', at: () => [0, BZ + .5, 2.05], n: () => 'Nằm xuống giường', f: lie }, { id: 'slp', at: () => [0, BZ + .5, 2.05], n: () => 'Đi ngủ', f: sleep }, { id: 'mas', at: () => [MS.x, MS.z, 1.15], n: () => 'Massage', f: () => panel('rest') }, { id: 'sign', at: () => [SIGN.x, SIGN.z + .3, .95], n: () => 'Đọc bảng hiệu', f: () => say('Ở đây có quy trình 14 bước. Bước cuối là bước vào trái tym em.', 6000) }, { id: 'ward', at: () => [3.1, -1.75, 1.35], n: () => 'Mở tủ quần áo', f: () => panel('sleep') },
    { id: 'van', at: () => [3.0, .42, .95], n: () => 'Soi gương', f: () => panel('me') }, { id: 'win', at: () => [-3.2, -.1, 1.25], n: () => 'Ngồi bên cửa sổ', f: () => sit('window') },
    { id: 'rain', at: () => [-3.2, -.1, 1.25], n: () => S.rain ? 'Cho tạnh mưa' : 'Gọi mưa', f: () => { S.rain = !S.rain; world(); } }, { id: 'bean', at: () => [2.35, 1.75, 1.15], n: () => 'Ngồi ghế lười', f: () => sit('bean') },
    { id: 'tv', at: () => pos.z > 0 ? [2.35, 1.75, 1.1] : [TVP.x - .1, -2.7, 1.3], n: () => 'Xem TV', f: watchTV }, { id: 'mus', at: () => [3.2, -2.75, 1.25], n: () => music.on ? 'Tắt nhạc' : 'Bật đĩa nhạc', f: () => toggleMusic() }, { id: 'lamp', at: () => [-2.12, -2.6, 1.2], n: () => S.lamp ? 'Tắt đèn phòng' : 'Bật đèn phòng', f: () => { S.lamp = !S.lamp; save(); } }, NL = { id: 'night', at: () => [2.12, -2.6, 1.2], n: () => S.night ? 'Tắt đèn ngủ' : 'Bật đèn ngủ', f: () => { S.night = !S.night; save(); } },
    { id: 'cat', at: () => [cat.g.position.x, cat.g.position.z, .85], n: () => 'Vuốt mèo Mướp', f: pet }];
  let hintK = '';
  function hints() {
    let l = []; if (mode === 'sleep') l = [{ n: () => 'Thức dậy', f: wake }, { n: () => S.snore ? 'Tắt tiếng ngáy' : 'Bật tiếng ngáy', f: () => setSnore(!S.snore) }, NL]; else if (mode === 'lie') l = [{ n: () => 'Đi ngủ', f: sleep }, { n: () => 'Đứng dậy', f: rise }, NL]; else if (mode === 'massage' && !open) l = [{ n: () => 'Kết thúc', f: rise }, { n: () => 'Đổi người làm', f: () => massage(S.mz.role === 'get' ? 'give' : 'get') }, { n: () => 'Đổi kiểu: ' + STY[(STY.findIndex(q => q[0] === S.mz.style) + 1) % 3][1].toLowerCase(), f: () => { S.mz.style = STY[(STY.findIndex(q => q[0] === S.mz.style) + 1) % 3][0]; save(); } }]; else if (watching()) l = [{ n: () => 'Đứng lên', f: stand }, { n: () => 'Đổi kênh', f: () => channel(1) }, { n: () => S.tv ? 'Tắt TV' : 'Bật TV', f: () => tvOn(!S.tv) }]; else if (mode === 'sit') l = [{ n: () => 'Đứng lên', f: stand }]; else if (!open) l = ACT.map(a => { const [x, z, r] = a.at(); return { ...a, d: Math.hypot(pos.x - x, pos.z - z) / r }; }).filter(a => a.d < 1).sort((a, b) => a.d - b.d).slice(0, 3);
    near = l; const k = l.map(a => a.n()).join('|') + S.in; if (k === hintK) return; hintK = k; const h = $('hint'); h.textContent = ''; l.forEach((a, i) => { const b = document.createElement('button'); const kb = document.createElement('kbd'); kb.textContent = 'EFR'[i]; b.append(kb, a.n()); b.onclick = () => { a.f(); b.blur(); }; h.append(b); });
  }
  let sayT; function say(s, ms = 4200) { const e = $('say'); e.textContent = s; e.removeAttribute('data-off'); clearTimeout(sayT); if (ms) sayT = setTimeout(() => e.setAttribute('data-off', ''), ms); }
  const hush = () => $('say').setAttribute('data-off', '');
  function sleep() { if (mode === 'sleep') return; panel(null); if (mode === 'massage') clearMate(); audio(); snT = clk + 2; mode = 'sleep'; emote = null; preSleep = S.time; S.time = 'night'; world(false); setBlanket(); place(); ease = 1; cat.st = 'bed'; dreamN = Math.floor(Math.random() * 3); dreamT = clk + 3; say('Chúc ngủ ngon.', 2600); }
  function clearMate() { if (mate) { kill(mate.root); mate = null; } }
  function lie() { if (mode === 'lie') return; panel(null); clearMate(); if (mode === 'sleep') S.time = preSleep; hush(); mode = 'lie'; emote = null; setBlanket(); place(); ease = 1; }
  function rise() {
    if (mode === 'sit') return stand(); if (mode === 'sleep') return wake(); if (mode === 'lie') { mode = 'walk'; pos.set(0, 0, BZ + (bed.R ? 1.62 : 1.5)); face = 0; }
    if (mode === 'massage') { clearMate(); mode = 'walk'; face = MS.r; pos.set(MS.x + Math.sin(MS.r) * .62, 0, MS.z + Math.cos(MS.r) * .62); say('Xong rồi, người nhẹ hẳn.', 2600); } place(); ease = 1;
  }
  const other2 = () => S.mz.sex || (S.sex === 'm' ? 'f' : 'm');
  function massage(role) {
    if (role) S.mz.role = role; if (mode !== 'massage') { if (mode === 'sleep') wake(); if (mode === 'sit') stand(); mode = 'massage'; } panel(null); emote = null; clearMate(); const x = other2();
    mate = buildPerson({ sex: x, skin: (S.skin + 1) % 3, hair: x === 'm' ? 'part' : 'bun', hairC: S.hairC === 0 ? 1 : 0, outfit: x === 'm' ? 'henley' : 'stripe', dye: {}, acc: [] }); scene.add(mate.root);
    place(); ease = 1; pose(clk, .016, mate, S.mz.role === 'get' ? 'giver' : 'recv'); mT = clk + 2.5; mN = 0; save(); audio();
  }
  const MSAY = { vai: ['Vai cứng như khúc gỗ, thả lỏng nào.', 'Đúng chỗ đó luôn!', 'Mấy tiếng ngồi máy tính tan biến.'], lung: ['Bụp bụp bụp, đều tay ghê.', 'Mạnh hơn chút nữa được không?', 'Lưng thẳng hẳn ra.'], dau: ['Dễ chịu quá, sắp ngủ gật rồi.', 'Bao nhiêu deadline bay hết.', 'Xoa thêm năm phút nữa nhé.'] };
  function setSnore(v) { S.snore = v; if (!v) hushSnore(); else { audio(); snT = clk + .3; } save(); }
  let snT = 0, dreamN = 0, dreamT = 0;
  function wake() { hushSnore(); mode = 'walk'; S.time = 'day'; world(); pos.set(0, 0, BZ + (bed.R ? 1.62 : 1.5)); face = 0; setBlanket(); place(); ease = 1; cat.st = 'idle'; cat.g.position.set(.9, 0, .3); cat.t = 2; do_('yawn'); say('Trời sáng rồi. Vươn vai một cái nào.'); }
  function sit(k) { panel(null); clearMate(); seat = SEATS[k]; mode = 'sit'; emote = null; face = seat.r; place(); ease = 1; }
  function stand() { mode = 'walk'; pos.set(seat === SEATS.window ? -3.05 : 1.55, 0, seat === SEATS.window ? -.1 : 1.3); place(); ease = 1; }
  function do_(e) { if (mode === 'sleep') return; if (mode !== 'walk') rise(); emote = e; emoteT = clk; }
  function pet() { cat.st = 'pet'; cat.t = 2.6; cat.g.rotation.y = Math.atan2(pos.x - cat.g.position.x, pos.z - cat.g.position.z); face = Math.atan2(cat.g.position.x - pos.x, cat.g.position.z - pos.z); for (let i = 0; i < 4; i++) setTimeout(() => fx('♥', cat.g.position, .55, '#ff8fab'), i * 330); purr(); }
  function callCat() { if (mode === 'sleep') return; cat.st = 'come'; say('Mướp ơi!', 1500); meow(); }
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
  function snore() {
    if (!ac) return; const t = ac.currentTime + .03, m = S.sex === 'm', out = snG = ac.createGain(); out.gain.value = m ? .95 : .6; out.connect(master);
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
  addEventListener('keydown', e => { if (!S.in || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; const inPan = $('pan').contains(e.target) || $('dock').contains(e.target); if (MAP[e.code] && !(inPan && e.code.startsWith('Arrow'))) { keys[MAP[e.code]] = 1; if (mode !== 'walk' && mode !== 'sleep' && MAP[e.code] !== 'run') rise(); e.preventDefault(); return; } if (e.repeat) return; const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code); if (i >= 0) do_(EM[i][0]); if (e.code === 'KeyE' && near?.[0]) near[0].f(); if (e.code === 'KeyF' && near?.[1]) near[1].f(); if (e.code === 'KeyR' && near?.[2]) near[2].f(); if (e.code === 'KeyC') callCat(); if (e.code === 'KeyM') toggleMusic(); if (e.code === 'KeyH') hide(); if (e.code === 'Escape') hidden ? hide() : panel(null); });
  addEventListener('keyup', e => { if (MAP[e.code]) keys[MAP[e.code]] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
  let drag = false; const pts = new Map(); let pinch = 0; const cv = $('cv');
  cv.addEventListener('pointerdown', e => { if (hidden) { hide(); return; } pts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch {} drag = true; pinch = 0; });
  cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dyy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size > 1) { const [a, b] = [...pts.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) dist = T.MathUtils.clamp(dist * pinch / q, 2.6, 8.5); pinch = q; return; } if (open && open !== 'room') dy -= dx * .009; else { yaw -= dx * .0065; pit = T.MathUtils.clamp(pit + dyy * .005, .04, 1.25); } });
  const up = e => { pts.delete(e.pointerId); pinch = 0; drag = pts.size > 0; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { e.preventDefault(); dist = T.MathUtils.clamp(dist * (1 + Math.sign(e.deltaY) * .08), 2.6, 8.5); }, { passive: false });
  { const j = $('joy'), n = j.firstElementChild, mv = e => { const b = j.getBoundingClientRect(); let x = (e.clientX - b.left - 58) / 42, y = (e.clientY - b.top - 58) / 42; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; n.style.transform = `translate(${x * 34}px,${y * 34}px)`; if (mode !== 'walk' && mode !== 'sleep' && l > .5) rise(); }; let on = false; j.addEventListener('pointerdown', e => { on = true; j.setPointerCapture(e.pointerId); mv(e); }); j.addEventListener('pointermove', e => on && mv(e)); const off = () => { on = false; joy.x = joy.y = 0; n.style.transform = ''; }; j.addEventListener('pointerup', off); j.addEventListener('pointercancel', off); }
  let hidden = false; function hide() { hidden = !hidden; panel(null); $('hud').hidden = hidden; if (hidden) { say('Đã ẩn giao diện để chụp màn hình. Bấm vào phòng để hiện lại.', 2200); } else hush(); }

  // Ảnh xem trước: dựng thật từng bộ rồi chụp lại
  const shots = {}; let sr, ss, sc, queue = [];
  function studio() { sr = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); setup(sr); ss = new T.Scene(); ss.add(new T.HemisphereLight('#fff', '#d9a0a0', .75)); const l = new T.DirectionalLight('#fff3e4', 1.5); l.position.set(-2, 3, 4); ss.add(l); sc = new T.PerspectiveCamera(26, 1, .1, 30); }
  const bodyK = () => [S.skin, S.hair, S.hairC, S.sex].join(); const keyO = (id, acc) => id + (S.dye[(S.sex === 'm' ? 'm:' : '') + id] || '') + bodyK() + (acc ? '+' + acc : '');
  function shoot(kind, id) { if (!sr) try { studio(); } catch { return ''; } const bedShot = kind === 'bed'; sr.setSize(bedShot ? 300 : 200, bedShot ? 250 : 224, false); sc.aspect = bedShot ? 1.2 : 200 / 224; let g; if (bedShot) { const b = BEDS.find(q => q.id === id); g = new T.Group(); b.make(g); g.add(makeBlanket(b, b.theme.blanket, false)); sc.fov = 28; sc.position.set(3.6, 3.0, 6.0); sc.lookAt(0, 1.18, -.1); } else { const J = buildPerson({ ...S, ...(kind === 'sex' ? { sex: id, hair: id === 'm' ? 'short' : 'long', outfit: id === 'm' ? 'tee' : 'silk', acc: [] } : { outfit: kind === 'acc' ? 'silk' : id, acc: kind === 'acc' ? [id] : [] }) }); g = J.root; J.aL.rotation.z = .16; J.aR.rotation.z = -.16; if (J.holding) { for (const [k, s] of [['L', 1], ['R', -1]]) { J['a' + k].rotation.set(-.75, 0, -.12 * s); J['f' + k].rotation.set(-1.15, 0, -.45 * s); } } g.rotation.y = .32; sc.fov = 24; if (kind === 'acc') { const f = id === 'bunny'; const h = id === 'teddy' || id === 'pillow'; sc.position.set(0, f ? .55 : h ? 1.35 : 1.72, f ? 1.5 : h ? 2.6 : 1.45); sc.lookAt(0, f ? .12 : h ? 1.25 : 1.62, 0); } else if (kind === 'sex') { sc.position.set(0, 1.5, 2.2); sc.lookAt(0, 1.4, 0); } else { sc.position.set(0, 1.2, 4.85); sc.lookAt(0, 1.0, 0); } } sc.updateProjectionMatrix(); ss.add(g); sr.render(ss, sc); ss.remove(g); try { return sr.domElement.toDataURL('image/webp', .86); } catch { return ''; } }
  function askShot(kind, id, img) { const k = kind === 'bed' ? 'bed' + id : keyO(kind === 'acc' ? 'silk' : id, kind === 'acc' ? id : ''); if (shots[k]) { img.src = shots[k]; return; } queue.push([kind, id, img, k]); }

  // Bảng tùy chỉnh
  const EM = [['wave', 'Vẫy tay'], ['yawn', 'Vươn vai'], ['dance', 'Nhảy'], ['spin', 'Xoay khoe đồ']];
  const TABS = [['bed', 'Giường', 'M3 19v-7h18v7M3 16h18M5 12V7h14v5M8 12v-2h8v2'], ['sleep', 'Đồ ngủ', 'M8 4 3 8l2 4 2-1v9h10v-9l2 1 2-4-5-4c-1 3-7 3-8 0zM12 11v.1M12 15v.1'], ['cos', 'Cosplay', 'M3 18h18M6 18l4-13 5 2 3 11M8 13h8'], ['acc', 'Phụ kiện', 'M10 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM22 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM10 13c1-1.500 3-1.500 4 0'], ['rest', 'Nghỉ', 'M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10zM15 4h4l-4 5h4'], ['room', 'Phòng', 'M4 11 12 4l8 7v9H4zM10 20v-6h4v6'], ['me', 'Tôi', 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21c1-9 15-9 16 0']];
  $('dock').innerHTML = TABS.map(([id, n, d]) => `<button id="t-${id}" aria-expanded="false" aria-controls="pan"><svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</button>`).join('');
  TABS.forEach(([id]) => $('t-' + id).onclick = () => panel(open === id ? null : id));
  function panel(id) { if (id && mode === 'sleep') wake(); if (id && id !== 'bed' && id !== 'room' && id !== 'rest' && mode !== 'walk') rise(); open = id; dy = 0; queue = []; $('pan').hidden = !id; if (!drag) emote = emote === 'yawn' ? emote : null; TABS.forEach(([k]) => $('t-' + k).setAttribute('aria-expanded', k === id)); if (id) { hush(); fillPanel(); $('pbody').scrollTop = 0; } }
  const el = (t, p, o = {}) => { const e = document.createElement(t); Object.assign(e, o); p.append(e); return e; };
  const seg = (p, h, l, val, f) => { if (h) el('h3', p, { textContent: h }); const g = el('div', p, { className: 'seg' }); l.forEach(([v, n]) => { const b = el('button', g, { textContent: n }); b.setAttribute('aria-pressed', v === val()); b.onclick = () => { f(v); [...g.children].forEach((c, i) => c.setAttribute('aria-pressed', l[i][0] === val())); }; }); };
  const sws = (p, h, l, val, f, names) => { if (h) el('h3', p, { textContent: h }); const g = el('div', p, { className: 'sws' }); l.forEach((c, i) => { const b = el('button', g, { className: 'sw' }); el('i', b).style.background = c || 'linear-gradient(135deg,#fff 46%,#b81f55 46% 54%,#fff 54%)'; b.setAttribute('aria-label', c ? `${h || 'Màu'} ${i + 1}` : 'Theo giường'); b.title = c ? '' : 'Theo giường'; b.setAttribute('aria-pressed', val() === i || val() === c); b.onclick = () => { f(c, i); [...g.children].forEach((q, k) => q.setAttribute('aria-pressed', val() === k || val() === l[k])); }; }); };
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
  function pickO(id) { S.outfit = id; dress(); save(); do_('spin'); }
  function fillPanel() {
    const p = $('pbody'); p.textContent = ''; queue = []; $('pt').textContent = TABS.find(t => t[0] === open)[1]; $('pr').hidden = open === 'me' || open === 'rest';
    if (open === 'bed') { cards(p, 'bed', BEDS, i => S.bed === i, i => { S.bed = i; S.wall = S.blanket = ''; setBed(); save(); }); sws(p, 'Màu chăn', ['', ...DYES], () => S.blanket, c => { S.blanket = c; setBlanket(); save(); }); el('p', p, { textContent: 'Đổi giường thì tường, sàn và chăn đổi theo. Kéo chuột trong phòng để xoay xem.' }); }
    if (open === 'sleep' || open === 'cos') { const l = forSex(open === 'sleep' ? SLEEP : COS, S.sex), dy0 = el('div', p); const dyes = () => { dy0.textContent = ''; const o = l.find(q => q.id === S.outfit); if (!o) return; const c0 = colOf(o, S.sex), dk = dyeKey(o, S.sex), cs = DYES.includes(c0) ? DYES : [c0, ...DYES]; sws(dy0, 'Màu ' + nameOf(o, S.sex).toLowerCase(), cs, () => S.dye[dk] || c0, c => { S.dye[dk] = c; dress(); save(); const i = l.indexOf(o); askShot(open, o.id, g.children[i].firstChild); }); dy0.style.marginBottom = '14px'; }; const g = cards(p, open, l, i => S.outfit === i, i => { pickO(i); dyes(); }); dyes(); }
    if (open === 'acc') { cards(p, 'acc', forSex(ACCS, S.sex), i => S.acc.includes(i), i => { const a = ACCS.find(q => q.id === i); S.acc = S.acc.includes(i) ? S.acc.filter(q => q !== i) : [...S.acc.filter(q => ACCS.find(w => w.id === q).slot !== a.slot), i]; dress(); save(); }); el('p', p, { textContent: 'Đồ đội đầu tạm cất đi khi bộ đồ đã có mũ. Bấm lần nữa để tháo.' }); }
    if (open === 'room') { tvUI(p); seg(p, 'Thời gian', Object.entries(TIMES).map(([k, v]) => [k, v.n]), () => S.time, v => { S.time = v; drawView(clk); clock(); save(); }); seg(p, 'Ngoài cửa sổ', [[false, 'Trời quang'], [true, 'Mưa']], () => S.rain, v => { S.rain = v; drawView(clk); clock(); if (v) audio(); wet(); save(); }); lights(p); sws(p, 'Màu tường', ['', '#f2a7a0', '#e9a3b5', '#f3d08a', '#a9c08f', '#8fc7bb', '#9fcfe0', '#3f6f86', '#f3e6dc'], () => S.wall, c => { S.wall = c; paint(); save(); }); el('h3', p, { textContent: 'Tư thế' }); const g = el('div', p, { className: 'seg' }); EM.forEach(([k, n]) => el('button', g, { textContent: n }).onclick = () => do_(k)); }
    if (open === 'rest') {
      if (!S.mz.sex) S.mz.sex = other2(); const go = el('div', p, { className: 'acts' }); el('button', go, { className: 'big', textContent: 'Nằm xuống giường' }).onclick = lie; el('button', go, { className: 'big', textContent: 'Đi ngủ' }).onclick = sleep;
      seg(p, 'Tiếng ngáy khi ngủ', [[true, 'Khò khò'], [false, 'Ngủ êm']], () => S.snore, setSnore);
      seg(p, 'Massage: ai làm?', [['get', 'Mình được massage'], ['give', 'Mình massage']], () => S.mz.role, v => { S.mz.role = v; save(); }); seg(p, 'Người kia là', [['f', 'Nữ'], ['m', 'Nam']], () => S.mz.sex, v => { S.mz.sex = v; save(); }); seg(p, 'Kiểu massage', STY, () => S.mz.style, v => { S.mz.style = v; save(); });
      const g2 = el('div', p, { className: 'acts' }); el('button', g2, { className: 'big', textContent: 'Bắt đầu massage' }).onclick = () => massage();
      lights(p);
    }
    if (open === 'me') body(p);
  }
  $('px').onclick = () => { const o = open; panel(null); $('t-' + o).focus(); };
  const pick = a => a[Math.floor(Math.random() * a.length)], other = (a, c) => pick(a.filter(x => x.id !== c)).id;
  $('pr').onclick = () => { if (open === 'bed') { S.bed = other(BEDS, S.bed); S.wall = S.blanket = ''; setBed(); } if (open === 'sleep' || open === 'cos') { const id = other(forSex(open === 'cos' ? COS : SLEEP, S.sex), S.outfit); S.dye[(S.sex === 'm' ? 'm:' : '') + id] = pick(DYES); pickO(id); } if (open === 'acc') { const t = {}; forSex(ACCS, S.sex).forEach(a => { if (Math.random() < .5) t[a.slot] = a.id; }); S.acc = Object.values(t); dress(); } if (open === 'room') { S.time = pick(Object.keys(TIMES)); S.rain = Math.random() < .4; S.wall = pick(['#f2a7a0', '#e9a3b5', '#f3d08a', '#a9c08f', '#8fc7bb', '#9fcfe0']); paint(); drawView(clk); clock(); if (S.rain) audio(); wet(); } save(); fillPanel(); };
  $('bMus').onclick = toggleMusic; $('bCat').onclick = callCat; $('bHide').onclick = hide; $('bHelp').onclick = () => say(matchMedia('(pointer:coarse)').matches ? 'Kéo cần tròn để đi, vuốt trên phòng để xoay, chụm hai ngón để phóng. Lại gần đồ vật sẽ hiện nút.' : 'WASD hoặc phím mũi tên để đi, Shift để chạy, kéo chuột để xoay, lăn để phóng. E, F, R để dùng đồ vật, 1 đến 4 để tạo dáng, C gọi mèo, H ẩn giao diện.', 9000);

  // TV
  let vid = null, vurl = '', tvT = 0, tvK = '', tvN = 0, osd = 0;
  function watchTV() { sit('tv'); if (!S.tv) tvOn(true); audio(); osd = clk + 2.5; vplay(); }
  function vplay() { if (vid) { vid.volume = S.tvS / 100; vid.muted = !S.tvS; if (S.tv) vid.play().catch(() => {}); else vid.pause(); } }
  function tvOn(v) { S.tv = v; osd = clk + 2.5; vplay(); save(); }
  function dropVid() { if (vid) { vid.onerror = vid.onloadeddata = null; vid.pause(); vid.removeAttribute('src'); vid.load(); URL.revokeObjectURL(vurl); vid = null; } }
  function channel(d, i) { dropVid(); S.ch = i ?? (S.ch + d + CHANNELS.length) % CHANNELS.length; S.tv = true; osd = clk + 2.5; if (ac && S.tvS) note(880, ac.currentTime, .08, .05); save(); if (open === 'room') fillPanel(); }
  function openVid(f) { if (!f) return; dropVid(); const v = vid = document.createElement('video'); v.loop = v.playsInline = true; vurl = v.src = URL.createObjectURL(f); S.tv = true; audio(); v.onerror = () => { dropVid(); say('Trình duyệt không mở được video này. Bạn thử file .mp4 nhé.'); if (open === 'room') fillPanel(); }; v.onloadeddata = () => { say('Đang phát video của bạn trên TV.', 2600); }; vplay(); if (open === 'room') fillPanel(); }
  function tvStep(dt) {
    const k = S.tv ? 1 : 0; R.tvM.color.setScalar(S.tv ? (mode === 'sleep' ? .5 : .95) : 0); R.tvLed.color.set(S.tv ? '#36c9a0' : '#e4572e'); const c = CHANNELS[S.ch]; R.tvL.color.set(vid ? '#b8c8dc' : c.c); R.tvL.intensity += (k * (mode === 'sleep' ? .25 : .6) * (S.ch === 2 && !vid ? .85 + Math.sin(clk * 9) * .1 + Math.sin(clk * 23) * .06 : 1) - R.tvL.intensity) * Math.min(1, dt * 8);
    if (!S.tv || (tvT += dt) < (vid ? .033 : .07)) return; tvT = 0; const g = R.tvC.getContext('2d'); g.textAlign = 'left';
    if (vid) { g.fillStyle = '#000'; g.fillRect(0, 0, TVW, TVH); const w = vid.videoWidth, h = vid.videoHeight; if (w && vid.readyState > 1) { const q = Math.min(TVW / w, TVH / h); g.drawImage(vid, (TVW - w * q) / 2, (TVH - h * q) / 2, w * q, h * q); } } else c.draw(g, clk);
    if (clk < osd) { g.textAlign = 'left'; g.font = '600 20px "Be Vietnam Pro",sans-serif'; const s = vid ? 'Video của bạn' : `Kênh ${S.ch + 1}: ${c.n}`; g.fillStyle = 'rgba(20,10,16,.78)'; g.fillRect(14, 308, g.measureText(s).width + 28, 38); g.fillStyle = '#fff'; g.fillText(s, 28, 334); }
    R.tvT.needsUpdate = true;
    // tiếng nền của kênh, chỉ khi đang ngồi xem
    if (ac && watching() && S.tvS && !vid && clk > tvN) { const v = S.tvS / 100, n = ac.currentTime; if (S.ch === 2) { tvN = clk + .05 + Math.random() * .22; note(900 + Math.random() * 2400, n, .025, .05 * v, 'square'); } else if (S.ch === 1) { tvN = clk + .3 + Math.random() * .9; const f = 340 + Math.random() * 420; note(f, n, .12, .06 * v); note(f * 1.5, n + .06, .1, .04 * v); } else if (S.ch === 3) { const m = [0, 4, 7, 9, 7, 4, 2, 7], i = Math.floor(clk / .24); tvN = (i + 1) * .24; note(hz(m[i % 8] + (i % 16 > 7 ? 5 : 0)), n, .2, .05 * v, 'triangle'); } else if (S.ch === 4) { tvN = clk + 2.6; [0, 7, 12].forEach((q, i) => note(hz(q), n + i * .22, 1.1, .05 * v)); } else { tvN = clk + 1.4; note(hz([0, 5, 7, 3][Math.floor(clk / 1.4) % 4] - 5), n, 1.3, .04 * v, 'triangle'); note(hz(12), n + .7, .3, .02 * v); } }
  }
  function tvUI(p) {
    seg(p, 'TV', [[true, 'Bật'], [false, 'Tắt']], () => S.tv, tvOn); seg(p, 'Kênh', CHANNELS.map((c, i) => [i, c.n]), () => vid ? -1 : S.ch, i => channel(0, i));
    const a = el('div', p, { className: 'acts' }); const lb = el('label', a, { className: 'big file', textContent: 'Mở video của bạn' }), f = el('input', lb, { type: 'file', accept: 'video/*', id: 'tvfile' }); f.onchange = () => openVid(f.files[0]); el('button', a, { className: 'big', textContent: 'Ngồi xem TV' }).onclick = watchTV;
    const rl = el('label', p, { className: 'rng' }); el('span', rl, { textContent: 'Tiếng TV' }); const ri = el('input', rl, { type: 'range', id: 'r-tv', min: 0, max: 100, step: 5, value: S.tvS }), o = el('output', rl, { textContent: S.tvS + '%' }); ri.oninput = () => { S.tvS = +ri.value; o.textContent = S.tvS + '%'; vplay(); save(); };
  }

  // Mèo
  function catStep(dt, t) {
    const g = cat.g, p = g.position; cat.t -= dt; let go = null, sp = .55; if (cat.st === 'bed') { p.set(bed.w && bed.w < 1.5 ? .46 : .55, bed.h + .13, BZ + .55); g.rotation.y = 2.4; } else p.y = 0;
    if (cat.st === 'idle' && cat.t < 0) { cat.st = 'walk'; cat.to = [T.MathUtils.lerp(-2.7, 1.6, Math.random()), T.MathUtils.lerp(-.2, 2.9, Math.random())]; } if (cat.st === 'walk') go = cat.to; if (cat.st === 'come') { go = [pos.x, pos.z]; sp = 1.7; } if (cat.st === 'pet' && cat.t < 0) { cat.st = 'idle'; cat.t = 4; }
    let mv = 0; if (go) { const dx = go[0] - p.x, dz = go[1] - p.z, d = Math.hypot(dx, dz); if (d < (cat.st === 'come' ? .6 : .1)) { cat.st = 'idle'; cat.t = 3 + Math.random() * 6; } else { mv = 1; p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; if (p.z < -.35 && Math.abs(p.x) < 1.6) p.z = -.35; g.rotation.y += wrap(Math.atan2(dx, dz) - g.rotation.y) * Math.min(1, dt * 7); } }
    const sl = cat.st === 'bed', si = cat.st === 'idle' || cat.st === 'pet', f = sp * 13; cat.b.rotation.x += ((si ? -.55 : 0) - cat.b.rotation.x) * .12; cat.b.position.y += ((sl ? .05 : si ? .19 : .2) - cat.b.position.y) * .12; cat.h.rotation.x = si ? .5 + (cat.st === 'pet' ? Math.sin(t * 9) * .12 : 0) : sl ? .35 : 0; cat.legs.forEach((l, i) => l.rotation.x = mv ? Math.sin(t * f + (i % 3 ? Math.PI : 0)) * .6 : sl ? (i % 2 ? -1.4 : 1.4) : si ? (i % 2 ? .5 : -1.0) : 0); cat.tail.rotation.z = Math.sin(t * 2.3) * .35; const e = sl || cat.st === 'pet' || t % 5.3 < .12; cat.eyes.forEach(q => q.scale.y = e ? .15 : 1);
  }

  // Vòng lặp
  let clk = 0, last = 0, rainT = 0, zT = 0, slow = 0, frames = 0;
  function tick(dt) {
    clk += dt; let ix = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + joy.x, iz = (keys.d ? 1 : 0) - (keys.u ? 1 : 0) + joy.y; const l = Math.hypot(ix, iz), want = S.in && mode === 'walk' && l > .12;
    if (want) { if (open) panel(null); emote = null; const a = Math.atan2(ix, iz) + V.yaw, v = (keys.run ? 3.1 : 1.75) * Math.min(1, l); step(Math.sin(a) * v * dt, Math.cos(a) * v * dt); face += wrap(a - face) * Math.min(1, dt * 11); } moving += ((want ? 1 : 0) - moving) * Math.min(1, dt * 10);
    if (mode === 'walk') place(); pose(clk, dt); if (mate) pose(clk, dt, mate, S.mz.role === 'get' ? 'giver' : 'recv'); light(dt); camera(dt); ease = null; catStep(dt, clk); tvStep(dt);
    R.doors.forEach((d, i) => { const o = open === 'sleep' || open === 'cos' || open === 'acc'; d.rotation.y += ((o ? (i ? 1.75 : -1.75) : 0) - d.rotation.y) * Math.min(1, dt * 5); }); if (music.on) R.disc.rotation.y -= dt * 3.4; R.arm.rotation.y += ((music.on ? -.62 : 0) - R.arm.rotation.y) * Math.min(1, dt * 4); tune();
    if (!calm) { R.sway.forEach((q, i) => q.rotation.z = Math.sin(clk * .9 + i) * .05); const u = bedG.userData; u.sway?.forEach((q, i) => q.rotation.z = Math.sin(clk * 1.1 + i * 1.7) * .05); u.birds?.forEach((q, i) => q.position.y = 1.16 + Math.max(0, Math.sin(clk * 3 + i * 2) - .8) * .16); if (u.globe) u.globe.rotation.y += dt * .25; }
    if (S.rain && (rainT += dt) > .08) { rainT = 0; drawView(clk); }
    if (mode === 'sleep') { if (S.snore && clk > snT) { snT = clk + 3.9; snore(); fx('khò', { x: .15, z: BZ - .7 }, bed.h + .5); setTimeout(() => mode === 'sleep' && fx('khò', { x: .15, z: BZ - .7 }, bed.h + .5), 750); } if (!S.snore && (zT += dt) > 1.5) { zT = 0; fx('z', { x: .1, z: BZ - .7 }, bed.h + .45); } if (clk > dreamT) { say('Đang mơ: ' + bed.dream[dreamN++ % 3], 7600); dreamT = clk + 11; } }
    if (mode === 'massage' && clk > mT) { mT = clk + 6; say(MSAY[S.mz.style][mN++ % 3], 3600); }
    if (S.in) { hints(); const r = me.root.position, [x, y] = toScreen(r.x, mode === 'sit' || mode === 'massage' && S.mz.role === 'get' ? 1.72 : 2.12, r.z), n = $('tagn'); n.hidden = watching() || mode === 'sleep' || mode === 'lie' || !!open; n.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }
  }
  function frame(ms) { requestAnimationFrame(frame); if (window.__hold) return; const raw = (ms - last) / 1000; last = ms; const dt = Math.min(.05, raw || .016); tick(dt); ren.render(scene, cam); if (queue.length) { const [k, i, im, key] = queue.shift(); const s = shots[key] ||= shoot(k, i); if (s) im.src = s; } else if (raw < .5 && ++frames < 400) { slow += raw > .034 ? 1 : 0; if (frames === 120 && slow > 80) { ren.setPixelRatio(1); size(); } } }

  dress(); setBed();
  const sexB = [...document.querySelectorAll('#sex button')];
  function showStart() { const x = S.sex; sexB.forEach(b => b.setAttribute('aria-pressed', b.dataset.x === x)); $('more').hidden = $('go').hidden = !x; $('msg').textContent = x ? 'Tủ đồ ' + (x === 'm' ? 'nam' : 'nữ') + ' đã sẵn sàng. Chỉnh thêm nếu muốn, rồi vào phòng.' : 'Chọn nhân vật của bạn trước nhé.'; $('me0').textContent = ''; if (x) body($('me0')); }
  sexB.forEach(b => { b.onclick = () => { setSex(b.dataset.x); showStart(); }; queue.push(['sex', b.dataset.x, b.firstElementChild, 'sex' + b.dataset.x]); }); $('name').value = S.name; $('name').oninput = e => { S.name = e.target.value.trim(); save(); clock(); };
  function enter() { S.in = true; $('start').hidden = true; $('hud').hidden = false; clock(); save(); cv.focus({ preventScroll: true }); wet(); }
  $('go').onclick = () => { enter(); audio(); wet(); say(matchMedia('(pointer:coarse)').matches ? 'Kéo cần tròn để đi. Các nút bên dưới để đổi giường và thay đồ.' : 'Dùng WASD để đi, kéo chuột để xoay. Các nút bên dưới để đổi giường và thay đồ.', 6000); };
  $('name').onkeydown = e => { if (e.key === 'Enter' && S.sex) $('go').click(); };
  showStart(); $('go').disabled = false; clock(); drawView(0);
  window.claude?.hot?.snapshot?.(() => ({ ...S, time: mode === 'sleep' ? preSleep : S.time, x: pos.x, z: pos.z }));
  const boot = d => { if (d && d.bed) { load(d); pos.set(S.x, 0, S.z); dress(); setBed(); drawView(0); $('name').value = S.name; showStart(); if (S.in) enter(); } };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data); S.in = S.in && !$('hud').hidden;
  document.fonts?.load?.('74px "Paytone One"', 'Ở đây có quy trình 14 bước. Bước cuối là bước vào trái tym em.').then(() => { const q = R.signT; if (q.redraw) { q.redraw(); q.needsUpdate = true; } }).catch(() => {});
  window.__g = { S, watchTV, channel, openVid, lie, rise, massage, snore, audio, mode: () => mode, tick, render: () => ren.render(scene, cam), panel, setSex, showStart, sleep, wake, sit, stand, pickO, do_, setBed, shoot, enter, pos, drawView, look: (a, b, c) => { yaw = a; pit = b; dist = c; }, step, dress, keys, near: () => near };
  requestAnimationFrame(frame);
}
}
