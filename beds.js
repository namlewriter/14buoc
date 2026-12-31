// Tám kiểu giường đầu tiên. Mỗi giường nằm dọc trục z, đầu giường ở -z.
// h: mặt đệm, w: bề ngang (hoặc R nếu tròn), theme: màu phòng đi kèm
const wood = '#b57a4a', woodD = '#7c4b2c';
function base(g, w, h, mat, sheet = '#fffaf6') {
  if (mat) put(rbox(w + .12, .2, 2.22, .04), mat, 0, h - .3, 0, g);
  put(rbox(w, .24, 2.1, .08), M(sheet), 0, h - .11, 0, g);
}
function pillows(g, h, w, a, b) {
  for (const s of w > 1.2 ? [-1, 1] : [0]) { const p = put(rbox(.62, .15, .38, .07), a, s * .34, h + .06, -.78, g); p.rotation.x = .12; }
  const q = put(rbox(.36, .32, .12, .055), b, w > 1.2 ? .42 : .25, h + .2, -.6, g); q.rotation.set(-.35, -.2, .1);
}
const BEDS = [
  { id: 'cage', n: 'Lồng chim', h: .62, R: 1.18, theme: { wall: '#f2a7a0', floor: '#a8643e', blanket: ['flower', '#2f8f6b', '#fffaf4'], rug: '#f4b740' },
    dream: ['Bạn mọc cánh, bay một vòng Hồ Gươm rồi về kịp giờ ăn sáng.', 'Hai con chim cãi nhau xem ai được hót báo thức. Không con nào thắng.', 'Cửa lồng mở sẵn, nhưng nệm êm quá nên bạn ở lại.'],
    make(g) {
      const gold = M('#e0a93a', { metalness: .65, roughness: .32 }), R = 1.3;
      put(cyl(R + .06, R - .05, .22, 56), gold, 0, .32, 0, g); put(cyl(R - .1, R - .3, .2, 48), M('#c98a2e', { metalness: .6, roughness: .4 }), 0, .12, 0, g);
      put(lathe([[0, .4], [1.16, .4], [1.22, .46], [1.22, .56], [1.14, .63], [0, .63]]), M('#fffaf6'), 0, 0, 0, g);
      const n = 26; for (let i = 0; i < n; i++) { const a = i * TAU / n + TAU / n / 2, x = Math.sin(a), z = Math.cos(a), open = z > .72;
        put(tube(open ? [[x * R * .93, 2.13, z * R * .93], [x * .62, 2.58, z * .62], [0, 2.82, 0]] : [[x * R, .4, z * R], [x * R, 1.2, z * R], [x * R, 1.8, z * R], [x * R * .9, 2.2, z * R * .9], [x * .55, 2.63, z * .55], [0, 2.82, 0]], .013, 24), gold, 0, 0, 0, g); }
      const arcO = .77, hoop = (r, y, full) => { const m = put(ring(r, .017, full ? TAU : TAU - arcO * 2), gold, 0, y, 0, g); m.rotation.x = Math.PI / 2; if (!full) m.rotation.z = Math.PI / 2 + arcO; };
      hoop(R, 1.15); hoop(R, 1.75); hoop(R * .94, 2.12, 1); hoop(.62, 2.6, 1);
      put(ring(.09, .02), gold, 0, 2.93, 0, g); put(ball(.05), gold, 0, 2.82, 0, g);
      seed = 5; const leaf = [], fl = [], fl2 = []; for (let i = 0; i < 120; i++) { const a = rnd(5.4, .9), t = rnd(), y = a < 2.4 || a > 4.4 ? 2.15 - t * t * 1.5 : 2.05 + rnd(.2); const k = y > 1.85 ? .96 : 1; leaf.push([Math.sin(a) * R * k, y, Math.cos(a) * R * k, rnd(1.3, .6), rnd(3), rnd(6), rnd(3)]); if (i % 5 === 0) (i % 2 ? fl : fl2).push([Math.sin(a) * R * 1.03 * k, y, Math.cos(a) * R * 1.03 * k, rnd(1.2, .7)]); }
      many(memo('leaf', () => { const q = new T.SphereGeometry(.06, 8, 6); q.scale(1, .18, .55); return q; }), M('#3f9a5f'), leaf, g); many(ball(.045, 10, 8), M('#fff3ee'), fl, g); many(ball(.045, 10, 8), M('#e8506e'), fl2, g);
      const bird = (x, y, z, c, r) => { const b = grp(g, x, y, z); b.rotation.y = r; put(ball(.075), M(c), 0, .07, 0, b).scale.set(.85, .9, 1.2); put(ball(.05), M(c), 0, .15, .05, b); put(cyl(0, .014, .035, 8), M('#f4b740'), 0, .148, .108, b).rotation.x = Math.PI / 2; const t = put(rbox(.05, .015, .12, .006), M(dark(c)), 0, .08, -.12, b); t.rotation.x = .4; for (const s of [1, -1]) { put(ball(.008), M('#2a171d'), s * .03, .163, .083, b); put(ball(.05), M(dark(c)), s * .055, .075, -.015, b).scale.set(.25, .7, 1.2); } return b; };
      g.userData.birds = [bird(-.92, 1.16, .92, '#2b9aa8', .5), bird(-.72, 1.16, 1.08, '#f4b740', .1)];
      pillows(g, .6, 1.3, M('#fffaf6'), M('#e8506e'));
    } },
  { id: 'class', n: 'Lớp học', h: .6, w: 1.6, theme: { wall: '#cfe3cf', floor: '#c98d55', blanket: ['plaid', '#f7f4f2', '#33538f'], rug: '#2b9aa8' },
    dream: ['Cô gọi lên bảng. Đề bài: ngủ thêm năm phút. Bạn được mười điểm.', 'Trống tan trường vang lên đúng lúc bạn vừa ngả lưng.', 'Quả địa cầu quay một vòng, bạn tỉnh dậy ở Reykjavík rồi ngủ tiếp.'],
    make(g) {
      const w = M('#d9a066'), d = M(woodD), st = M('#4c5b57', { metalness: .4, roughness: .5 });
      base(g, 1.6, .6, w); for (const x of [-.78, .78]) for (const z of [-.98, 0, .98]) put(rbox(.055, .34, .055, .01), st, x, .15, z, g);
      const tx = canvasTex(1024, 512, (c, W, H) => { c.fillStyle = '#24594a'; c.fillRect(0, 0, W, H); c.globalAlpha = .07; c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) c.fillRect(i * 120 - 30, 60 + i % 3 * 110, 210, 60); c.globalAlpha = 1; c.fillStyle = '#f4f6ee'; c.textAlign = 'center'; c.font = '600 64px "Be Vietnam Pro",sans-serif'; c.fillText('Tiết 1: Ngủ', W / 2, 100); c.strokeStyle = '#f4f6ee'; c.lineWidth = 4; c.beginPath(); c.moveTo(335, 122); c.lineTo(690, 118); c.stroke(); c.font = '400 40px "Be Vietnam Pro",sans-serif'; c.textAlign = 'left'; c.fillStyle = '#ffe28a'; c.fillText('Bài tập: đếm đủ 100 con cừu', 90, 205); c.fillStyle = '#ffc2cf'; c.fillText('Trực nhật: gối ôm', 90, 275); c.strokeStyle = '#f4f6ee'; c.beginPath(); c.arc(820, 270, 60, 0, TAU); c.moveTo(820, 210); c.lineTo(820, 270); c.lineTo(862, 292); c.stroke(); }, false);
      put(rbox(2.5, 1.32, .07, .02), d, 0, 1.6, -1.18, g); const b = put(new T.PlaneGeometry(2.36, 1.18), new T.MeshStandardMaterial({ map: tx, roughness: .95 }), 0, 1.6, -1.138, g, false);
      put(rbox(2.4, .03, .1, .01), w, 0, .97, -1.1, g); [['#ffffff', -.5], ['#f28fa9', -.38], ['#ffe28a', -.27]].forEach(([c, x]) => { put(cyl(.012, .012, .08, 8), M(c), x, 1, -1.08, g).rotation.z = 1.57; }); put(rbox(.16, .05, .07, .01), M('#33538f'), .4, 1.01, -1.09, g);
      for (const x of [-.84, .84]) put(cyl(.03, .03, 1.7, 12), st, x * 1.42, .85, -1.18, g);
      // bàn học kê sát hai bên làm tủ đầu giường
      for (const s of [-1, 1]) { const t = grp(g, s * 1.24, 0, -.5); put(rbox(.6, .045, .5, .012), w, 0, .7, 0, t); put(rbox(.54, .14, .44, .012), M('#c08a52'), 0, .6, 0, t); for (const x of [-.26, .26]) for (const z of [-.2, .2]) put(cyl(.015, .015, .6, 8), st, x, .3, z, t);
        if (s < 0) { put(cyl(.09, .11, .03, 20), d, 0, .74, 0, t); const e = put(ball(.13), new T.MeshStandardMaterial({ map: canvasTex(256, 128, (c) => { c.fillStyle = '#3f9fc0'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#6fb76b'; [[50, 45, 28, 20], [70, 88, 14, 24], [130, 40, 26, 15], [138, 75, 17, 25], [195, 42, 38, 19], [220, 92, 15, 10]].forEach(q => { c.beginPath(); c.ellipse(...q, .3, 0, TAU); c.fill(); }); }), roughness: .5 }), 0, .92, 0, t); g.userData.globe = e; const r = put(ring(.15, .009, Math.PI), M('#e0a93a', { metalness: .6, roughness: .3 }), 0, .92, 0, t); r.rotation.z = -Math.PI / 2; }
        else { [['#c2255c', .24], ['#f4b740', .22], ['#33538f', .23]].forEach(([c, l], i) => { const k = put(rbox(l, .045, .17, .008), M(c), -.08, .745 + i * .048, 0, t); k.rotation.y = i * .2 - .15; }); put(cyl(.04, .035, .1, 16), M('#2b9aa8'), .19, .77, .06, t); [[-.012, '#f4b740'], [.014, '#c2255c'], [0, '#2f8f6b']].forEach(([x, c], i) => { const p = put(cyl(.007, .007, .17, 6), M(c), .19 + x, .85, .06 + (i - 1) * .012, t); p.rotation.z = x * -9; }); } }
      // thước kẻ làm thành giường
      const ru = canvasTex(1024, 64, (c) => { c.fillStyle = '#ffd766'; c.fillRect(0, 0, 1024, 64); c.fillStyle = '#5b3a24'; for (let i = 0; i <= 100; i++) c.fillRect(i * 10.2, 0, 2, i % 10 ? 18 : 34); c.font = '20px sans-serif'; for (let i = 1; i < 10; i++) c.fillText(i * 10, i * 102 - 10, 56); }, false);
      put(new T.BoxGeometry(1.72, .15, .03), new T.MeshStandardMaterial({ map: ru, roughness: .6 }), 0, .43, 1.12, g);
      pillows(g, .6, 1.6, M('#fffaf6'), M('#f4b740'));
    } },
  { id: 'cloud', n: 'Đám mây', h: .66, w: 1.6, theme: { wall: '#9fcfe0', floor: '#d9b48c', blanket: ['star', '#fbe9ef', '#f28fa9'], rug: '#fffaf6' },
    dream: ['Bạn trôi từ Sa Pa xuống Cà Mau, không tắc đường đoạn nào.', 'Đám mây hắt hơi một cái, dưới kia mưa rào.', 'Bạn hái một ngôi sao, thấy hơi nóng nên trả lại.'],
    make(g) {
      base(g, 1.6, .66); const m = M('#ffffff', { roughness: 1 }), l = []; seed = 3;
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; l.push([Math.sin(a) * 1.02, .26 + rnd(.12), Math.cos(a) * 1.16, rnd(1.25, .85)]); }
      many(ball(.3, 22, 16), m, l, g); many(ball(.3, 22, 16), m, [[-.75, 1, -1.12, 1.15], [-.35, 1.28, -1.16, 1.45], [.2, 1.4, -1.16, 1.65], [.7, 1.12, -1.12, 1.25], [0, .95, -1.14, 1.5], [1, .85, -1.08, .9], [-1.05, .8, -1.08, .85]], g);
      const s = glow('#ffd766', .55); g.userData.sway = []; [[-.85, 2.1, -.3, .1], [.9, 2.3, -.5, .13], [-.3, 2.45, -.7, .08], [.45, 2.1, .3, .07], [-1.1, 1.75, .3, .07]].forEach(([x, y, z, r]) => { const q = grp(g, x, 3.1, z); put(cyl(.004, .004, 3.1 - y, 4), M('#fffaf6'), 0, (y - 3.1) / 2, 0, q, false); put(flat(starPts(r), .03, .015), s, 0, y - 3.1 - r * .8, -.015, q); g.userData.sway.push(q); });
      pillows(g, .66, 1.6, M('#fbe9ef'), M('#ffd766'));
    } },
  { id: 'moon', n: 'Trăng khuyết', h: .58, w: 1.5, theme: { wall: '#3f6f86', floor: '#8a5a3c', blanket: ['star', '#33538f', '#ffd766'], rug: '#f4b740' },
    dream: ['Chú Cuội mời trà, bạn xin thêm cái gối.', 'Thỏ ngọc giã bánh cả đêm, sáng ra bạn thơm mùi nếp.', 'Trọng lực giảm, chăn tự gấp lại. Đúng là mơ.'],
    make(g) {
      base(g, 1.5, .58, M('#e9b93f')); const s = new T.Shape(); s.absarc(0, 0, 1.38, -2.55 + Math.PI / 2 + .1, 2.55 - Math.PI / 2 - .1 + Math.PI, false);
      const cr = new T.Shape(), a0 = Math.PI * .86, N = 40; const out = [], inn = []; for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 - a0 * .86 + i / N * a0 * 1.72; out.push([Math.cos(a) * 1.36, Math.sin(a) * 1.36]); }
      const p0 = out[0], p1 = out[N], cy = .5, r = Math.hypot(p0[0], p0[1] - cy), b0 = Math.atan2(p0[1] - cy, p0[0]), b1 = Math.atan2(p1[1] - cy, p1[0]); let f = b1, t = b0; while (f > t) f -= TAU; if (f < t - TAU) f += TAU;
      // cung trong đi qua phía dưới
      let s1 = Math.atan2(p1[1] - cy, p1[0]), s0 = Math.atan2(p0[1] - cy, p0[0]); if (s0 > 0) s0 -= TAU; while (s1 < s0) s1 += TAU; for (let i = 1; i < N; i++) { const a = s1 + (s0 - s1) * i / N; inn.push([Math.cos(a) * r, cy + Math.sin(a) * r]); }
      const m = put(flat([...out, ...inn], .22, .05), M('#ffd766', { emissive: '#d99a20', emissiveIntensity: .28, roughness: .6 }), 0, 1.5, -1.3, g); m.rotation.z = -.32;
      for (const [x, y, q] of [[-.45, .62, .07], [.2, .52, .05], [.55, .78, .08]]) { const c = put(cyl(q, q, .02, 20), M('#eab944'), x, y, -1.01, g); c.rotation.x = 1.57; }
      const st = glow('#fff0b8', .6); g.userData.sway = []; [[-.25, 2.0, .11], [.3, 2.3, .08], [.05, 1.65, .06], [-.6, 2.5, .07]].forEach(([x, y, q]) => { const k = grp(g, x, 3.1, -1.1); put(cyl(.004, .004, 3.1 - y, 4), M('#fffaf6'), 0, (y - 3.1) / 2, 0, k, false); put(flat(starPts(q), .02, .01), st, 0, y - 3.1 - q * .8, -.01, k); g.userData.sway.push(k); });
      pillows(g, .58, 1.5, M('#fff0c4'), M('#33538f'));
    } },
  { id: 'tent', n: 'Lều cắm trại', h: .44, w: 1.5, theme: { wall: '#a9c08f', floor: '#96613a', blanket: ['plaid', '#c2255c', '#3a2b33'], rug: '#e4572e' },
    dream: ['Đốm lửa kể chuyện ma, nhưng nó ngủ trước bạn.', 'Con sóc mượn cái đèn, hẹn sáng trả.', 'Mưa trên mái lều nghe như ai đang rang lạc.'],
    make(g) {
      for (let i = 0; i < 7; i++) put(rbox(2.0, .1, .32, .02), M(i % 2 ? '#a86f42' : '#b57a4a'), 0, .13, -1.0 + i * .335, g); base(g, 1.5, .44);
      const cv = M('#f1dfbd', { side: 2, roughness: 1 }), pk = M(woodD), H = 2.35;
      for (const z of [-1.15, 1.15]) for (const s of [-1, 1]) put(tube([[s * 1.12, .05, z], [s * -.1, H + .2, z]], .025, 4), pk, 0, 0, 0, g); put(cyl(.025, .025, 2.5, 10), pk, 0, H, 0, g).rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) { const q = new T.PlaneGeometry(2.24, 2.5, 14, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = (p.getY(i) + 1.25) / 2.5, sag = Math.sin(v * Math.PI) * .07; p.setXYZ(i, s * (1.06 * (1 - v) - sag * .9), .1 + (H - .1) * v - sag * .4 + Math.sin(u * 9) * .008, u); } q.computeVertexNormals(); put(q, cv, 0, 0, 0, g); }
      put(flat([[-1.03, .1], [1.03, .1], [0, H - .02]], .01, .004), M('#e6cfa4'), 0, 0, -1.14, g);
      for (const s of [-1, 1]) { put(tube([[s * .03, H - .05, 1.15], [s * .42, 1.4, 1.17], [s * .86, .75, 1.17], [s * 1.02, .12, 1.15]], .055, 24), M('#e4572e'), 0, 0, 0, g); }
      const b = []; for (let i = 0; i <= 16; i++) { const t = i / 8 - 1; b.push([t * .98, H - .02 - Math.abs(t) * 2.0 - Math.sin(Math.abs(t) * Math.PI * 4) * .02, 1.24]); } many(ball(.03, 10, 8), glow('#ffd766', 1.1), b, g);
      const l = grp(g, 0, 1.95, .1); put(cyl(.06, .06, .12, 16), glow('#ffcf6b', 1), 0, -.12, 0, l); put(cyl(.03, .075, .05, 16), M('#3a2b33'), 0, -.03, 0, l); put(cyl(.075, .075, .03, 16), M('#3a2b33'), 0, -.2, 0, l); put(cyl(.005, .005, .4, 5), M('#3a2b33'), 0, .18, 0, l);
      const bp = grp(g, 1.3, 0, .75); put(rbox(.36, .46, .24, .08), M('#2f8f6b'), 0, .25, 0, bp); put(rbox(.26, .18, .1, .04), M('#247354'), 0, .17, .14, bp); const ro = put(cyl(.08, .08, .4, 18), M('#f4b740'), 0, .54, 0, bp); ro.rotation.z = 1.57;
      pillows(g, .44, 1.5, M('#fffaf6'), M('#2f8f6b'));
    } },
  { id: 'pod', n: 'Khoang vũ trụ', h: .62, w: 1.4, theme: { wall: '#5b7f8f', floor: '#5d646b', blanket: ['plain', '#e4572e', ''], rug: '#aab4bb' },
    dream: ['Trạm mặt đất hỏi tình trạng. Bạn đáp: đang ngủ, hết.', 'Bạn hạ cánh xuống một hành tinh toàn gối.', 'Sao chổi bay ngang, để lại mùi nước xả vải.'],
    make(g) {
      const w = M('#f3f5f6', { roughness: .35 }), d = M('#4b565e', { roughness: .5 }), c = glow('#5fe0d8', .9), o = M('#e4572e', { roughness: .4 });
      put(rbox(1.86, .34, 2.4, .12), w, 0, .27, 0, g); put(rbox(1.7, .1, 2.2, .04), d, 0, .06, 0, g); put(rbox(1.88, .03, 2.42, .012), c, 0, .2, 0, g, false); base(g, 1.4, .62);
      const arch = (z0, len, mat, r = .9, sh = true) => { const q = new T.CylinderGeometry(r, r, len, 40, 1, true, Math.PI / 2, Math.PI); q.rotateX(Math.PI / 2); const m = put(q, mat, 0, .46, z0, g, sh); m.scale.y = 1.35; return m; };
      arch(-.72, .92, M('#f3f5f6', { roughness: .35, side: 2 })); arch(-.3, .07, o, .915); arch(.42, 1.42, new T.MeshStandardMaterial({ color: '#bdeef0', transparent: true, opacity: .16, roughness: .05, side: 2, depthWrite: false }), .89, false); arch(1.14, .07, M('#e9edef', { side: 2 }), .915);
      const bk = put(new T.CircleGeometry(.9, 40, 0, Math.PI), M('#d5dbdf', { side: 2 }), 0, .46, -1.17, g); bk.scale.y = 1.35; put(rbox(.7, .3, .04, .02), d, 0, 1.15, -1.13, g); const sc = put(new T.PlaneGeometry(.64, .24), new T.MeshBasicMaterial({ map: canvasTex(256, 96, x => { x.fillStyle = '#0d2b33'; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#5fe0d8'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 256; i += 3) x.lineTo(i, 60 + Math.sin(i / 14) * 14); x.stroke(); x.fillStyle = '#ffd766'; x.font = '600 22px sans-serif'; x.fillText('ĐANG NGỦ', 14, 28); }, false) }), 0, 1.15, -1.105, g, false);
      for (const s of [-1, 1]) { const q = put(ring(.17, .03), o, s * .86, .95, -.72, g); q.rotation.y = Math.PI / 2; const gl = put(new T.CircleGeometry(.16, 24), glow('#8fe9ee', .5), s * .895, .95, -.72, g, false); gl.rotation.y = s * Math.PI / 2; const fn = put(flat([[0, 0], [.5, 0], [.12, .5], [0, .5]], .04, .015), o, s * .9, .12, -1.15, g); fn.rotation.y = s > 0 ? 0 : Math.PI; fn.scale.x = .7; }
      pillows(g, .62, 1.0, M('#ffffff'), o);
    } },
  { id: 'poster', n: 'Màn công chúa', h: .68, w: 1.7, theme: { wall: '#e9a3b5', floor: '#a2683f', blanket: ['plain', '#c2255c', ''], rug: '#fffaf6' },
    dream: ['Có hạt đậu dưới nệm. Bạn không thấy gì, ngủ ngon.', 'Con rồng gõ cửa xin mượn máy sấy.', 'Cỗ xe bí ngô quá hạn đăng kiểm nên bạn đành ở nhà ngủ.'],
    make(g) {
      const m = M('#fffaf6', { roughness: .5 }), gd = M('#e0a93a', { metalness: .6, roughness: .3 }), v = M('#ffe1ea', { side: 2, roughness: 1, transparent: true, opacity: .86 }); base(g, 1.7, .68, m);
      for (const x of [-.95, .95]) for (const z of [-1.1, 1.1]) { put(cyl(.04, .055, 2.6, 16), m, x, 1.3, z, g); put(ball(.07), gd, x, 2.66, z, g); put(ball(.075), m, x, .85, z, g); }
      for (const x of [-.95, .95]) put(rbox(.07, .09, 2.2, .02), m, x, 2.52, 0, g); for (const z of [-1.1, 1.1]) put(rbox(1.9, .09, .07, .02), m, 0, 2.52, z, g);
      const dr = (x, z, ry, w0) => { const q = new T.PlaneGeometry(1, 1, 24, 12), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, y = p.getY(i) + .5, tie = Math.exp(-(((y - .42) / .2) ** 2)); const wd = w0 * (1 - tie * .68); p.setXYZ(i, u * wd, .2 + y * 2.3, Math.sin(u * 26) * .035); } q.computeVertexNormals(); const e = put(q, v, x, 0, z, g); e.rotation.y = ry; };
      dr(-.93, 1.1, 0, .42); dr(.93, 1.1, Math.PI, .42); dr(-.95, 1.08, Math.PI / 2, .5); dr(.95, 1.08, Math.PI / 2, .5); dr(-.95, -1.08, -Math.PI / 2, .5); dr(.95, -1.08, -Math.PI / 2, .5);
      const sw = []; for (let i = 0; i < 6; i++) sw.push([-.79 + i * .316, 2.47, 1.14]); sw.forEach(p => { const r = put(ring(.155, .035, Math.PI), M('#f28fa9'), ...p, g); r.rotation.z = Math.PI; });
      put(rbox(1.7, .95, .09, .04), m, 0, 1.0, -1.12, g); put(rbox(1.5, .72, .08, .035), M('#f28fa9'), 0, 1.02, -1.075, g); const bt = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) bt.push([-.56 + i * .28, .82 + j * .22, -1.032]); many(ball(.02, 10, 8), gd, bt, g); const cw = put(flat([[-.2, 0], [.2, 0], [.26, .2], [.11, .1], [0, .25], [-.11, .1], [-.26, .2]], .03, .012), gd, 0, 1.5, -1.13, g);
      pillows(g, .68, 1.7, M('#ffffff'), M('#e0a93a', { roughness: .4 }));
    } },
  { id: 'peacock', n: 'Chăn con công', h: .58, w: 1.6, theme: { wall: '#8fc7bb', floor: '#b9573f', blanket: ['peacock', '#d6336c', ''], rug: '#d6336c' },
    dream: ['Con công trên chăn xoè đuôi, quạt mát cả đêm.', 'Bà ngoại đắp lại chăn cho bạn, rồi tắt đèn.', 'Có tiếng tivi phòng khách, chương trình dự báo thời tiết.'],
    make(g) {
      const m = M('#3f7f78', { metalness: .35, roughness: .45 }), br = M('#e0a93a', { metalness: .6, roughness: .3 }); base(g, 1.6, .58);
      for (const [z, h] of [[-1.12, 1.35], [1.12, .85]]) { for (const x of [-.84, .84]) { put(cyl(.028, .028, h, 14), m, x, h / 2, z, g); put(ball(.045), br, x, h + .02, z, g); } put(tube([[-.84, h - .12, z], [-.4, h + .06, z], [0, h + .12, z], [.4, h + .06, z], [.84, h - .12, z]], .022), m, 0, 0, 0, g); put(cyl(.018, .018, 1.68, 10), m, 0, .42, z, g).rotation.z = 1.57;
        for (let i = 0; i < 9; i++) { const x = -.67 + i * .1675; put(cyl(.01, .01, h - .42, 8), m, x, (h + .42) / 2, z, g); } for (const x of [-.34, 0, .34]) put(ring(.09, .011), br, x, h - .22, z + .01, g); }
      for (const x of [-.82, .82]) put(rbox(.04, .07, 2.24, .01), m, x, .42, 0, g);
      // màn vén lên
      const net = new T.MeshStandardMaterial({ color: '#e9fbf6', transparent: true, opacity: .32, side: 2, depthWrite: false }); for (const x of [-.86, .86]) for (const z of [-1.12, 1.12]) put(cyl(.012, .012, 2.3, 8), M(wood), x, 1.15, z, g);
      put(rbox(1.74, .015, 2.26, .005), net, 0, 2.28, 0, g, false); for (const s of [-1, 1]) put(tube([[s * .87, 2.24, 1.12], [s * .88, 1.98, .5], [s * .88, 1.96, -.5], [s * .87, 2.24, -1.12]], .07), M('#e9fbf6', { transparent: true, opacity: .75 }), 0, 0, 0, g, false); put(tube([[-.86, 2.24, 1.13], [-.3, 2.02, 1.14], [.3, 2.02, 1.14], [.86, 2.24, 1.13]], .07), M('#e9fbf6', { transparent: true, opacity: .75 }), 0, 0, 0, g, false);
      pillows(g, .58, 1.6, cloth('flower', '#fffaf6', '#e8506e'), cloth('flower', '#f4b740', '#d6336c'));
    } }];

const peacockTex = () => texCache.peacock || (texCache.peacock = canvasTex(1024, 1024, (g, S) => {
  g.fillStyle = '#c2255c'; g.fillRect(0, 0, S, S); g.fillStyle = '#e0517f'; g.fillRect(60, 60, S - 120, S - 120); g.strokeStyle = '#ffd766'; g.lineWidth = 10; g.strokeRect(84, 84, S - 168, S - 168);
  const el = (x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
  for (let k = 0; k < 3; k++) for (let i = 0; i < 15; i++) { const a = Math.PI + (i + .5 + (k % 2) * .5) / 15.5 * Math.PI, r = 370 - k * 85, x = 512 + Math.cos(a) * r, y = 690 + Math.sin(a) * r; g.strokeStyle = '#1f7a5a'; g.lineWidth = 7; g.beginPath(); g.moveTo(512, 690); g.lineTo(x, y); g.stroke(); el(x, y, 42, 29, a, '#2f9f78'); el(x, y, 29, 20, a, '#f4b740'); el(x, y, 18, 14, a, '#1f6f9f'); }
  el(512, 660, 62, 120, 0, '#1f6f9f'); el(512, 530, 30, 60, 0, '#2585b8'); el(512, 470, 36, 33, 0, '#2585b8'); for (const s of [-1, 0, 1]) { g.strokeStyle = '#ffd766'; g.lineWidth = 5; g.beginPath(); g.moveTo(512, 445); g.lineTo(512 + s * 24, 405); g.stroke(); el(512 + s * 24, 402, 8, 8, 0, '#ffd766'); } el(500, 466, 5, 6, 0, '#fff'); el(524, 466, 5, 6, 0, '#fff'); g.fillStyle = '#ffd766'; g.beginPath(); g.moveTo(503, 480); g.lineTo(521, 480); g.lineTo(512, 500); g.fill();
  const fl = (x, y, r, c) => { for (let i = 0; i < 8; i++) el(x + Math.cos(i * TAU / 8) * r * .62, y + Math.sin(i * TAU / 8) * r * .62, r * .42, r * .3, i * TAU / 8, c); for (let i = 0; i < 6; i++) el(x + Math.cos(i * TAU / 6) * r * .28, y + Math.sin(i * TAU / 6) * r * .28, r * .26, r * .2, i, '#fff0f4'); el(x, y, r * .2, r * .2, 0, '#ffd766'); };
  for (const [x, y, r] of [[190, 860, 88], [830, 860, 88], [512, 880, 72], [340, 900, 48], [690, 900, 48], [180, 190, 66], [845, 190, 66]]) { el(x - r, y + r * .3, r * .6, r * .25, .5, '#2f8f5b'); el(x + r, y + r * .3, r * .6, r * .25, -.5, '#2f8f5b'); fl(x, y, r, '#ffc2d3'); }
}, false));
// Chăn: lưới vải phủ qua mép đệm, phồng lên khi có người nằm dưới
function makeBlanket(bed, spec, sleeping) {
  const xs = Array.isArray(sleeping) ? sleeping : [], hump = x => xs.reduce((m, c) => Math.max(m, Math.exp(-(((x - c) / .32) ** 4))), 0); const amp = xs.hi ? 1.5 : 1; sleeping = xs.length > 0;
  const nx = 44, nz = 40, half = z => bed.R ? Math.sqrt(Math.max(.02, bed.R ** 2 - z * z)) : bed.w / 2;
  const z0 = xs.hi ? -.16 : -.32, z1 = bed.R ? bed.R - .16 : 1.05, drop = (bed.id === 'pod' || bed.tuck) ? .04 : bed.R ? .1 : .26, zd = (bed.id === 'pod' || bed.tuck) || bed.R ? .02 : .2, W = (bed.w || bed.R * 2) + drop * 2;
  const g = new T.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getY(i) + .5, zc = z1 + zd - v * (z1 + zd - z0), z = Math.min(zc, z1), hw = half(z), x0 = u * (hw + drop), ex = Math.max(0, Math.abs(x0) - hw), ez = Math.max(0, zc - z1);
    let x = Math.sign(x0) * (Math.min(Math.abs(x0), hw) + Math.min(ex, .03) + (ex > .03 ? Math.sin(z * 14) * .012 : 0)), y = bed.h + .055 - ex * .95 - ez;
    if (!ex && !ez) { y += .012 * Math.sin(x * 9 + z * 5) + .014 * Math.sin(z * 11 - x * 3); if (sleeping) y += .27 * amp * hump(x) * Math.min(1, Math.max(0, (z1 + .02 - z) / .1)) * (z > .2 && z < .7 && !xs.hi ? .85 : z > .55 ? 1.14 : 1); if (v > .93) y += .03; }
    p.setXYZ(i, x, y, z + Math.min(ez, .03) + (ez > .03 ? Math.sin(x * 14) * .012 : 0));
    if (spec[0] === 'peacock') uv.setXY(i, uv.getX(i), uv.getY(i)); else uv.setXY(i, uv.getX(i) * W * 1.4, uv.getY(i) * 1.9);
  }
  g.computeVertexNormals();
  const mat = spec[0] === 'peacock' ? (matCache.peacock ||= new T.MeshStandardMaterial({ map: peacockTex(), roughness: .9 })) : cloth(...spec); mat.side = 2;
  const m = put(g, mat); const fold = [];
  for (let i = 0; i <= 14; i++) { const u = i / 7 - 1, x = u * (half(z0) + .02); fold.push([x, bed.h + .085 + (sleeping ? .24 * amp * hump(x) : 0), z0]); }
  put(tube(fold, .05), M('#fffaf6'), 0, 0, 0, m); return m;
}
