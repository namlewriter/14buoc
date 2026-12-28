// Luật cờ vua và máy đánh cờ. Chạy được cả trong trang lẫn trong Web Worker.
// Ô = hàng * 8 + cột, a1 = 0. Quân trắng 1..6, quân đen -1..-6: Tốt Mã Tượng Xe Hậu Vua.
const CHESS = (() => {
  const N = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], O = [[1, 0], [-1, 0], [0, 1], [0, -1]], K = [...D, ...O];
  const back = [4, 2, 3, 5, 6, 3, 2, 4];
  function start() { const b = new Int8Array(64); for (let f = 0; f < 8; f++) { b[f] = back[f]; b[8 + f] = 1; b[48 + f] = -1; b[56 + f] = -back[f]; } return { b, t: 1, c: 15, e: -1, h: 0 }; }
  function fen(s) { const [p, t, c, e, h] = s.split(' '), b = new Int8Array(64); let r = 7, f = 0; for (const x of p) { if (x === '/') { r--; f = 0; } else if (x > '0' && x < '9') f += +x; else { const v = ' PNBRQK'.indexOf(x.toUpperCase()); b[r * 8 + f++] = x === x.toUpperCase() ? v : -v; } } return { b, t: t === 'w' ? 1 : -1, c: (c.includes('K') ? 1 : 0) | (c.includes('Q') ? 2 : 0) | (c.includes('k') ? 4 : 0) | (c.includes('q') ? 8 : 0), e: e === '-' ? -1 : (e.charCodeAt(0) - 97) + (e[1] - 1) * 8, h: +h || 0 }; }
  function hit(b, sq, by) { // ô sq có bị bên by tấn công không
    const r = sq >> 3, f = sq & 7, pr = r - by; if (pr >= 0 && pr < 8) { if (f > 0 && b[pr * 8 + f - 1] === by) return true; if (f < 7 && b[pr * 8 + f + 1] === by) return true; }
    for (const [x, y] of N) { const a = r + x, c = f + y; if (a >= 0 && a < 8 && c >= 0 && c < 8 && b[a * 8 + c] === 2 * by) return true; }
    for (const [x, y] of K) { const a = r + x, c = f + y; if (a >= 0 && a < 8 && c >= 0 && c < 8 && b[a * 8 + c] === 6 * by) return true; }
    for (const [l, q] of [[D, 3], [O, 4]]) for (const [x, y] of l) for (let a = r + x, c = f + y; a >= 0 && a < 8 && c >= 0 && c < 8; a += x, c += y) { const p = b[a * 8 + c]; if (p) { if (p === q * by || p === 5 * by) return true; break; } }
    return false;
  }
  const check = (s, side = s.t) => hit(s.b, s.b.indexOf(6 * side), -side);
  const F = m => m & 63, T = m => m >> 6 & 63, P = m => m >> 12;
  function make(s, m) {
    const b = s.b.slice(), f = F(m), t = T(m), p = b[f], a = Math.abs(p), n = { b, t: -s.t, c: s.c, e: -1, h: a === 1 || b[t] ? 0 : s.h + 1 }; b[t] = P(m) ? P(m) * s.t : p; b[f] = 0;
    if (a === 1) { if (t === s.e) b[t - 8 * s.t] = 0; if (Math.abs(t - f) === 16) n.e = (t + f) / 2; }
    if (a === 6) { if (t - f === 2) { b[t - 1] = b[t + 1]; b[t + 1] = 0; } if (f - t === 2) { b[t + 1] = b[t - 2]; b[t - 2] = 0; } n.c &= s.t > 0 ? 12 : 3; }
    for (const q of [f, t]) { if (q === 7) n.c &= ~1; if (q === 0) n.c &= ~2; if (q === 63) n.c &= ~4; if (q === 56) n.c &= ~8; } return n;
  }
  function pseudo(s, cap) {
    const { b, t } = s, l = []; for (let i = 0; i < 64; i++) { const p = b[i] * t; if (p <= 0) continue; const r = i >> 3, f = i & 7;
      if (p === 1) { const pro = r === (t > 0 ? 6 : 1), add = x => { if (pro) for (const q of [5, 4, 3, 2]) l.push(i | x << 6 | q << 12); else l.push(i | x << 6); }, u = i + 8 * t; if (!b[u] && (!cap || pro)) { add(u); if (!cap && r === (t > 0 ? 1 : 6) && !b[u + 8 * t]) l.push(i | u + 8 * t << 6); } if (f > 0 && (b[u - 1] * t < 0 || u - 1 === s.e)) add(u - 1); if (f < 7 && (b[u + 1] * t < 0 || u + 1 === s.e)) add(u + 1); }
      else if (p === 2 || p === 6) { for (const [x, y] of p === 2 ? N : K) { const a = r + x, c = f + y; if (a < 0 || a > 7 || c < 0 || c > 7) continue; const q = b[a * 8 + c] * t; if (q < 0 || !q && !cap) l.push(i | a * 8 + c << 6); }
        if (p === 6 && !cap) { const k = t > 0 ? 1 : 4; if (s.c & k && !b[i + 1] && !b[i + 2] && !hit(b, i, -t) && !hit(b, i + 1, -t)) l.push(i | i + 2 << 6); if (s.c & k * 2 && !b[i - 1] && !b[i - 2] && !b[i - 3] && !hit(b, i, -t) && !hit(b, i - 1, -t)) l.push(i | i - 2 << 6); } }
      else for (const [x, y] of p === 3 ? D : p === 4 ? O : K) for (let a = r + x, c = f + y; a >= 0 && a < 8 && c >= 0 && c < 8; a += x, c += y) { const q = b[a * 8 + c] * t; if (q > 0) break; if (q < 0 || !cap) l.push(i | a * 8 + c << 6); if (q < 0) break; } }
    return l;
  }
  const moves = s => pseudo(s).filter(m => !check(make(s, m), s.t));
  const name = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1), str = m => name(F(m)) + name(T(m)) + ['', '', 'n', 'b', 'r', 'q'][P(m)];
  const find = (s, u) => moves(s).find(m => str(m) === u);
  const key = s => { let e = -1; if (s.e >= 0 && moves(s).some(m => T(m) === s.e && Math.abs(s.b[F(m)]) === 1)) e = s.e; return s.b.join() + s.t + '|' + s.c + '|' + e; };
  function thin(b) { const l = []; for (let i = 0; i < 64; i++) { const a = Math.abs(b[i]); if (!a || a === 6) continue; if (a === 1 || a > 3) return false; l.push([a, ((i >> 3) + (i & 7)) % 2]); } return l.length < 2 || l.every(x => x[0] === 3 && x[1] === l[0][1]); }
  // Đánh lại từ đầu theo danh sách nước đi; nước sai thì trả về null
  function play(list) { let s = start(); const seen = { [key(s)]: 1 }; let rep = 1; for (const u of list) { const m = find(s, u); if (m === undefined) return null; s = make(s, m); const k = key(s); rep = seen[k] = (seen[k] || 0) + 1; } const l = moves(s), c = check(s); return { s, moves: l, check: c, end: !l.length ? c ? 'mate' : 'stale' : thin(s.b) ? 'thin' : s.h >= 100 ? 'fifty' : rep >= 3 ? 'rep' : '' }; }
  // Máy: tìm kiếm alpha-beta có xét nốt các nước ăn quân
  const V = [0, 100, 320, 330, 500, 900, 0], cen = i => 3.5 - Math.max(Math.abs((i >> 3) - 3.5), Math.abs((i & 7) - 3.5));
  function score(s) { let v = 0, big = 0; for (let i = 0; i < 64; i++) { const a = Math.abs(s.b[i]); if (a > 1 && a < 6) big += V[a]; } for (let i = 0; i < 64; i++) { const p = s.b[i]; if (!p) continue; const a = Math.abs(p), g = p > 0 ? 1 : -1, r = g > 0 ? i >> 3 : 7 - (i >> 3), f = i & 7; let q = V[a]; if (a === 1) q += r * r * 1.6 + (f > 1 && f < 6 ? r * 4 : 0) + ((f === 3 || f === 4) && r >= 3 ? 14 : 0); else if (a === 2) q += cen(i) * 13 - (r === 0 ? 14 : 0); else if (a === 3) q += cen(i) * 7 - (r === 0 ? 12 : 0); else if (a === 4) q += r === 6 ? 22 : f === 3 || f === 4 ? 8 : 0; else if (a === 5) q += cen(i) * 3; else q += big > 2600 ? (r === 0 ? 18 : -r * 22) + (f === 6 || f === 2 ? 26 : f === 3 || f === 4 ? -14 : 6) : cen(i) * 14; v += g * q; } return v * s.t; }
  let stop = 0, nodes = 0; const OUT = {};
  const order = (s, l) => l.map(m => [m, (s.b[T(m)] ? 10 * V[Math.abs(s.b[T(m)])] - V[Math.abs(s.b[F(m)])] / 10 + 1000 : 0) + (P(m) ? 800 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  function quiet(s, a, b, d) { const v = score(s); if (v >= b || d > 6) return v; if (v > a) a = v; for (const m of order(s, pseudo(s, true))) { const n = make(s, m); if (check(n, s.t)) continue; const q = -quiet(n, -b, -a, d + 1); if (q >= b) return q; if (q > a) a = q; } return a; }
  function dig(s, d, a, b, ply) { if ((++nodes & 511) === 0 && Date.now() > stop) throw OUT; if (s.h >= 100) return 0; if (d <= 0) return quiet(s, a, b, 0); let any = false; for (const m of order(s, pseudo(s))) { const n = make(s, m); if (check(n, s.t)) continue; any = true; const q = -dig(n, d - 1, -b, -a, ply + 1); if (q >= b) return q; if (q > a) a = q; } return any ? a : check(s) ? -99999 + ply : 0; }
  function think(list, level) {
    const g = play(list); if (!g || g.end) return ''; let l = order(g.s, g.moves).map(m => [m, 0]); const D0 = [1, 2, 6][level], noise = [90, 18, 0][level]; stop = Date.now() + [300, 900, 1500][level]; if (level === 0 && Math.random() < .22) return str(l[Math.floor(Math.random() * l.length)][0]);
    const reps = {}; { let s = start(); for (const u of list) { s = make(s, find(s, u)); reps[key(s)] = (reps[key(s)] || 0) + 1; } }
    try { for (let d = 1; d <= D0; d++) { const r = []; let a = -1e6; for (const [m] of l) { const n = make(g.s, m), q = reps[key(n)] >= 2 ? 0 : -dig(n, d - 1, -1e6, noise ? 1e6 : -a, 1); r.push([m, q]); if (q > a) a = q; } l = r.sort((x, y) => y[1] - x[1]); if (l[0][1] > 90000) break; } } catch (e) { if (e !== OUT) throw e; }
    if (noise) l = l.map(([m, q]) => [m, q + Math.random() * noise]).sort((x, y) => y[1] - x[1]); return str(l[0][0]);
  }
  return { start, fen, make, moves, check, play, find, str, name, think, F, T, P };
})();
if (typeof document === 'undefined' && typeof postMessage === 'function') onmessage = e => postMessage({ id: e.data.id, m: CHESS.think(e.data.list, e.data.level) });
