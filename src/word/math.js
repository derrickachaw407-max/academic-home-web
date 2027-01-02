/* Equations. One is kept as MathML; the person types it as a line ("s = √((∑(x − x̄)²)/(n − 1))") and the line is read into MathML, and back. */
const WXQ = (function () {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱ", SUPN = "0123456789+−=()ni", SUB = "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼᵣᵤᵥ", SUBN = "0123456789+−=()aeoxhklmnpstijruv";
  const NARY = "∑∏∐∫∬∭∮⋃⋂", OPEN = "([{⟨⌊⌈‖|", SHUT = ")]}⟩⌋⌉‖|", OVER = { "\u0304": "¯", "\u0305": "¯", "\u0302": "^", "\u0303": "~", "\u0307": "˙", "\u0308": "¨", "\u20d7": "→" }, OVERN = { bar: "¯", hat: "^", tilde: "~", dot: "˙", ddot: "¨", vec: "→" };
  const WORDS = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", upsilon: "υ", phi: "φ", chi: "χ", psi: "ψ", omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
    sum: "∑", prod: "∏", int: "∫", infinity: "∞", infty: "∞", sqrt: "√", partial: "∂", nabla: "∇", times: "×", cdot: "·", div: "÷", pm: "±", forall: "∀", exists: "∃", union: "∪", degree: "°" };
  const NAMES = "sin,cos,tan,sec,csc,cot,arcsin,arccos,arctan,sinh,cosh,tanh,log,ln,lg,exp,lim,max,min,sup,inf,det,dim,ker,gcd,mod,Var,Cov,Cor,SE,SD,SS,MS,MSE,RMSE,OR,RR,HR,CI,df,se,sd,var,cov".split(","), UNDER = { lim: 1, max: 1, min: 1, sup: 1, inf: 1 };
  const PAIRS = [["<=", "≤"], [">=", "≥"], ["!=", "≠"], ["+-", "±"], ["-+", "∓"], ["->", "→"], ["=>", "⇒"], ["<-", "←"], ["~=", "≈"], ["...", "…"]];
  const SIGN = { "-": "−", "*": "×", "'": "′", "¯": "¯" };
  const box = '<mi class="qb" mathvariant="normal">□</mi>';
  const el = (t, inner, at) => "<" + t + (at ? " " + at : "") + ">" + inner + "</" + t + ">";
  const mo = (s) => el("mo", esc(s)), mi = (s) => (s === "□" ? box : el("mi", esc(s))), row = (a) => (a.length === 1 ? a[0] : el("mrow", a.join("")));

  /* ---------- the line, read ---------- */
  function read(src) {
    let s = String(src || "").normalize("NFC").replace(/\u00a0/g, " ").replace(/[\u2061-\u2064\u200b]/g, ""), i = 0;
    const at = (t) => s.startsWith(t, i), gap = () => { let n = 0; while (/\s/.test(s[i] || "")) { i++; n++; } return n; };
    // letters that Unicode has with their bar or hat already on ("ŷ") are taken apart again
    const apart = (c) => { const d = c.normalize("NFD"); return d.length > 1 && OVER[d[1]] ? d : ""; };
    // a bracketed part without its brackets, or one thing: what a power, a root or a fraction takes
    function part() {
      gap();
      if (s[i] === "(") { i++; const a = list(")"); return row(a.length ? a : [box]); }
      if (/[+\-−±]/.test(s[i] || "")) { const c = s[i++]; return row([mo(SIGN[c] || c), one(1) || box]); }
      return one(1) || box;
    }
    const marks = (chars, plain) => { let t = ""; while (i < s.length && chars.indexOf(s[i]) >= 0) t += plain[chars.indexOf(s[i++])]; return t; };
    const small = (t) => { const keep = [s, i]; s = t; i = 0; const a = list(""); [s, i] = keep; return row(a); };
    // powers, what stands below, primes
    function scripts(base, kind) {
      if (ALONE) return base;
      let up = "", low = "", pr = "";
      while (/[\x27′]/.test(s[i] || "")) { pr += "′"; i++; }
      if (pr) up = mo(pr);
      for (;;) {
        const k = i; gap();
        if (s[i] === "^" && (!up || pr)) { i++; let x = part(); if (s[i] === "^") { i++; x = el("msup", x + part()); } up = pr ? row([mo(pr), x]) : x; pr = ""; } else if (s[i] === "_" && !low) { i++; low = part(); } else {
          i = k;
          if (SUP.indexOf(s[i] || "x") >= 0 && !up) up = small(marks(SUP, SUPN)); else if (SUB.indexOf(s[i] || "-") >= 0 && !low) low = small(marks(SUB, SUBN)); else break;
        }
      }
      const end = (x) => (/[!%]/.test(s[i] || "") && s[i + 1] !== "=" ? el("mrow", x + mo(s[i++])) : x);
      if (!up && !low) return end(base);
      if (kind === "under") return up && low ? el("munderover", base + low + up) : low ? el("munder", base + low) : el("mover", base + up);
      return end(up && low ? el("msubsup", base + low + up) : low ? el("msub", base + low) : el("msup", base + up));
    }
    // cells: "a, b; c, d" up to the closing sign
    function table(close) {
      const rows = [[]];
      for (;;) { const a = list(close, ",;"); rows[rows.length - 1].push(row(a.length ? a : [box])); const c = s[i - 1]; if (WHY === ",") continue; if (WHY === ";") { rows.push([]); continue; } return rows; }
    }
    let WHY = "", ALONE = 0;
    const grid = (rows) => el("mtable", rows.map((r) => el("mtr", r.map((c) => el("mtd", c)).join(""))).join(""));
    // one thing with its scripts; "" when a sign stands here instead
    function one(alone) { const was = ALONE; ALONE = alone || 0; const x = thing(); ALONE = was; return x; }
    function thing() {
      const c = s[i]; if (c == null) return "";
      const cp = String.fromCodePoint(s.codePointAt(i));
      if (c === '"') { const e = s.indexOf('"', i + 1), t = s.slice(i + 1, e < 0 ? s.length : e); i = e < 0 ? s.length : e + 1; return scripts(el("mtext", esc(t))); }
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(s[i + 1] || ""))) { const n = /^(\d{1,3}(,\d{3})+(\.\d+)?|\d*\.?\d+|\d+)/.exec(s.slice(i))[0]; i += n.length; return scripts(el("mn", n)); }
      if (c === "√" || c === "∛" || c === "∜") {
        i++; gap(); if (c !== "√") return scripts(el("mroot", part() + el("mn", c === "∛" ? "3" : "4")));
        if (s[i] === "(") { const k = i; i++; const a = list(")", ";"); if (WHY === ";") { const n = row(a.length ? a : [box]), b = list(")"); return scripts(el("mroot", row(b.length ? b : [box]) + n)); } i = k; }
        return scripts(el("msqrt", part()));
      }
      if (NARY.indexOf(cp) >= 0) { i += cp.length; return scripts(mo(cp), /[∫∬∭∮]/.test(cp) ? "" : "under"); }
      if (OPEN.indexOf(c) >= 0 && !(c === "|" && !s.slice(i + 1).includes("|")) && !(c === "‖" && !s.slice(i + 1).includes("‖"))) {
        const shut = SHUT[OPEN.indexOf(c)], k = i; i++;
        if (c !== "|" && c !== "‖") { const rows = table(shut); if (rows.length > 1) return scripts(row([mo(c), grid(rows), ...(WHY === shut ? [mo(shut)] : [])])); i = k + 1; }
        const a = list(shut); return scripts(row([mo(c), ...(a.length ? a : [box]), ...(WHY === shut ? [mo(shut)] : [])]));
      }
      if (/\p{L}/u.test(cp) || cp === "∞" || cp === "∂" || cp === "∇" || cp === "∅" || cp === "□") {
        const w = (/^\\?[A-Za-z]+/.exec(s.slice(i)) || [""])[0];
        if (w.length > 1) {
          if (OVERN[w] && s[i + w.length] === "(") { i += w.length; return scripts(el("mover", part() + mo(OVERN[w]), 'accent="true"')); }
          if (w === "binom" && s[i + 5] === "(") { i += 6; const r = table(")")[0]; return scripts(row([mo("("), el("mfrac", r[0] + (r[1] || box), 'linethickness="0"'), mo(")")])); }
          if (w === "matrix" && s[i + 6] === "(") { i += 7; return scripts(grid(table(")"))); }
          if (w === "cases" && s[i + 5] === "(") { i += 6; return row([mo("{"), grid(table(")"))]); }
          const n = NAMES.find((x) => x === w); if (n) { i += w.length; return scripts(el("mi", n, 'mathvariant="normal"'), UNDER[n] ? "under" : ""); }
          if (WORDS[w]) { s = s.slice(0, i) + WORDS[w] + s.slice(i + w.length); return thing(); }
        }
        const d = apart(cp); i += cp.length; let b, over = d ? d.slice(1) : "";
        b = mi(d ? d[0] : cp); while (OVER[s[i]]) over += s[i++];
        for (const m of over) b = el("mover", b + mo(OVER[m] || m), 'accent="true"');
        return scripts(b);
      }
      return "";
    }
    // a row of things up to a closing sign; a fraction takes the things that touch it on each side
    function list(close, stops) { const was = ALONE; ALONE = 0; const a = items(close, stops); ALONE = was; return a; }
    function items(close, stops) {
      const out = []; let from = 0; WHY = "";
      for (;;) {
        if (gap() && s[i] !== "/") from = out.length;
        if (i >= s.length) return out;
        const c = s[i];
        if (close && c === close) { i++; WHY = close; return out; }
        if (stops && stops.indexOf(c) >= 0) { i++; WHY = c; return out; }
        if (c === "/") {
          i++; gap(); const num = out.splice(from), den = []; const open1 = num.length === 1 ? bare(num[0]) : "";
          for (;;) { const k = i, x = s[i] === "(" && !den.length ? held() : one(); if (!x) { i = k; break; } den.push(x); if (/[\s/]/.test(s[i] || " ") || NARY.indexOf(s[i]) >= 0) break; }
          out.push(el("mfrac", (open1 || (num.length ? row(num) : box)) + (den.length === 1 ? bare(den[0]) || den[0] : den.length ? row(den) : box))); continue;
        }
        const p = PAIRS.find((x) => at(x[0])); if (p) { i += p[0].length; out.push(mo(p[1])); from = out.length; continue; }
        const x = one(); if (x) { out.push(x); if (/^<(mo|munderover|munder|msubsup|msub|msup|mover)>(<mo>)?[∑∏∐∫∬∭∮⋃⋂]/.test(x)) from = out.length; continue; }
        const cp = String.fromCodePoint(s.codePointAt(i)); i += cp.length;
        if (/[!%°]/.test(cp) && out.length) out.push(mo(cp)); else { out.push(mo(SIGN[cp] || cp)); from = out.length; }
      }
    }
    // "(n − 1)" as a whole, to go over or under a line
    function held() { const k = i; i++; const a = list(")"), ok = WHY === ")"; if (!ok) { i = k; return one(); } const r = row([mo("("), ...(a.length ? a : [box]), mo(")")]); return scripts(r); }
    // the same part without its outer brackets, when that is all it is
    function bare(x) { const m = /^<mrow><mo>\(<\/mo>([\s\S]*)<mo>\)<\/mo><\/mrow>$/.exec(x); if (!m || /^<mfrac linethickness/.test(m[1]) || /^<mtable>/.test(m[1])) return ""; let d = 0; for (const t of m[1].match(/<\/?mrow>/g) || []) { d += t[1] === "/" ? -1 : 1; if (d < 0) return ""; } const n = tops(m[1]); return n === 1 ? m[1] : el("mrow", m[1]); }
    const all = list(""); return all.length ? row(all) : box;
  }
  function tops(x) { let d = 0, n = 0; (x.match(/<\/?[a-z]+[^>]*>/g) || []).forEach((t) => { if (t[1] === "/") d--; else { if (!d) n++; d++; } }); return n; }

  /* ---------- MathML, written as the line ---------- */
  const back = (from, to) => (t) => [...t].every((c) => from.indexOf(c) >= 0) && t ? [...t].map((c) => to[from.indexOf(c)]).join("") : "";
  const asUp = back(SUPN, SUP), asLow = back(SUBN, SUB);
  function write(n) {
    const kids = (e) => Array.from(e.childNodes).filter((c) => c.nodeType === 1 && !/^annotation/.test(c.localName)), name = (e) => e.localName, txt = (e) => e.textContent.trim();
    const big = (e) => { const b = /^(mo|munderover|munder|mover|msub|msup|msubsup)$/.test(name(e)) ? (name(e) === "mo" ? e : kids(e)[0]) : null; return b && name(b) === "mo" && NARY.indexOf(txt(b)) >= 0 && txt(b); };
    const solo = (e) => { while (/^(mrow|mstyle|mpadded)$/.test(name(e)) && kids(e).length === 1) e = kids(e)[0]; return e; };
    const fenced = (e) => { const k = kids(e); return name(e) === "mrow" && k.length > 1 && name(k[0]) === "mo" && OPEN.indexOf(txt(k[0])) >= 0 && txt(k[0]) && name(k[k.length - 1]) === "mo" && SHUT.indexOf(txt(k[k.length - 1])) >= 0; };
    // what needs brackets when it goes over, under or beside something
    const plain = (e) => { e = solo(e); const t = name(e); return t === "mi" || t === "mn" || t === "mtext" || t === "msqrt" || t === "mroot" ? true : (t === "msup" || t === "msub" || t === "msubsup" || (t === "mover" && e.getAttribute("accent"))) && !big(e); };
    const hold = (e) => { const t = wr(e); return plain(e) ? t : "(" + t + ")"; };
    const up = (e) => { if (name(solo(e)) === "mo" && /^′+$/.test(txt(solo(e)))) return txt(solo(e)); const t = wr(e), q = asUp(t.replace(/\s/g, "")); return q && /^[0-9ni+−]+$/.test(t.replace(/\s/g, "")) ? q : "^" + (name(solo(e)) === "mi" || name(solo(e)) === "mn" ? t : "(" + t + ")"); };
    const low = (e) => { const t = wr(e), q = asLow(t.replace(/\s/g, "")); return q && /^[0-9a-z+−]+$/.test(t.replace(/\s/g, "")) && t.replace(/\s/g, "").length < 4 ? q : "_" + (name(solo(e)) === "mi" || name(solo(e)) === "mn" ? t : "(" + t + ")"); };
    const base = (e) => { const t = wr(e); return plain(e) || fenced(solo(e)) || name(solo(e)) === "mo" ? t : "(" + t + ")"; };
    const cells = (e) => kids(e).map((r) => kids(r).map((c) => rows(kids(c))).join(", ")).join("; ");
    function rows(a) {
      let o = "";
      a.forEach((e, j) => {
        const t = wr(e), b = a[j - 1], s = solo(e);
        if (!t) return;
        if (name(s) === "mo" && !big(s)) { const c = txt(s); if (/^[(\[{⟨⌊⌈|‖)\]}⟩⌋⌉!%°′]$/.test(c)) o += c; else if (c === ",") o += ", "; else if (/^[+−±∓-]$/.test(c) && (!b || (name(solo(b)) === "mo" && !/^[)\]}|!%′]$/.test(txt(solo(b)))))) o += c; else o = o.replace(/ $/, "") + " " + c + " "; return; }
        // two fractions, or words and numbers, must not run into one another
        const pb = b && name(solo(b)), glue = b && (pb === "mfrac" || name(s) === "mfrac" || pb === "mn" && name(s) === "mn" || name(s) === "mi" && txt(s).length > 1 || pb === "mi" && txt(solo(b)).length > 1 || (pb === "mi" && name(s) === "mi" && /[A-Za-z]/.test(txt(s)) && /[A-Za-z]$/.test(o) && run(o, t)));
        o += (glue && !/[\s(\[{|]$/.test(o) ? " " : "") + t;
      });
      return o.replace(/\s+$/, "");
    }
    const run = (o, t) => { const w = (/[A-Za-z]+$/.exec(o) || [""])[0] + (/^[A-Za-z]+/.exec(t) || [""])[0]; return !!(WORDS[w] || NAMES.indexOf(w) >= 0 || OVERN[w]); };
    function wr(e) {
      const k = kids(e), t = name(e);
      if (t === "math" || t === "mrow" || t === "mstyle" || t === "mpadded" || t === "semantics" || t === "mphantom") {
        if (k.length === 2 && name(k[0]) === "mo" && txt(k[0]) === "{" && name(solo(k[1])) === "mtable") return "cases(" + cells(solo(k[1])) + ")";
        if (k.length === 3 && fenced(e) && name(solo(k[1])) === "mfrac" && solo(k[1]).getAttribute("linethickness") === "0") { const f = kids(solo(k[1])); return "binom(" + wr(f[0]) + ", " + wr(f[1]) + ")"; }
        if (fenced(e) && k.length === 3 && name(solo(k[1])) === "mtable" && kids(solo(k[1])).length > 1) return txt(k[0]) + cells(solo(k[1])) + txt(k[2]);
        if (fenced(e)) return txt(k[0]) + rows(k.slice(1, -1)) + txt(k[k.length - 1]);
        return rows(k);
      }
      if (t === "mi" || t === "mn" || t === "mo") return txt(e);
      if (t === "mtext") return '"' + e.textContent.replace(/\x22/g, "”") + '"';
      if (t === "mspace" || !t) return "";
      if (t === "mfrac") return e.getAttribute("linethickness") === "0" ? "binom(" + wr(k[0]) + ", " + wr(k[1]) + ")" : hold(k[0]) + "/" + hold(k[1]);
      if (t === "msqrt") { const x = k.length === 1 ? k[0] : null; return "√" + (x && plain(x) && name(solo(x)) !== "msqrt" ? wr(x) : "(" + rows(k) + ")"); }
      if (t === "mroot") return txt(k[1]) === "3" ? "∛(" + wr(k[0]) + ")" : "√(" + wr(k[1]) + "; " + wr(k[0]) + ")";
      if (t === "msup") return base(k[0]) + up(k[1]);
      if (t === "msub") return base(k[0]) + low(k[1]);
      if (t === "msubsup") return base(k[0]) + low(k[1]) + up(k[2]);
      if (t === "munderover") return base(k[0]) + "_(" + wr(k[1]) + ")" + (plain(k[2]) ? "^" + wr(k[2]) : "^(" + wr(k[2]) + ")");
      if (t === "munder") return txt(k[1]) === "_" || txt(k[1]) === "¯" ? "bar(" + wr(k[0]) + ")" : base(k[0]) + "_(" + wr(k[1]) + ")";
      if (t === "mover") {
        const m = txt(k[1]).replace(/[‾\u0305\u0304]/, "¯").replace("ˆ", "^").replace(/[˜\u0303]/, "~"), w = Object.keys(OVERN).find((x) => OVERN[x] === m);
        if (!w) return base(k[0]) + "^(" + wr(k[1]) + ")";
        const b = wr(k[0]), c = Object.keys(OVER).find((x) => OVER[x] === m); return [...b].length === 1 && name(solo(k[0])) === "mi" ? (b + c).normalize("NFC") : w + "(" + b + ")";
      }
      if (t === "mtable") return "matrix(" + cells(e) + ")";
      if (t === "mmultiscripts") return rows(k.filter((x) => name(x) !== "mprescripts" && name(x) !== "none"));
      return rows(k);
    }
    return wr(n).trim();
  }
  const line = (mml) => { const d = new DOMParser().parseFromString("<math>" + String(mml).replace(/^<math[^>]*>|<\/math>$/g, "") + "</math>", "text/html").querySelector("math"); return d ? write(d) : ""; };

  /* ---------- what the Equation page offers ---------- */
  const READY = [["Mean", "x̄ = (∑x)/n"], ["Standard deviation", "s = √((∑_(i = 1)^n (xᵢ − x̄)²)/(n − 1))"], ["Standard error", "SE = s/√n"], ["Sample size", "n = N/(1 + Ne²)"], ["Sample size, proportion", "n = (z²p(1 − p))/e²"], ["Confidence interval", "x̄ ± z s/√n"],
    ["t test", "t = (x̄₁ − x̄₂)/√(s₁²/n₁ + s₂²/n₂)"], ["Chi-square", "χ² = ∑ (O − E)²/E"], ["Correlation", "r = (∑(x − x̄)(y − ȳ))/√(∑(x − x̄)²∑(y − ȳ)²)"], ["Regression line", "ŷ = a + bx"], ["Odds ratio", "OR = ad/bc"], ["Quadratic", "x = (−b ± √(b² − 4ac))/2a"]];
  const SHAPES = [["Fraction", "□/□"], ["Power", "□^□"], ["Below", "□_□"], ["Root", "√□"], ["Sum", "∑_□^□"], ["Integral", "∫_□^□"], ["Brackets", "(□)"], ["Bar over", "bar(□)"], ["Matrix", "[□, □; □, □]"], ["Absolute value", "|□|"], ["Limit", "lim_□"], ["Power and below", "□_□^□"], ["Root, any", "√(□; □)"], ["Hat", "hat(□)"], ["Choose", "binom(□, □)"], ["Cases", "cases(□; □)"]];
  const SIGNS = "+ − × ÷ ± ∓ · = ≠ ≈ ≡ ≅ < > ≤ ≥ ≪ ≫ ∝ ∼ ∑ ∏ ∫ ∬ ∮ √ ∛ ∞ ∂ ∇ ∈ ∉ ∋ ⊂ ⊃ ⊆ ⊇ ∪ ∩ ∅ ∀ ∃ ¬ ∧ ∨ ⊕ ⊗ ⊥ ∥ ∠ ° ′ ! % | ‖ … ∴ ∵ ℝ ℕ ℤ ℚ ℂ".split(" ");
  const GREEK = "α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ ς τ υ φ χ ψ ω ϑ ϕ ϵ Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ Ν Ξ Ο Π Ρ Σ Τ Υ Φ Χ Ψ Ω".split(" ");
  const ARROWS = "→ ← ↔ ↑ ↓ ↕ ⇒ ⇐ ⇔ ⇑ ⇓ ↦ ⟶ ⟵ ⟷ ⟹ ⟺ ↗ ↘ ↙ ↖ ⇌ ↪ ↩".split(" ");
  // only the parts of MathML, from a file or the clipboard: nothing that could run or load
  const TAGS = "math,mrow,mi,mn,mo,mtext,ms,mspace,mfrac,msqrt,mroot,msub,msup,msubsup,munder,mover,munderover,mmultiscripts,mprescripts,none,mtable,mtr,mtd,mstyle,mpadded,mphantom,menclose".split(","), ATTR = "mathvariant,accent,accentunder,linethickness,stretchy,fence,separator,lspace,rspace,width,columnalign,displaystyle,notation,movablelimits".split(",");
  function clean(mml) {
    const d = new DOMParser().parseFromString("<math>" + String(mml).replace(/^\s*<math[^>]*>|<\/math>\s*$/g, "") + "</math>", "text/html").querySelector("math"); if (!d) return "";
    const go = (n) => Array.from(n.childNodes).map((c) => {
      if (c.nodeType === 3) return /^(mi|mn|mo|mtext|ms)$/.test(n.localName) ? esc(c.nodeValue) : ""; if (c.nodeType !== 1) return ""; const t = c.localName;
      if (t === "semantics") return c.firstElementChild ? go({ childNodes: [c.firstElementChild], localName: "mrow" }) : ""; if (/^annotation/.test(t)) return ""; if (TAGS.indexOf(t) < 0) return esc(/^(mi|mn|mo|mtext|ms)$/.test(n.localName) ? c.textContent : "");
      const at = ATTR.filter((a) => c.hasAttribute(a) && /^[\w .%+-]{1,40}$/.test(c.getAttribute(a))).map((a) => a + '="' + c.getAttribute(a) + '"'); if (c.getAttribute("class") === "qb") at.unshift('class="qb"');
      return el(t, go(c), at.join(" "));
    }).join("");
    return go(d);
  }
  return { read, write, line, clean, READY, SHAPES, SIGNS, GREEK, ARROWS };
})();
if (typeof module !== "undefined" && module.exports) module.exports = WXQ;
