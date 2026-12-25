// every main screen and tool, opened the way a person reaches it, and the checks run on each
const prep = "try { document.querySelectorAll('.modal-backdrop.open, .modal.open, .modal-overlay.open').forEach(function (m) { var x = m.querySelector('[aria-label^=Close], .modal-close, .close-btn'); x && x.click(); }); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); } catch (e) {} try { closeWhatsNew(); } catch (e) {} try { briefClose(); } catch (e) {} try { closeDocPreview(); } catch (e) {} try { if (document.documentElement.classList.contains('d70-open')) d70Toggle(); } catch (e) {} ";
const SCREENS = [
  ['home', "switchTab('home')"],
  ['side-list', "switchTab('home'); if (innerWidth < 1000) d70Toggle()"],
  ['new-menu', "switchTab('home'); if (innerWidth < 1000) d70Toggle(); setTimeout(function () { var b = document.getElementById('tabNew'); b && b.click(); }, 400)", 1400],
  ['tools', "switchTab('tools')"],
  ['ramz', "switchTab('ramzai')"],
  ['write', "openWrite()"],
  ['slides', "openSlides()"],
  ['pdf-tools', "openPdfTools()"],
  ['convert', "switchTab('convert')"],
  ['scan', "openScan()"],
  ['projects', "openProjects()"],
  ['research', "rwOpen('home')"],
  ['research-writing', "briefOpen('auto', { fresh: true })"],
  ['analyse-data', "azOpen()"],
  ['results-discussion', "resOpen()"],
  ['sample-size', "ssOpen()"],
  ['survey-links', "v75Open()"],
  ['humanizer', "openHumanizer()"],
  ['detector', "openHumanizer(); setTimeout(function () { var b = [].slice.call(document.querySelectorAll('button, a')).filter(function (x) { return /AI detector/.test(x.innerText) && x.getClientRects().length; })[0]; b && b.click(); }, 700)", 1800],
  ['research-book', "openHandout()", 2500],
  ['file-preview', "var t = '# Chapter one\\n\\n'; for (var i = 1; i <= 6; i++) t += '## Part ' + i + '\\n\\n' + 'A line of the chapter that runs on. '.repeat(60) + '\\n\\n'; citeChatHistory.push({ content: t, references: [] }); previewCiteChatMessage(citeChatHistory.length - 1)", 2500],
  ['exam-dates', "openExamDates()"],
  ['your-files', "switchTab('you')"],
  ['plans', "switchTab('pricing')"],
];
// runs in the page: what a person would hit on this screen
const CHECK = function () {
  var W = innerWidth, out = { w: W, h: innerHeight, scrollW: document.documentElement.scrollWidth, wide: [], covered: [], small: [], visible: 0 };
  function vis(e) { var s = getComputedStyle(e); if (s.visibility === 'hidden') return false; for (var a = e; a && a !== document.body; a = a.parentElement) { var z = getComputedStyle(a); if (+z.opacity === 0 || z.display === 'none') return false; } var r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; }
  function layer(e) { var r = e.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.5; }
  function topLayer(e) { for (var a = e; a && a !== document.body; a = a.parentElement) { if ((layer(a) && /fixed|absolute/.test(getComputedStyle(a).position)) || a.matches('[role=dialog], [aria-modal=true], dialog[open], .new-pop.open, .np-back.open')) return a; } return null; }
  function pinned(e) { for (var a = e; a && a !== document.body; a = a.parentElement) if (/fixed|sticky/.test(getComputedStyle(a).position)) return a; return null; }
  function decor(e) { return !!e.closest('[aria-hidden=true]'); }
  function inSideScroll(e) { for (var p = e.parentElement; p && p !== document.body; p = p.parentElement) { var s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1 && (p.clientHeight < innerHeight * 0.6 || /x|both|inline/.test(s.scrollSnapType || ''))) return true; } return false; }
  function name(e) { return (e.id ? '#' + e.id : e.tagName.toLowerCase()) + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').filter(Boolean).slice(0, 2).join('.') : '') + ' "' + ((e.getAttribute('aria-label') || e.innerText || e.value || '') + '').trim().replace(/\s+/g, ' ').slice(0, 30) + '"'; }
  var all = document.querySelectorAll('body *');
  for (var i = 0; i < all.length; i++) {
    var e = all[i]; if (!vis(e)) continue; var r = e.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    out.visible++;
    if (r.right > W + 2 && r.left < W && !inSideScroll(e) && !decor(e) && getComputedStyle(e).position !== 'fixed' && out.wide.length < 8) out.wide.push(name(e) + ' right ' + Math.round(r.right));
  }
  var taps = [].slice.call(document.querySelectorAll('button, a[href], [role=button], input:not([type=hidden]):not([type=file]), select, textarea, [onclick], [tabindex="0"]'));
  [].forEach.call(document.querySelectorAll('div, li, span, label'), function (e) { if (getComputedStyle(e).cursor === 'pointer' && !(e.parentElement && getComputedStyle(e.parentElement).cursor === 'pointer') && taps.indexOf(e) < 0) taps.push(e); });
  for (var j = 0; j < taps.length; j++) {
    var t = taps[j]; if (!vis(t)) continue; var q = t.getBoundingClientRect();
    if (q.top < 0 || q.bottom > innerHeight || q.left < 0 || q.right > W) continue;
    var x = q.left + q.width / 2, y = q.top + q.height / 2, at = document.elementFromPoint(x, y);
    if (at && at !== t && !t.contains(at) && !at.contains(t) && !(at.closest('label') && at.closest('label').contains(t))) {
      var L = topLayer(at); // a whole page or sheet laid over this one is a screen on top, not a tap that misses
      // a bar that stays put while the page scrolls under it (top bar, message box) is not a miss: scrolling brings the button out
      var bar = pinned(at), own = pinned(t);
      if (!(L && !L.contains(t)) && !(bar && !own) && out.covered.length < 8) out.covered.push(name(t) + ' under ' + name(at));
    }
    if ((q.height < 24 || q.width < 24) && t.tagName !== 'INPUT' && out.small.length < 8 && !t.closest('p, li')) out.small.push(name(t) + ' ' + Math.round(q.width) + 'x' + Math.round(q.height));
  }
  out.overflowX = out.scrollW > W + 2;
  return out;
};
module.exports = { SCREENS, CHECK: '(' + CHECK.toString() + ')()', prep };
