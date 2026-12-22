/* Academic-Home 8.8: Natural writing, the checks (also loaded by the tests in Node).
   Each check finds a pattern that makes writing sound stock or automated, says what it is in plain words, and where it
   can be done safely, fixes it with no help from Ramz. A pattern is a reason to look again, never proof of anything:
   careful human writers use some of these too. */
(function (root) {
  "use strict";

  function words(list) { return list.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+"); }).join("|"); }

  // What each kind of pattern is, why it reads badly, and what to do instead (shown to the person).
  var KINDS = {
    puffed: { name: "Puffed-up importance", why: "Big claims about how important or lasting something is, with nothing to back them.", fix: "Say what it did or what happened, plainly. Let the facts show why it matters." },
    promo: { name: "Advert words", why: "Words from adverts and travel brochures. They praise instead of telling the reader something.", fix: "Describe it in neutral, exact words." },
    stock: { name: "Overused words", why: "Words that turn up far more in automated writing than in people's writing.", fix: "Use the plain, everyday word that says exactly what you mean." },
    tail: { name: "Empty ‑ing endings", why: "A sentence that ends with a vague comment such as “, highlighting the importance of…”. It sounds deep but adds nothing.", fix: "Cut the ending, or turn it into its own sentence that says something specific." },
    notonly: { name: "“Not only… but also” shapes", why: "Set phrases like “not only… but also” or “it’s not X, it’s Y” used for effect.", fix: "Say the two things simply, or say the one thing that matters." },
    three: { name: "Lists of three", why: "Three words or phrases in a row, used for rhythm more than meaning.", fix: "Keep only the items that add something. Two, or one, is often enough." },
    vague: { name: "Vague sources", why: "“Experts say”, “studies show” or “it is widely believed” with no source named.", fix: "Name the study or person and cite them, or leave the claim out." },
    filler: { name: "Filler phrases", why: "Phrases that announce a point instead of making it, or take many words to say a little.", fix: "Delete the phrase and start with the point itself." },
    link: { name: "Stacked linking words", why: "Sentences that open with Moreover, Furthermore, Additionally and the like, one after another.", fix: "Most can go. Let the order of your ideas do the linking." },
    wrapup: { name: "Stock summaries", why: "Openers such as “In conclusion” or “Overall” that announce a summary.", fix: "End on your last real point, or write a conclusion that adds something." },
    serves: { name: "“Serves as” for “is”", why: "“Serves as”, “stands as” or “functions as” where a simple “is” says the same.", fix: "Use “is” or “are”." },
    chat: { name: "Chat leftovers", why: "Lines from a conversation (“Certainly!”, “I hope this helps”, “Let me know if…”) left in a piece of writing.", fix: "Delete them. They don’t belong in your text." },
    hedge: { name: "Doubled hedges", why: "Two hedges where one will do, such as “may potentially” or “could possibly”.", fix: "Keep one: “may” or “could”." },
    dash: { name: "Many dashes", why: "Long dashes used again and again to join ideas.", fix: "Use a full stop, a comma, a colon or brackets instead." },
    marks: { name: "Formatting marks", why: "Leftover marks such as ** or ## that show the text was pasted from somewhere else.", fix: "Remove the marks and use real headings in your document." },
    emoji: { name: "Emoji", why: "Emoji don’t belong in formal or academic writing.", fix: "Remove them." },
    hold: { name: "Placeholders", why: "Gaps such as [Name] or [insert date] left in the text.", fix: "Fill them in with the real details, or remove them." },
    rhythm: { name: "Every sentence the same length", why: "When sentences are all about the same length, writing sounds flat and mechanical.", fix: "Mix short sentences with longer ones." },
    starts: { name: "Same sentence openings", why: "Several sentences in a row that begin the same way.", fix: "Start some sentences differently." }
  };

  var RULES = [
    { k: "puffed", rx: new RegExp("\\b(?:" + words(["stands as a testament", "serves as a testament", "is a testament to", "a testament to", "testament to", "plays a pivotal role", "plays a crucial role", "plays a vital role", "plays a key role", "plays a significant role", "a pivotal role", "a crucial role", "a vital role", "pivotal moment", "pivotal", "watershed moment", "enduring legacy", "lasting legacy", "indelible mark", "left an indelible", "rich tapestry", "rich history", "rich heritage", "rich cultural", "deeply rooted", "cornerstone of", "game-changer", "game changer", "paradigm shift", "ever-evolving", "ever-changing landscape", "in the ever", "evolving landscape", "shaping the future", "at the forefront", "of paramount importance", "paramount"]) + ")\\b", "gi") },
    { k: "promo", rx: new RegExp("\\b(?:" + words(["vibrant", "breathtaking", "stunning", "nestled", "boasts", "boasting", "renowned", "must-visit", "must visit", "cutting-edge", "cutting edge", "groundbreaking", "ground-breaking", "unparalleled", "world-class", "captivating", "seamless", "seamlessly", "state-of-the-art", "unmatched"]) + ")\\b", "gi") },
    { k: "stock", rx: new RegExp("\\b(?:" + words(["delve", "delves", "delved", "delving", "tapestry", "realm", "realms", "landscape of", "multifaceted", "intricate", "intricacies", "nuanced", "foster", "fosters", "fostering", "fostered", "leverage", "leverages", "leveraging", "leveraged", "harness", "harnessing", "holistic", "embark", "embarks", "embarking", "navigate the", "navigating the", "unlock", "unlocks", "unlocking", "elevate", "elevates", "underscore", "underscores", "underscoring", "underscored", "showcase", "showcases", "showcasing", "showcased", "garner", "garnered", "garnering", "bolster", "bolsters", "bolstering", "interplay", "meticulous", "meticulously", "commendable", "noteworthy", "myriad", "a plethora of", "plethora", "utilize", "utilizes", "utilized", "utilizing", "utilise", "utilises", "utilised", "utilising", "utilization", "utilisation", "endeavor", "endeavour", "endeavors", "endeavours", "resonate", "resonates", "invaluable", "transformative", "crucial", "vital"]) + ")\\b", "gi") },
    { k: "tail", rx: /,\s+(?:thereby\s+|thus\s+)?(?:highlighting|underscoring|emphasi[sz]ing|showcasing|reflecting|demonstrating|illustrating|signal(?:l)?ing|symboli[sz]ing|reinforcing|contributing to|fostering|ensuring|paving the way|cementing|solidifying|marking)\b[^.!?\n]*[.!?]/gi },
    { k: "notonly", rx: /\bnot only\b[^.!?\n]{1,120}?\bbut also\b|\bnot just\b[^.!?\n]{1,80}?\b(?:but|it(?:'|’)s|it is)\b|\bit(?:'|’)s not (?:just |only |merely |simply )?(?:about )?[^.!?\n,]{1,60}[,;]\s*it(?:'|’)s\b|\bisn(?:'|’)t (?:just|only|merely) [^.!?\n,]{1,60}[,;]\s*it(?:'|’)s\b/gi },
    { k: "three", rx: /\b([A-Za-z][\w-]{2,20}(?: [\w-]{2,20}){0,2}), ([A-Za-z][\w-]{2,20}(?: [\w-]{2,20}){0,2}),? and ([A-Za-z][\w-]{2,20}(?: [\w-]{2,20}){0,2})\b/g, soft: true },
    { k: "vague", rx: /\b(?:experts (?:say|believe|agree|argue|suggest|note)|(?:many|some) (?:experts|scholars|researchers|critics|observers|people) (?:say|believe|argue|agree|suggest|note)|studies (?:show|have shown|suggest|indicate)|research (?:shows|has shown|suggests|indicates)|it is (?:widely|generally|commonly) (?:believed|accepted|known|recognized|recognised|acknowledged|agreed)|according to (?:experts|many|some|reports)|industry reports|observers have (?:noted|cited)|is widely regarded)\b(?![^.!?\n]*(?:\(\s*[A-Z][^)]*\d{4}|\[\d))/gi },
    { k: "filler", rx: /\b(?:it is (?:important|worth|crucial|essential|interesting) to (?:note|mention|remember|highlight|emphasi[sz]e|consider) that|it(?:'|’)s (?:important|worth) (?:noting|mentioning) that|it should be noted that|it is worth noting that|it is worth noting|needless to say|in today(?:'|’)s (?:world|society|fast-paced world|digital age|fast-paced|rapidly changing world)|in the realm of|when it comes to|at the end of the day|in order to|due to the fact that|the fact that|for all intents and purposes|it goes without saying that|first and foremost|last but not least|a wide (?:range|variety|array) of|plays an important role in|in terms of|with regard to|in light of the fact that)\b/gi },
    { k: "link", rx: /(?:^|[.!?]\s+|\n\s*)(Moreover|Furthermore|Additionally|In addition|Consequently|Notably|Importantly|Indeed|Hence|Thus|Subsequently|Nevertheless|Nonetheless),/g, group: 1 },
    { k: "wrapup", rx: /(?:^|\n\s*|[.!?]\s+)(In conclusion|In summary|To sum up|To summari[sz]e|Overall|Ultimately|All in all|In essence|In closing|To conclude),/g, group: 1 },
    { k: "serves", rx: /\b(?:serves as|serve as|served as|stands as|stand as|stood as|functions as|function as|acts as|act as)\b/gi },
    { k: "chat", rx: /(?:^|\n)\s*(?:certainly|of course|absolutely|sure|great question|good question|happy to help)[!.,][^\n]*|\b(?:i hope (?:this|that) helps|hope (?:this|that) helps|let me know if [^.!?\n]*|feel free to [^.!?\n]*|as an ai\b[^.!?\n]*|as a language model[^.!?\n]*|as of my (?:last )?(?:knowledge )?(?:update|cutoff)[^.!?\n]*|i (?:cannot|can(?:'|’)t) browse[^.!?\n]*|would you like me to [^.!?\n]*|here(?:'|’)s (?:a|an|the) (?:revised|improved|rewritten|draft)[^:\n]*:)/gi },
    { k: "hedge", rx: /\b(?:may potentially|might potentially|could potentially|could possibly|may possibly|might possibly|can potentially|potentially could|possibly could)\b/gi },
    { k: "marks", rx: /\*\*[^*\n]+\*\*|__[^_\n]+__|(?:^|\n)\s{0,3}#{1,6}\s+\S[^\n]*/g },
    { k: "emoji", rx: /(?:[\u2600-\u27BF]|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDEFF]|\uD83E[\uDD00-\uDEFF])\uFE0F?/g },
    { k: "hold", rx: /\[(?:insert|your |name|date|author|citation needed|add |placeholder|tbd|x+\b)[^\]\n]{0,60}\]|\bXX+\b/gi }
  ];

  function sentences(text) {
    var out = [];
    var rx = /[^.!?\n]+[.!?]+["”’)]*|[^.!?\n]+$/gm, m;
    while ((m = rx.exec(text))) {
      var s = m[0].trim();
      if (s.split(/\s+/).length >= 3) out.push({ s: s, at: m.index + m[0].indexOf(s) });
    }
    return out;
  }

  function wordCount(text) { var m = String(text || "").match(/[A-Za-zÀ-ɏ0-9’'-]+/g); return m ? m.length : 0; }

  // Finds everything. Returns {words, hits: [{k, at, len, text}], kinds: {k: count}, score (0 to 100: how much to look at)}
  function check(text) {
    text = String(text || "");
    var hits = [];
    RULES.forEach(function (r) {
      r.rx.lastIndex = 0;
      var m;
      while ((m = r.rx.exec(text))) {
        var t = m[0], at = m.index;
        if (r.group) { t = m[r.group]; at = m.index + m[0].indexOf(t); }
        t = t.replace(/^\s+/, function (sp) { at += sp.length; return ""; }).replace(/\s+$/, "");
        if (!t) { if (r.rx.lastIndex === m.index) r.rx.lastIndex++; continue; }
        if (r.k === "three" && /\b(?:and|or|of|the|a|an|to|in)\s*$/i.test(m[1])) continue;
        if (r.k === "three" && /\d/.test(t)) continue;
        hits.push({ k: r.k, at: at, len: t.length, text: t, soft: !!r.soft });
        if (r.rx.lastIndex === m.index) r.rx.lastIndex++;
      }
    });
    // dashes: many, not one
    var dashes = [], dm, drx = /\s?[—–]\s?|\s-\s|--/g;
    while ((dm = drx.exec(text))) dashes.push({ k: "dash", at: dm.index, len: dm[0].length, text: dm[0] });
    var wc = wordCount(text);
    if (dashes.length >= 3 || (dashes.length >= 2 && wc < 250)) hits = hits.concat(dashes);
    // rhythm and openings
    var ss = sentences(text);
    if (ss.length >= 6) {
      var lens = ss.map(function (x) { return x.s.split(/\s+/).length; });
      var mean = lens.reduce(function (a, b) { return a + b; }, 0) / lens.length;
      var sd = Math.sqrt(lens.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / lens.length);
      if (mean >= 9 && sd / mean < 0.28) hits.push({ k: "rhythm", at: ss[0].at, len: ss[0].s.length, text: ss[0].s, whole: true, info: "average " + Math.round(mean) + " words, little variation" });
    }
    for (var i = 2; i < ss.length; i++) {
      var w = function (x) { var m = x.s.match(/^[^A-Za-z]*([A-Za-z]+)/); return m ? m[1].toLowerCase() : ""; };
      var a = w(ss[i - 2]), b = w(ss[i - 1]), c = w(ss[i]);
      if (a && a === b && b === c && !/^(?:i)$/.test(a)) { hits.push({ k: "starts", at: ss[i].at, len: ss[i].s.length, text: ss[i].s }); i += 2; }
    }
    // lists of three: only when there are several, since one is often fine
    var threes = hits.filter(function (h) { return h.k === "three"; });
    if (threes.length < 2 && !(threes.length === 1 && wc < 120)) hits = hits.filter(function (h) { return h.k !== "three"; });
    // one finding per place: the longer wins
    hits.sort(function (a, b) { return a.at - b.at || b.len - a.len; });
    var kept = [], end = -1;
    hits.forEach(function (h) { if (h.whole || h.at >= end) { kept.push(h); if (!h.whole) end = h.at + h.len; } });
    var kinds = {};
    kept.forEach(function (h) { kinds[h.k] = (kinds[h.k] || 0) + 1; });
    var weight = kept.reduce(function (a, h) { return a + (h.soft ? 0.5 : h.k === "dash" ? 0.4 : h.k === "rhythm" ? 3 : 1); }, 0);
    var per100 = wc ? weight * 100 / wc : 0;
    var score = Math.round(100 * (1 - Math.exp(-per100 / 8)));
    return { words: wc, hits: kept, kinds: kinds, score: score };
  }

  // The safe fixes: only changes that keep the meaning. Returns {text, changed: count}
  var SWAPS = [
    [/\b(It is|It's|It’s) (?:important|worth|crucial|essential|interesting) to (?:note|mention|remember|highlight|emphasi[sz]e) that\s+(\w)/g, function (m, a, c) { return c.toUpperCase(); }],
    [/\bit is (?:important|worth|crucial|essential|interesting) to (?:note|mention|remember|highlight|emphasi[sz]e) that\s+/gi, ""],
    [/\b(It should be noted that|It is worth noting that|Needless to say,?|It goes without saying that)\s+(\w)/g, function (m, a, c) { return c.toUpperCase(); }],
    [/\bit should be noted that\s+|\bit is worth noting that\s+|\bit goes without saying that\s+/gi, ""],
    [/\b(I|i)n order to\b/g, function (m, a) { return a === "I" ? "To" : "to"; }],
    [/\b(D|d)ue to the fact that\b/g, function (m, a) { return a === "D" ? "Because" : "because"; }],
    [/\b(I|i)n light of the fact that\b/g, function (m, a) { return a === "I" ? "Because" : "because"; }],
    [/\b(F|f)or all intents and purposes,?\s*/g, ""],
    [/\b(A|a) (?:plethora|myriad) of\b/g, function (m, a) { return a === "A" ? "Many" : "many"; }],
    [/\b(serves|stands|functions) as (a|an|the)\b/g, "is $2"],
    [/\b(serve|stand|function) as (a|an|the)\b/g, "are $2"],
    [/\b(served|stood|functioned) as (a|an|the)\b/g, "was $2"],
    [/\b(may|might|could|can) (?:potentially|possibly)\b/gi, "$1"],
    [/\bpotentially (could|may|might)\b|\bpossibly (could|may|might)\b/gi, function (m, a, b) { return a || b; }],
    [/\butili[sz](e|es|ed|ing)\b/gi, function (m, e) { return { e: "use", es: "uses", ed: "used", ing: "using" }[e.toLowerCase()]; }],
    [/\butili[sz]ation\b/gi, "use"],
    [/(^|[.!?]\s+|\n\s*)(?:Moreover|Furthermore|Additionally|In addition),\s+(\w)/g, function (m, p, c) { return p + c.toUpperCase(); }],
    [/\*\*([^*\n]+)\*\*/g, "$1"], [/__([^_\n]+)__/g, "$1"],
    [/(^|\n)\s{0,3}#{1,6}\s+/g, "$1"],
    [/(?:[\u2600-\u27BF]|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDEFF]|\uD83E[\uDD00-\uDEFF])\uFE0F?\s?/g, ""],
    [/(?:^|\n)\s*(?:certainly|of course|absolutely|sure|great question|good question|happy to help)[!.,][^\n]*(?=\n|$)/gi, ""],
    [/\s*\b(?:I hope (?:this|that) helps|Hope (?:this|that) helps|Let me know if [^.!?\n]*|Feel free to [^.!?\n]*|Would you like me to [^.!?\n]*)[.!?]?/gi, ""],
    [/ ?— ?| – /g, ", "],
    [/(\w)—(\w)/g, "$1, $2"]
  ];

  function fixSimple(text) {
    var t = String(text || ""), changed = 0;
    SWAPS.forEach(function (s) {
      var n = (t.match(s[0]) || []).length;
      if (!n) return;
      changed += n;
      t = t.replace(s[0], s[1]);
    });
    t = t.replace(/,\s*,/g, ",").replace(/ {2,}/g, " ").replace(/[ \t]+([,.;:!?])(?=\s|$)/g, "$1").replace(/\n{3,}/g, "\n\n").trim();
    return { text: t, changed: changed };
  }

  // What Ramz is asked to fix, from what was found (the kinds only; never more than the text needs)
  function askFor(res) {
    var ks = Object.keys(res.kinds || {});
    if (!ks.length) return "";
    return "Fix these patterns that were found: " + ks.map(function (k) { return KINDS[k].name.replace(/[“”]/g, "") + " (" + KINDS[k].fix + ")"; }).join("; ") + ".";
  }

  // A word-by-word comparison for the before-and-after view: [{t: "same"|"del"|"ins", s: text}]
  function diff(a, b) {
    var A = String(a).match(/\s+|[^\s]+/g) || [], B = String(b).match(/\s+|[^\s]+/g) || [];
    if (A.length * B.length > 4e6) return [{ t: "del", s: a }, { t: "ins", s: b }];
    var n = A.length, m = B.length, i, j, L = new Array(n + 1);
    for (i = 0; i <= n; i++) L[i] = new Uint16Array(m + 1);
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = [], push = function (t, s) { if (out.length && out[out.length - 1].t === t) out[out.length - 1].s += s; else out.push({ t: t, s: s }); };
    i = 0; j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { push("same", A[i]); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) { push("del", A[i]); i++; }
      else { push("ins", B[j]); j++; }
    }
    while (i < n) push("del", A[i++]);
    while (j < m) push("ins", B[j++]);
    return out;
  }

  var api = { KINDS: KINDS, check: check, fixSimple: fixSimple, askFor: askFor, diff: diff, wordCount: wordCount };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.NW88 = api;
})(typeof window !== "undefined" ? window : this);
/* Academic-Home 8.8: research words, each in plain English with an example (Research words, the research question
   builder and How strong is this evidence all use them). */
(function (root) {
  "use strict";
  var G = [
    ["Research question", "The one question your study sets out to answer. A good one says who, where and what you want to find out.", "Does peer tutoring improve reading scores among Primary 4 pupils in city schools?"],
    ["Setting", "The place and situation where your study happens.", "Two public hospitals in one city."],
    ["Intervention or exposure", "The thing whose effect you want to know: something done to people (an intervention) or something they meet in life (an exposure).", "A tutoring programme; working night shifts."],
    ["Comparison", "What the intervention or exposure is compared with, so you can see its effect.", "Pupils who got no tutoring."],
    ["Outcome", "The result you measure to see whether there was an effect.", "Reading scores at the end of term."],
    ["Prevalence", "How common something is in a population at a given time, often given as a percentage.", "18% of the students had anaemia."],
    ["Phenomenon", "The experience or event you want to understand in qualitative research.", "Students' experience of online lectures."],
    ["Hypothesis", "Your expected answer to the research question, stated so that data can support it or not.", "Pupils who get peer tutoring will score higher on reading tests than pupils who don't."],
    ["Null hypothesis", "The opposite starting point: that there is no effect or no difference. Statistics test whether the data give enough reason to reject it.", "Peer tutoring makes no difference to reading scores."],
    ["Variable", "Anything you measure or that can change between people or over time.", "Age, test score, hours of sleep."],
    ["Independent variable", "The thing you change or compare, which you think causes an effect.", "Whether a pupil gets peer tutoring or not."],
    ["Dependent variable", "The result you measure, which you think depends on the independent variable.", "The pupil's reading score."],
    ["Population", "The whole group your findings are meant to describe.", "All Primary 4 pupils in the city's public schools."],
    ["Sample", "The people (or things) you actually study, taken from the population.", "120 pupils from four schools."],
    ["Sampling", "How you choose the sample. The way you choose it decides how far your results can be trusted for the whole population.", "Picking schools at random from a list."],
    ["Random sampling", "Everyone in the population has the same chance of being chosen. It lowers bias.", "Drawing names from the full class lists."],
    ["Stratified sampling", "Splitting the population into groups first (such as boys and girls) and then choosing at random from each.", "30 boys and 30 girls chosen at random."],
    ["Purposive sampling", "Choosing people on purpose because they know about the topic. Common in qualitative studies.", "Interviewing the head teachers who run tutoring schemes."],
    ["Convenience sampling", "Studying whoever is easiest to reach. Quick, but the results may not apply to everyone.", "Surveying only your own classmates."],
    ["Sample size", "How many people or cases you study. Too few, and a real effect can be missed.", "A sample size of 384 for a survey of a large population."],
    ["Methodology", "The overall plan and reasoning of your study: its design, who you study, how you collect and analyse data, and why.", "Chapter three of a thesis."],
    ["Research design", "The type of study you run, which decides what it can show.", "An experiment, a survey, a case study."],
    ["Quantitative research", "Research that collects numbers and analyses them with statistics.", "Comparing test scores between two groups."],
    ["Qualitative research", "Research that collects words, stories and meanings, such as interviews, to understand experiences.", "Interviewing pupils about how tutoring felt."],
    ["Mixed methods", "A study that uses both numbers and words, so each fills gaps in the other.", "A survey followed by a few interviews."],
    ["Experiment", "A study where the researcher changes one thing and measures the effect, keeping everything else the same.", "Half the class gets tutoring, half doesn't."],
    ["Randomised controlled trial", "An experiment where people are put into groups by chance. It is the strongest single design for showing cause and effect.", "A coin decides who gets tutoring."],
    ["Cross-sectional study", "A study that looks at a group at one point in time, like a snapshot. It shows links, not causes.", "A survey of nurses' sleep and stress this month."],
    ["Cohort study", "A study that follows the same people over time to see what happens to them.", "Following first-year students until they graduate."],
    ["Case study", "An in-depth look at one person, group, school or event.", "How one school set up its tutoring scheme."],
    ["Systematic review", "A study that finds, judges and sums up all the good research on a question, following set steps.", "A review of 40 studies on peer tutoring."],
    ["Meta-analysis", "A systematic review that also combines the numbers from many studies into one overall result.", "Pooling 25 studies to find tutoring's average effect."],
    ["Literature review", "A summary and critique of what has already been written on your topic. It shows the gap your study fills.", "Chapter two of a thesis."],
    ["Theoretical framework", "An existing theory your study uses to explain what it finds.", "Using Vygotsky's theory of learning from others."],
    ["Conceptual framework", "Your own map of the main ideas in your study and how you expect them to connect.", "A diagram linking tutoring, confidence and reading scores."],
    ["Validity", "Whether your study really measures what it says it measures, and whether its conclusions are right.", "A reading test that tests reading, not memory."],
    ["Internal validity", "How sure you can be that the result was caused by what you studied and not by something else.", "Both groups had the same teachers, so the teacher doesn't explain the difference."],
    ["External validity", "How far your results apply to other people, places and times. Also called generalisability.", "Would the result hold in rural schools too?"],
    ["Construct validity", "Whether your measure really captures the idea you mean.", "Does a 5-question quiz really measure 'reading ability'?"],
    ["Content validity", "Whether your questionnaire or test covers every part of the topic.", "A stress scale that asks about sleep, mood and workload."],
    ["Reliability", "Whether your measure gives the same result each time under the same conditions. Consistent results.", "A scale that shows the same weight twice in a row."],
    ["Test-retest reliability", "Giving the same test to the same people twice and checking the answers match.", "The same questionnaire two weeks apart."],
    ["Inter-rater reliability", "Whether two people scoring the same thing agree.", "Two teachers mark the same essays and give similar marks."],
    ["Cronbach's alpha", "A number from 0 to 1 that shows whether the questions in a scale hang together. 0.7 or more is usually acceptable.", "α = 0.82 for a 10-item stress scale."],
    ["Pilot study", "A small trial run of your study to find problems before the real one.", "Testing the questionnaire on 10 students first."],
    ["Bias", "Anything that pushes results away from the truth in one direction.", "Only surveying people who volunteer, who may be keener than most."],
    ["Confounding variable", "A third thing that affects both what you study and the result, so it can fool you.", "Richer pupils may get both more tutoring and more books at home."],
    ["Correlation", "Two things that go up or down together. It does not prove one causes the other.", "Hours of study and grades rise together."],
    ["Causation", "When one thing really makes another happen. It needs a strong design, such as a randomised trial, to show.", "Tutoring raised the scores."],
    ["Statistical significance", "A sign that a result is unlikely to be due to chance alone, usually when p is less than 0.05.", "p = 0.01: very unlikely to be chance."],
    ["P-value", "The chance of seeing a result this big if there were really no effect. Smaller means stronger evidence against the null hypothesis.", "p = 0.04."],
    ["Confidence interval", "A range that probably holds the true value. A narrow range means a more precise estimate.", "Scores rose by 8 points (95% CI 3 to 13)."],
    ["Effect size", "How big a difference or link is, not just whether it exists.", "A large effect (d = 0.8)."],
    ["Triangulation", "Checking a finding with more than one method, source or researcher, which makes it more trustworthy.", "Interviews and survey results both point the same way."],
    ["Data saturation", "The point in qualitative research when new interviews stop adding new ideas.", "After 15 interviews, no new themes came up."],
    ["Thematic analysis", "Finding and grouping the main ideas (themes) that come up in qualitative data.", "Themes: 'time pressure', 'support from peers'."],
    ["Informed consent", "Participants agree to take part after being told what the study involves, its risks, and that they can stop at any time.", "A signed consent form."],
    ["Ethical approval", "Permission from an ethics committee to run a study with people.", "Approval from the university's review board."],
    ["Anonymity and confidentiality", "Anonymity means no one, not even the researcher, can link answers to a person. Confidentiality means the researcher knows but never shares it.", "No names on questionnaires."],
    ["Limitations", "The weak points of your study that readers should know about, stated honestly.", "The sample came from one city only."],
    ["Delimitations", "The boundaries you chose for your study on purpose.", "Only final-year students were included."],
    ["Peer review", "When other experts check a paper before a journal publishes it.", "A journal article, unlike a blog post."],
    ["Primary source", "Original research or first-hand evidence.", "A study reporting its own survey."],
    ["Secondary source", "A summary or discussion of other people's research.", "A textbook or a review article."],
    ["Operationalisation", "Turning an idea into something you can measure.", "Measuring 'stress' with a 10-question scale."],
    ["Likert scale", "A set of answers from, say, 'strongly disagree' to 'strongly agree' used to measure opinions.", "1 = strongly disagree, 5 = strongly agree."],
    ["Consistency of findings", "Whether different studies point the same way. Findings that agree are more trustworthy.", "Eight of ten studies found a benefit."],
    ["Abstract", "The short summary at the top of a paper. Reading the full paper tells you more about its methods.", "200 words on aims, methods, results and conclusion."]
  ];
  var BY = {};
  G.forEach(function (g) { BY[g[0].toLowerCase()] = g; });
  var api = { list: G, get: function (t) { return BY[String(t || "").toLowerCase()] || null; } };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.RW88 = api;
})(typeof window !== "undefined" ? window : this);
/* Academic-Home 8.8 (the owner, 21 Dec 2026: "Give my app a humanizer… make the research feature very easy… give users
   more options for the app appearance"): Natural writing, help for research beginners, and Look and feel.
   Loaded after the app's own script; it only adds to the page and never changes how the app's own parts work. */
(function () {
  "use strict";
  var NW = window.NW88, RW = window.RW88;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function toast(msg) { try { if (typeof showToast === "function") return showToast(msg); } catch (e) {} }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function icon(id) { return '<span class="hr-ic hi-word ic59" data-ic="' + id + '" aria-hidden="true"><svg class="ic59-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#ic59-' + id + '"/></svg></span>'; }
  var GO = '<svg class="hr-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  // A sheet that slides up (a native dialog: it keeps focus inside and Escape closes it)
  function sheet(id, title, bodyHtml) {
    var d = $(id);
    if (!d) {
      d = document.createElement("dialog");
      d.id = id; d.className = "x88-sheet"; d.setAttribute("aria-labelledby", id + "T");
      d.innerHTML = '<div class="x88-sheet-in"><div class="x88-sheet-head"><h2 class="x88-sheet-title" id="' + id + 'T"></h2>' +
        '<button type="button" class="x88-close" aria-label="Close">' + X + '</button></div><div class="x88-sheet-body"></div></div>';
      document.body.appendChild(d);
      d.querySelector(".x88-close").addEventListener("click", function () { d.close(); });
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    }
    d.querySelector(".x88-sheet-title").textContent = title;
    if (bodyHtml != null) d.querySelector(".x88-sheet-body").innerHTML = bodyHtml;
    return d;
  }
  function openSheet(d) { try { if (!d.open) d.showModal(); } catch (e) { d.setAttribute("open", ""); } }

  /* ------------------------------------------------------------------ Look and feel */
  var LOOK_KEY = "ah88_look";
  var LOOK_DEF = { accent: "gold", font: "modern", density: "standard", corners: "round", motion: "on" };
  var LOOK = {
    accent: { label: "Colour", opts: [["gold", "Gold", "#f4b740"], ["ocean", "Ocean", "#3d8bff"], ["lagoon", "Lagoon", "#17b3a6"], ["forest", "Forest", "#2fae6b"], ["plum", "Plum", "#9a6bff"], ["rose", "Rose", "#f0568c"], ["clay", "Clay", "#f07a32"]] },
    font: { label: "Letters", opts: [["modern", "Modern"], ["classic", "Classic"], ["phone", "Your phone’s"]] },
    density: { label: "Spacing", opts: [["compact", "Compact"], ["standard", "Standard"], ["roomy", "Roomy"]] },
    corners: { label: "Corners", opts: [["sharp", "Sharp"], ["round", "Round"], ["rounder", "Rounder"]] },
    motion: { label: "Movement", opts: [["on", "On"], ["calm", "Calm"]] }
  };
  function lookGet() { var l = {}; try { l = JSON.parse(store(LOOK_KEY) || "{}") || {}; } catch (e) {} var o = {}; Object.keys(LOOK_DEF).forEach(function (k) { o[k] = LOOK[k].opts.some(function (x) { return x[0] === l[k]; }) ? l[k] : LOOK_DEF[k]; }); return o; }
  function lookApply(l) { var d = document.documentElement; Object.keys(LOOK_DEF).forEach(function (k) { if (l[k] === LOOK_DEF[k]) d.removeAttribute("data-" + k); else d.setAttribute("data-" + k, l[k]); }); }
  function lookSet(k, v) { var l = lookGet(); l[k] = v; store(LOOK_KEY, JSON.stringify(l)); lookApply(l); lookPaint(); }
  function themeNow() { return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function lookPaint() {
    var d = $("x88Look"); if (!d) return;
    var l = lookGet();
    d.querySelectorAll("[data-look]").forEach(function (b) { var on = l[b.dataset.look] === b.dataset.v; b.setAttribute("aria-checked", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; });
    d.querySelectorAll("[data-theme-pick]").forEach(function (b) { var on = themeNow() === b.dataset.themePick; b.setAttribute("aria-checked", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; });
  }
  function openLook() {
    try { if (typeof closeProfile === "function") closeProfile(); } catch (e) {}
    var h = '<p class="x88-lead">Choose how Academic-Home looks on this device. It changes at once and stays as you set it.</p>';
    h += '<fieldset class="x88-set"><legend>Light or dark</legend><div class="x88-seg" role="radiogroup" aria-label="Light or dark">' +
      '<button type="button" role="radio" data-theme-pick="light">Light</button><button type="button" role="radio" data-theme-pick="dark">Dark</button></div></fieldset>';
    Object.keys(LOOK).forEach(function (k) {
      var g = LOOK[k];
      h += '<fieldset class="x88-set"><legend>' + g.label + '</legend><div class="x88-seg' + (k === "accent" ? " x88-swatches" : "") + '" role="radiogroup" aria-label="' + g.label + '">';
      g.opts.forEach(function (o) {
        h += '<button type="button" role="radio" data-look="' + k + '" data-v="' + o[0] + '"' + (k === "accent" ? ' aria-label="' + o[1] + '"' : "") + ">" +
          (k === "accent" ? '<i style="background:' + o[2] + '" aria-hidden="true"></i><span>' + o[1] + "</span>" : esc(o[1])) + "</button>";
      });
      h += "</div></fieldset>";
    });
    h += '<div class="x88-preview" aria-hidden="true"><span class="x88-pv-chip">Chosen</span><span class="x88-pv-line">This is how text and buttons look.</span><span class="btn btn-primary x88-pv-btn">A button</span></div>';
    h += '<p class="x88-lead">Text size and see-through panels are in your profile too.</p>';
    h += '<button type="button" class="btn btn-secondary btn-block" id="x88LookReset">Go back to the app’s own look</button>';
    var d = sheet("x88Look", "Look and feel", h);
    if (!d.dataset.bound) {
      d.dataset.bound = "1";
      d.addEventListener("click", function (e) {
        var b = e.target.closest("[data-look],[data-theme-pick]");
        if (b && b.dataset.look) return lookSet(b.dataset.look, b.dataset.v);
        if (b && b.dataset.themePick) { try { if (typeof setThemePick === "function") setThemePick(b.dataset.themePick); } catch (er) {} return setTimeout(lookPaint, 50); }
        if (e.target.closest("#x88LookReset")) { store(LOOK_KEY, "{}"); lookApply(LOOK_DEF); lookPaint(); toast("Back to the app’s own look"); }
      });
      d.addEventListener("keydown", function (e) {     // arrows move along a row of choices, as radio buttons do
        var b = e.target.closest("[role=radio]"); if (!b || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
        var all = Array.prototype.slice.call(b.parentElement.querySelectorAll("[role=radio]")), i = all.indexOf(b);
        var n = all[(i + (/Right|Down/.test(e.key) ? 1 : all.length - 1)) % all.length]; e.preventDefault(); n.focus(); n.click();
      });
    }
    lookPaint(); openSheet(d);
  }
  window.openLookAndFeel = openLook;

  /* ------------------------------------------------------------------ Research words */
  function wordsHtml(filter) {
    var f = String(filter || "").trim().toLowerCase();
    var list = RW.list.filter(function (g) { return !f || (g[0] + " " + g[1]).toLowerCase().indexOf(f) >= 0; });
    list.sort(function (a, b) { return (b[0].toLowerCase() === f) - (a[0].toLowerCase() === f) || (b[0].toLowerCase().indexOf(f) === 0) - (a[0].toLowerCase().indexOf(f) === 0); });
    if (!list.length) return '<p class="x88-lead">No research word matches that. Try a shorter word.</p>';
    return '<dl class="x88-gl">' + list.map(function (g) {
      return '<div class="x88-gl-item" id="x88gl-' + g[0].toLowerCase().replace(/[^a-z]+/g, "-") + '"><dt>' + esc(g[0]) + "</dt><dd>" + esc(g[1]) +
        '<span class="x88-gl-eg">For example: ' + esc(g[2]) + "</span></dd></div>";
    }).join("") + "</dl>";
  }
  function openWords(term) {
    var d = sheet("x88Words", "Research words", '<label class="rs-label" for="x88GlQ">Find a word</label><input id="x88GlQ" class="x88-input" type="search" autocomplete="off" placeholder="For example: validity"><p class="x88-lead">The words researchers use, in plain English, each with an example.</p><div id="x88GlList"></div>');
    var q = d.querySelector("#x88GlQ"), list = d.querySelector("#x88GlList");
    q.addEventListener("input", function () { list.innerHTML = wordsHtml(q.value); });
    q.value = term || ""; list.innerHTML = wordsHtml(term || "");
    openSheet(d);
  }
  window.openResearchWords = openWords;

  /* ------------------------------------------------------------------ Research question builder (on the Research page) */
  var QB = {
    effect: { label: "Does something make a difference?", f: ["who", "where", "what", "cmp", "out"], what: ["What do you want to test?", "intervention or exposure", "peer tutoring"], out: ["What result do you want to measure?", "outcome", "reading scores"],
      make: function (v) { return "What effect does " + v.what + " have on " + v.out + " among " + v.who + (v.where ? " in " + v.where : "") + (v.cmp ? ", compared with " + v.cmp : "") + "?"; } },
    common: { label: "How common is something?", f: ["who", "where", "what"], what: ["What do you want to count?", "prevalence", "anaemia"],
      make: function (v) { return "How common is " + v.what + " among " + v.who + (v.where ? " in " + v.where : "") + ", and what is it linked to?"; } },
    link: { label: "Are two things linked?", f: ["who", "where", "what", "out"], what: ["The first thing", "independent variable", "hours of sleep"], out: ["The second thing", "dependent variable", "exam results"],
      make: function (v) { return "Is there a link between " + v.what + " and " + v.out + " among " + v.who + (v.where ? " in " + v.where : "") + "?"; } },
    feel: { label: "What do people think or feel?", f: ["who", "where", "what"], what: ["About what?", "phenomenon", "online lectures"],
      make: function (v) { return "What are the experiences and views of " + v.who + (v.where ? " in " + v.where : "") + " on " + v.what + "?"; } }
  };
  var QB_FIELD = { who: ["Who are you studying?", "population", "nursing students"], where: ["Where?", "setting", "two city hospitals"], cmp: ["Compared with what? (optional)", "comparison", "no tutoring"] };
  var qbKind = "effect";
  function qbPaint() {
    var k = QB[qbKind], box = $("x88QbFields"); if (!box) return;
    box.innerHTML = k.f.map(function (f) {
      var d = k[f] || QB_FIELD[f];
      return '<label class="x88-qb-f"><span class="x88-qb-l">' + esc(d[0]) + ' <button type="button" class="x88-term" data-term="' + esc(d[1]) + '">' + esc(d[1]) + '</button></span>' +
        '<input class="x88-input" data-f="' + f + '" autocomplete="off" placeholder="For example: ' + esc(d[2]) + '"></label>';
    }).join("");
    document.querySelectorAll("#x88QbKinds [role=radio]").forEach(function (b) { b.setAttribute("aria-checked", b.dataset.k === qbKind ? "true" : "false"); });
    qbPreview();
  }
  function qbValues() { var v = {}; document.querySelectorAll("#x88QbFields [data-f]").forEach(function (i) { v[i.dataset.f] = i.value.trim().replace(/[?.]+$/, ""); }); return v; }
  function qbPreview() {
    var v = qbValues(), k = QB[qbKind], need = k.f.filter(function (f) { return f !== "cmp" && f !== "where" && !v[f]; });
    var p = $("x88QbOut"), b = $("x88QbUse");
    if (need.length) { p.textContent = "Fill in the boxes above and your question appears here."; b.disabled = true; return; }
    p.textContent = k.make(v); b.disabled = false;
  }
  function addResearchHelp() {
    var form = $("rsAsk"); if (!form || $("x88Qb")) return;
    var lab = form.querySelector('label[for="rsQ"]');
    var box = document.createElement("details");
    box.id = "x88Qb"; box.className = "x88-qb";
    box.innerHTML = '<summary><strong>New to research?</strong> Build your question step by step</summary>' +
      '<p class="x88-lead">A clear research question says who you are studying, where, and what you want to know. Pick the kind of question first.</p>' +
      '<div class="x88-seg x88-qb-kinds" id="x88QbKinds" role="radiogroup" aria-label="Kind of question">' +
      Object.keys(QB).map(function (k) { return '<button type="button" role="radio" data-k="' + k + '">' + esc(QB[k].label) + "</button>"; }).join("") + "</div>" +
      '<div id="x88QbFields"></div>' +
      '<p class="x88-qb-q" aria-live="polite"><span>Your research question</span><span id="x88QbOut"></span></p>' +
      '<div class="x88-row"><button type="button" class="btn btn-primary" id="x88QbUse" disabled>Use this question</button><button type="button" class="btn btn-secondary" id="x88QbWords">What do these words mean?</button></div>';
    form.insertBefore(box, lab || form.firstChild);
    box.addEventListener("click", function (e) {
      var k = e.target.closest("#x88QbKinds [role=radio]"); if (k) { qbKind = k.dataset.k; return qbPaint(); }
      var t = e.target.closest(".x88-term"); if (t) { e.preventDefault(); return openWords(t.dataset.term); }
      if (e.target.closest("#x88QbWords")) return openWords("");
      if (e.target.closest("#x88QbUse")) {
        var q = $("rsQ"); if (!q) return;
        q.value = $("x88QbOut").textContent.slice(0, 400);
        try { if (typeof rsQChanged === "function") rsQChanged(); } catch (er) {}
        box.open = false; q.focus(); toast("Your question is in. Check it, then start your research.");
      }
    });
    box.addEventListener("input", qbPreview);
    qbPaint();
  }

  /* ------------------------------------------------------------------ How strong is this evidence (under a research report) */
  function designOf(p) {
    var d = String(p.design || "") + " " + (p.kind === "review" ? "review" : "");
    if (/meta-?analys/i.test(d)) return "meta";
    if (/systematic|scoping|review/i.test(d)) return "review";
    if (/randomi[sz]ed|controlled trial|\bRCT\b|experiment|quasi/i.test(d)) return "trial";
    if (/cohort|longitudinal|case-control|prospective|retrospective/i.test(d)) return "cohort";
    if (/cross-sectional|survey|descriptive/i.test(d)) return "cross";
    if (/qualitative|interview|focus group|phenomenolog|ethnograph|thematic/i.test(d)) return "qual";
    if (/case (study|report|series)/i.test(d)) return "case";
    if (/mixed/i.test(d)) return "mixed";
    return "";
  }
  var DESIGN_WORD = { meta: "meta-analysis", review: "systematic review", trial: "randomised controlled trial", cohort: "cohort study", cross: "cross-sectional study", qual: "qualitative research", case: "case study", mixed: "mixed methods" };
  var DESIGN_SAY = { meta: "meta-analyses", review: "reviews of many studies", trial: "experiments or trials", cohort: "studies that followed people over time", cross: "surveys at one point in time", qual: "interview or qualitative studies", case: "case studies", mixed: "mixed-methods studies" };
  var DESIGN_ONE = { meta: "meta-analysis", review: "review of many studies", trial: "experiment or trial", cohort: "study that followed people over time", cross: "survey at one point in time", qual: "interview or qualitative study", case: "case study", mixed: "mixed-methods study" };
  function biggestSample(papers) {
    var max = 0;
    papers.forEach(function (p) { String(p.people || "").replace(/(\d[\d,]{0,8})/g, function (m) { var n = parseInt(m.replace(/,/g, ""), 10); if (n > max && n < 5e7 && !(n >= 1900 && n <= 2100)) max = n; }); });
    return max;
  }
  function term(t, label) { return '<button type="button" class="x88-term" data-term="' + esc(t) + '">' + esc(label || t) + "</button>"; }
  function evidenceHtml(res) {
    var all = (res.papers || []).filter(function (p) { return p && p.kind !== "mine"; });
    var used = all.filter(function (p) { return p.cited; });
    if (!used.length) used = all;
    if (!used.length) return "";
    var n = used.length, score = 0, rows = [];
    var kinds = {}; used.forEach(function (p) { var d = designOf(p); if (d) kinds[d] = (kinds[d] || 0) + 1; });
    var strongDesign = (kinds.meta || 0) + (kinds.review || 0), trials = kinds.trial || 0;
    if (strongDesign) score += 2; if (trials >= 2) score += 1; else if (trials === 1) score += 0.5;
    var kd = Object.keys(kinds).map(function (k) { return kinds[k] + " " + (kinds[k] === 1 ? DESIGN_ONE[k] : DESIGN_SAY[k]); });
    rows.push(["Research design", (kd.length ? "The report rests on " + kd.join(", ") + "." : "The papers don’t say clearly what kind of studies they are.") +
      (strongDesign ? " Reviews of many studies are the strongest kind of summary." : trials ? " Trials are the best single design for showing cause and effect." : " Without trials or reviews, the papers can show links, but not that one thing causes another."), "Research design"]);
    if (n >= 6) score += 1; else if (n <= 2) score -= 1;
    rows.push(["Number of studies", plural(n, "paper backs", "papers back") + " this report." + (n <= 2 ? " That is few: treat the answer as a first look." : n >= 6 ? " That is a good number to compare." : ""), "Sample"]);
    var ans = used.filter(function (p) { return p.answer; }), yes = ans.filter(function (p) { return p.answer === "yes" || p.answer === "partly"; }).length, no = ans.filter(function (p) { return p.answer === "no"; }).length;
    if (ans.length >= 2) {
      var share = Math.round(100 * Math.max(yes, no) / ans.length);
      if (share >= 75) score += 1; else if (share < 60) score -= 0.5;
      rows.push(["Consistency of findings", (yes >= no ? yes + " of " + ans.length + " papers point the same way (yes or partly)" : no + " of " + ans.length + " papers point the same way (no)") + "." + (share < 60 ? " The papers disagree, so the answer is less certain." : ""), "Consistency of findings"]);
    }
    var big = biggestSample(used);
    if (big) { if (big >= 300) score += 0.5; rows.push(["Sample size", "The largest study looked at about " + big.toLocaleString("en") + " people or cases." + (big < 50 ? " Small samples can miss real effects or find ones that aren’t there." : ""), "Sample size"]); }
    var yrs = used.map(function (p) { return +p.year; }).filter(function (y) { return y > 1900; }).sort();
    if (yrs.length) {
      var newest = yrs[yrs.length - 1], now = new Date().getFullYear();
      if (now - newest <= 5) score += 0.5;
      rows.push(["How recent", "From " + yrs[0] + (yrs[0] !== newest ? " to " + newest : "") + "." + (now - newest > 8 ? " There may be newer research than this." : ""), ""]);
    }
    var full = used.filter(function (p) { return p.read === "paper" || p.read === "part"; }).length;
    if (full * 2 >= n) score += 1;
    if (used.some(function (p) { return p.read; })) rows.push(["How the papers were read", full ? full + " of " + n + " were read in full, not only their " + term("abstract") + "." : "Only the papers’ abstracts could be read this time, so their methods weren’t checked.", ""]);
    var st = res.stats || {};
    if (st.checked) rows.push(["Checked against the papers", "Every sentence was checked against its papers’ own words" + (st.removed ? ", and " + plural(st.removed, "sentence that they didn’t back was", "sentences that they didn’t back were") + " taken out." : "."), ""]);
    var level = score >= 4 ? ["Strong", "x88-ev-strong", "Several good studies agree. You can rely on this answer more, but still read the main papers before you cite them."]
      : score >= 2 ? ["Moderate", "x88-ev-mid", "A useful answer with some limits. Mention those " + term("limitations") + " when you write about it."]
      : ["Limited", "x88-ev-low", "Treat this as a first look. Use it to find papers, and say in your work that the evidence is limited."];
    return '<section class="x88-ev" aria-labelledby="x88EvH"><h3 class="rs-h" id="x88EvH">How strong is this evidence?</h3>' +
      '<p class="x88-ev-level ' + level[1] + '"><strong>' + level[0] + "</strong> " + level[2] + "</p>" +
      '<dl class="x88-ev-rows">' + rows.map(function (r) { return "<div><dt>" + (r[2] ? term(r[2], r[0]) : esc(r[0])) + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") + "</dl>" +
      '<p class="x88-lead">Judging ' + term("validity") + " and " + term("reliability") + " is your call as the researcher. This is a guide made from what the papers say about themselves.</p></section>";
  }
  function wordsInReport(res) {
    var txt = ((res.sections || []).map(function (s) { return (s.s || []).map(function (x) { return x.t || ""; }).join(" "); }).join(" ") + " " + (res.limits || "")).toLowerCase();
    var hits = RW.list.filter(function (g) { var w = g[0].toLowerCase(); return w.length > 4 && new RegExp("\\b" + w.replace(/[^a-z ]/g, ".?") + "s?\\b").test(txt); }).slice(0, 10);
    if (!hits.length) return "";
    return '<section class="x88-inreport"><h3 class="rs-h">Research words in this report</h3><p class="x88-lead">Tap one to see what it means.</p><div class="x88-chips">' +
      hits.map(function (g) { return term(g[0]); }).join("") + "</div></section>";
  }
  function wrapResearch() {
    if (typeof window._rsRender !== "function" || window._rsRender.x88) return;
    var orig = window._rsRender;
    var w = function () {
      var out = orig.apply(this, arguments);
      try {
        var res = (typeof RS !== "undefined" && RS) ? RS.cur : null, box = $("rsReport");
        if (res && box && !box.querySelector(".x88-ev")) box.insertAdjacentHTML("beforeend", evidenceHtml(res) + wordsInReport(res));
      } catch (e) { /* the report stays as it was */ }
      return out;
    };
    w.x88 = true; window._rsRender = w;
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".x88-term");
    if (t && !t.closest("#x88Qb")) { e.preventDefault(); openWords(t.dataset.term); }
  });

  /* ------------------------------------------------------------------ Natural writing */
  var NWS = { res: null, after: "", busy: false, tab: "marks" };
  var DRAFT = "ah88_nw_draft";
  function nwScreen() {
    if ($("screen-natural")) return;
    var near = $("screen-proof"); if (!near) return;
    var s = document.createElement("section");
    s.className = "screen mini"; s.id = "screen-natural"; s.setAttribute("aria-label", "Natural writing"); s.dataset.mini = "natural";
    s.innerHTML = '<div class="mini-top"><button type="button" class="ai-round mini-x" aria-label="Close Natural writing" id="nwX">' + X + '</button><h1 class="mini-title">Natural writing</h1><span class="mini-gap" aria-hidden="true"></span></div>' +
      '<div class="mini-list x88-nw" id="nwPage">' +
      '<p class="x88-lead">Paste your writing. Academic-Home finds the stiff, stock patterns that make writing sound automated, explains each one, and helps you put it in plain, natural words that still sound like you.</p>' +
      '<label class="rs-label" for="nwIn">Your writing</label>' +
      '<textarea id="nwIn" class="rs-q x88-nw-in" rows="9" maxlength="14000" placeholder="Paste a paragraph, an essay or a chapter here."></textarea>' +
      '<p class="x88-count" id="nwCount" aria-live="polite"></p>' +
      '<button type="button" class="btn btn-primary btn-block" id="nwCheck">Check my writing</button>' +
      '<section id="nwOut" class="x88-nw-out" hidden aria-labelledby="nwVerdict">' +
      '<div class="x88-score"><h2 class="x88-verdict" id="nwVerdict" tabindex="-1"></h2><div class="x88-meter" aria-hidden="true"><i id="nwMeter"></i></div><p class="x88-lead" id="nwSum"></p></div>' +
      '<div class="rs-tabs" role="tablist" aria-label="Your check">' +
      '<button type="button" class="rs-tab" role="tab" id="nwTab-marks" aria-controls="nwMarks">Your text</button>' +
      '<button type="button" class="rs-tab" role="tab" id="nwTab-list" aria-controls="nwList">What to change</button>' +
      '<button type="button" class="rs-tab" role="tab" id="nwTab-diff" aria-controls="nwDiff">Before and after</button></div>' +
      '<div class="rs-panel x88-panel" id="nwMarks" role="tabpanel" aria-labelledby="nwTab-marks"></div>' +
      '<p class="x88-why" id="nwWhy" aria-live="polite" hidden></p>' +
      '<div class="rs-panel x88-panel" id="nwList" role="tabpanel" aria-labelledby="nwTab-list" hidden></div>' +
      '<div class="rs-panel x88-panel" id="nwDiff" role="tabpanel" aria-labelledby="nwTab-diff" hidden></div>' +
      '<div class="x88-acts">' +
      '<button type="button" class="btn btn-secondary" id="nwFix">Fix the simple ones</button>' +
      '<button type="button" class="btn btn-primary" id="nwRamz">Rewrite with Ramz</button>' +
      '<button type="button" class="btn btn-secondary" id="nwUse" hidden>Use the new version</button>' +
      '<button type="button" class="btn btn-secondary" id="nwCopy">Copy</button></div>' +
      '<p class="x88-lead" id="nwCost"></p></section>' +
      '<p class="x88-note">This is editing help, not a guarantee. No tool can promise what a checker will say about your work, and your school’s rules on writing tools still apply to you. Ramz keeps your facts, figures, names and citations as they are.</p>' +
      "</div>";
    near.parentNode.insertBefore(s, near.nextSibling);
    var inp = $("nwIn");
    inp.value = store(DRAFT) || "";
    inp.addEventListener("input", function () { store(DRAFT, inp.value); nwCount(); });
    $("nwX").addEventListener("click", function () { try { miniClose(); } catch (e) { switchTab("tools"); } });
    $("nwCheck").addEventListener("click", function () { nwRun(inp.value, true); });
    $("nwFix").addEventListener("click", nwFix);
    $("nwRamz").addEventListener("click", nwRamz);
    $("nwUse").addEventListener("click", function () { inp.value = NWS.after; store(DRAFT, inp.value); NWS.after = ""; nwRun(inp.value, true); toast("Your text is the new version now."); });
    $("nwCopy").addEventListener("click", function () {
      var t = NWS.after || inp.value;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(NWS.after ? "The new version is copied" : "Your text is copied"); }, function () { toast("Couldn’t copy. Select the text and copy it yourself."); });
    });
    s.querySelector(".rs-tabs").addEventListener("click", function (e) { var b = e.target.closest(".rs-tab"); if (b) nwTab(b.id.replace("nwTab-", "")); });
    $("nwMarks").addEventListener("click", nwWhy);
    $("nwMarks").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { if (e.target.closest("mark")) { e.preventDefault(); nwWhy(e); } } });
    nwCount();
  }
  function nwCount() {
    var n = NW.wordCount($("nwIn").value);
    $("nwCount").textContent = n ? plural(n, "word", "words") + (n > 2400 ? ". Ramz rewrites up to 2,400 words at a time." : "") : "";
  }
  function nwTab(t) {
    NWS.tab = t;
    ["marks", "list", "diff"].forEach(function (k) {
      var b = $("nwTab-" + k), p = $({ marks: "nwMarks", list: "nwList", diff: "nwDiff" }[k]), on = k === t;
      b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; p.hidden = !on;
    });
    $("nwWhy").hidden = true;
  }
  function verdict(sc, n) {
    if (!n) return ["Reads naturally", "Nothing stood out. Read it aloud once more: if it sounds like you, it’s ready."];
    if (sc < 25) return ["Mostly natural", "A few things are worth a look."];
    if (sc < 55) return ["Stiff in places", "Some patterns make parts of it sound stock. They’re marked below."];
    return ["Reads very stock", "Many patterns make it sound automated. Fix the simple ones, then rewrite the rest."];
  }
  function nwRun(text, focus) {
    text = String(text || "");
    if (!text.trim()) { toast("Paste some writing first."); $("nwIn").focus(); return; }
    var r = NW.check(text); NWS.res = r; NWS.src = text;
    var v = verdict(r.score, r.hits.length);
    $("nwOut").hidden = false;
    $("nwVerdict").textContent = v[0];
    $("nwMeter").style.width = Math.max(3, r.score) + "%";
    $("nwMeter").className = r.score < 25 ? "ok" : r.score < 55 ? "mid" : "high";
    $("nwSum").textContent = plural(r.hits.length, "thing", "things") + " to look at in " + plural(r.words, "word", "words") + ". " + v[1];
    // your text, marked
    var h = "", at = 0;
    r.hits.forEach(function (x, i) {
      if (x.whole || x.at < at) return;
      h += esc(text.slice(at, x.at)) + '<mark class="x88-m x88-k-' + x.k + '" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(NW.KINDS[x.k].name + ": " + x.text) + '">' + esc(text.substr(x.at, x.len)) + "</mark>";
      at = x.at + x.len;
    });
    h += esc(text.slice(at));
    $("nwMarks").innerHTML = '<p class="x88-lead">Tap a marked part to see why it was marked.</p><div class="x88-text">' + h.replace(/\n/g, "<br>") + "</div>";
    // what to change, kind by kind, most found first
    var ks = Object.keys(r.kinds).sort(function (a, b) { return r.kinds[b] - r.kinds[a]; });
    $("nwList").innerHTML = ks.length ? ks.map(function (k) {
      var K = NW.KINDS[k], eg = r.hits.filter(function (x) { return x.k === k && !x.whole; }).slice(0, 3).map(function (x) { return "<li>“" + esc(x.text.length > 90 ? x.text.slice(0, 88) + "…" : x.text) + "”</li>"; }).join("");
      var info = r.hits.filter(function (x) { return x.k === k && x.info; })[0];
      return '<div class="x88-kind"><h3><span class="x88-dot x88-k-' + k + '" aria-hidden="true"></span>' + esc(K.name) + ' <small>' + r.kinds[k] + "</small></h3><p>" + esc(K.why) + (info ? " (" + esc(info.info) + ")" : "") + '</p><p class="x88-fix"><strong>Instead:</strong> ' + esc(K.fix) + "</p>" + (eg ? "<ul>" + eg + "</ul>" : "") + "</div>";
    }).join("") : '<p class="x88-lead">Nothing to change.</p>';
    if (!NWS.after) $("nwDiff").innerHTML = '<p class="x88-lead">Fix the simple ones or rewrite with Ramz, and the changes show here, word by word.</p>';
    $("nwUse").hidden = !NWS.after;
    var words = Math.min(r.words, 2400);
    $("nwCost").textContent = "Fixing the simple ones is free and happens on your phone. Ramz rewrites the rest for " + plural(Math.max(1, Math.ceil(words / 300)), "point", "points") + " (1 point for each 300 words).";
    nwTab(NWS.after ? "diff" : "marks");
    if (focus) { try { $("nwVerdict").focus({ preventScroll: false }); } catch (e) {} }
  }
  function nwWhy(e) {
    var m = e.target.closest("mark"); if (!m || !NWS.res) return;
    var x = NWS.res.hits[+m.dataset.i]; if (!x) return;
    var K = NW.KINDS[x.k], w = $("nwWhy");
    w.innerHTML = "<strong>" + esc(K.name) + ".</strong> " + esc(K.why) + " <em>" + esc(K.fix) + "</em>";
    w.hidden = false;
  }
  function showAfter(after, note) {
    NWS.after = after;
    var d = NW.diff(NWS.src, after), changed = d.some(function (p) { return p.t !== "same"; });
    $("nwDiff").innerHTML = (note ? '<p class="x88-lead">' + esc(note) + "</p>" : "") + (changed
      ? '<p class="x88-legend"><del>taken out</del> <ins>put in</ins></p><div class="x88-text">' + d.map(function (p) { var s = esc(p.s).replace(/\n/g, "<br>"); return p.t === "same" ? s : p.t === "del" ? "<del>" + s + "</del>" : "<ins>" + s + "</ins>"; }).join("") + "</div>"
      : '<p class="x88-lead">Nothing needed changing.</p>');
    var before = NWS.res ? NWS.res.score : 0, now = NW.check(after);
    $("nwUse").hidden = !changed;
    nwTab("diff");
    if (changed) toast(now.hits.length < (NWS.res ? NWS.res.hits.length : 0) ? plural((NWS.res.hits.length - now.hits.length), "thing", "things") + " fewer to look at now" : "Your new version is ready");
    return before;
  }
  function nwFix() {
    if (!NWS.res) return;
    var f = NW.fixSimple(NWS.src);
    showAfter(f.text, f.changed ? plural(f.changed, "change", "changes") + " made that keep your meaning. Read them, then use the new version." : "There were no simple fixes. Ramz can rewrite the rest.");
  }
  function nwRamz() {
    if (!NWS.res || NWS.busy) return;
    if (!(typeof authToken !== "undefined" && authToken)) { toast("Sign in to use Ramz."); return; }
    var text = NWS.after || NWS.src;
    if (NW.wordCount(text) > 2400) { toast("Ramz rewrites up to 2,400 words at a time. Check a part of it."); return; }
    var ask = NW.askFor(NW.check(text));
    var b = $("nwRamz"); NWS.busy = true; b.disabled = true; b.textContent = "Ramz is rewriting…";
    function call(action, extra) {
      return authFetch("/api/word/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: action, text: text, ask: extra }) }, 120000)
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); });
    }
    call("natural", ask).then(function (r) {
      // a server from before 8.8 doesn't know "natural" yet: the same rewrite, as a careful improvement with the same instructions
      if (!r.ok && /can.t do that here/i.test(r.j.error || "")) {
        return call("improve", "Make it read naturally, like a careful person wrote it, not a template. " + ask + " Keep every fact, figure, name, citation and quotation exactly, and the paragraph breaks. Never add facts or sources.");
      }
      return r;
    }).then(function (r) {
      if (!r.ok || !r.j.text) { toast(r.j.error || "Ramz couldn’t rewrite this just now. Please try again."); return; }
      showAfter(r.j.text, "Ramz’s version. Read it through: it should still say exactly what you meant.");
    }).catch(function () { toast("The connection dropped. Check your internet and try again."); })
      .then(function () { NWS.busy = false; b.disabled = false; b.textContent = "Rewrite with Ramz"; });
  }
  window.openNaturalWriting = function () { nwScreen(); try { switchTab("natural"); } catch (e) {} };

  /* ------------------------------------------------------------------ Where people find these */
  function addRows() {
    var after = document.querySelector("#screen-tools .tool-slidesapp");
    if (after && !document.querySelector(".tool-natural")) {
      after.insertAdjacentHTML("afterend", '<button type="button" class="home-row tool-natural" id="x88NwRow">' + icon("clearer") + '<span class="hr-txt"><strong>Natural writing</strong><small>Make your writing sound like you</small></span>' + GO + "</button>");
      $("x88NwRow").addEventListener("click", window.openNaturalWriting);
    }
    var sample = document.querySelector("#screen-tools .tool-sample");
    if (sample && !document.querySelector(".tool-words")) {
      sample.insertAdjacentHTML("afterend", '<button type="button" class="home-row tool-words" id="x88RwRow">' + icon("terms") + '<span class="hr-txt"><strong>Research words</strong><small>What validity, sampling and the rest mean</small></span>' + GO + "</button>");
      $("x88RwRow").addEventListener("click", function () { openWords(""); });
    }
    var mem = document.querySelector('.profile-menu-item[onclick*="openMemory"]');
    if (mem && !$("x88LookItem")) {
      mem.insertAdjacentHTML("beforebegin", '<button class="profile-menu-item" id="x88LookItem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.5-.8 1.5-1.5 0-1.2-1-1.4-1-2.5 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.1-4-7.5-9-7.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>Look and feel</button>');
      $("x88LookItem").addEventListener("click", openLook);
    }
  }

  function start() {
    lookApply(lookGet());
    try { if (typeof MINI !== "undefined") MINI.natural = "Natural writing"; if (typeof BAR_OF !== "undefined") BAR_OF.natural = "tools"; } catch (e) {}
    nwScreen(); addRows(); addResearchHelp(); wrapResearch();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
