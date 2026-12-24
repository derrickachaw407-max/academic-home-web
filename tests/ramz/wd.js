// a small WebDriver client for WebKitWebDriver (WebKitGTK: the real WebKit engine)
const B = process.env.WD || 'http://127.0.0.1:4444';
async function call(method, path, body) {
  const r = await fetch(B + path, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(method + ' ' + path + ': ' + JSON.stringify(j).slice(0, 300)); return j.value;
}
async function session(ua) {
  const args = ['--automation']; if (ua) args.push('--user-agent=' + ua);
  const v = await call('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args } } } });
  const id = v.sessionId; const s = (m, p, b) => call(m, '/session/' + id + p, b);
  return {
    id, go: (url) => s('POST', '/url', { url }),
    js: (script, args = []) => s('POST', '/execute/sync', { script, args }),
    jsa: (script, args = []) => s('POST', '/execute/async', { script, args }),
    size: async (width, height) => { await s('POST', '/window/rect', { width, height }); for (let i = 0; i < 3; i++) { const [w, h] = await s('POST', '/execute/sync', { script: 'return [innerWidth, innerHeight]', args: [] }); if (w === width && h === height) break; await s('POST', '/window/rect', { width: width + (width - w), height: height + (height - h) }); } },
    shot: async (file) => { const b = await s('GET', '/screenshot'); require('fs').writeFileSync(file, Buffer.from(b, 'base64')); },
    act: (actions) => s('POST', '/actions', { actions }),
    quit: () => call('DELETE', '/session/' + id),
  };
}
module.exports = { session };
