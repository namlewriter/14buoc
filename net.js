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
  let peer = null, up = null, rel = null, tries = 0, seq = 0, beat = 0, gen = 0; const conns = new Map();
  const N = { via: '', slow: () => [...conns.values()].some(c => c.relay), on: false, host: false, busy: false, code: '', id: '', ids: () => [...known], stop, create, join, kick, send };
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
      p.on('disconnected', () => { if (g === gen && done && !p.destroyed) setTimeout(() => again(p), 2500); });
      setTimeout(() => { if (!done) { done = true; no(new Error("timeout")); } }, 9000);
    });
  }
  const again = p => { if (p && p === peer && !p.destroyed && p.disconnected) try { p.reconnect(); } catch {} };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) again(peer); });
  async function create() {
    stop(); N.busy = true;
    try {
      // Mở cả hai cửa: nối thẳng (PeerJS) và trạm trung chuyển. Được một cửa là phòng mở
      for (let i = 0; ; i++) {
        const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => NET_AB[b % NET_AB.length]).join(''), R = rel = relayHost(code, accept); let e0 = null; try { await netLib(); await open(NET_PRE + code); } catch (e) { e0 = e; try { peer?.destroy(); } catch {} peer = null; }
        if (rel !== R) return ''; if (e0?.type === 'unavailable-id' && i < 3) { R.close(); continue; } if (e0) { try { await Promise.race([R.ready, new Promise((_, no) => setTimeout(() => no(e0), 9000))]); } catch { throw e0; } } if (rel !== R) return ''; N.code = code; break;
      }
      const door = () => peer?.on('connection', accept); door(); N.on = N.host = true; N.id = 'h'; N.via = 'h'; const g0 = gen; if (!peer) { const more = () => { if (gen === g0 || N.host) netLib().then(() => N.host && !peer && open(NET_PRE + N.code)).then(p => p && door(), () => { peer = null; if (N.host && tries++ < 5) setTimeout(more, 20000); }); }; tries = 0; setTimeout(more, 15000); }
      beat = setInterval(() => { cast({ t: 'hb' }); again(peer); for (const [id, c] of conns) if (Date.now() - c.seen > 60000) drop(id); }, 5000); return N.code;
    } catch (e) { stop(); throw e; } finally { N.busy = false; }
  }
  function accept(c) {
    let id = '', n = 0, w = 0; c.seen = Date.now();
    c.on('data', m => {
      if (!m || typeof m !== 'object' || typeof m.t !== 'string') return; const t = Date.now(); c.seen = t; if (t - w > 1000) { w = t; n = 0; } if (++n > 80) return;
      if (!id) { if (m.t !== 'hi') return; c.used = true; const p = h.okP(m.p); if (conns.size >= NET_MAX - 1 || !p) { tx(c, { t: 'full' }); setTimeout(() => c.close(), 600); return; }
        id = 'g' + ++seq; conns.set(id, c); known.add(id); tx(c, { t: 'in', you: id, all: h.all(), w: h.world(), g: h.game(), y: h.yt(), d: h.food(), u: h.mus(), k: h.pk(), r: h.film() }); cast({ t: 'join', f: id, p: h.wire(p) }, id); h.join(id, p); return; }
      if (!conns.has(id)) return; const q = h.ok(m); if (q) route(id, q);
    });
    const bye = () => { if (id) drop(id); }; c.on('close', bye); c.on('error', bye);
  }
  async function join(code) {
    stop(); N.busy = true; code = netCode(code);
    try {
      // Thử nối thẳng trước, không được thì qua trạm trung chuyển
      let e0 = null; const G = {}; join.now = G; const mine = () => join.now === G;
      try { await netLib(); await open(undefined); const p = peer; up = p.connect(NET_PRE + code, { reliable: true, serialization: 'json' }); await shake(up, 8000, f => p.on('error', f)); return; } catch (e) { e0 = e; if (!mine() || e?.message === 'full') throw e; const c = up; up = null; try { c?.close(); } catch {} const p = peer; peer = null; gen++; try { p?.destroy(); } catch {} }
      h.slow?.(); let c; try { c = await relayJoin(code); } catch (e) { throw e0?.type === 'peer-unavailable' || e?.message === 'nohost' ? { type: 'peer-unavailable' } : e0 || e; } if (!mine()) { c.close(); throw e0; } up = c; await shake(c, 9000);
      function shake(c, ms, more) { return new Promise((ok, no) => {
        let done = false; const fail = e => { if (!done) { done = true; no(e); } }; more?.(fail); const t = setTimeout(() => fail(new Error('timeout')), ms); c.seen = Date.now(); const hi = () => tx(c, { t: 'hi', p: h.profile() }); if (c.relay) hi(); else c.on('open', hi);
        c.on('data', m => {
          if (!m || typeof m !== 'object') return; c.seen = Date.now();
          if (m.t === 'full') return fail(new Error('full'));
          if (m.t === 'kick' && done && N.on) { stop(); return h.end('kick'); } if (m.t === 'end' && done && N.on) { stop(); return h.end('end'); }
          if (m.t === 'in' && !done && typeof m.you === 'string') { done = true; clearTimeout(t); N.on = true; N.host = false; N.via = c.relay ? 'relay' : 'direct'; N.id = m.you; N.code = code; h.world(m.w); h.game(m.g); h.yt(m.y); h.food(m.d); h.mus(m.u); h.pk(m.k); h.film(m.r); for (const a of Array.isArray(m.all) ? m.all.slice(0, NET_MAX) : []) { const q = h.okP(a?.p); if (q && typeof a.id === 'string' && a.id !== m.you) { known.add(a.id); h.join(a.id, q, h.ok({ t: 's', s: a.s })?.s); } } beat = setInterval(() => { tx(c, { t: 'hb' }); if (Date.now() - c.seen > 60000) lost(); }, 5000); ok(); return; }
          if (!N.on || typeof m.f !== 'string' || m.f === N.id) return;
          if (m.t === 'join') { const q = h.okP(m.p); if (q && known.size < NET_MAX) { known.add(m.f); h.join(m.f, q); } return; }
          if (!known.has(m.f)) return; if (m.t === 'left') { known.delete(m.f); return h.left(m.f); } const q = h.ok(m); if (q) h.on(m.f, q);
        });
        const lost = () => { if (up !== c) return; if (!done) return fail(new Error('timeout')); if (N.on) { stop(); h.end('lost', code); } }; c.on('close', lost); c.on('error', lost);
      }); }
    } catch (e) { stop(); throw e; } finally { N.busy = false; }
  }
  function kick(id) { const c = conns.get(id); if (!N.host || !c) return; tx(c, { t: 'kick' }); setTimeout(() => drop(id), 250); }
  function stop() { gen++; join.now = null; clearInterval(beat); if (N.host) cast({ t: 'end' }); N.via = ''; const was = [...known]; N.on = N.host = false; N.code = N.id = ''; const old = [...conns.values()]; setTimeout(() => old.forEach(c => { try { c.close(); } catch {} }), 200); const R = rel; rel = null; setTimeout(() => R?.close(), 250); conns.clear(); known.clear(); const u = up; up = null; try { u?.close(); } catch {} const p = peer; peer = null; if (p) setTimeout(() => p.destroy(), 400); was.forEach(id => h.left(id, true)); }
  addEventListener('pagehide', () => peer?.destroy()); return N;
}
