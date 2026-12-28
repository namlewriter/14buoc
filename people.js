// Nhân vật (người lớn), tóc, trang phục, phụ kiện
const SKINS = ['#ffe0c9', '#f6c7a1', '#e0a578', '#b97a50', '#7d4c30'];
const HAIRC = ['#1d1718', '#4a2a1c', '#94552b', '#e3b866', '#d6557c', '#3f8f94', '#e9e6e8'];
const HAIRS = { f: [['long', 'Dài'], ['bob', 'Bob'], ['tail', 'Đuôi ngựa'], ['bun', 'Búi'], ['curl', 'Xoăn'], ['short', 'Tém']], m: [['short', 'Ngắn'], ['part', 'Rẽ ngôi'], ['spike', 'Vuốt dựng'], ['curl', 'Xoăn'], ['bun', 'Búi'], ['bob', 'Dài ngang vai']] };
const DYES = ['#c2255c', '#f28fa9', '#f4b740', '#2f8f6b', '#2b9aa8', '#33538f', '#f3efe9', '#3a2b33'];

// g: 'f' chỉ nữ, 'm' chỉ nam, bỏ trống là cả hai. nm, cm: tên và màu gốc bản nam
const SLEEP = [
  { id: 'gown', n: 'Váy ngủ cotton', c: '#f3efe9', g: 'f' }, { id: 'bo', n: 'Đồ bộ hoa', c: '#f28fa9', g: 'f' },
  { id: 'tee', n: 'Áo thun quần caro', c: '#2b9aa8', g: 'm' }, { id: 'tank', n: 'Ba lỗ quần đùi', c: '#f3efe9', g: 'm' }, { id: 'henley', n: 'Áo cổ trụ quần jogger', c: '#2f8f6b', g: 'm' },
  { id: 'silk', n: 'Pijama lụa', c: '#c2255c', cm: '#33538f' }, { id: 'stripe', n: 'Pijama kẻ sọc', c: '#f28fa9', cm: '#33538f' },
  { id: 'robe', n: 'Áo choàng bông', c: '#f3efe9', cm: '#33538f' }, { id: 'yukata', n: 'Yukata', c: '#2b9aa8', cm: '#3a2b33' },
  { id: 'hoodie', n: 'Hoodie quần nỉ', c: '#f4b740' }, { id: 'bear', n: 'Liền thân gấu', c: '#94552b' }, { id: 'dino', n: 'Liền thân khủng long', c: '#2f8f6b' }];
const COS = [
  { id: 'fairy', n: 'Tiên hoa', c: '#f28fa9', g: 'f' }, { id: 'cowboy', n: 'Cao bồi', c: '#c2255c', g: 'm' },
  { id: 'witch', n: 'Phù thủy', nm: 'Pháp sư', c: '#3a2b33', cm: '#33538f' }, { id: 'royal', n: 'Nữ hoàng', nm: 'Nhà vua', c: '#2b9aa8', cm: '#33538f' },
  { id: 'vamp', n: 'Nữ bá tước ma cà rồng', nm: 'Bá tước ma cà rồng', c: '#c2255c' }, { id: 'knight', n: 'Nữ hiệp sĩ', nm: 'Hiệp sĩ', c: '#c2255c', cm: '#33538f' },
  { id: 'angel', n: 'Thiên thần', c: '#f3efe9' }, { id: 'fox', n: 'Hồ ly', c: '#c2255c', cm: '#33538f' },
  { id: 'pirate', n: 'Nữ cướp biển', nm: 'Cướp biển', c: '#c2255c' }, { id: 'ninja', n: 'Nữ ninja', nm: 'Ninja', c: '#c2255c', cm: '#33538f' },
  { id: 'astro', n: 'Phi hành gia', c: '#f3efe9' }, { id: 'detect', n: 'Nữ thám tử', nm: 'Thám tử', c: '#94552b' },
  { id: 'chef', n: 'Đầu bếp', c: '#f3efe9' }, { id: 'robot', n: 'Robot bìa các-tông', c: '#94552b' }];
const forSex = (l, x) => l.filter(o => !o.g || o.g === x), nameOf = (o, x) => x === 'm' && o.nm || o.n, colOf = (o, x) => x === 'm' && o.cm || o.c, dyeKey = (o, x) => (x === 'm' ? 'm:' : '') + o.id;
const ACCS = [
  { id: 'cap', n: 'Mũ ngủ', slot: 'top' }, { id: 'ears', n: 'Tai mèo', slot: 'top' }, { id: 'mask', n: 'Bịt mắt ngủ', slot: 'brow' },
  { id: 'glass', n: 'Kính tròn', slot: 'eye' }, { id: 'teddy', n: 'Ôm gấu bông', slot: 'hold' }, { id: 'pillow', n: 'Ôm gối', slot: 'hold' },
  { id: 'bunny', n: 'Dép thỏ', slot: 'foot' }, { id: 'bow', n: 'Nơ cài tóc', slot: 'top', g: 'f' }, { id: 'beard', n: 'Râu quai nón', slot: 'chin', g: 'm' }];
const mix = (c, d, k) => '#' + new T.Color(c).lerp(new T.Color(d), k).getHexString(T.SRGBColorSpace);
const dark = c => mix(c, '#1a0d14', .35), pale = c => mix(c, '#ffffff', .55);

function buildPerson(L) {
  const root = new T.Group(), J = { root };
  const male = L.sex === 'm', B = male ? { sh: 1.16, hip: .93, arm: .208, w: .147 } : { sh: .94, hip: 1.05, arm: .174, w: .127 }; root.scale.setScalar(male ? 1.05 : .98);
  const skin = M(SKINS[L.skin], { roughness: .7 }), hairM = M(HAIRC[L.hairC], { roughness: .6 });
  J.hips = grp(root, 0, .88, 0); J.body = grp(J.hips);
  J.head = grp(J.body, 0, .71, 0);
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    J['a' + k] = grp(J.body, s * B.arm, .43, 0); J['f' + k] = grp(J['a' + k], 0, -.26, 0);
    J['l' + k] = grp(J.hips, s * .088, -.02, 0); J['s' + k] = grp(J['l' + k], 0, -.41, 0);
  }
  const both = f => { f('L', 1); f('R', -1); };
  const shell = (mat, add = 0, hem = -.1, flare = 0) => {
    const p = [[.158 * B.hip + add + flare, hem], [.166 * B.hip + add + flare * .5, 0], [B.w + add, .17], [.165 * B.sh + add, .34], [.155 * B.sh + add, .43], [.075 + add, .5], [.05, .52]];
    const curve = new T.SplineCurve(p.map(q => new T.Vector2(...q))).getPoints(26).map(v => [Math.max(.03, v.x), v.y]);
    const m = put(lathe(curve, 0, TAU, 2), mat, 0, 0, 0, J.body); m.scale.z = .7; m.material.side = T.DoubleSide; return m;
  };
  shell(skin, -.012);
  put(cyl(.047, .053, .14), skin, 0, .55, 0, J.body);
  // Đầu
  const H = J.head;
  put(ball(.145, 32, 24), skin, 0, 0, 0, H).scale.set(.94, 1.06, .96); if (male) put(ball(.1, 24, 16), skin, 0, -.072, .03, H).scale.set(1.08, .82, .98);
  J.eyes = [];
  both((k, s) => {
    const e = grp(H, s * .052, -.008, .131);
    const b = put(ball(.0185), M('#2a171d', { roughness: .25 }), 0, 0, 0, e, false); b.scale.set(.85, male ? 1.08 : 1.35, .45); if (!male) for (const q of [0, 1]) { const l = put(cap(.0028, .016), M('#2a171d'), s * (.013 + q * .005), .019 - q * .008, .003, e, false); l.rotation.z = -s * (.75 + q * .4); }
    put(ball(.006), glow('#ffffff', .7), s * .004 + .004, .01, .008, e, false);
    J.eyes.push(e);
    const br = put(cap(male ? .0075 : .004, .03), hairM, s * .053, .044, .131, H, false); br.rotation.set(0, s * .3, Math.PI / 2 - s * .12);
    if (!male) put(ball(.022), M(mix(SKINS[L.skin], '#e8506e', .35)), s * .083, -.045, .108, H, false).scale.set(1, .6, .3);
  });
  put(ball(.011), M(mix(SKINS[L.skin], '#c0603f', .22)), 0, -.028, .141, H, false);
  const mouth = put(ring(.021, .0038, Math.PI), M(male ? '#8a4038' : '#c2255c'), 0, -.05, male ? .131 : .128, H, false); mouth.rotation.z = Math.PI; mouth.rotation.x = .15; J.mouth = mouth;
  // Tay chân trần
  const limb = (a, b, len) => memo(`l${a},${b},${len}`, () => { const q = []; for (let i = 0; i <= 5; i++) { const t = -Math.PI / 2 + i / 5 * Math.PI / 2; q.push([Math.max(.001, Math.cos(t) * b), -len + Math.sin(t) * b]); } q.push([(a + b) / 2 + .002, -len / 2]); for (let i = 0; i <= 5; i++) { const t = i / 5 * Math.PI / 2; q.push([Math.max(.001, Math.cos(t) * a), Math.sin(t) * a * .8]); } return lathe(q, 0, TAU, 1.1, 22); });
  const arm = (mat, r1, r2, only) => { const m = only ? r1 : (r1 + r2) / 2; both(k => { put(limb(r1, m, only ? .2 : .26), mat, 0, 0, 0, J['a' + k]); if (!only) put(limb(m, r2, .2), mat, 0, 0, 0, J['f' + k]); }); };
  const leg = (mat, r1, r2) => { const m = (r1 + r2) / 2; both(k => { put(limb(r1, m, .41), mat, 0, 0, 0, J['l' + k]); put(limb(m, r2, .35), mat, 0, 0, 0, J['s' + k]); }); };
  arm(skin, male ? .05 : .041, male ? .042 : .034); leg(skin, .07, .05);
  both(k => { const h = put(ball(.045), skin, 0, -.255, .005, J['f' + k]); h.scale.set(.8, 1.15, .9); });
  const shoes = (mat, boot) => both(k => {
    const f = put(cap(.05, .11), mat, 0, -.4, .045, J['s' + k]); f.rotation.x = Math.PI / 2; f.scale.set(.95, 1, .85);
    if (boot) put(cyl(.082, .066, .26), mat, 0, -.26, 0, J['s' + k]);
  });
  const skirt = (len, flare, mat, z = .72, top = .13) => {
    const g = J.skirt || (J.skirt = grp(J.hips)); J.skirtLen = Math.max(J.skirtLen || 0, len);
    const r = .165 * B.hip + .02;
    const m = put(lathe([[r + flare, -len], [r + flare * .97, -len + .02], [r + flare * .5, -len * .5], [r + .008, -.03], [top + .035, top]], 0, TAU, 2.4), mat, 0, 0, 0, g);
    m.material.side = T.DoubleSide; m.scale.z = z;
    const d = put(new T.CircleGeometry(r + flare * .98, 32), mat, 0, -len + .015, 0, g, false); d.rotation.x = Math.PI / 2; d.scale.y = z; (J.hemDiscs ||= []).push(d); d.visible = false; return m;
  };
  const hood = (mat, r = .185, open = .95) => {
    const m = put(memo('h' + r + open, () => new T.SphereGeometry(r, 30, 20, 0, TAU, open, Math.PI - open)), mat, 0, 0, -.012, H);
    m.rotation.x = Math.PI / 2 + .1; m.material.side = T.DoubleSide;
    const e = put(ring(r * Math.sin(open), .012), mat, 0, 0, 0, m); e.rotation.x = Math.PI / 2; e.position.y = r * Math.cos(open); return m;
  };
  const belt = (mat, y = .13, h = .05, r = .165) => { const m = put(cyl(r, r + .004, h, 32), mat, 0, y, 0, J.body); m.scale.z = .74; return m; };
  const buttons = (mat, n = 4, z = .128) => { for (let i = 0; i < n; i++) put(ball(.0105, 10, 8), mat, 0, .33 - i * .1, z - (i === 1 || i === 2 ? .012 : 0), J.body, false); };
  const collar = (mat, y = .455) => both((k, s) => { const c = put(rbox(.085, .055, .014, .006), mat, s * .05, y, .098, J.body); c.rotation.set(-.55, s * .3, s * -.65); });
  const cuffs = (mat, r = .062) => both(k => put(cyl(r, r, .035), mat, 0, -.19, 0, J['f' + k]));
  const cape = (mat, len, w = .2) => {
    const m = put(lathe([[.3 + w * .4, -len], [.27 + w * .2, -len * .5], [.215, .2], [.2, .4], [.11, .49]], Math.PI * .56, Math.PI * .88, 1.4), mat, 0, 0, 0, J.body);
    m.scale.z = .85; m.material.side = T.DoubleSide; J.cape = m; return m;
  };
  const o = [...SLEEP, ...COS].find(x => x.id === L.outfit) || SLEEP[0], c = L.dye[dyeKey(o, L.sex)] || colOf(o, L.sex);
  let hat = false, hooded = false, foot = 'slip';
  const gold = M('#e6b13c', { metalness: .7, roughness: .3 }), steel = M('#b9c3cb', { metalness: .75, roughness: .3 }), white = M('#f7f4f2'), ink = M('#2a2228');
  const beard = (m, long) => { const q = put(memo('beard', () => new T.SphereGeometry(.158, 28, 14, 0, Math.PI, 2.02, .95)), m, 0, .006, .0, H); q.material.side = 2; const u = put(tube([[-.035, -.049, .134], [0, -.037, .145], [.035, -.049, .134]], .0095, 12), m, 0, 0, 0, H, false); if (long) { const l = put(cyl(.1, .02, .3, 20), m, 0, -.25, .09, H); l.scale.z = .5; l.rotation.x = -.15; } };
  const shorts = m => both(k => put(cyl(.09, .108, .3, 24), m, 0, -.12, 0, J['l' + k]));
  const W = {
    silk() { const m = M(c, { roughness: .32 }), t = M(pale(c), { roughness: .4 }); shell(m, .016, -.13, .012); arm(m, .058, .054); leg(m, .088, .076); collar(t); cuffs(t); buttons(t);
      put(rbox(.07, .07, .01, .005), t, .075, .32, .12, J.body).rotation.y = .3; },
    stripe() { const m = cloth('stripe', '#f7f4f2', c), t = M(c); shell(m, .018, -.14, .014); arm(m, .06, .056); leg(m, .09, .08); collar(t); cuffs(t); buttons(t); },
    bo() { const m = cloth('flower', c, '#fffaf4'); shell(m, .02, -.13, .02); arm(m, .064, 0, 1); both(k => put(cyl(.064, .08, .07), m, 0, -.2, 0, J['a' + k])); leg(m, .096, .094); buttons(white, 3); },
    gown() { const m = cloth('dot', c, mix(c, '#f28fa9', .5)), t = M(pale(mix(c, '#f28fa9', .4))); shell(m, .012); skirt(.62, .14, m);
      const r = put(ring(.32, .02), t, 0, -.61, 0, J.skirt); r.rotation.x = Math.PI / 2; r.scale.y = .72;
      both(k => put(ball(.08), m, 0, -.05, 0, J['a' + k])); belt(t, .2, .025, .16); const n = put(ring(.078, .014), t, 0, .485, 0, J.body); n.rotation.x = Math.PI / 2; },
    robe() { const m = M(c, { roughness: 1 }), t = M(mix(c, '#c2255c', .22), { roughness: 1 }); shell(m, .034); skirt(.46, .06, m); arm(m, .074, .076); belt(t, .13, .055, .185); cuffs(t, .084);
      both((k, s) => { const l = put(tube([[s * .07, .5, .02], [s * .07, .42, .115], [s * .03, .28, .135], [-s * .01, .15, .14]], .026), t, 0, 0, 0, J.body); const e = put(cap(.013, .15), t, s * .03, .03, .15, J.body); e.rotation.z = s * .18; }); },
    yukata() { const m = cloth('wave', c, pale(c)), t = M('#f4b740'); shell(m, .02); skirt(.72, .02, m, .74); arm(m, .062, 0, 1);
      both(k => { const w = put(rbox(.055, .27, .2, .02), m, 0, -.09, -.05, J['f' + k]); }); belt(t, .16, .12, .172); put(rbox(.18, .15, .06, .025), t, 0, .18, -.15, J.body);
      both((k, s) => put(tube([[s * .06, .5, .02], [s * .055, .42, .11], [-s * .02, .24, .125]], .012), white, 0, 0, 0, J.body)); },
    hoodie() { const m = M(c, { roughness: 1 }), p = cloth('plaid', '#f7f4f2', dark(c)); shell(m, .042, -.1, .01); arm(m, .074, .068); leg(p, .092, .082); cuffs(M(dark(c)), .068);
      const h = put(ring(.095, .04), m, 0, .5, -.03, J.body); h.rotation.x = Math.PI / 2 - .3; put(rbox(.2, .11, .03, .014), M(mix(c, '#1a0d14', .12)), 0, .07, .135, J.body);
      both((k, s) => put(cap(.005, .1), white, s * .035, .38, .155, J.body)); },
    bear() { const m = M(c, { roughness: 1 }), t = M(pale(c), { roughness: 1 }); shell(m, .05, -.13, .015); arm(m, .078, .076); leg(m, .105, .1); hood(m, .2); hooded = true;
      both((k, s) => { put(ball(.06), m, s * .135, .155, -.01, H).scale.z = .6; put(ball(.036), t, s * .137, .155, .022, H).scale.z = .5; });
      put(ball(.13), t, 0, .15, .07, J.body).scale.set(.95, 1.25, .86); put(ball(.055), m, 0, -.03, -.19, J.hips); foot = m; },
    dino() { const m = M(c, { roughness: 1 }), t = M(mix(c, '#f7e9a0', .7), { roughness: 1 }), s2 = M('#f4b740'); shell(m, .05, -.13, .015); arm(m, .078, .076); leg(m, .105, .1); hood(m, .2); hooded = true;
      put(ball(.13), t, 0, .15, .07, J.body).scale.set(.95, 1.25, .86);
      for (const [y, z, r, p] of [[.2, .02, .045, H], [.16, -.13, .05, H], [.03, -.205, .05, H], [.4, -.17, .05, J.body], [.24, -.17, .05, J.body], [.08, -.18, .045, J.body]]) { const q = put(cyl(0, r, .1, 4), s2, 0, y, z, p); q.rotation.x = p === H ? -Math.atan2(-z, y) : -1.4; }
      both((k, s) => { put(ball(.032), white, s * .08, .19, .06, H); put(ball(.015), ink, s * .083, .198, .087, H); });
      const tl = put(cyl(.09, .012, .5, 16), m, 0, -.16, -.32, J.hips); tl.rotation.x = 1.05; tl.scale.x = .85; J.tail = tl; foot = m; },

    tee() { const m = M(c), p = cloth('plaid', '#f7f4f2', '#c2255c'); shell(m, .024, -.12, .008); arm(m, .068, 0, 1); both(k => put(cyl(.066, .076, .07), m, 0, -.19, 0, J['a' + k])); leg(p, .094, .086); const n = put(ring(.078, .012), M(dark(c)), 0, .487, 0, J.body); n.rotation.x = Math.PI / 2; put(flat(starPts(.05), .006), M(pale(c)), 0, .3, .135, J.body); },
    tank() { const m = M(c), p = cloth('stripe', '#33538f', '#f7f4f2'), t = M(dark(c)); shell(m, .016, -.1, .006); shorts(p); both((k, s) => { const q = put(ring(.066, .01), t, s * .01, -.01, 0, J['a' + k]); q.rotation.y = Math.PI / 2; }); const n = put(ring(.08, .011), t, 0, .482, 0, J.body); n.rotation.x = Math.PI / 2; },
    henley() { const m = M(c, { roughness: 1 }), j = M('#8a8f96', { roughness: 1 }), t = M(dark(c)); shell(m, .03, -.13, .016); arm(m, .062, .056); cuffs(t); leg(j, .086, .072); both(k => put(cyl(.076, .07, .05), M('#6d7278'), 0, -.33, 0, J['s' + k])); const pk = put(rbox(.045, .17, .012, .005), t, 0, .37, .128, J.body); pk.rotation.x = -.16; for (let i = 0; i < 3; i++) put(ball(.008, 10, 8), white, 0, .43 - i * .055, .128 + i * .009, J.body, false); const n = put(ring(.076, .013), t, 0, .492, 0, J.body); n.rotation.x = Math.PI / 2; both((k, s) => put(cap(.004, .08), white, s * .015, -.13, .15, J.body)); },

    fairy() { const m = M(c), l = M('#5fae6b'), t = M(pale(c)); shell(m, .012); arm(t, .047, .04); leg(t, .074, .054); skirt(.34, .13, t); for (let i = 0; i < 11; i++) { const a = i * TAU / 11, g = grp(J.skirt, 0, .02, 0); g.rotation.y = a; const q = put(ball(.1), i % 2 ? m : M(mix(c, '#ffffff', .25)), 0, -.2, .22, g); q.scale.set(.95, 2.1, .22); q.rotation.x = -.42; } belt(l, .14, .035, .158); both((k, s) => put(ball(.062), m, s * .008, .01, 0, J['a' + k]));
      J.wings = []; const wm = new T.MeshStandardMaterial({ color: '#d8f6f2', emissive: '#7fd8cf', emissiveIntensity: .25, transparent: true, opacity: .62, roughness: .2, side: 2, depthWrite: false }); both((k, s) => { const w = grp(J.body, s * .03, .34, -.13); const u = put(ball(.17), wm, s * .23, .16, 0, w, false); u.scale.set(1.35, .85, .05); u.rotation.z = s * .7; const d = put(ball(.12), wm, s * .19, -.13, 0, w, false); d.scale.set(1.3, .8, .05); d.rotation.z = -s * .6; J.wings.push(w); });
      const h = grp(H, 0, .085, -.01); h.rotation.x = -.18; put(ring(.158, .009), l, 0, 0, 0, h).rotation.x = Math.PI / 2; for (let i = 0; i < 10; i++) { const a = i * TAU / 10, f = grp(h, Math.sin(a) * .16, .01, Math.cos(a) * .16); for (let k = 0; k < 5; k++) put(ball(.017, 10, 8), M(['#ffffff', '#f4b740', '#e8506e'][i % 3]), Math.cos(k * TAU / 5) * .019, Math.sin(k * TAU / 5) * .019, 0, f, false); put(ball(.012, 10, 8), gold, 0, 0, .012, f, false); } hat = true; foot = l; },
    cowboy() { const p = cloth('plaid', c, dark(c)), v = M('#7c4b2c'), j = M('#3d6391'); shell(p, .018, -.08); arm(p, .062, .056); leg(j, .086, .076); both((k, s) => { const q = put(lathe([[.19, -.08], [.175, .15], [.2, .34], [.185, .44], [.1, .505]], s > 0 ? .5 : Math.PI, Math.PI - .5, 1), M('#7c4b2c', { side: 2 }), 0, 0, 0, J.body); q.scale.set(1.07, 1, .82); }); belt(M('#5b3a24'), -.01, .05, .19); put(cyl(.045, .045, .015, 24), gold, 0, -.01, .145, J.body).rotation.x = Math.PI / 2; const b = put(cyl(.02, .12, .13, 4), M('#f4b740'), 0, .43, .075, J.body); b.rotation.set(Math.PI - .25, Math.PI / 4, 0); b.scale.z = .5; const n = put(ring(.074, .02), M('#f4b740'), 0, .5, 0, J.body); n.rotation.x = Math.PI / 2; put(flat(starPts(.036), .008), gold, .095, .33, .137, J.body);
      const h = grp(H, 0, .11, -.01); h.rotation.x = -.1; const bg = memo('brim', () => { const q = new T.CylinderGeometry(.29, .29, .014, 48, 6), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) + 1.6 * a.getX(i) ** 2 * 1.0 - .35 * a.getZ(i) ** 2); q.computeVertexNormals(); return q; }); put(bg, v, 0, 0, 0, h).scale.x = .9; put(cyl(.115, .158, .16, 30), v, 0, .08, 0, h); both((k, s) => put(ball(.06), v, s * .05, .16, 0, h).scale.set(.95, .5, 1.6)); put(cyl(.157, .162, .03, 30), M('#f4b740'), 0, .025, 0, h);
      const la = grp(J.hips, -.2, -.1, .03); la.rotation.set(0, 1.45, 0); for (let i = 0; i < 3; i++) put(ring(.085 + i * .006, .009), M('#e3c48a'), 0, 0, i * .013, la); hat = true; foot = 'boot'; J.bootM = M('#5b3a24'); },
    witch() { const m = M(c), t = M(male ? '#e0a93a' : '#7a3fa0'), g = M('#f4b740'); shell(m, .016); male ? skirt(.74, .07, m) : skirt(.6, .17, m); if (male) beard(M('#e9e6e8'), 1); arm(m, .058, 0, 1); both(k => put(cyl(.05, .11, .24, 20, true), M(c, { side: 2 }), 0, -.1, 0, J['f' + k])); belt(t, .14, .06); put(rbox(.06, .05, .015, .005), g, 0, .14, .13, J.body);
      const b = put(cyl(.33, .34, .014, 40), m, 0, .115, -.02, H); b.rotation.x = -.12; const h = grp(H, 0, .12, -.025); h.rotation.x = -.12; put(cyl(.085, .17, .2, 30), m, 0, .1, 0, h); const q = put(cyl(.012, .086, .2, 24), m, .018, .28, -.02, h); q.rotation.set(-.2, 0, -.25); put(cyl(.156, .172, .045, 30), t, 0, .03, 0, h); put(rbox(.055, .05, .015, .005), g, 0, .035, .168, h);
      const st = grp(J.fR, 0, -.26, .02); st.rotation.x = 1.5; put(cyl(.007, .012, .32, 8), M('#5b3a24'), 0, .12, 0, st); if (male) { st.rotation.x = 0; put(cyl(.014, .018, 1.35, 10), M('#5b3a24'), -.01, .12, .03, st); put(ball(.06), glow('#7fe3dc', .7), -.01, .86, .03, st); } if (!male) put(flat(starPts(.04), .012), glow('#ffd766', .8), 0, .3, -.006, st); hat = true; foot = M(dark(c)); },
    knight() { shell(steel, .028, -.06); arm(M('#6f7a83', { metalness: .5, roughness: .5 }), .055, .05); leg(M('#6f7a83', { metalness: .5, roughness: .5 }), .082, .068); both((k, s) => { put(ball(.095), steel, s * .012, .0, 0, J['a' + k]).scale.y = .8; put(cyl(.062, .05, .15), steel, 0, -.12, 0, J['f' + k]); put(ball(.07), steel, 0, .0, .03, J['s' + k]).scale.z = .8; put(cyl(.076, .06, .28), steel, 0, -.21, 0, J['s' + k]); });
      skirt(.26, .05, M(c)); belt(M('#5b3a24'), .1, .045, .175); put(flat([[0, .09], [.065, .06], [.055, -.03], [0, -.085], [-.055, -.03], [-.065, .06]], .01), M(c), 0, .29, .13, J.body); cape(M(dark(c)), .55);
      hood(steel, .185, 1.0); const v = put(memo('visor', () => new T.SphereGeometry(.196, 26, 8, 0, Math.PI, .85, .5)), steel, 0, 0, 0, H); v.rotation.x = -.62; v.material.side = 2; const pl = put(tube([[0, .18, .02], [0, .3, -.02], [0, .3, -.16], [0, .16, -.27]], .03), M(c), 0, 0, 0, H);
      const sw = grp(J.hips, .2, .02, -.05); sw.rotation.x = .5; put(rbox(.035, .7, .014, .005), steel, 0, -.35, 0, sw); put(rbox(.15, .03, .03, .01), gold, 0, .01, 0, sw).rotation.y = 1.57; put(cyl(.014, .014, .13, 10), M('#5b3a24'), 0, .08, 0, sw); put(ball(.024), gold, 0, .16, 0, sw); hooded = hat = true; foot = steel; },
    astro() { const m = M(c, { roughness: .6 }), t = M('#e4572e'), g = M('#aab4bb'); shell(m, .06, -.13); arm(m, .082, .08); leg(m, .108, .1); both(k => { put(cyl(.088, .088, .03), t, 0, -.2, 0, J['a' + k]); put(cyl(.086, .086, .04), g, 0, -.18, 0, J['f' + k]); put(cyl(.112, .112, .03), t, 0, -.3, 0, J['l' + k]); });
      put(rbox(.3, .42, .16, .05), g, 0, .28, -.23, J.body); put(rbox(.18, .11, .045, .012), g, 0, .26, .155, J.body); put(ball(.014), glow('#e4572e'), -.05, .28, .18, J.body); put(ball(.014), glow('#36c9a0'), 0, .28, .18, J.body); put(ball(.014), glow('#ffd766'), .05, .28, .18, J.body);
      const n = put(ring(.13, .03), g, 0, .54, 0, J.body); n.rotation.x = Math.PI / 2; const gl = put(ball(.235, 32, 24), new T.MeshStandardMaterial({ color: '#cfeff5', transparent: true, opacity: .2, roughness: .05, metalness: .2, depthWrite: false }), 0, .01, 0, H, false);
      const bk = put(memo('abk', () => new T.SphereGeometry(.243, 30, 20, 0, TAU, 1.35, Math.PI - 1.35)), M(c, { roughness: .6, side: 2 }), 0, .01, 0, H); bk.rotation.x = Math.PI / 2; hat = true; foot = g; },
    pirate() { const m = M(c), p = M('#3a2b33'); shell(cloth('stripe', '#f7f4f2', '#33538f'), .012); arm(white, .068, .062); leg(p, .088, .07); both((k, s) => { const v = put(lathe([[.24, -.34], [.2, -.1], [.17, .15], [.19, .34], [.17, .44], [.1, .5]], s > 0 ? .42 : Math.PI, Math.PI - .42, 1), M(c, { side: 2 }), 0, 0, 0, J.body); v.scale.set(male ? 1.08 : 1, 1, male ? .82 : .76); }); belt(M('#5b3a24'), .1, .06, male ? .176 : .168); put(rbox(.075, .07, .015, .005), gold, 0, .1, .13, J.body);
      const h = grp(H, 0, .115, -.01); h.rotation.x = -.1; put(ball(.158), p, 0, 0, 0, h).scale.y = .62; for (let i = 0; i < 3; i++) { const b = put(memo('tri', () => new T.CylinderGeometry(.3, .19, .13, 24, 1, true, -1.1, 2.2)), M('#3a2b33', { side: 2 }), 0, .05, 0, h); b.rotation.y = i * TAU / 3 + Math.PI / 3; }
      both((k, s) => put(ring(.02, .005), gold, s * .137, -.055, .02, H)); const pa = put(ball(.034), ink, -.052, -.006, .135, H); pa.scale.z = .35; const bd = put(ring(.147, .005), ink, 0, .03, 0, H); bd.rotation.set(1.45, -.25, 0);
      const pr = grp(J.aL, .03, .1, -.01); put(ball(.05), M('#2f8f6b'), 0, .06, 0, pr).scale.y = 1.4; put(ball(.036), M('#e4572e'), 0, .14, .01, pr); put(cyl(0, .015, .04, 8), gold, 0, .138, .05, pr).rotation.x = 1.8; put(ball(.006), ink, .02, .15, .035, pr); J.up = pr; hat = true; foot = 'boot'; J.bootM = M('#5b3a24'); },
    ninja() { const m = M(c), t = M('#c2255c'); shell(m, .022, -.12); arm(m, .06, .046); leg(m, .096, .062); both(k => { put(cyl(.056, .05, .17), ink, 0, -.12, 0, J['f' + k]); put(cyl(.072, .06, .26), ink, 0, -.22, 0, J['s' + k]); }); belt(t, .11, .065, .17); hood(m, .172, .72);
      const mk = put(memo('mk', () => new T.SphereGeometry(.156, 28, 12, 0, Math.PI, 1.72, .9)), m, 0, 0, .004, H); mk.material.side = 2; const hb = put(cyl(.178, .18, .042, 32, true), M('#c2255c', { side: 2 }), 0, .08, -.008, H); hb.rotation.x = -.08; both((k, s) => { const r = put(rbox(.04, .24, .008, .003), t, s * .035, -.02, -.2, H); r.rotation.set(.35, 0, s * .25); });
      const kt = grp(J.body, 0, .25, -.17); kt.rotation.z = .75; put(rbox(.035, .68, .03, .012), ink, 0, 0, 0, kt); put(cyl(.018, .018, .17, 10), t, 0, .43, 0, kt); put(cyl(.04, .04, .012, 16), gold, 0, .34, 0, kt); hooded = hat = true; foot = ink; },
    vamp() { shell(white, .012); arm(white, .056, .052); male ? leg(ink, .084, .07) : skirt(.7, .16, M('#3a1f2b', { roughness: .5 })); const v = shell(M(c), .024, -.06); v.scale.set(1.0, .78, .72); buttons(gold, 3, .132); put(ball(.05), white, 0, .43, .105, J.body).scale.set(.8, 1.1, .5); put(ball(.017), glow('#d1123f', .5), 0, .47, .13, J.body); cape(M('#241a22'), .72, .3); const inn = cape(M(c), .7, .28); inn.scale.set(.975, 1, .82);
      both((k, s) => { const q = put(flat([[0, 0], [.13, .02], [.17, .22], [.03, .12]], .008), M(c), s * .05, .45, -.1, J.body); q.rotation.y = s > 0 ? -.35 : Math.PI + .35; const f = put(cyl(.006, 0, .02, 6), white, s * .012, -.077, .131, H, false); }); foot = ink; },
    angel() { const m = M(c, { roughness: .7 }), g = gold; shell(m, .014); if (male) { skirt(.27, .05, m); leg(white, .084, .076); } else skirt(.66, .12, m); both(k => put(cyl(.055, .1, .2, 20, true), M(c, { side: 2 }), 0, -.09, 0, J['a' + k])); belt(g, .17, .022, .158); put(ring(.13, .012), glow('#ffd766', 1), 0, .27, -.02, H, false).rotation.x = Math.PI / 2 - .15;
      J.wings = []; both((k, s) => { const w = grp(J.body, s * .05, .36, -.13); for (let i = 0; i < 6; i++) { const f = put(ball(.1), M('#ffffff'), s * (.12 + i * .055), .12 - i * .06, -.01 * i, w); f.scale.set(.48, 1.9 - i * .13, .16); f.rotation.z = -s * (.95 - i * .2); } J.wings.push(w); }); foot = gold; },
    detect() { const m = cloth('plaid', c, dark(c)), t = M(dark(c)); shell(white, .012); leg(t, .086, .072); arm(m, .064, .062); const b = shell(m, .03, -.08); skirt(.42, .05, m); belt(t, .13, .04, .18); both((k, s) => put(tube([[s * .06, .51, .01], [s * .08, .42, .115], [s * .01, .25, .13]], .02), t, 0, 0, 0, J.body)); buttons(gold, 3, .15);
      const h = grp(H, 0, .1, -.01); h.rotation.x = -.08; put(cyl(.25, .255, .014, 36), m, 0, 0, 0, h); put(cyl(.125, .155, .13, 30), m, 0, .07, 0, h); put(cyl(.154, .158, .035, 30), t, 0, .025, 0, h); const mg = grp(J.fR, 0, -.28, .03); mg.rotation.x = 1.4; put(cyl(.01, .012, .12, 8), M('#5b3a24'), 0, .05, 0, mg); put(ring(.055, .008), gold, 0, .165, 0, mg); put(cyl(.052, .052, .004), new T.MeshStandardMaterial({ color: '#cfeff5', transparent: true, opacity: .4 }), 0, .165, 0, mg, false).rotation.x = Math.PI / 2; hat = true; foot = t; },
    fox() { const m = M(c), f = M('#ee8a3c', { roughness: 1 }); shell(white, .024); arm(white, .062, 0, 1); both(k => { put(rbox(.055, .28, .22, .02), white, 0, -.09, -.05, J['f' + k]); put(rbox(.06, .03, .225, .01), m, 0, -.22, -.05, J['f' + k]); }); if (male) { skirt(.74, .07, M('#3a2b33')); shell(m, .034, -.06); skirt(.24, .06, m); belt(white, .13, .05, .19); } else { skirt(.74, .1, m); belt(m, .15, .1, .172); } both((k, s) => put(tube([[s * .06, .5, .02], [s * .055, .42, .115], [-s * .02, .22, .13]], .011), m, 0, 0, 0, J.body));
      both((k, s) => { const e = put(cyl(0, .055, .13, 4), f, s * .085, .19, -.01, H); e.rotation.z = -s * .25; e.scale.z = .55; const i = put(cyl(0, .034, .085, 4), white, s * .086, .18, .017, H); i.rotation.z = -s * .25; i.scale.z = .4; });
      J.tails = [-.75, -.25, .25, .75].map(a => { const g = grp(J.hips, 0, .02, -.15); g.rotation.z = a; put(tube([[0, 0, 0], [0, .06, -.2], [0, .3, -.32], [0, .5, -.26]], .05), f, 0, 0, 0, g); put(ball(.07), f, 0, .32, -.31, g).scale.y = 2; put(ball(.055), white, 0, .5, -.255, g).scale.y = 1.6; return g; }); foot = white; },
    chef() { const m = M(c), t = M('#c2255c'); shell(m, .02, -.12); arm(m, .06, .056); leg(cloth('plaid', '#f7f4f2', '#2a2228'), .09, .08); both((k, s) => { for (let i = 0; i < 3; i++) put(ball(.011, 10, 8), ink, s * .05, .35 - i * .08, .125 - (i ? .01 : 0), J.body, false); }); const n = put(ring(.07, .024), t, 0, .5, .01, J.body); n.rotation.x = Math.PI / 2 - .2; const a = put(lathe([[.24, -.42], [.215, -.1], [.166, .12]], -1.15, 2.3, 1), M('#ffffff', { side: 2 }), 0, 0, 0, J.hips); a.scale.z = .8; J.apron = a; belt(white, .13, .025, .172);
      const h = grp(H, 0, .1, -.015); h.rotation.x = -.1; put(cyl(.15, .15, .12, 30), white, 0, .05, 0, h); for (let i = 0; i < 7; i++) put(ball(.075), white, Math.cos(i * TAU / 6) * (i < 6 ? .1 : 0), .16 + (i === 6 ? .04 : 0), Math.sin(i * TAU / 6) * (i < 6 ? .1 : 0), h); const l = grp(J.fR, 0, -.26, .02); l.rotation.x = 1.4; put(cyl(.008, .008, .3, 8), steel, 0, .1, 0, l); put(ball(.04), steel, 0, .27, .01, l); hat = true; foot = ink; },
    royal() { const m = M(c, { roughness: .5 }); shell(m, .022, -.1); arm(m, .062, .055); if (male) { leg(white, .082, .066); skirt(.24, .06, m); beard(hairM); } else { skirt(.7, .22, m); const e = put(ring(.405, .014), gold, 0, -.69, 0, J.skirt); e.rotation.x = Math.PI / 2; e.scale.y = .72; } belt(gold, .12, .04, .176); cuffs(gold, .06); buttons(gold, 4, .138); both((k, s) => { const e = put(cyl(.075, .085, .02), gold, s * .015, .055, 0, J['a' + k]); }); const sash = put(tube([[.15, .43, .03], [.06, .32, .135], [-.05, .2, .13], [-.15, .1, .06]], .018), M('#f4b740'), 0, 0, 0, J.body); cape(M('#a3123f'), .74, .32); const fur = put(ring(.15, .042), white, 0, .47, -.01, J.body); fur.rotation.x = Math.PI / 2 - .12;
      const h = grp(H, 0, .125, -.02); h.rotation.x = -.12; put(cyl(.125, .115, .05, 30, true), M('#e6b13c', { metalness: .7, roughness: .3, side: 2 }), 0, 0, 0, h); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; put(cyl(0, .03, .075, 4), gold, Math.sin(a) * .122, .055, Math.cos(a) * .122, h); put(ball(.012), M(i % 2 ? '#c2255c' : '#2b9aa8', { roughness: .2 }), Math.sin(a) * .124, .1, Math.cos(a) * .124, h); } hat = true; foot = 'boot'; J.bootM = ink; },
    robot() { const m = M(mix(c, '#e8c79b', .6), { roughness: 1 }), t = M('#aab4bb', { metalness: .4, roughness: .5 }), d = M(dark(mix(c, '#e8c79b', .6))); arm(t, .05, .046); leg(t, .076, .062); both(k => { for (let i = 0; i < 3; i++) put(ring(.052, .009), t, 0, -.05 - i * .07, 0, J['f' + k]).rotation.x = 1.57; }); put(rbox(.44, .52, .32, .02), m, 0, .22, 0, J.body); put(rbox(.27, .19, .02, .008), M('#f7f4f2'), 0, .3, .165, J.body); put(flat([[0, -.045], [.05, .01], [.045, .04], [.02, .045], [0, .028], [-.02, .045], [-.045, .04], [-.05, .01]], .006), glow('#e8506e', .5), 0, .3, .176, J.body); [['#e4572e', -.09], ['#f4b740', 0], ['#2f8f6b', .09]].forEach(([q, x]) => { const b = put(cyl(.025, .025, .02, 16), M(q), x, .12, .167, J.body); b.rotation.x = Math.PI / 2; }); put(rbox(.03, .5, .325, .005), M('#d9b98a'), .13, .225, 0, J.body);
      const h = grp(H, 0, .02, 0); put(rbox(.4, .02, .36, .008), m, 0, .2, 0, h); put(rbox(.4, .38, .02, .008), m, 0, .01, -.17, h); both((k, s) => { put(rbox(.02, .38, .36, .008), m, s * .19, .01, 0, h); const e = put(cyl(.04, .04, .05, 16), d, s * .215, .01, 0, h); e.rotation.z = 1.57; }); put(rbox(.4, .085, .02, .008), m, 0, .165, .17, h); put(rbox(.4, .05, .02, .008), m, 0, -.16, .17, h); both((k, s) => put(rbox(.06, .3, .02, .008), m, s * .17, .0, .17, h)); put(cyl(.006, .006, .13, 8), t, 0, .27, 0, h); put(ball(.024), glow('#e4572e', .8), 0, .345, 0, h); hooded = hat = true; foot = t; },
  };
  W[o.id]();
  // Tóc
  const hairOpen = 1.06, hc = put(memo('hair', () => new T.SphereGeometry(.158, 32, 22, 0, TAU, hairOpen, Math.PI - hairOpen)), hairM, 0, .008, -.008, H);
  hc.rotation.x = Math.PI / 2 + .42; hairM.side = 2;
  const lock = (x, y, z, r, sx, sy, sz, rz = 0) => { const b = put(ball(r), hairM, x, y, z, H); b.scale.set(sx, sy, sz); b.rotation.z = rz; return b; };
  if (L.hair === 'part' || (L.hair === 'spike' && (hat || hooded))) { lock(.07, .112, .085, .07, 1.15, .6, .7, -.6); lock(-.06, .118, .09, .078, 1.25, .55, .6, .35); if (!hat && !hooded) lock(-.02, .15, .02, .1, 1.25, .5, 1.1, .15); }
  else if (L.hair === 'spike') { for (let i = 0; i < 17; i++) { const a = i % 5 - 2, q = Math.floor(i / 5), e = put(cyl(.004, .042, .12, 10), hairM, a * .044, .145 - Math.abs(a) * .016 - q * .008, .085 - q * .06, H); e.rotation.set(.35 - q * .33, 0, -a * .24); } }
  else if (L.hair === 'short') { lock(.05, .108, .098, .06, 1.15, .62, .55, -.5); lock(-.045, .11, .098, .065, 1.2, .6, .55, .35); }
  else if (!male) { lock(-.06, .1, .096, .07, 1.05, .58, .5, .55); lock(.03, .108, .102, .068, 1.2, .52, .5, -.25); lock(.095, .07, .07, .05, .6, 1.05, .6, .1); lock(-.11, .06, .06, .045, .6, 1.1, .7, -.1); }
  else { lock(.055, .11, .09, .062, 1.15, .55, .6, -.55); lock(-.055, .11, .09, .062, 1.15, .55, .6, .55); }
  if (!hooded) {
    if (L.hair === 'bob') { for (const s of [1, -1]) lock(s * .12, -.07, -.005, .075, .6, 1.35, 1.0, s * .08); lock(0, -.08, -.085, .12, 1.12, 1, .6); }
    if (L.hair === 'long') { for (const s of [1, -1]) lock(s * .125, -.12, -.01, .065, .55, 2.1, .85, s * .05); const b = put(cap(.115, .26), hairM, 0, -.2, -.1, H); b.scale.z = .52; J.longHair = b; }
    if (L.hair === 'bun' && !hat && !L.acc.includes('cap')) { lock(0, .2, -.06, .075, 1, .9, 1); put(ring(.05, .012), M('#f4b740'), 0, .155, -.045, H).rotation.x = 1.3; }
    if (L.hair === 'bun' && hat) lock(0, -.06, -.17, .06, 1, 1, 1);
    if (L.hair === 'tail') { const y = hat ? -.03 : .09; put(ring(.03, .012), M('#f4b740'), 0, y, -.165, H); put(tube([[0, y, -.14], [0, y + .02, -.22], [0, y - .14, -.25], [0, y - .33, -.21]], .042), hairM, 0, 0, 0, H); lock(0, y - .1, -.245, .055, 1, 1.9, .9); }
    if (L.hair === 'curl') { seed = 11; const l = []; for (let i = 0; i < 46; i++) { const a = rnd(TAU), e = rnd(1.35, -.75), x = Math.cos(a) * Math.cos(e), z = Math.sin(a) * Math.cos(e), y = Math.sin(e); if (z > .25 && y < .55) continue; if (hat && y > .35) continue; l.push([x * .155, y * .155, z * .155 - .01, rnd(1.15, .8)]); } many(ball(.045, 12, 10), hairM, l, H); }
  }
  // Phụ kiện
  const has = id => L.acc.includes(id);
  if (!hat && !hooded) {
    if (has('cap')) { const m = M('#2b9aa8'), h = grp(H, 0, .09, -.02); h.rotation.x = -.2; put(ring(.15, .03), white, 0, 0, 0, h).rotation.x = Math.PI / 2; put(memo('capd', () => new T.SphereGeometry(.153, 28, 12, 0, TAU, 0, 1.6)), m, 0, 0, 0, h).scale.y = .8; put(cyl(.03, .12, .17, 20), m, .06, .14, -.02, h).rotation.z = -.75; put(cyl(.02, .035, .15, 14), m, .17, .13, -.03, h).rotation.z = -2.3; put(ball(.042), white, .225, .065, -.03, h); }
    if (has('ears')) both((k, s) => { const e = put(cyl(0, .055, .1, 4), hairM, s * .09, .175, 0, H); e.rotation.z = -s * .3; e.scale.z = .5; const i = put(cyl(0, .034, .065, 4), M('#f28fa9'), s * .09, .166, .018, H); i.rotation.z = -s * .3; i.scale.z = .35; });
  }
  if (has('mask') && !hat && !hooded) { const g = grp(H, 0, .085, .0); g.rotation.x = -.5; both((k, s) => put(ball(.05), M('#2b9aa8', { roughness: .4 }), s * .045, 0, .142, g).scale.set(1.1, .75, .35)); both((k, s) => { const l = put(ring(.018, .003, Math.PI), white, s * .045, .004, .163, g, false); l.rotation.z = Math.PI; }); const r = put(ring(.158, .009), M('#2b9aa8'), 0, 0, -.004, g); r.rotation.x = Math.PI / 2; }
  if (has('glass')) { both((k, s) => { const r = put(ring(.034, .0042), gold, s * .052, -.008, .148, H, false); const a = put(cyl(.0035, .0035, .13, 6), gold, s * .118, -.002, .085, H, false); a.rotation.set(Math.PI / 2, 0, s * .28); }); put(cyl(.0035, .0035, .034, 6), gold, 0, -.004, .15, H, false).rotation.z = Math.PI / 2; }
  if (has('bow') && !hat && !hooded) { const g = grp(H, .09, .145, .045), m = M('#c2255c', { roughness: .5 }); g.rotation.set(-.3, .3, -.5); both((k, s) => { const q = put(cyl(.012, .042, .075, 14), m, s * .04, 0, 0, g); q.rotation.z = s * Math.PI / 2; q.scale.z = .5; }); put(ball(.018), m, 0, 0, .006, g); }
  if (has('beard') && !['witch', 'royal', 'ninja'].includes(o.id)) beard(hairM);
  J.holding = has('teddy') || has('pillow');
  if (has('teddy')) { const g = grp(J.body, 0, .17, .25), m = M('#c98a52', { roughness: 1 }), t = M('#f3dcc0', { roughness: 1 }); put(ball(.085), m, 0, 0, 0, g).scale.y = 1.15; put(ball(.075), m, 0, .14, 0, g); put(ball(.034), t, 0, .128, .06, g); put(ball(.01), ink, 0, .138, .093, g); both((k, s) => { put(ball(.03), m, s * .058, .2, 0, g); put(ball(.009), ink, s * .027, .16, .068, g); put(ball(.036), m, s * .085, .03, .03, g); put(ball(.042), m, s * .055, -.08, .05, g); }); put(ring(.05, .014), M('#c2255c'), 0, .075, .01, g).rotation.x = 1.57; J.toy = g; }
  else if (has('pillow')) { J.toy = grp(J.body, 0, .22, .24); const p = put(rbox(.4, .28, .13, .06), cloth('star', '#f28fa9', '#fffaf4'), 0, 0, 0, J.toy); }
  if (has('bunny')) { const w = M('#ffffff', { roughness: 1 }); shoes(w); both(k => { const g = grp(J['s' + k], 0, -.37, .12); both((q, s) => { const e = put(ball(.018), w, s * .02, .06, -.01, g); e.scale.set(.8, 2.6, .5); put(ball(.006), ink, s * .018, .012, .038, g, false); }); put(ball(.007), M('#f28fa9'), 0, 0, .045, g, false); }); }
  else if (foot === 'boot') shoes(J.bootM, true);
  else shoes(foot === 'slip' ? M(male ? '#33538f' : '#f28fa9', { roughness: 1 }) : foot);
  J.long = (J.skirtLen || 0) > .5;
  return J;
}
