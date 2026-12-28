// Khung YouTube chính thức, đặt khớp lên màn hình TV khi đang ngồi xem
function ytParse(s) {
  s = String(s || '').trim(); let id = '', at = 0; if (/^[\w-]{11}$/.test(s)) return { id: s, at }; if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  try { const u = new URL(s), h = u.hostname.replace(/^(www|m|music)\./, ''), p = u.pathname.split('/').filter(Boolean); if (h === 'youtu.be') id = p[0]; else if (h === 'youtube.com' || h === 'youtube-nocookie.com') id = p[0] === 'watch' ? u.searchParams.get('v') : ['shorts', 'live', 'embed', 'v'].includes(p[0]) ? p[1] : u.searchParams.get('v');
    const t = u.searchParams.get('t') || u.searchParams.get('start') || ''; const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t); if (m) at = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); } catch { return null; }
  return /^[\w-]{11}$/.test(id || '') ? { id, at } : null;
}
function makeYT(h) {
  const box = document.getElementById(h.box || 'yt'), ORG = 'https://www.youtube-nocookie.com'; let fr = null, Y = null, pos = 0, shown = false, state = -1;
  const cmd = (func, args = []) => { try { fr?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), ORG); } catch {} };
  const now = () => Y ? Math.max(0, Math.floor(Y.at + (Date.now() - Y.t0) / 1000)) : 0;
  function build() {
    box.textContent = ''; state = -1; fr = document.createElement('iframe'); fr.title = h.title || 'Video YouTube trên TV'; fr.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; fr.allowFullscreen = true; fr.referrerPolicy = 'strict-origin-when-cross-origin';
    fr.onload = () => { try { fr.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'tv' }), ORG); } catch {} for (const e of ['onError', 'onStateChange']) cmd('addEventListener', [e]); cmd('setVolume', [h.vol()]); };
    fr.src = `${ORG}/embed/${Y.id}?autoplay=1&enablejsapi=1&playsinline=1&rel=0&hl=vi&start=${now()}&origin=${encodeURIComponent(location.origin)}`; box.append(fr);
  }
  addEventListener('message', e => { if (!fr || e.source !== fr.contentWindow || e.origin !== ORG) return; let d; try { d = JSON.parse(e.data); } catch { return; } if (d.info && typeof d.info === 'object') { if (Number.isFinite(d.info.currentTime)) pos = d.info.currentTime; if (Number.isFinite(d.info.playerState)) state = d.info.playerState; } if (d.event === 'onStateChange') { state = d.info; if (state === 0) h.end?.(); } if (d.event === 'onError') h.err(d.info); });
  return {
    get on() { return !!Y; }, get id() { return Y?.id || ''; }, get playing() { return state === 1; }, pos: () => fr ? pos : now(), now, get frame() { return fr; },
    set(id, at) { Y = id ? { id, at: at || 0, t0: Date.now() } : null; box.textContent = ''; fr = null; pos = at || 0; shown = false; box.hidden = true; },
    snap: () => Y ? { id: Y.id, at: now() } : { id: '', at: 0 },
    vol: v => { cmd(v ? 'unMute' : 'mute'); cmd('setVolume', [v]); },
    // Chỉ phát khi đang ngồi xem; đứng dậy thì dừng, ngồi lại thì nối vào chỗ cả phòng đang xem
    place(r) { if (!Y || !r) { if (shown) { shown = false; box.hidden = true; box.textContent = ''; fr = null; } return; } if (!shown) { shown = true; box.hidden = false; build(); } for (const [k, v] of [['left', r.x], ['top', r.y], ['width', r.w], ['height', r.h]]) { const q = Math.round(v) + 'px'; if (box.style[k] !== q) box.style[k] = q; } }
  };
}
