// Nối người chơi với nhau qua WebRTC. Chủ phòng giữ kết nối và chuyển tin cho mọi người.
// Mọi tin nhận về đều phải qua ok* của main.js trước khi dùng.
const NET_MAX = 6, NET_PRE = 'phongngumo-v1-', NET_AB = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const netCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
function netLib() {
  return netLib.p || (netLib.p = new Promise((ok, no) => {
    if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    s.integrity = 'sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR'; s.crossOrigin = 'anonymous'; s.onload = () => ok(); s.onerror = () => { netLib.p = null; no(new Error('lib')); }; document.head.append(s);
  }));
}
function makeNet(h) {
  let peer = null, up = null, seq = 0, beat = 0, gen = 0; const conns = new Map();
  const N = { on: false, host: false, busy: false, code: '', id: '', ids: () => [...known], stop, create, join, kick, send };
  const known = new Set();
  const tx = (c, m) => { try { if (c.open) c.send(m); } catch {} };
  const cast = (m, not) => { for (const [id, c] of conns) if (id !== not) tx(c, m); };
  function send(m) { if (!N.on) return; if (N.host) route('h', m); else if (up) tx(up, m); }
  // Chủ phòng: nhận một tin, gửi cho người cần biết, và tự dùng nếu tin dành cho mình
  function route(from, m) {
    if (m.t === 'mz') { if (m.to === 'h') { if (from !== 'h') h.on(from, m); } else if (conns.has(m.to)) tx(conns.get(m.to), { ...m, f: from }); return; }
    if (m.t === 'ci') { if (from !== 'h') h.on(from, m); return; } if (m.t === 'cs' && from !== 'h') return;
    cast({ ...m, f: from }, from); if (from !== 'h') h.on(from, m);
  }
  function drop(id) { const c = conns.get(id); if (!c) return; conns.delete(id); known.delete(id); try { c.close(); } catch {} cast({ t: 'left', f: id }); h.left(id); }
  function open(id) {
    return new Promise((ok, no) => {
      const g = ++gen, p = peer = new Peer(id, { debug: 0, ...(window.__peerOpts || {}) }); let done = false;
      p.on('open', () => { if (g !== gen) return p.destroy(); done = true; ok(p); });
      p.on('error', e => { if (g !== gen) return; if (!done) { done = true; no(e); } else h.err(e); });
      p.on('disconnected', () => { if (g === gen && done && !p.destroyed) setTimeout(() => { if (g === gen && !p.destroyed && p.disconnected) try { p.reconnect(); } catch {} }, 2500); });
      setTimeout(() => { if (!done) { done = true; no(new Error('timeout')); } }, 15000);
    });
  }
  async function create() {
    stop(); N.busy = true;
    try {
      await netLib(); for (let i = 0; ; i++) { const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => NET_AB[b % NET_AB.length]).join(''); try { await open(NET_PRE + code); N.code = code; break; } catch (e) { peer?.destroy(); if (e.type !== 'unavailable-id' || i > 2) throw e; } }
      N.on = N.host = true; N.id = 'h'; peer.on('connection', accept); beat = setInterval(() => { cast({ t: 'hb' }); for (const [id, c] of conns) if (Date.now() - c.seen > 60000) drop(id); }, 5000); return N.code;
    } catch (e) { stop(); throw e; } finally { N.busy = false; }
  }
  function accept(c) {
    let id = '', n = 0, w = 0; c.seen = Date.now();
    c.on('data', m => {
      if (!m || typeof m !== 'object' || typeof m.t !== 'string') return; const t = Date.now(); c.seen = t; if (t - w > 1000) { w = t; n = 0; } if (++n > 80) return;
      if (!id) { if (m.t !== 'hi') return; const p = h.okP(m.p); if (conns.size >= NET_MAX - 1 || !p) { tx(c, { t: 'full' }); setTimeout(() => c.close(), 600); return; }
        id = 'g' + ++seq; conns.set(id, c); known.add(id); tx(c, { t: 'in', you: id, all: h.all(), w: h.world(), g: h.game(), y: h.yt(), d: h.food(), u: h.mus(), k: h.pk() }); cast({ t: 'join', f: id, p: h.wire(p) }, id); h.join(id, p); return; }
      if (!conns.has(id)) return; const q = h.ok(m); if (q) route(id, q);
    });
    const bye = () => { if (id) drop(id); }; c.on('close', bye); c.on('error', bye);
  }
  async function join(code) {
    stop(); N.busy = true; code = netCode(code);
    try {
      await netLib(); await open(undefined); const p = peer;
      await new Promise((ok, no) => {
        let done = false; const fail = e => { if (!done) { done = true; no(e); } }; p.on('error', fail); const t = setTimeout(() => fail(new Error('timeout')), 20000); const c = up = p.connect(NET_PRE + code, { reliable: true, serialization: 'json' }); c.seen = Date.now();
        c.on('open', () => tx(c, { t: 'hi', p: h.profile() }));
        c.on('data', m => {
          if (!m || typeof m !== 'object') return; c.seen = Date.now();
          if (m.t === 'full') return fail(new Error('full'));
          if (m.t === 'kick' && done && N.on) { stop(); return h.end('kick'); }
          if (m.t === 'in' && !done && typeof m.you === 'string') { done = true; clearTimeout(t); N.on = true; N.host = false; N.id = m.you; N.code = code; h.world(m.w); h.game(m.g); h.yt(m.y); h.food(m.d); h.mus(m.u); h.pk(m.k); for (const a of Array.isArray(m.all) ? m.all.slice(0, NET_MAX) : []) { const q = h.okP(a?.p); if (q && typeof a.id === 'string' && a.id !== m.you) { known.add(a.id); h.join(a.id, q, h.ok({ t: 's', s: a.s })?.s); } } beat = setInterval(() => { tx(c, { t: 'hb' }); if (Date.now() - c.seen > 60000) lost(); }, 5000); ok(); return; }
          if (!N.on || typeof m.f !== 'string' || m.f === N.id) return;
          if (m.t === 'join') { const q = h.okP(m.p); if (q && known.size < NET_MAX) { known.add(m.f); h.join(m.f, q); } return; }
          if (!known.has(m.f)) return; if (m.t === 'left') { known.delete(m.f); return h.left(m.f); } const q = h.ok(m); if (q) h.on(m.f, q);
        });
        const lost = () => { if (up !== c) return; if (!done) return fail(new Error('timeout')); if (N.on) { stop(); h.end(); } }; c.on('close', lost); c.on('error', lost);
      });
    } catch (e) { stop(); throw e; } finally { N.busy = false; }
  }
  function kick(id) { const c = conns.get(id); if (!N.host || !c) return; tx(c, { t: 'kick' }); setTimeout(() => drop(id), 250); }
  function stop() { gen++; clearInterval(beat); const was = [...known]; N.on = N.host = false; N.code = N.id = ''; conns.forEach(c => { try { c.close(); } catch {} }); conns.clear(); known.clear(); const u = up; up = null; try { u?.close(); } catch {} const p = peer; peer = null; if (p) setTimeout(() => p.destroy(), 150); was.forEach(id => h.left(id, true)); }
  addEventListener('pagehide', () => peer?.destroy()); return N;
}
