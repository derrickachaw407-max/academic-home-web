/* Academic-Home 9.4: languages (p-x95). The app's words in Spanish, French, Portuguese, Arabic, Chinese and Hindi.
   Each language is only a list of words (WORDS below, made from words.tsv): a new language needs nothing else.
   It follows the phone's language at first, and Look and feel has a clear choice that anyone can change.
   Only the app's own words change. What people write, their files, Ramz's answers and the handout are never touched. */
(function () {
  "use strict";
  var D = document, WORDS = window.AH95W || {};   // 11.5: only the chosen language's words are loaded (see the loader in index.html)
  var LANGS = [["en", "English"], ["es", "Español"], ["fr", "Français"], ["pt", "Português"], ["ar", "العربية"], ["zh", "中文（简体）"], ["hi", "हिन्दी"]];
  var RTL = { ar: 1 }, KEY = "ah95_lang";
  /* 10.0: every screen is in all six languages, so the choice is offered. */
  var OFFER = true;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function has(c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === c) return true; return false; }
  function pick() {
    if (!OFFER) return "en";
    var s = ls(KEY); if (s && (s === "en" || has(s))) return s;
    var l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
    for (var i = 0; i < l.length; i++) { var c = String(l[i] || "").toLowerCase().split("-")[0]; if (c === "en") return "en"; if (has(c)) return c; }
    return "en";
  }
  var LANG = pick(), MAP = WORDS[LANG] || null;
  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }
  /* the same sentence as the app wrote it before 10.0's word changes ("computer", "e-mail") */
  function alt(k) { return k.replace(/\bthis computer\b/g, "this device").replace(/\bcomputer’s\b/g, "device’s").replace(/\be-mail\b/g, "email").replace(/\bE-mail\b/g, "Email").replace(/\s+—\s+no waiting for a new one\./, ", with no wait for a new one."); }
  /* sentences the app builds around a name or a number */
  var PAT = {
    open: { es: "Abrir {0}", fr: "Ouvrir {0}", pt: "Abrir {0}", ar: "فتح {0}", zh: "打开{0}", hi: "{0} खोलें" },
    tools: { es: "{0} herramientas", fr: "{0} outils", pt: "{0} ferramentas", ar: "{0} أدوات", zh: "{0} 个工具", hi: "{0} टूल" },
    tool: { es: "1 herramienta", fr: "1 outil", pt: "1 ferramenta", ar: "أداة واحدة", zh: "1 个工具", hi: "1 टूल" },
    close: { es: "Cerrar {0}", fr: "Fermer {0}", pt: "Fechar {0}", ar: "إغلاق {0}", zh: "关闭{0}", hi: "{0} बंद करें" },
    show: { es: "Mostrar {0} en el inicio", fr: "Afficher {0} sur l’accueil", pt: "Mostrar {0} no início", ar: "إظهار {0} في الرئيسية", zh: "在首页显示{0}", hi: "होम पर {0} दिखाएँ" },
    drag: { es: "Mover {0}: arrastra o usa las flechas arriba y abajo", fr: "Déplacer {0} : faites glisser ou utilisez les flèches haut et bas", pt: "Mover {0}: arraste ou use as setas para cima e para baixo", ar: "نقل {0}: اسحب أو استخدم مفتاحي السهم لأعلى ولأسفل", zh: "移动{0}：拖动，或按上下方向键", hi: "{0} खिसकाएँ: खींचें, या ऊपर-नीचे तीर कुंजी दबाएँ" },
    up: { es: "Subir {0}", fr: "Monter {0}", pt: "Subir {0}", ar: "نقل {0} لأعلى", zh: "上移{0}", hi: "{0} ऊपर करें" },
    down: { es: "Bajar {0}", fr: "Descendre {0}", pt: "Descer {0}", ar: "نقل {0} لأسفل", zh: "下移{0}", hi: "{0} नीचे करें" },
    film: { es: "Película: {0}", fr: "Film : {0}", pt: "Filme: {0}", ar: "فيلم: {0}", zh: "影片：{0}", hi: "फ़िल्म: {0}" }
  };
  function fill(f, a) { return f.replace("{0}", a); }
  // [pattern, templates, which captures are words to translate]
  var NUM = [
    [/^(\d+) words\. At least 250 words give an overall result\.$/, { es: "{1} palabras. Con al menos 250 palabras hay un resultado general.", fr: "{1} mots. Il faut au moins 250 mots pour un résultat global.", pt: "{1} palavras. Com pelo menos 250 palavras há um resultado geral.", ar: "{1} كلمة. تلزم 250 كلمة على الأقل لنتيجة عامة.", zh: "{1} 个词。至少 250 个词才能得出总体结果。", hi: "{1} शब्द। समग्र नतीजे के लिए कम से कम 250 शब्द चाहिए।" }],
    [/^(\d+) words? checked\.$/, { es: "{1} palabras revisadas.", fr: "{1} mots vérifiés.", pt: "{1} palavras verificadas.", ar: "تم فحص {1} كلمة.", zh: "已检查 {1} 个词。", hi: "{1} शब्द जाँचे गए।" }],
    [/^Signs of AI writing: (\d+) out of 100, from (\d+) words\.$/, { es: "Señales de escritura con IA: {1} de 100, en {2} palabras.", fr: "Signes d’écriture par IA : {1} sur 100, sur {2} mots.", pt: "Sinais de escrita por IA: {1} de 100, em {2} palavras.", ar: "علامات الكتابة بالذكاء الاصطناعي: {1} من 100، في {2} كلمة.", zh: "AI 写作迹象：{1}/100，共 {2} 个词。", hi: "AI लेखन के संकेत: 100 में से {1}, {2} शब्दों में।" }],
    [/^(\d+) min$/, { es: "{1} min", fr: "{1} min", pt: "{1} min", ar: "{1} دقيقة", zh: "{1} 分钟", hi: "{1} मिनट" }],
    [/^Start focusing · (\d+) min$/, { es: "Empezar a concentrarme · {1} min", fr: "Commencer · {1} min", pt: "Começar a focar · {1} min", ar: "ابدأ التركيز · {1} دقيقة", zh: "开始专注 · {1} 分钟", hi: "ध्यान शुरू करें · {1} मिनट" }],
    [/^1 hour$/, { es: "1 hora", fr: "1 heure", pt: "1 hora", ar: "ساعة واحدة", zh: "1 小时", hi: "1 घंटा" }],
    [/^(\d+) hours$/, { es: "{1} horas", fr: "{1} heures", pt: "{1} horas", ar: "{1} ساعات", zh: "{1} 小时", hi: "{1} घंटे" }],
    [/^(.+) · (\d+) seconds$/, { es: "{1} · {2} segundos", fr: "{1} · {2} secondes", pt: "{1} · {2} segundos", ar: "{1} · {2} ثانية", zh: "{1} · {2} 秒", hi: "{1} · {2} सेकंड" }, [1]],
    [/^(\d+) of (\d+)$/, { es: "{1} de {2}", fr: "{1} sur {2}", pt: "{1} de {2}", ar: "{1} من {2}", zh: "{1}/{2}", hi: "{2} में से {1}" }],
    [/^until ([A-Z][a-z]+ \d{1,2}), (\d{4})$/, { es: "hasta el {1} de {2}", fr: "jusqu’au {1} {2}", pt: "até {1} de {2}", ar: "حتى {1} {2}", zh: "至 {2} 年 {1}", hi: "{1} {2} तक" }, [1]],
    [/^until (.+)$/, { es: "hasta el {1}", fr: "jusqu’au {1}", pt: "até {1}", ar: "حتى {1}", zh: "至 {1}", hi: "{1} तक" }, [1]],
    [/^for (\d+) days$/, { es: "por {1} días", fr: "pour {1} jours", pt: "por {1} dias", ar: "لمدة {1} يومًا", zh: "{1} 天", hi: "{1} दिनों के लिए" }],
    [/^About (GH₵[\d.,]+) a day$/, { es: "Unos {1} al día", fr: "Environ {1} par jour", pt: "Cerca de {1} por dia", ar: "نحو {1} في اليوم", zh: "每天约 {1}", hi: "लगभग {1} प्रतिदिन" }],
    [/^Add (\d+) days for (GH₵[\d.,]+)$/, { es: "Añadir {1} días por {2}", fr: "Ajouter {1} jours pour {2}", pt: "Adicionar {1} dias por {2}", ar: "أضف {1} يومًا مقابل {2}", zh: "以 {2} 增加 {1} 天", hi: "{2} में {1} दिन जोड़ें" }],
    [/^(\d+) PDFs · ([\d.,]+ [KMG]?B)$/, { es: "{1} PDF · {2}", fr: "{1} PDF · {2}", pt: "{1} PDFs · {2}", ar: "{1} ملف PDF · {2}", zh: "{1} 个 PDF · {2}", hi: "{1} PDF · {2}" }],
    [/^Saved so that it opens without internet · ([\d.,]+ [KMG]?B)$/, { es: "Guardado para abrirse sin internet · {1}", fr: "Enregistré pour s’ouvrir sans internet · {1}", pt: "Salvo para abrir sem internet · {1}", ar: "محفوظ ليفتح دون إنترنت · {1}", zh: "已保存，可离线打开 · {1}", hi: "बिना इंटरनेट खुलने के लिए सहेजा गया · {1}" }],
    [/^Exam dates, choices, what you were in the middle of · ([\d.,]+ [KMG]?B)$/, { es: "Fechas de examen, opciones, lo que estabas haciendo · {1}", fr: "Dates d’examen, choix, ce que vous étiez en train de faire · {1}", pt: "Datas de provas, escolhas, o que você estava fazendo · {1}", ar: "مواعيد الامتحانات والاختيارات وما كنت تعمل عليه · {1}", zh: "考试日期、选项、你正在做的事 · {1}", hi: "परीक्षा तिथियाँ, विकल्प, आप जो कर रहे थे · {1}" }],
    [/^(\d+) notes: read, change or delete them$/, { es: "{1} notas: léelas, cámbialas o bórralas", fr: "{1} notes : lisez-les, modifiez-les ou supprimez-les", pt: "{1} notas: leia, altere ou apague", ar: "{1} ملاحظات: اقرأها أو غيّرها أو احذفها", zh: "{1} 条笔记：查看、修改或删除", hi: "{1} नोट्स: पढ़ें, बदलें या हटाएँ" }],
    [/^(\d+) answers$/, { es: "{1} respuestas", fr: "{1} réponses", pt: "{1} respostas", ar: "{1} إجابة", zh: "{1} 份回答", hi: "{1} जवाब" }],
    [/^Summary · (.+)$/, { es: "Resumen · {1}", fr: "Résumé · {1}", pt: "Resumo · {1}", ar: "ملخص · {1}", zh: "摘要 · {1}", hi: "सारांश · {1}" }, [1]],
    [/^\. (\d+) of them can go on research\.$/, { es: ". {1} de ellos pueden usarse en investigación.", fr: ". {1} d’entre eux peuvent servir à la recherche.", pt: ". {1} deles podem ir para pesquisa.", ar: ". يمكن استخدام {1} منها في البحث.", zh: "。其中 {1} 点可用于研究。", hi: "। इनमें से {1} शोध पर लग सकते हैं।" }],
    [/^(\d+) ones? · ([\d.,]+ [KMG]?B)$/, { es: "{1} · {2}", fr: "{1} · {2}", pt: "{1} · {2}", ar: "{1} · {2}", zh: "{1} · {2}", hi: "{1} · {2}" }],
    [/^(\d+) questions$/, { es: "{1} preguntas", fr: "{1} questions", pt: "{1} perguntas", ar: "{1} أسئلة", zh: "{1} 道题", hi: "{1} प्रश्न" }],
    [/^(.+) · (\d+) questions$/, { es: "{1} · {2} preguntas", fr: "{1} · {2} questions", pt: "{1} · {2} perguntas", ar: "{1} · {2} أسئلة", zh: "{1} · {2} 道题", hi: "{1} · {2} प्रश्न" }, [1]],
    [/^Page (\d+) of (\d+)$/, { es: "Página {1} de {2}", fr: "Page {1} sur {2}", pt: "Página {1} de {2}", ar: "الصفحة {1} من {2}", zh: "第 {1} 页，共 {2} 页", hi: "पेज {1} / {2}" }],
    [/^(\d+) words?$/, { es: "{1} palabras", fr: "{1} mots", pt: "{1} palavras", ar: "{1} كلمة", zh: "{1} 字", hi: "{1} शब्द" }],
    [/^(\d+) of (\d+) notes$/, { es: "{1} de {2} notas", fr: "{1} notes sur {2}", pt: "{1} de {2} notas", ar: "{1} من {2} ملاحظة", zh: "{1}/{2} 条笔记", hi: "{2} में से {1} नोट" }],
    [/^About (\d+) MB this month$/, { es: "Unos {1} MB este mes", fr: "Environ {1} Mo ce mois-ci", pt: "Cerca de {1} MB este mês", ar: "نحو {1} ميغابايت هذا الشهر", zh: "本月约 {1} MB", hi: "इस महीने लगभग {1} MB" }],
    [/^Question (\d+) of (\d+)$/, { es: "Pregunta {1} de {2}", fr: "Question {1} sur {2}", pt: "Pergunta {1} de {2}", ar: "السؤال {1} من {2}", zh: "第 {1} 题，共 {2} 题", hi: "प्रश्न {1} / {2}" }],
    [/^(\d+) sources$/, { es: "{1} fuentes", fr: "{1} sources", pt: "{1} fontes", ar: "{1} مصادر", zh: "{1} 个来源", hi: "{1} स्रोत" }],
    [/^1 source$/, { es: "1 fuente", fr: "1 source", pt: "1 fonte", ar: "مصدر واحد", zh: "1 个来源", hi: "1 स्रोत" }],
    [/^Part (\d+) of (\d+)$/, { es: "Parte {1} de {2}", fr: "Partie {1} sur {2}", pt: "Parte {1} de {2}", ar: "الجزء {1} من {2}", zh: "第 {1} 部分，共 {2} 部分", hi: "भाग {1} / {2}" }],
    [/^Show all (\d+) parts$/, { es: "Ver las {1} partes", fr: "Voir les {1} parties", pt: "Ver as {1} partes", ar: "عرض كل الأجزاء ({1})", zh: "显示全部 {1} 部分", hi: "सभी {1} भाग देखें" }],
    [/^(\d+) parts$/, { es: "{1} partes", fr: "{1} parties", pt: "{1} partes", ar: "{1} أجزاء", zh: "{1} 部分", hi: "{1} भाग" }],
    [/^(\d+) Parts and (\d+) appendices$/, { es: "{1} partes y {2} apéndices", fr: "{1} parties et {2} annexes", pt: "{1} partes e {2} apêndices", ar: "{1} جزءًا و{2} ملاحق", zh: "{1} 部分和 {2} 个附录", hi: "{1} भाग और {2} परिशिष्ट" }],
    [/^Appendix ([A-Z])$/, { es: "Apéndice {1}", fr: "Annexe {1}", pt: "Apêndice {1}", ar: "الملحق {1}", zh: "附录 {1}", hi: "परिशिष्ट {1}" }],
    [/^(\d+) matches in (\d+) parts$/, { es: "{1} resultados en {2} partes", fr: "{1} résultats dans {2} parties", pt: "{1} resultados em {2} partes", ar: "{1} نتيجة في {2} أجزاء", zh: "{2} 个部分中有 {1} 处", hi: "{2} भागों में {1} मिलान" }],
    [/^(\d+) matches in 1 part$/, { es: "{1} resultados en 1 parte", fr: "{1} résultats dans 1 partie", pt: "{1} resultados em 1 parte", ar: "{1} نتيجة في جزء واحد", zh: "1 个部分中有 {1} 处", hi: "1 भाग में {1} मिलान" }],
    [/^(\d+) matches$/, { es: "{1} resultados", fr: "{1} résultats", pt: "{1} resultados", ar: "{1} نتيجة", zh: "{1} 处", hi: "{1} मिलान" }],
    [/^1 match$/, { es: "1 resultado", fr: "1 résultat", pt: "1 resultado", ar: "نتيجة واحدة", zh: "1 处", hi: "1 मिलान" }],
    [/^(\d+) extra points$/, { es: "{1} puntos extra", fr: "{1} points en plus", pt: "{1} pontos extra", ar: "{1} نقطة إضافية", zh: "额外 {1} 点", hi: "{1} अतिरिक्त पॉइंट" }],
    [/^Uses (\d+) points?\.$/, { es: "Usa {1} puntos.", fr: "Utilise {1} points.", pt: "Usa {1} pontos.", ar: "يستخدم {1} نقاط.", zh: "消耗 {1} 点。", hi: "{1} पॉइंट लगते हैं।" }],
    [/^(\d+) of (\d+) steps done · (.+)$/, { es: "{1} de {2} pasos hechos · {3}", fr: "{1} étapes sur {2} faites · {3}", pt: "{1} de {2} passos feitos · {3}", ar: "تم {1} من {2} خطوة · {3}", zh: "已完成 {1}/{2} 步 · {3}", hi: "{2} में से {1} चरण पूरे · {3}" }, [3]]
  ];
  var DONE = null, DONEL = null;
  function isDone(x) { if (!MAP) return false; if (DONEL !== LANG || !DONE) { DONE = {}; DONEL = LANG; for (var q in MAP) DONE[MAP[q]] = 1; } return !!DONE[x]; }
  function t(s) {
    if (!MAP) return s; var k = norm(s); if (MAP[k]) return MAP[k];
    var m;
    if ((m = /^Open (.+)$/.exec(k)) && MAP[m[1]] && PAT.open[LANG]) return fill(PAT.open[LANG], MAP[m[1]]);
    if ((m = /^(\d+) tools$/.exec(k)) && PAT.tools[LANG]) return fill(PAT.tools[LANG], m[1]);
    if ((m = /^Close (.+)$/.exec(k)) && MAP[m[1]] && PAT.close[LANG]) return fill(PAT.close[LANG], MAP[m[1]]);
    if ((m = /^Show (.+) on Home$/.exec(k)) && MAP[m[1]] && PAT.show[LANG]) return fill(PAT.show[LANG], MAP[m[1]]);
    if ((m = /^Move (.+): drag, or press the up and down arrow keys$/.exec(k)) && MAP[m[1]] && PAT.drag[LANG]) return fill(PAT.drag[LANG], MAP[m[1]]);
    if ((m = /^Move (.+) (up|down)$/.exec(k)) && MAP[m[1]] && PAT[m[2]][LANG]) return fill(PAT[m[2]][LANG], MAP[m[1]]);
    if ((m = /^Film: (.+)$/.exec(k)) && MAP[m[1]] && PAT.film[LANG]) return fill(PAT.film[LANG], MAP[m[1]]);
    for (var i = 0; i < NUM.length; i++) { var r = NUM[i]; m = r[0].exec(k); if (!m || !r[1][LANG]) continue;
      var out = r[1][LANG], ok = true;
      for (var j = 1; j < m.length; j++) { var part = m[j]; if (r[2] && r[2].indexOf(j) >= 0) { part = MAP[m[j]] || (isDone(m[j]) ? m[j] : null) || dateLong(m[j]) || null; if (!part) { ok = false; break; } } out = out.split("{" + j + "}").join(part); }
      if (ok) return out; }
    if (k === "1 tool" && PAT.tool[LANG]) return PAT.tool[LANG];
    return s;
  }

  // what is never translated: anything people wrote or read as content
  var KEEP = "script,style,textarea,input,select,code,pre,[contenteditable],[translate=no],.x90-read,.x93-book,.notranslate," +
    "#aiMessages,.ai-msg,.ai-msgs,.msg,.message,.chat-msg,.rz-msg,.bubble,.file-name,.doc-body,.editor,.ProseMirror,.ql-editor," +
    /* what people asked and what Ramz wrote, the names of papers and their references, are never touched; only the buttons around them change */
    ".chat-bubble-user,.chat-bubble-assistant>:not(.x96-src):not(.chat-action-bar):not(.x93-amore):not(.x93-grow),.x96-src .x96-tab,.x92-cite,.x92-src-title,.x92-src-meta,.x92-src-ref," +
    "#quizTitle,#quizQuestionList,#summarizeBulletList,#d57Questions,#d57Prep,#notesBody,#docPreviewBody,#citeChatMessages," +
    ".qp-question,.qp-option,.qp-answer,.qp-explain,.qp-case,.st-question,.st-answer,.st-card .st-body,.st-back";
  var orig = typeof WeakMap === "function" ? new WeakMap() : null, mine = typeof WeakMap === "function" ? new WeakMap() : null;
  // dates the app writes in English ("Tuesday 22 December", "Tue 22 Dec") in the chosen language
  var MON = ["january","february","march","april","may","june","july","august","september","october","november","december"];
  var DAYS = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
  function dateIn(s) {
    var m = s.match(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)[a-z]*,? (\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?( \d{4})?$/);
    if (!m) return null;
    var mon = MON.findIndex(function (x) { return x.slice(0, 3) === m[3].toLowerCase(); }), y = m[4] ? +m[4] : new Date().getFullYear();
    var d = new Date(y, mon, +m[2]); if (!m[4]) { // the right year for that weekday, near today
      var wd = DAYS.findIndex(function (x) { return x.slice(0, 3) === m[1].toLowerCase(); });
      for (var k = -1; k <= 1; k++) { var dd = new Date(y + k, mon, +m[2]); if (dd.getDay() === wd) { d = dd; break; } }
    }
    var long = s.length > 14;
    try { return new Intl.DateTimeFormat(LANG, long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" }).format(d); } catch (e) { return null; }
  }
  function dateLong(s) { // "January 11" or "11 January"
    var m = s.match(/^([A-Z][a-z]+) (\d{1,2})$/) || s.match(/^(\d{1,2}) ([A-Z][a-z]+)$/); if (!m) return null;
    var mn = isNaN(+m[1]) ? m[1] : m[2], dy = isNaN(+m[1]) ? +m[2] : +m[1], mi = MON.indexOf(mn.toLowerCase()); if (mi < 0) return null;
    try { return new Intl.DateTimeFormat(LANG, { day: "numeric", month: "long" }).format(new Date(2026, mi, dy)); } catch (e) { return null; } }
  // 11.5: lines built from parts ("Changes kept · 3 words", "APA 7. The last 5 years. Every kind of source.")
  function piece(p) {
    if (!MAP || !p) return null; if (MAP[p]) return MAP[p];
    var tt = t(p); if (tt !== p) return tt;
    var m = p.match(/^(.*?)(\d[\d,.]*)(.*)$/); if (m && MAP[m[1] + "{n}" + m[3]]) return MAP[m[1] + "{n}" + m[3]].replace("{n}", m[2]);
    m = p.match(/^As (.+) asks$/); if (m && MAP["As {s} asks"]) return MAP["As {s} asks"].replace("{s}", m[1]);
    return numbered(p);
  }
  function compose(k) {
    if (!MAP || k.length > 400) return null;
    var parts = k.split(/(\.\s+|:\s+|,\s+|\s+·\s+|;\s+)/); if (parts.length < 3) return null;
    var any = false;
    for (var i = 0; i < parts.length; i += 2) {
      var p = parts[i]; if (!p) continue; var pe = p.replace(/\.$/, ""), dot = pe !== p ? "." : "";
      var r = piece(pe);
      if (r) { parts[i] = r + dot; any = true; continue; }
      if (/^\d[\d:.,]*\s?(AM|PM)?$/.test(pe)) continue;
      if (pe.split(" ").length <= 4 && pe.split(" ").every(function (w) { return /^[A-Z0-9]/.test(w); })) continue;
      return null;
    }
    return any ? parts.join("") : null;
  }
  /* 11.6: a sentence with numbers in it ("4 parts, 40 points in all") is found under its words with {0}, {1} in place of
     the numbers, and the numbers are put back into the translation */
  function numbered(k) {
    if (!MAP || !/\d/.test(k)) return null;
    var nums = [], key = k.replace(/\d[\d,.]*\d|\d/g, function (x) { nums.push(x); return "{" + (nums.length - 1) + "}"; });
    var t = MAP[key]; if (!t) return null;
    return t.replace(/\{(\d+)\}/g, function (m, i) { return nums[+i] != null ? nums[+i] : m; });
  }
  function one(n) {
    var cur = n.nodeValue, was = orig && orig.get(n);
    if (was !== undefined && mine.get(n) === cur) return; // already ours
    var en = cur; if (orig) orig.set(n, en);
    if (!MAP) return;
    var k = norm(en); if (!k || !/[A-Za-z]/.test(k)) return;
    var tr = MAP[k] || MAP[alt(k)] || dateIn(k); if (!tr) { var tt = t(k); if (tt !== k) tr = tt; }
    if (!tr) { var m = k.match(/^(\d[\d,.]*) (points left)$/); if (m && MAP[m[2]]) tr = m[1] + " " + MAP[m[2]]; }
    if (!tr) { var s2 = k.match(/^Step (\d+) of (\d+)$/); if (s2 && MAP["Step {n} of {t}"]) tr = MAP["Step {n} of {t}"].replace("{n}", s2[1]).replace("{t}", s2[2]); }
    if (!tr) { var o2 = k.match(/^of ([\d,.]+)$/); if (o2 && MAP["of {t}"]) tr = MAP["of {t}"].replace("{t}", o2[1]); }
    if (!tr) { var u2 = k.match(/^Uses ([\d,.]+) points\. You have ([\d,.]+) points, ([\d,.]+) of them for research; ([\d,.]+) can be used today\.$/); if (u2 && MAP["Uses {a} points. You have {b} points, {c} of them for research; {d} can be used today."]) tr = MAP["Uses {a} points. You have {b} points, {c} of them for research; {d} can be used today."].replace("{a}", u2[1]).replace("{b}", u2[2]).replace("{c}", u2[3]).replace("{d}", u2[4]); }
    if (!tr) { var p2 = k.match(/^Your pass runs until (.+)\.$/); if (p2 && MAP["Your pass runs until {d}."]) tr = MAP["Your pass runs until {d}."].replace("{d}", dateLong(p2[1]) || p2[1]); }
    if (!tr) { var f2 = k.match(/^(.+) · a film of (\d+) seconds$/); if (f2 && MAP[f2[1]] && MAP["a film of {n} seconds"]) tr = MAP[f2[1]] + " · " + MAP["a film of {n} seconds"].replace("{n}", f2[2]); }
    if (!tr) tr = numbered(k);
    if (!tr) tr = piece(k) || compose(k);
    if (tr && tr !== cur) { var lead = cur.match(/^\s*/)[0], tail = cur.match(/\s*$/)[0]; var v = lead + tr + tail; n.nodeValue = v; mine.set(n, v); }
    else mine.set(n, cur);
  }
  var ATTR = ["placeholder", "aria-label", "title"];
  function attrs(el) {
    for (var i = 0; i < ATTR.length; i++) {
      var a = ATTR[i], v = el.getAttribute(a); if (!v) continue;
      var key = "x95" + a.replace(/-/g, ""), en = el.dataset[key];
      if (en === undefined || (el.dataset[key + "T"] !== v)) { en = v; el.dataset[key] = en; }
      var tr = MAP ? t(en) : en;
      if (tr !== v) el.setAttribute(a, tr);
      el.dataset[key + "T"] = tr;
    }
  }
  function walk(root) {
    if (!root || root.nodeType !== 1 && root.nodeType !== 9) return;
    var base = root.nodeType === 9 ? root.body : root; if (!base) return; if (base.closest && base.closest(KEEP)) { if (/^(INPUT|TEXTAREA)$/.test(base.tagName)) attrs(base); return; }
    var w = D.createTreeWalker(base, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: function (n) {
      if (n.nodeType === 1) { if (n.matches(KEEP)) { if (/^(INPUT|TEXTAREA)$/.test(n.tagName) && !n.closest("[contenteditable],.notranslate,[translate=no]")) attrs(n); return NodeFilter.FILTER_REJECT; } return NodeFilter.FILTER_ACCEPT; }
      return NodeFilter.FILTER_ACCEPT; } });
    var n = base; do { if (n.nodeType === 3) one(n); else if (n.hasAttribute && (n.hasAttribute("placeholder") || n.hasAttribute("aria-label") || n.hasAttribute("title"))) attrs(n); } while ((n = w.nextNode()));
  }
  // switching back to English puts every word back as the app wrote it
  function restore(root) {
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var en = orig && orig.get(n); if (en !== undefined && mine.get(n) === n.nodeValue) { n.nodeValue = en; mine.delete(n); orig.delete(n); } }
    D.querySelectorAll("[data-x95placeholder],[data-x95arialabel],[data-x95title]").forEach(function (el) {
      ATTR.forEach(function (a) { var k = "x95" + a.replace(/-/g, ""); if (el.dataset[k] !== undefined) { el.setAttribute(a, el.dataset[k]); el.dataset[k + "T"] = el.dataset[k]; } });
    });
  }
  function dir() {
    var h = D.documentElement; h.setAttribute("lang", LANG); h.setAttribute("dir", RTL[LANG] ? "rtl" : "ltr");
    h.setAttribute("data-x95-lang", LANG);
  }
  var queue = [], pend = false;
  function flush() { pend = false; var q = queue; queue = []; if (q.indexOf(D.body) >= 0) { walk(D.body); } else q.forEach(function (r) { if (r.isConnected) walk(r.nodeType === 3 ? r.parentNode : r); }); addPick(); }
  function later(r) { queue.push(r); if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(flush, 16); } }
  function observe() {
    try {
      new MutationObserver(function (ms) {
        if (!MAP) { addPick(); return; }
        for (var i = 0; i < ms.length; i++) {
          var m = ms[i];
          if (m.type === "characterData") { if (!mine.has(m.target) || mine.get(m.target) !== m.target.nodeValue) later(m.target); }
          else if (m.type === "attributes") { later(m.target); }
          else for (var j = 0; j < m.addedNodes.length; j++) later(m.addedNodes[j]);
        }
      }).observe(D.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title"] });
    } catch (e) {}
  }

  /* the choice: in Look and feel, and on the first step of the tour */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function chips(id) {
    return '<div class="x95-langs" role="radiogroup" id="' + id + '" aria-label="Language">' + LANGS.map(function (l) {
      return '<button type="button" role="radio" class="x95-lang" lang="' + l[0] + '" dir="' + (RTL[l[0]] ? "rtl" : "ltr") + '" data-x95lang="' + l[0] + '" aria-checked="' + (l[0] === LANG) + '">' + esc(l[1]) + "</button>";
    }).join("") + "</div>";
  }
  function addPick() {
    if (!OFFER) return;
    var d = D.getElementById("x88Look"), body = d && d.querySelector(".x88-sheet-body");
    if (body && !body.querySelector("#x95Lang")) {
      var h = '<fieldset class="x88-set" id="x95Lang"><legend>' + esc(t("Language")) + "</legend>" + chips("x95LangL") +
        '<p class="x95-note" translate="no">' + esc(LANG === "en" ? "" : "") + "</p></fieldset>";
      var after = body.querySelector("#x94Bg") || body.querySelector("#x92Presets");
      if (after) after.insertAdjacentHTML("afterend", h); else body.insertAdjacentHTML("afterbegin", h);
    }
    var tx = D.getElementById("x94TourX");
    if (tx && tx.querySelector(".x94-try [data-x92-preset], .x94-try button") && !tx.querySelector("#x95LangT") && D.getElementById("x94TourN") && /\b1\b/.test(D.getElementById("x94TourN").textContent)) {
      tx.insertAdjacentHTML("beforeend", chips("x95LangT"));
    }
    /* before signing in: a language choice on the welcome screen too, so nobody has to sign up in a language they can't read */
    var au = D.getElementById("authScreen");
    if (au && !D.getElementById("x95AuthLang")) {
      au.insertAdjacentHTML("afterbegin", '<label class="x95-authlang" translate="no"><span class="x95-sr">Language</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/></svg><select id="x95AuthLang" aria-label="Language">' +
        LANGS.map(function (l) { return '<option value="' + l[0] + '" lang="' + l[0] + '">' + esc(l[1]) + "</option>"; }).join("") + "</select></label>");
      D.getElementById("x95AuthLang").addEventListener("change", function (e) { setLang(e.target.value); });
    }
    var al = D.getElementById("x95AuthLang"); if (al && al.value !== LANG) al.value = LANG; if (al) { var nm = (WORDS[LANG] && WORDS[LANG]["Language"]) || "Language"; nm = LANG === "en" ? "Language" : nm + " (Language)"; if (al.getAttribute("aria-label") !== nm) { al.setAttribute("aria-label", nm); var sr = al.parentNode.querySelector(".x95-sr"); if (sr) sr.textContent = nm; } }
    D.querySelectorAll(".x95-lang").forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.x95lang === LANG)); });
  }
  // a language whose words aren't loaded yet is fetched first, then shown (the page stays as it is meanwhile)
  function load(l, done) {
    var src = (window.AH95F || {})[l]; if (!src || WORDS[l]) return done();
    var sc = D.createElement("script"); sc.src = src; sc.onload = function () { WORDS = window.AH95W || WORDS; done(); }; sc.onerror = function () { done(); }; D.head.appendChild(sc);
  }
  function setLang(l) {
    if (l === LANG) return;
    if (l !== "en" && !WORDS[l]) return load(l, function () { if (WORDS[l]) setLang(l); });
    if (!MAP) {} else restore(D.body);
    LANG = l; MAP = WORDS[l] || null; ls(KEY, l); dir();
    if (MAP) walk(D.body);
    var lg = D.querySelector("#x95Lang legend"); if (lg) lg.textContent = t("Language");
    addPick();
    try { window.dispatchEvent(new CustomEvent("x95lang", { detail: l })); } catch (e) {}
  }
  D.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-x95lang]"); if (b) { e.preventDefault(); setLang(b.dataset.x95lang); } }, true);

  dir();
  function start() { if (MAP) walk(D.body); observe(); addPick(); }
  if (D.body) start(); else D.addEventListener("DOMContentLoaded", start);
  window.x95 = { t: t, lang: function () { return LANG; }, set: setLang, langs: LANGS.map(function (l) { return l[0]; }),
    missing: function () { var out = []; var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { var p = n.parentElement; if (!p || p.closest(KEEP) || !p.getClientRects().length) continue; var k = norm(n.nodeValue); if (k && /[A-Za-z]{3}/.test(k) && /[a-z]/.test(k) && mine.get(n) === n.nodeValue && orig.get(n) === n.nodeValue && LANG !== "en" && !/^(Academic-Home|Ramz|English|Español|Français|Português)$/.test(k)) out.push(k); } return out; } };
})();
