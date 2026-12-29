// Đường dự phòng: khi hai máy không nối thẳng được, tin nhắn đi qua trạm MQTT công cộng (WebSocket cổng thường, mạng nào cũng qua).
// Mỗi cặp máy tự trao đổi khóa (ECDH) rồi mã hóa AES-GCM, nên trạm chỉ thấy dữ liệu đã khóa.
const RELAYS = window.__relays || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const rEnc = new TextEncoder(), rDec = new TextDecoder(), hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const cat8 = (...l) => { const o = new Uint8Array(l.reduce((a, b) => a + b.length, 0)); let i = 0; for (const b of l) { o.set(b, i); i += b.length; } return o; };
// MQTT 3.1.1 tối giản: kết nối, đăng ký, gửi và nhận mức QoS 0, tự nối lại
function mqtt(url, topic, on) {
  let ws = null, dead = false, up = false, buf = new Uint8Array(0), ping = 0, retry = 0, ready, bad; const M = { ready: new Promise((ok, no) => { ready = ok; bad = no; }), pub, close, get up() { return up; } }; M.ready.catch(() => {});
  const str = s => { const b = rEnc.encode(s); return cat8(new Uint8Array([b.length >> 8, b.length & 255]), b); }, pack = (h, ...p) => { const b = cat8(...p), l = []; let n = b.length; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; l.push(d); } while (n); return cat8(new Uint8Array([h, ...l]), b); }, put_ = b => { try { if (ws?.readyState === 1) ws.send(b); } catch {} };
  function pub(t, data) { if (up) put_(pack(0x30, str(t), data)); }
  function close() { dead = true; clearInterval(ping); clearTimeout(retry); try { put_(new Uint8Array([0xe0, 0])); ws?.close(); } catch {} }
  function go() {
    if (dead) return; buf = new Uint8Array(0); let w; try { w = ws = new WebSocket(url, 'mqtt'); } catch (e) { return bad(e); } w.binaryType = 'arraybuffer'; const t = setTimeout(() => { if (!up) w.close(); }, 9000);
    w.onopen = () => put_(pack(0x10, str('MQTT'), new Uint8Array([4, 2, 0, 50]), str('pnm' + hex(crypto.getRandomValues(new Uint8Array(9))))));
    w.onmessage = e => { if (w !== ws) return; buf = cat8(buf, new Uint8Array(e.data)); for (;;) { let n = 0, k = 1, i = 1, d; do { if (i >= buf.length) return; d = buf[i++]; n += (d & 127) * k; k *= 128; } while (d & 128 && i < 5); if (buf.length < i + n) return; const h = buf[0], b = buf.slice(i, i + n); buf = buf.slice(i + n); if (h >> 4 === 2) { if (b[1]) return w.close(); put_(pack(0x82, new Uint8Array([0, 1]), str(topic), new Uint8Array([0]))); } else if (h >> 4 === 9) { clearTimeout(t); up = true; ready(M); clearInterval(ping); ping = setInterval(() => put_(new Uint8Array([0xc0, 0])), 25000); } else if (h >> 4 === 3) { const l = b[0] << 8 | b[1]; if (n < 20000) on(b.slice(2 + l), M); } } };
    w.onclose = () => { if (w !== ws) return; clearTimeout(t); clearInterval(ping); if (!up) bad(new Error('relay')); up = false; if (!dead) retry = setTimeout(go, 2500); }; w.onerror = () => {};
  }
  go(); return M;
}
const relayTopic = async code => 'pnm1/' + hex(await crypto.subtle.digest('SHA-256', rEnc.encode('phongngumo ' + code))).slice(0, 32);
async function relayKey(priv, pub, code, gid) { const P = await crypto.subtle.importKey('raw', pub, { name: 'ECDH', namedCurve: 'P-256' }, false, []), s = await crypto.subtle.deriveBits({ name: 'ECDH', public: P }, priv, 256), k = await crypto.subtle.importKey('raw', s, 'HKDF', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: rEnc.encode(code), info: rEnc.encode('pnm ' + gid) }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
const relayPair = async () => { const k = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']); return [k.privateKey, new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey))]; };
// Một kết nối giả giống DataConnection của PeerJS: open, send, close, on
function relayConn(key, out, me, you) {
  const ev = {}, fire = (k, v) => (ev[k] || []).forEach(f => f(v)); let tq = Promise.resolve(), rq = Promise.resolve(), late = new Map(), tm = 0; const C = { open: true, relay: true, seen: Date.now(), on: (k, f) => { (ev[k] ||= []).push(f); }, send, close, take, fire };
  const raw = m => { tq = tq.then(async () => { const iv = crypto.getRandomValues(new Uint8Array(12)); out(cat8(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: rEnc.encode(me) }, key, rEnc.encode(JSON.stringify(m)))))); }).catch(() => {}); }, flush = () => { clearTimeout(tm); tm = 0; late.forEach(raw); late.clear(); };
  // Vị trí người chơi: chỉ gửi bản mới nhất, 6 lần mỗi giây cho nhẹ trạm
  function send(m) { if (!C.open) return; if (m.t === 's') { late.set(m.f || '', m); if (!tm) tm = setTimeout(flush, 165); return; } if (late.size) flush(); raw(m); }
  function close(quiet) { if (!C.open) return; if (!quiet) { flush(); raw({ t: '_bye' }); } C.open = false; clearTimeout(tm); fire('close'); }
  function take(b) { rq = rq.then(async () => { const m = JSON.parse(rDec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: rEnc.encode(you) }, key, b.slice(12)))); if (!C.open) return; if (m?.t === '_bye') return close(true); fire('data', m); }).catch(() => {}); }
  return C;
}
// Chủ phòng: nghe trên mọi trạm
function relayHost(code, accept) {
  const S = new Map(), H = { ready: null, close }; let links = [], dead = false, busy = 0;
  const on = T_ => async (b, link) => { try { if (b.length < 18) return; const gid = rDec.decode(b.slice(1, 17)); if (!/^[0-9a-f]{16}$/.test(gid)) return; const s = S.get(gid); if (b[0] === 1) { if (s) { s.link = link; s.c.take(b.slice(17)); } return; } if (b[0] !== 0) return; if (s) return s.ack && link.pub(T_ + '/' + gid, s.ack); if (S.size > 12 || busy > 4) return; busy++; try { const pub = un64(rDec.decode(b.slice(17))); if (pub.length !== 65) return; const [pr, pb] = await relayPair(), key = await relayKey(pr, pub, code, gid); if (dead || S.has(gid)) return; const q = { link, ack: cat8(new Uint8Array([0]), rEnc.encode(b64(pb))) }; q.c = relayConn(key, d => q.link.pub(T_ + '/' + gid, cat8(new Uint8Array([1]), d)), 'h', 'g'); q.c.on('close', () => setTimeout(() => S.delete(gid), 3000)); S.set(gid, q); accept(q.c); link.pub(T_ + '/' + gid, q.ack); setTimeout(() => { if (!q.c.used) { S.delete(gid); q.c.close(true); } }, 25000); } finally { busy--; } } catch {} };
  H.ready = relayTopic(code).then(t => { if (dead) return; links = RELAYS.map(u => mqtt(u, t + '/h', on(t))); return Promise.any(links.map(l => l.ready)); }); H.ready.catch(() => {});
  function close() { dead = true; S.forEach(s => s.c.close()); setTimeout(() => links.forEach(l => l.close()), 500); } return H;
}
// Khách: thử lần lượt từng trạm, trả về kết nối đã khóa
async function relayJoin(code, ms = 7000) {
  const t = await relayTopic(code), [pr, pb] = await relayPair(); let err = new Error('relay'), saw = false;
  for (const u of RELAYS) {
    const gid = hex(crypto.getRandomValues(new Uint8Array(8))), head = rEnc.encode(gid); let c = null, link = null, syn = 0;
    try { return await new Promise((ok, no) => { const T_ = setTimeout(() => no(new Error(saw ? 'nohost' : 'relay')), ms); let made = false;
      link = mqtt(u, t + '/' + gid, async b => { try { if (b[0] === 0 && !made) { made = true; const key = await relayKey(pr, un64(rDec.decode(b.slice(1))), code, gid); clearTimeout(T_); clearInterval(syn); c = relayConn(key, d => link.pub(t + '/h', cat8(new Uint8Array([1]), head, d)), 'g', 'h'); c.on('close', () => setTimeout(() => link.close(), 600)); ok(c); } else if (b[0] === 1 && c) c.take(b.slice(1)); } catch (e) { no(e); } });
      const hi = () => link.pub(t + '/h', cat8(new Uint8Array([0]), head, rEnc.encode(b64(pb)))); link.ready.then(() => { saw = true; hi(); syn = setInterval(hi, 1500); }, no); }); } catch (e) { clearInterval(syn); link?.close(); err = e; }
  }
  throw saw ? new Error('nohost') : err;
}
