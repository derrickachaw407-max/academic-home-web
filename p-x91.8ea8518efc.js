/* Academic-Home 9.1 (the owner, 21 Dec 2026). Additive: loads after the app's own files and wraps what it changes.
   1. Ramz's Word files and the Word editor's Academic design: black Times New Roman 12 throughout.
   2. The research handout: easier to find (Research, the Write guide, a one-time note on Home).
   3. Ramz's screen: a calmer background.
   4. Slide Studio: every design has its own type (title and body fonts, capitals, spacing), and every Morph design its
      own movement (length, easing, order and path), the same as the PowerPoint file the server makes (voices91.py). */
(function () {
  "use strict";
  var V = {"v":{"student-classic":["Franklin Gothic Demi","Franklin Gothic Book",0,0,0],"student-emerald":["Rockwell","Tw Cen MT",0,0,0],"student-crimson":["Bookman Old Style","Gill Sans MT",0,0,0],"student-ocean":["Century Gothic","Segoe UI",1,0,100],"student-sunset":["Cooper Black","Candara",0,0,0],"student-lavender":["Palatino Linotype","Corbel",0,0,0],"student-forest":["Gill Sans MT","Cambria",1,1,150],"student-golden":["Goudy Old Style","Franklin Gothic Book",0,0,0],"student-berry":["Berlin Sans FB","Calibri",0,0,0],"student-sky":["Trebuchet MS","Verdana",0,1,0],"student-charcoal":["Impact","Segoe UI",1,0,50],"student-rose":["Perpetua","Gill Sans MT",0,0,50],"tutor-classic":["Bookman Old Style","Franklin Gothic Book",0,0,0],"tutor-teal":["Gill Sans MT","Constantia",0,1,0],"tutor-navy":["Baskerville Old Face","Calibri",0,0,0],"tutor-clinical-navy":["Segoe UI Semibold","Segoe UI",0,0,0],"tutor-clinical-blue":["Franklin Gothic Medium","Tahoma",0,0,0],"tutor-clean-white":["Calibri Light","Calibri",0,0,0],"tutor-fresh-photo":["Century Gothic","Corbel",0,0,0],"student-modern-neon-mint":["Century Gothic","Segoe UI",0,0,50],"student-modern-violet-pop":["Berlin Sans FB Demi","Candara",0,0,0],"student-modern-coral-wave":["Candara","Corbel",0,1,0],"student-modern-midnight-study":["Bahnschrift","Segoe UI",1,0,100],"student-modern-sunrise":["Gill Sans MT","Georgia",0,1,0],"student-modern-aqua-photo":["Tw Cen MT","Calibri",1,1,150],"student-modern-mono-bold":["Arial Black","Franklin Gothic Book",1,0,0],"student-modern-rosewood":["Palatino Linotype","Candara",0,0,0],"tutor-modern-royal-purple":["Bodoni MT","Gill Sans MT",0,0,0],"tutor-modern-sunset-coral":["Franklin Gothic Demi","Constantia",0,0,0],"tutor-modern-ocean-teal":["Segoe UI Light","Segoe UI",0,0,0],"tutor-modern-graphite-gold":["Baskerville Old Face","Franklin Gothic Book",1,0,200],"tutor-modern-forest-sage":["Gill Sans MT","Corbel",0,1,50],"tutor-modern-midnight-indigo":["Century Gothic","Verdana",1,0,150],"tutor-modern-terracotta":["Goudy Old Style","Tw Cen MT",0,0,0],"tutor-modern-sky-minimal":["Calibri Light","Corbel",0,0,100],"tutor-modern-berry-plum":["Candara","Segoe UI",0,1,0],"tutor-lecture-maroon":["Garamond","Gill Sans MT",0,0,0],"tutor-lecture-forest":["Rockwell","Calibri",0,0,0],"tutor-lecture-purple":["Tw Cen MT","Constantia",0,1,0],"tutor-lecture-slate":["Franklin Gothic Medium","Segoe UI",1,0,50],"scene-tiles":["Gill Sans MT","Tahoma",1,1,100],"scene-ribbon":["Segoe Script","Corbel",0,0,0],"scene-dots":["Consolas","Segoe UI",0,0,0],"scene-stripes":["Impact","Franklin Gothic Book",1,0,100],"scene-blocks":["Arial Black","Calibri",0,0,0],"scene-pills":["Berlin Sans FB","Candara",0,0,0],"scene-halftone":["Haettenschweiler","Tw Cen MT",1,0,150],"scene-lens":["Segoe UI Light","Corbel",0,0,50],"scene-notebook":["Segoe Print","Calibri",0,0,0],"scene-scrapbook":["Ink Free","Georgia",0,0,0],"scene-chevrons":["Tw Cen MT Condensed","Segoe UI",1,0,200],"scene-stack":["Candara","Calibri",0,1,0],"scene-corners":["Constantia","Candara",0,1,0],"scene-quarter":["Century Gothic","Gill Sans MT",0,0,0],"scene-editorial":["Bodoni MT","Georgia",0,0,0],"scene-halo":["Perpetua","Corbel",1,0,250],"scene-staircase":["Rockwell","Segoe UI",1,0,50],"scene-tabs":["Franklin Gothic Medium","Constantia",0,0,0],"scene-blueprint":["Consolas","Segoe UI",1,0,100],"scene-chalk":["Ink Free","Segoe UI",0,0,0],"scene-graph":["Bahnschrift","Calibri",0,0,0],"scene-news":["Baskerville Old Face","Georgia",1,0,50],"scene-shelf":["Goudy Old Style","Georgia",0,0,0],"scene-grad":["Garamond","Corbel",0,0,0],"scene-helix":["Century Gothic","Tahoma",0,0,0],"scene-circuit":["Consolas","Tahoma",0,0,0],"scene-atom":["Tw Cen MT","Segoe UI",0,1,0],"scene-clinic":["Segoe UI Semibold","Calibri",0,0,0],"scene-pulse":["Franklin Gothic Demi","Tahoma",0,0,0],"scene-cell":["Corbel","Segoe UI",0,1,0],"scene-maths":["Cambria","Calibri",0,1,0],"scene-flask":["Gill Sans MT","Segoe UI",0,1,0],"scene-contour":["Trebuchet MS","Corbel",1,1,100],"scene-book":["Palatino Linotype","Georgia",0,0,0],"scene-pitch":["Impact","Tahoma",1,0,100],"scene-parchment":["Perpetua","Garamond",0,0,0],"scene-equalizer":["Bahnschrift","Segoe UI",1,0,150],"scene-hairline":["Segoe UI Light","Tahoma",0,0,200],"scene-clouds":["Candara","Calibri",0,0,0],"scene-papercut":["Berlin Sans FB","Corbel",0,0,0],"scene-origami":["Century Gothic","Candara",0,0,0],"scene-dunes":["Goudy Old Style","Gill Sans MT",0,0,0],"scene-cafe":["Cooper Black","Georgia",0,0,0],"scene-scales":["Corbel","Tahoma",0,1,0],"scene-lattice":["Gill Sans MT","Verdana",0,1,0],"scene-frosted":["Segoe UI Light","Corbel",1,0,200],"scene-brush":["Segoe Script","Segoe UI",0,0,0],"scene-liquid":["Candara","Segoe UI",0,0,0],"scene-woven":["Tw Cen MT","Georgia",0,1,0],"scene-dusk":["Constantia","Calibri",0,0,0],"scene-swiss":["Franklin Gothic Demi","Calibri",0,0,0],"scene-construct":["Impact","Tw Cen MT",1,0,0],"scene-confetti":["Berlin Sans FB Demi","Calibri",0,0,0],"scene-skyline":["Franklin Gothic Medium","Calibri",1,0,100],"scene-bunting":["Cooper Black","Corbel",0,0,0],"scene-prism":["Century Gothic","Verdana",0,0,0],"scene-bullseye":["Arial Black","Verdana",0,0,0],"scene-speech":["Trebuchet MS","Segoe UI",0,1,0],"scene-pixels":["Consolas","Calibri",1,0,0],"scene-retro":["Cooper Black","Tw Cen MT",0,0,0],"scene-starry":["Palatino Linotype","Corbel",0,0,50],"scene-aurora":["Segoe UI Light","Candara",0,0,100],"scene-neon":["Bahnschrift","Calibri",1,0,200],"scene-deco":["Bodoni MT","Gill Sans MT",1,0,300],"scene-moon":["Garamond","Calibri",0,0,0],"scene-thunder":["Impact","Calibri",1,0,150],"scene-ember":["Baskerville Old Face","Candara",0,0,0],"scene-glass":["Constantia","Segoe UI",0,1,0],"morph-puzzle":["Franklin Gothic Demi","Segoe UI",0,0,0],"morph-orbit":["Century Gothic","Calibri",1,0,300],"morph-wheel":["Gill Sans MT","Calibri",1,1,100],"morph-wavestrips":["Candara","Segoe UI",0,1,50],"morph-spiral":["Segoe Print","Corbel",0,0,0],"morph-carousel":["Berlin Sans FB","Tahoma",0,0,0],"morph-zoom":["Arial Black","Segoe UI",0,0,0],"morph-panels":["Tw Cen MT","Franklin Gothic Book",1,1,150],"morph-stairs":["Rockwell","Corbel",0,0,0],"morph-bubbles":["Corbel","Candara",0,1,0],"morph-pendulum":["Palatino Linotype","Calibri",0,0,0],"morph-ripple":["Segoe UI Light","Calibri",0,0,100],"morph-gears":["Bahnschrift","Segoe UI",1,0,50],"morph-compass":["Garamond","Gill Sans MT",1,0,200],"morph-cards":["Cooper Black","Calibri",0,0,0],"morph-spotlight":["Bodoni MT","Segoe UI",0,0,0],"morph-bars":["Impact","Calibri",1,0,50],"morph-cascade":["Gill Sans MT","Georgia",1,0,100],"morph-mountains":["Trebuchet MS","Georgia",0,1,0],"morph-progress":["Consolas","Segoe UI",0,1,0],"morph-ribbon":["Constantia","Corbel",0,1,0],"morph-hive":["Franklin Gothic Medium","Verdana",0,0,0],"morph-split":["Century Gothic","Segoe UI",0,1,0],"morph-kaleido":["Candara","Corbel",1,1,100],"morph-planet":["Tw Cen MT","Calibri",0,1,100],"morph-snake":["Verdana","Tahoma",0,1,0],"morph-blinds":["Haettenschweiler","Segoe UI",1,0,100],"morph-papers":["Ink Free","Calibri",0,0,0],"morph-sunburst":["Goudy Old Style","Candara",0,0,0],"morph-confetti":["Berlin Sans FB Demi","Segoe UI",0,0,0],"morph-sweep":["Arial Black","Calibri",1,0,0],"morph-lenses":["Perpetua","Calibri",0,0,0],"morph-bricks":["Rockwell","Franklin Gothic Book",1,0,100]},"stack":{"Arial Black":"'Arial Black','Arial Bold',Gadget,'Helvetica Neue',Arial,sans-serif","Bahnschrift":"Bahnschrift,'DIN Alternate','Avenir Next Condensed','Arial Narrow',Arial,sans-serif","Baskerville Old Face":"'Baskerville Old Face',Baskerville,'Libre Baskerville','Times New Roman',serif","Berlin Sans FB":"'Berlin Sans FB','Arial Rounded MT Bold','Avenir Next','Trebuchet MS',sans-serif","Berlin Sans FB Demi":"'Berlin Sans FB Demi','Arial Rounded MT Bold','Avenir Next','Trebuchet MS',sans-serif","Bodoni MT":"'Bodoni MT','Bodoni 72',Didot,'Times New Roman',serif","Bookman Old Style":"'Bookman Old Style',Bookman,'URW Bookman',Georgia,serif","Calibri":"Calibri,Carlito,'Segoe UI','Helvetica Neue',Arial,sans-serif","Calibri Light":"'Calibri Light',Carlito,'Segoe UI','Helvetica Neue',Arial,sans-serif","Cambria":"Cambria,Caladea,Georgia,serif","Candara":"Candara,'Avenir Next','Trebuchet MS',sans-serif","Century Gothic":"'Century Gothic','Avenir Next',Futura,'Trebuchet MS',sans-serif","Consolas":"Consolas,Menlo,'SF Mono',Monaco,'Courier New',monospace","Constantia":"Constantia,'Hoefler Text',Georgia,serif","Cooper Black":"'Cooper Black','Cooper Std','American Typewriter',Georgia,serif","Corbel":"Corbel,'Avenir Next','Segoe UI',sans-serif","Franklin Gothic Book":"'Franklin Gothic Book','Franklin Gothic','Avenir Next',Arial,sans-serif","Franklin Gothic Demi":"'Franklin Gothic Demi','Franklin Gothic Medium','Avenir Next Condensed','Arial Narrow',Arial,sans-serif","Franklin Gothic Medium":"'Franklin Gothic Medium','Franklin Gothic','Avenir Next Condensed','Arial Narrow',Arial,sans-serif","Garamond":"Garamond,'EB Garamond','Hoefler Text',Palatino,Georgia,serif","Georgia":"Georgia,'Times New Roman',Times,serif","Gill Sans MT":"'Gill Sans MT','Gill Sans',Optima,'Trebuchet MS',sans-serif","Goudy Old Style":"'Goudy Old Style',Goudy,Palatino,'Book Antiqua',Georgia,serif","Haettenschweiler":"Haettenschweiler,Impact,'DIN Condensed','Arial Narrow',sans-serif","Impact":"Impact,Haettenschweiler,'DIN Condensed','Arial Narrow',sans-serif","Ink Free":"'Ink Free','Bradley Hand','Segoe Print','Marker Felt',cursive","Palatino Linotype":"'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif","Perpetua":"Perpetua,'Hoefler Text',Baskerville,Georgia,serif","Rockwell":"Rockwell,'Rockwell Nova','American Typewriter','Courier New',serif","Segoe Print":"'Segoe Print','Bradley Hand',Noteworthy,'Marker Felt',cursive","Segoe Script":"'Segoe Script','Snell Roundhand','Apple Chancery','Brush Script MT',cursive","Segoe UI":"'Segoe UI',-apple-system,'Helvetica Neue',Roboto,Arial,sans-serif","Segoe UI Light":"'Segoe UI Light','Segoe UI',-apple-system,'Helvetica Neue',Roboto,Arial,sans-serif","Segoe UI Semibold":"'Segoe UI Semibold','Segoe UI',-apple-system,'Helvetica Neue',Roboto,Arial,sans-serif","Tahoma":"Tahoma,Verdana,'Segoe UI',sans-serif","Trebuchet MS":"'Trebuchet MS','Segoe UI',Helvetica,Arial,sans-serif","Tw Cen MT":"'Tw Cen MT','Century Gothic','Avenir Next',Futura,sans-serif","Tw Cen MT Condensed":"'Tw Cen MT Condensed','Avenir Next Condensed','Arial Narrow',sans-serif","Verdana":"Verdana,Geneva,Tahoma,sans-serif"},"weight":{"Arial Black":900,"Segoe UI Light":300,"Calibri Light":300,"Segoe UI Semibold":600,"Franklin Gothic Demi":700,"Berlin Sans FB Demi":700}}, MO = {"m":{"morph-puzzle":[1100,"snap",70,"in","bounce"],"morph-orbit":[1700,"smooth",40,"in","arc"],"morph-wheel":[1400,"glide",0,"in","spin"],"morph-wavestrips":[1300,"wave",60,"in","zig"],"morph-spiral":[1600,"smooth",50,"rev","spin"],"morph-carousel":[1500,"glide",30,"in","dip"],"morph-zoom":[1000,"punch",0,"in","zoom"],"morph-panels":[900,"sharp",80,"in","line"],"morph-stairs":[1200,"step",90,"in","drop"],"morph-bubbles":[1900,"float",60,"rev","float"],"morph-pendulum":[1500,"swing",0,"in","swing"],"morph-ripple":[1600,"smooth",70,"mid","pop"],"morph-gears":[1300,"mech",20,"in","spin"],"morph-compass":[1400,"settle",0,"in","swing"],"morph-cards":[1200,"snap",60,"rev","fan"],"morph-spotlight":[1800,"slow",0,"in","arc"],"morph-bars":[1000,"sharp",50,"in","bounce"],"morph-cascade":[1300,"glide",90,"in","drop"],"morph-mountains":[2000,"slow",110,"rev","line"],"morph-progress":[1100,"mech",40,"in","line"],"morph-ribbon":[1500,"wave",40,"in","arc"],"morph-hive":[1200,"snap",45,"mid","pop"],"morph-split":[1000,"punch",0,"in","zig"],"morph-kaleido":[1700,"smooth",35,"mid","spin"],"morph-planet":[2100,"float",0,"in","arc"],"morph-snake":[1400,"wave",75,"in","zig"],"morph-blinds":[1000,"step",55,"in","line"],"morph-papers":[1300,"settle",70,"rev","fan"],"morph-sunburst":[1600,"glide",30,"mid","spin"],"morph-confetti":[1500,"float",40,"rev","drop"],"morph-sweep":[900,"sharp",35,"in","dip"],"morph-lenses":[1700,"slow",50,"in","pop"],"morph-bricks":[1200,"step",65,"in","bounce"]},"ease":{"snap":"cubic-bezier(.34,1.45,.5,1)","smooth":"cubic-bezier(.45,0,.2,1)","glide":"cubic-bezier(.22,.8,.24,1)","wave":"cubic-bezier(.55,.1,.3,1.2)","punch":"cubic-bezier(.7,0,.2,1.3)","sharp":"cubic-bezier(.8,0,.2,1)","step":"cubic-bezier(.6,0,.4,1)","float":"cubic-bezier(.3,.1,.25,1)","swing":"cubic-bezier(.5,-.3,.45,1.35)","mech":"cubic-bezier(.65,.05,.36,1)","settle":"cubic-bezier(.2,1.2,.4,1)","slow":"cubic-bezier(.4,0,.1,1)"}};
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------------------------------------------------------------- 1. the Word editor's Academic design */
  function weAcademic() {
    try {
      if (typeof WE57_DESIGNS === "undefined" || !WE57_DESIGNS.academic) return false;
      var a = WE57_DESIGNS.academic;
      if (a.x91) return true;
      Object.keys(a.styles).forEach(function (k) { a.styles[k].sz = 12; a.styles[k].c = "000000"; });
      a.line = "Times New Roman 12 in black, lines at 1.5";
      a.x91 = 1;
      return true;
    } catch (e) { return false; }
  }

  /* ---------------------------------------------------------------- 2. the Research Book, easier to find */
  var GO = '<svg class="hr-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  function hoOff() { try { return !!(typeof currentUser !== "undefined" && currentUser && currentUser.handout_ready === false); } catch (e) { return false; } }
  function openHo() { try { if (typeof openHandout === "function") openHandout(); } catch (e) {} }
  function hoSpots() {
    var off = hoOff();
    var ask = $("rsAsk");
    if (ask && !$("x91RsHo")) {
      ask.insertAdjacentHTML("afterend", '<button type="button" class="x91-ho-row" id="x91RsHo"><span><strong>New to research?</strong> The Research Book explains every step in plain words.</span>' + GO + "</button>");
      $("x91RsHo").addEventListener("click", openHo);
    }
    var wg = document.querySelector(".x90-wg");
    if (wg && !$("x91WgHo")) {
      wg.insertAdjacentHTML("afterend", '<button type="button" class="x91-ho-link" id="x91WgHo">Stuck on a part? The Research Book shows how to write each one.</button>');
      $("x91WgHo").addEventListener("click", openHo);
    }
    var card = $("x90HoCard");
    if (card && !$("x91HoNew") && ls("ah91_ho_seen") !== "1") {
      card.insertAdjacentHTML("beforebegin", '<div class="x91-new" id="x91HoNew" role="note"><span class="x91-new-tag">New</span><span class="x91-new-txt">The Research Book is a practical guide in 22 Parts, from first idea to finished study, with templates, practice data and a glossary.</span>' +
        '<button type="button" class="x91-new-go" id="x91HoNewGo">Have a look</button><button type="button" class="x91-new-x" id="x91HoNewX" aria-label="Hide this note">×</button></div>');
      $("x91HoNewGo").addEventListener("click", function () { ls("ah91_ho_seen", "1"); var n = $("x91HoNew"); if (n) n.remove(); openHo(); });
      $("x91HoNewX").addEventListener("click", function () { ls("ah91_ho_seen", "1"); var n = $("x91HoNew"); if (n) n.remove(); });
    }
    ["x91RsHo", "x91WgHo", "x91HoNew"].forEach(function (id) { var el = $(id); if (el) el.hidden = off; });
  }

  /* ---------------------------------------------------------------- 3. Ramz's screen: calmer */
  function calm() {
    var on = false;
    try { on = !!(document.getElementById("screen-ai") && document.getElementById("screen-ai").classList.contains("active")); } catch (e) {}
    document.documentElement.classList.toggle("x91-calm", on);
  }

  /* ---------------------------------------------------------------- 4. Slide Studio: each design's own type */
  function keyOf(deck, tpl) {
    var id = String((deck && deck.template) || "");
    if (id === "student" || id === "tutor") id += "-classic";
    return (tpl && tpl.sk) || id;
  }
  function stackOf(f) { return (V.stack && V.stack[f]) || f; }
  function titleExtra(v) {
    var x = [];
    if (v[2]) x.push("text-transform:uppercase");
    if (v[4]) x.push("letter-spacing:" + (v[4] / 3600).toFixed(3) + "em");
    var w = v[3] ? 700 : V.weight && V.weight[v[0]];
    if (V.weight && V.weight[v[0]] === 900) w = 900;
    if (w) x.push("font-weight:" + w);
    return x.join(";");
  }
  function swap(html, from, to) { return from && from !== to ? html.split(from).join(to) : html; }
  function wrapSlides() {
    if (typeof window.studioSlideHTML !== "function" || window.studioSlideHTML.x91) return !!(window.studioSlideHTML && window.studioSlideHTML.x91);
    if (typeof STUDIO_FONTS === "undefined" || typeof _studioTpl !== "function") return false;
    var orig = window.studioSlideHTML;
    var w = function (deck) {
      var html = orig.apply(this, arguments);
      try {
        if (typeof html !== "string" || (typeof _isOrig === "function" && _isOrig(deck))) return html;
        var tpl = _studioTpl(deck), v = V.v[keyOf(deck, tpl)];
        if (!v) return html;
        var modern = tpl.style === "modern", fonts = modern ? STUDIO_FONTS.modern : STUDIO_FONTS[tpl.group];
        var oldTitle = modern && tpl.sk && typeof _scTitleFont === "function" ? _scTitleFont(tpl) : fonts.title;
        var ex = titleExtra(v);
        html = swap(html, "font-family:" + fonts.body, "font-family:" + stackOf(v[1]));
        html = swap(html, "font-family:" + oldTitle, "font-family:" + stackOf(v[0]) + (ex ? ";" + ex : ""));
        if (oldTitle !== fonts.title) html = swap(html, "font-family:" + fonts.title, "font-family:" + stackOf(v[0]) + (ex ? ";" + ex : ""));
      } catch (e) {}
      return html;
    };
    w.x91 = true;
    window.studioSlideHTML = w;
    return true;
  }

  /* ---------------------------------------------------------------- 4b. each Morph design's own movement */
  function parseLen(s) { var m = /^(-?[\d.]+)(px|%)$/.exec(String(s || "").trim()); return m ? [parseFloat(m[1]), m[2]] : null; }
  function midLen(a, b) { var x = parseLen(a), y = parseLen(b); return x && y && x[1] === y[1] ? ((x[0] + y[0]) / 2).toFixed(3) + x[1] : null; }
  function rotOf(t) { var m = /rotate\(([-\d.]+)deg\)/.exec(t || ""); return m ? parseFloat(m[1]) : 0; }
  function shapePath(kf, path, i) {
    var a = kf[0], b = kf[1];
    if (path === "line" || !("left" in a) || !("top" in a)) return kf;
    var mid = {}, ok = true;
    ["left", "top", "width", "height"].forEach(function (k) { if (k in a && k in b) { var m = midLen(a[k], b[k]); if (m) mid[k] = m; else ok = false; } });
    if (!ok) return kf;
    var r = (rotOf(a.transform) + rotOf(b.transform)) / 2, side = i % 2 ? 1 : -1, t = "rotate(" + r.toFixed(2) + "deg)", off = 0.5;
    if (path === "arc") t += " translateY(-28px)";
    else if (path === "dip") t += " translateY(26px)";
    else if (path === "spin") t = "rotate(" + (r + 180).toFixed(2) + "deg)";
    else if (path === "swing") t = "rotate(" + (r + 22 * side).toFixed(2) + "deg)";
    else if (path === "pop") t += " scale(1.14)";
    else if (path === "zoom") t += " scale(.82)";
    else if (path === "fan") t = "rotate(" + (r + side * (8 + 3 * (i % 5))).toFixed(2) + "deg)";
    else if (path === "zig") t += " translateX(" + (24 * side) + "px)";
    else if (path === "float") { t += " translateY(-16px) scale(.97)"; off = 0.4; }
    else if (path === "drop") { t += " translateY(-44px)"; off = 0.3; }
    else if (path === "bounce") { mid = Object.assign({}, b); delete mid.opacity; t = "rotate(" + rotOf(b.transform).toFixed(2) + "deg) translateY(-12px)"; off = 0.78; }
    else return kf;
    mid.transform = t;
    mid.offset = off;
    return [a, mid, b];
  }
  function delayOf(order, i, stag, cap) {
    var d = order === "rev" ? (6 - (i % 7)) * stag : order === "mid" ? Math.abs((i % 7) - 3) * stag : i * stag;
    return Math.min(cap, Math.max(0, d));
  }
  function morphKey(el) {
    var card = el && el.closest && el.closest(".tpl-pcard");
    if (card) {
      var m = /morph-[a-z]+/.exec(card.getAttribute("onclick") || "");
      if (m) return m[0];
    }
    try { return String(studio.deck.template || "").replace(/^(student|tutor)-/, ""); } catch (e) { return ""; }
  }
  function wrapMorph() {
    if (typeof window._mphRun !== "function" || window._mphRun.x91) return !!(window._mphRun && window._mphRun.x91);
    var orig = window._mphRun;
    var w = function (el, snap, n) {
      var p = MO.m[morphKey(el)];
      if (!p || !Element.prototype.animate) return orig.apply(this, arguments);
      var dur = n ? Math.round(n * p[0] / 1150) : p[0], ease = MO.ease[p[1]], stag = p[2], order = p[3], path = p[4];
      var A = Element.prototype.animate, i = 0;
      Element.prototype.animate = function (kf, opt) {
        try {
          if (Array.isArray(kf) && kf.length === 2 && opt && typeof opt === "object" && opt.duration >= 0.69 * dur &&
              (("left" in kf[0]) || /translate\(/.test(String(kf[0].transform || "")))) {
            var k = i++;
            opt = Object.assign({}, opt, { easing: ease, delay: (opt.delay || 0) + delayOf(order, k, stag, 0.45 * dur) });
            opt.fill = opt.fill === "forwards" ? "both" : (opt.fill || "backwards");
            kf = shapePath(kf, path, k);
          }
        } catch (e) {}
        return A.call(this, kf, opt);
      };
      try { return orig.call(this, el, snap, dur); } finally { Element.prototype.animate = A; }
    };
    w.x91 = true;
    window._mphRun = w;
    return true;
  }

  /* ---------------------------------------------------------------- start */
  function start() {
    var tries = 0;
    var tick = function () {
      weAcademic(); hoSpots(); wrapSlides(); wrapMorph(); calm();
      if (++tries < 1200) setTimeout(tick, tries < 120 ? 250 : 1000);
    };
    tick();
    try { var ai = document.getElementById("screen-ai"); if (ai) new MutationObserver(calm).observe(ai, { attributes: true, attributeFilter: ["class"] }); } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
