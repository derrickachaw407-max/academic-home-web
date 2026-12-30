// How a person opens each page, for the checks that read every page. Opening a page by its tab alone leaves many tool pages
// nearly empty (their own opening function fills them), so a check that only switched tabs read an empty shell there.
// Each page is opened here the way a person does: its row on Tools, or the button that leads to it.
const ROW = {   // page -> the start of its row's name on Tools (English)
  projects: 'Projects', convert: 'Convert a file', pdftools: 'PDF tools', activity: 'Your files',
  slides: 'Slides', natural: 'Humanizer', aid: 'AI detector', rw: 'Research', handout: 'Research Book', path: 'Research path',
  surveys: 'Survey links', interviews: 'Interviews', analyse: 'Analyse my data', sample: 'Sample size'
};
const FN = {    // page -> the function its button calls
  proof: 'proofOpen', kept: 'k70Open', scan: 'openScan', 'word-editor': 'openWrite', library: 'openLibrary', guides: 'openGuides', cites: 'ccOpen', results: 'resOpen', films: 'f70Open', correct: 'cwOpen', meet: 'openMeetings'
};
// open one page in a Playwright page; returns the id of the page shown after
async function openPage(p, pg) {
  return p.evaluate(async ([pg, row, fn]) => {
    try { switchTab('home'); } catch (e) {}
    try {
      if (row) {   // the row names are in English: match by the page's own row, found by its click target, in any language
        switchTab('tools');
        const lang = localStorage.getItem('ah95_lang') || 'en', d = (window.AH95W && window.AH95W[lang]) || {}, name = d[row] || row;
        const rows = [...document.querySelectorAll('#screen-tools button, #screen-tools [role=button], #screen-tools a')];
        // the row whose own name (a piece of words of its own, not the line under it) is exactly the page's row name
        const e = rows.find((r) => [...r.querySelectorAll('*')].some((k) => !k.children.length && k.textContent.replace(/\s+/g, ' ').trim() === name));
        if (e) e.click(); else switchTab(pg);
      } else if (fn && typeof window[fn] === 'function') { const r = window[fn](); if (r && typeof r.then === 'function') await Promise.race([r, new Promise((ok) => setTimeout(ok, 5000))]); }
      else switchTab(pg);
    } catch (e) { try { switchTab(pg); } catch (x) {} }
    for (let i = 0; i < 30 && !document.querySelector('#screen-' + pg + '.active'); i++) await new Promise((ok) => setTimeout(ok, 100));
    const all = [...document.querySelectorAll('.screen.active')], a = all.find((x) => x.id === 'screen-' + pg) || all[all.length - 1]; return a ? a.id.replace('screen-', '') : '';
  }, [pg, ROW[pg] || '', FN[pg] || '']);
}
module.exports = { openPage, ROW, FN };
