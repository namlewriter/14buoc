// Đỡ tạ, giữ chân: người đứng giúp ở mỗi máy
// ten: nút bấm; k: đứng cách máy bao xa (dọc hướng người tập); f: 1 là quay mặt lại người tập
const SPOT = {
  bench: { ten: 'đỡ tạ', nho: 'đỡ tạ giúp', k: -.84 }, squat: { ten: 'đỡ tạ', nho: 'đỡ sau lưng', k: -.66 }, sit: { ten: 'giữ chân', nho: 'giữ chân giúp', k: 1.2, f: 1 }, gapb: { ten: 'giữ chân', nho: 'giữ chân giúp', k: 1.2, f: 1 },
  xa: { ten: 'đỡ chân', nho: 'đỡ chân giúp', k: -.72 }, lat: { ten: 'kéo phụ', nho: 'kéo phụ', k: -.44 }, row: { ten: 'chỉnh lưng', nho: 'chỉnh lưng giúp', k: -.76 }, curl: { ten: 'đỡ tay', nho: 'đỡ tay giúp', k: .62, f: 1 },
  nhun: { ten: 'nắm tay giữ thăng bằng', nho: 'nắm tay giữ thăng bằng', k: .98, f: 1 }, nang: { ten: 'nâng bóng cùng', nho: 'nâng bóng cùng', k: .76, f: 1 }, bag: { ten: 'giữ bao cát', nho: 'giữ bao cát giúp', k: 1.2, f: 1 }
};
const SPTIP = { bench: 'Đứng đầu ghế, tay để sẵn dưới thanh tạ.', squat: 'Đứng sát phía sau, xuống tấn theo bạn tập.', sit: 'Ngồi xuống giữ hai cổ chân cho khỏi bật lên.', gapb: 'Giữ hai cổ chân để bóng khỏi lăn.', xa: 'Đỡ hai cổ chân, đẩy nhẹ khi bạn tập đuối.', lat: 'Vịn thanh kéo, phụ một tay lúc nặng.', row: 'Đặt tay lên lưng trên để giữ lưng thẳng.', curl: 'Đỡ dưới hai cẳng tay.', nhun: 'Nắm tay cho khỏi té khỏi bóng.', nang: 'Hai người cùng nâng một quả bóng.', bag: 'Ôm chặt bao cho khỏi văng.' };
const SK = 'spot';
function spotV(v, dz, c, t) {
  const m = GYM[c.fd], p = T.MathUtils.clamp(c.bl || 0, 0, 1), q = Math.sin(t * 1.7) * .01; if (!m) return; const down = (l, s) => { v.lL = v.lR = -l; v.sL = v.sR = s; v.y = .41 * (Math.cos(l) - 1) + .44 * (Math.cos(s - l) - 1); };
  v.aL = v.aR = -.9; v.fL = v.fR = -.7; v.h = .15; v.b = .1 + q;
  if (m.ex === 'bench') { down(.32, .5); v.b = .52 - .2 * p + q; v.h = .28; } if (m.ex === 'squat') { down(.12 + .95 * p, .16 + 1.3 * p); v.pz = -.05 * p; v.b = .1 + .22 * p + q; v.h = .05; }
  if (m.ex === 'sit' || m.ex === 'gapb') { v.lL = v.lR = -.95; v.sL = v.sR = 2.32; v.y = -.52; v.b = .62 + q; v.h = -.38 - .1 * p; } if (m.ex === 'xa') { down(.25, .42); v.b = .2 - .08 * p + q; v.h = -.28; }
  if (m.ex === 'lat') { v.b = .1 + .1 * p + q; v.h = .12 * p; } if (m.ex === 'row') { down(.3, .5); v.b = .34 + q; v.h = .22; } if (m.ex === 'curl') { down(.2, .32); v.b = .2 + q; v.h = .24; }
  if (m.ex === 'nhun') { down(.3, .46); v.b = .18 + q; v.h = .16; } if (m.ex === 'nang') { const k = 1 - p; down(1.2 * k, 1.66 * k); v.pz = -(.41 * Math.sin(1.2 * k) - .44 * Math.sin(.46 * k)); v.b = .26 * k; v.h = -.2 * p - .1 * k; }
  if (m.ex === 'bag') { v.lL = -.3; v.sL = .3; v.lR = .32; v.sR = .18; v.b = .14 - .05 * p; v.h = .02; v.hz = .16; }
}
function spotPlace(r, i) { const m = GYM[i], s = SPOT[m.ex]; r.rotation.order = 'YXZ'; r.position.set(m.x + Math.sin(m.r) * s.k, 0, m.z + Math.cos(m.r) * s.k); r.rotation.set(0, m.r + (s.f ? Math.PI : 0), 0); return m.r + (s.f ? Math.PI : 0); }
// Đưa bàn tay tới đúng chỗ trên người tập (hai khúc tay)
const R1 = new T.Vector3(), R2_ = new T.Vector3(), R3_ = new T.Vector3(), R4_ = new T.Vector3(), R5_ = new T.Vector3(), R6_ = new T.Vector3(), RA = new T.Matrix4(), RB_ = new T.Matrix4();
function reach(J, k, w, out = .55) {
  const sh = J['a' + k], el = J['f' + k], s = k === 'L' ? 1 : -1, L1 = Math.abs(el.position.y) || .27, L2 = .27; J.ik = 1;
  const p = sh.parent.worldToLocal(R1.copy(w)).sub(sh.position), d = T.MathUtils.clamp(p.length(), .16, L1 + L2 - .012); p.normalize();
  const th = Math.PI - Math.acos(T.MathUtils.clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)); el.rotation.set(-th, 0, 0);
  const e1 = R2_.set(0, -L1 - L2 * Math.cos(th), L2 * Math.sin(th)).normalize(), b = R3_.set(0, -L1, 0); b.addScaledVector(e1, -b.dot(e1)).normalize(); const q = R4_.set(s * out, -1, -.25); q.addScaledVector(p, -q.dot(p)).normalize();
  RA.makeBasis(e1, b, R5_.crossVectors(e1, b)); RB_.makeBasis(p, q, R6_.crossVectors(p, q)); sh.quaternion.setFromRotationMatrix(RB_.multiply(RA.transpose()));
}
const HT = new T.Vector3(), HT2 = new T.Vector3();
// J: người giúp, K: người tập, W: phòng gym, i: máy, p: độ co cơ
function spotRig(J, K, W, i, p, clk) {
  const m = GYM[i], w = W.gm[i], f = SPOT[m.ex].f; J.root.updateMatrixWorld(true); if (!K && !['bag'].includes(m.ex)) return; const cs = Math.cos(J.root.rotation.y), sn = Math.sin(J.root.rotation.y);
  for (const [k, s] of [['L', 1], ['R', -1]]) { const o = f ? (k === 'L' ? 'R' : 'L') : k, off = (r, u = 0, z = 0) => { HT.x += cs * s * r + sn * z; HT.z += -sn * s * r + cs * z; HT.y += u; }; let ou = .55;
    if (m.ex === 'bench') { HT.copy(w.bar.position); off(.15, -.045, -.02); } if (m.ex === 'squat') { K.body.localToWorld(HT.set(s * .19, .22, -.03)); ou = 1.1; } if (m.ex === 'sit' || m.ex === 'gapb') { K['s' + o].localToWorld(HT.set(0, -.33, .06)); } if (m.ex === 'xa') { K['s' + o].localToWorld(HT.set(0, -.3, -.05)); }
    if (m.ex === 'lat') { HT.copy(w.bar.position); off(.13, .02, 0); ou = 1; } if (m.ex === 'row') K.body.localToWorld(HT.set(s * .1, .3, -.15)); if (m.ex === 'curl') K['f' + o].localToWorld(HT.set(0, -.13, -.055));
    if (m.ex === 'nhun') K['f' + o].localToWorld(HT.set(0, -.3, .02)); if (m.ex === 'nang') { HT.copy(w.ball.position); off(.19, -.05, -.05); ou = .9; } if (m.ex === 'bag') { w.bag.updateMatrixWorld(true); w.bag.localToWorld(HT.set(0, -1.02 - s * .1, 0)); off(.17, 0, -.06); ou = 1.2; }
    reach(J, k, HT2.copy(HT), ou); }
}
