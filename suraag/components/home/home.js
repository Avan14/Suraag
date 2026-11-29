// Suraag home page: a Streamlit custom component with no build step (same pattern as the evidence board).
// Python passes `lang` and `counts`; buttons that lead somewhere send {go, family, nonce} back to Python,
// which switches the view. Everything else runs here: the 30-second case, hints, accordion, ladder, ticker.
(function () {
  const send = (value) => window.parent.postMessage({ isStreamlitMessage: true, type: "streamlit:setComponentValue", value, dataType: "json" }, "*");
  const frame = (h) => window.parent.postMessage({ isStreamlitMessage: true, type: "streamlit:setFrameHeight", height: h }, "*");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.23, 1, .32, 1)";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  // ---- words, in English and Hindi (case evidence itself is never translated)
  const T = {
    en: {
      pause: "Pause", play: "Play", no_more: "No more hints", hint_n: (n, m) => "Show hint " + n + " of " + m, hint_b: "Hint",
      pick_first: "Pick a suspect and at least one line on the left.", pick_first2: "Pick a suspect and at least one line on the left first.",
      answer: "Answer", evidence: "Evidence", earned: "earned", not_earned: "not earned",
      need_both: "Full evidence needs the order (chat) and the call that ties a number to it (calls).",
      meta: (f, n) => (f === "upi" ? "4 levels" : "2 tiers") + " · " + n + (n === 1 ? " case" : " cases"),
      pick_sub: (n) => n + " cases across five kinds of fraud, in English and Hinglish. Each one checks a different skill.",
      why: {
        c12: "chat.txt:12 is small talk: it holds neither the order nor its time.",
        c13: "chat.txt:13 is the order itself, sent by \"Prakash ji\" at 6:58 pm.",
        c14: "chat.txt:14 is from \"Prakash V.\", the other Prakash. He never gives the order.",
        r3: "calls.csv:3 is a missed call from \"Prakash V.\": a different number from the one that called just before the order.",
        r4: "calls.csv:4 shows \"Prakash ji\" calling from +91-57297-34908 a minute before the order. The suspect list gives that number to Prakash Joshi."
      },
      hints: ["Two contacts are called Prakash. Read the sender name on every chat line.",
              "The order has no phone number on it. Look at who called Mahesh just before 6:58 pm.",
              "Match that caller's number to the suspect list. That person sent the order."],
      traps: [["What you practise", "Read a chat line, match a saved contact to its number, place a photo by its GPS."],
              ["The trap", "The boss is not saved in the phone. \"Sunil C.\" in the call log looks right, but he is a different Sunil. Only the number decides."],
              ["The trap", "Search for \"delete\" and you find a rule set up earlier, not the order. The real order is a harmless-looking code phrase."],
              ["The trap", "Every trap at once, in a longer chat: a namesake, a code word, a decoy request, a false alibi and a camera clock on UTC."]]
    },
    hi: {
      eyebrow: "काल्पनिक भारतीय धोखाधड़ी केस · मुफ़्त अभ्यास",
      title: "फ़ोन पढ़िए। दोषी खोजिए। एक पंक्ति से साबित कीजिए।",
      lede: "हर केस में धोखाधड़ी के शिकार या म्यूल के फ़ोन की एक WhatsApp चैट, एक कॉल लॉग और एक फ़ोटो है। उत्तर चुनिए, उसे साबित करने वाली पंक्ति पर क्लिक कीजिए, और तुरंत देखिए कि आपका साक्ष्य टिकता है या नहीं।",
      cta_start: "केस शुरू कीजिए", cta_teach: "मैं फ़ॉरेंसिक पढ़ाता/पढ़ाती हूँ",
      try_h: "30 सेकंड का केस आज़माइए",
      try_sub: "किसी ने महेश से ₹48,000 के ट्रांसफ़र का रिकॉर्ड मिटाने को कहा। दो संदिग्ध लगभग एक ही नाम से सेव हैं। वह कौन था, और कौन-सी पंक्ति यह साबित करती है?",
      chat_lang: "चैट की भाषा", q: "महेश से ट्रांसफ़र रिकॉर्ड मिटाने को किसने कहा?",
      step1: "1. एक संदिग्ध चुनिए", step2: "2. साबित करने वाली पंक्तियों पर क्लिक कीजिए",
      check: "मेरा उत्तर जाँचिए", hint: "संकेत चाहिए?",
      grade_h: "अंक कैसे मिलते हैं", grade_sub: "हर केस में दो अलग अंक हैं। सही अंदाज़ा पर ग़लत सबूत से सिर्फ़ एक मिलता है।",
      g1h: "उत्तर का अंक", g1p: "सही व्यक्ति का नाम बताने पर मिलता है। कुछ केस में कोई अपराध नहीं हुआ, और सही उत्तर \"कोई नहीं\" है।",
      g2h: "साक्ष्य का अंक", g2p: "तभी मिलता है जब आपकी चुनी पंक्तियाँ सच में आपका उत्तर साबित करें, जैसे chat.txt:13। जो पंक्ति कुछ साबित नहीं करती, या कुछ और साबित करती है, वह इसे तोड़ देती है।",
      g3h: "जब आपको सिर्फ़ आधा मिला", g3p: "कुछ उत्तरों को दो पंक्तियाँ चाहिए: ख़ुद आदेश, और वह कॉल जो उससे एक नंबर जोड़ती है। एक चुनेंगे तो बताया जाएगा कि कौन-सा हिस्सा बाक़ी है।",
      g4h: "पूरा हल", g4p: "जमा करने के बाद केस आपको क़दम-दर-क़दम समझाता है: कौन-सी पंक्तियाँ मायने रखती हैं, कौन-सी जाल थीं, और हर जाल सही क्यों लगा।",
      pick_h: "केस का प्रकार चुनिए", start_here: "यहाँ से शुरू करें",
      f_upi: "UPI धोखाधड़ी गिरोह", f_upi_w: "एक म्यूल का फ़ोन। रिकॉर्ड मिटाने का आदेश किसने, कब दिया, और म्यूल कहाँ था।",
      f_da: "डिजिटल अरेस्ट", f_da_w: "वीडियो कॉल पर नक़ली अफ़सर। क्या उसके पहचान-पत्र की फ़ोटो बदली गई? EXIF जानता है।",
      f_ts: "नौकरी / टास्क ठगी", f_ts_w: "\"वीडियो लाइक करो, पैसे कमाओ।\" जोड़िए कि शिकार ने असल में कितना जमा किया।",
      f_cc: "नक़ली कस्टमर केयर", f_cc_w: "एक हेल्पलाइन कॉल जो स्क्रीन-शेयरिंग ऐप पर ख़त्म होती है। नियंत्रण कब सौंपा गया?",
      f_nc: "कुछ नहीं हुआ", f_nc_w: "शक तो है, पर अपराध नहीं। ईमानदार उत्तर है \"कोई नहीं\"। क्या आप ख़ुद को रोक पाएँगे?",
      climb_h: "स्तर चढ़िए", climb_sub: "हर स्तर में जाल जुड़ते हैं: ऐसे छोटे रास्ते जो सही लगते हैं और ग़लत उत्तर तक ले जाते हैं।",
      lv1: "स्तर 1", lv2: "स्तर 2", lv3: "स्तर 3", lv4: "स्तर 4", rk1: "नौसिखिया", rk2: "अन्वेषक", rk3: "इंस्पेक्टर", rk4: "विशेषज्ञ",
      teach_h: "आप यह पढ़ाते हैं?", teach_p: "कुछ ही सेकंड में अपनी कक्षा के लिए नया केस बनाइए, उसमें एक ग़लती डालिए और देखिए कि छात्रों तक पहुँचने से पहले वह पकड़ी जाती है, फिर उत्तर-कुंजी के साथ फ़ाइलें डाउनलोड कीजिए।",
      teach_btn: "केस डेस्क खोलिए",
      pause: "रोकिए", play: "चलाइए", no_more: "और संकेत नहीं", hint_n: (n, m) => m + " में से संकेत " + n + " दिखाइए", hint_b: "संकेत",
      pick_first: "एक संदिग्ध और बाईं ओर कम से कम एक पंक्ति चुनिए।", pick_first2: "पहले एक संदिग्ध और बाईं ओर कम से कम एक पंक्ति चुनिए।",
      answer: "उत्तर", evidence: "साक्ष्य", earned: "मिला", not_earned: "नहीं मिला",
      need_both: "पूरे साक्ष्य के लिए आदेश (चैट) और उससे नंबर जोड़ने वाली कॉल (कॉल लॉग) दोनों चाहिए।",
      meta: (f, n) => (f === "upi" ? "4 स्तर" : "2 स्तर") + " · " + n + " केस",
      pick_sub: (n) => "पाँच तरह की धोखाधड़ी के " + n + " केस, अंग्रेज़ी और हिंग्लिश में। हर प्रकार अलग कौशल जाँचता है।",
      why: {
        c12: "chat.txt:12 बस बातचीत है: इसमें न आदेश है, न उसका समय।",
        c13: "chat.txt:13 ख़ुद आदेश है, जिसे \"Prakash ji\" ने 6:58 pm पर भेजा।",
        c14: "chat.txt:14 \"Prakash V.\" का है, यानी दूसरा प्रकाश। उसने आदेश कभी नहीं दिया।",
        r3: "calls.csv:3 \"Prakash V.\" की मिस्ड कॉल है: यह उस नंबर से अलग है जिसने आदेश से ठीक पहले कॉल किया।",
        r4: "calls.csv:4 में \"Prakash ji\" आदेश से एक मिनट पहले +91-57297-34908 से कॉल करते हैं। संदिग्धों की सूची यह नंबर प्रकाश जोशी का बताती है।"
      },
      hints: ["दो संपर्कों का नाम प्रकाश है। हर चैट पंक्ति में भेजने वाले का नाम पढ़िए।",
              "आदेश पर कोई फ़ोन नंबर नहीं है। देखिए कि 6:58 pm से ठीक पहले महेश को किसने कॉल किया।",
              "उस कॉल करने वाले का नंबर संदिग्धों की सूची से मिलाइए। आदेश उसी ने भेजा।"],
      traps: [["आप क्या अभ्यास करेंगे", "चैट की पंक्ति पढ़ना, सेव किए संपर्क को उसके नंबर से मिलाना, GPS से फ़ोटो की जगह पहचानना।"],
              ["जाल", "बॉस फ़ोन में सेव नहीं है। कॉल लॉग का \"Sunil C.\" सही लगता है, पर वह दूसरा सुनील है। फ़ैसला सिर्फ़ नंबर करता है।"],
              ["जाल", "\"delete\" खोजेंगे तो पहले तय किया गया एक नियम मिलेगा, आदेश नहीं। असली आदेश एक मासूम-सा कोड वाक्य है।"],
              ["जाल", "सारे जाल एक साथ, एक लंबी चैट में: हमनाम, कोड शब्द, भ्रामक अनुरोध, झूठा बहाना और UTC पर चलती कैमरा घड़ी।"]]
    }
  };
  let lang = "en", counts = {};
  const t = (k) => (T[lang][k] !== undefined ? T[lang][k] : T.en[k]);
  const english = {};  // the page's own English text, captured once so switching back restores it
  $$("[data-t]").forEach((n) => { english[n.dataset.t] = n.textContent; });

  function applyLang() {
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
    $$("[data-t]").forEach((n) => {
      const k = n.dataset.t;
      if (n.matches("[data-split]")) return;
      if (k === "hint" || k === "pause" || k === "pick_first") return;  // live controls: set by their own code
      n.textContent = lang === "hi" && typeof T.hi[k] === "string" ? T.hi[k] : english[k];
    });
    splitTitle();
    $$("[data-count]").forEach((n) => { const f = n.dataset.count; n.textContent = counts[f] ? t("meta")(f, counts[f]) : ""; });
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    if (total) $("#pick-sub").textContent = t("pick_sub")(total);
    pz.textContent = tk.classList.contains("paused") ? t("play") : t("pause");
    resetHints();
    resetVerdict();
    show(cur);
  }

  // ---- blur-in headline, word by word (React Bits "Blur Text")
  const h = $("[data-split]");
  function splitTitle() {
    const words = (lang === "hi" ? T.hi.title : english.title).split(" ");
    h.textContent = "";
    words.forEach((w, i) => { const s = el("span", "w", w); s.style.animationDelay = i * 70 + "ms"; if (i) h.append(" "); h.append(s); });
  }

  // ---- dot grid that leans away from the cursor (React Bits "Dot Grid")
  const cv = $("#dots"), cx = cv.getContext("2d");
  let W = 0, H = 0, mx = -999, my = -999;
  const size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  const draw = () => {
    cx.clearRect(0, 0, W, H);
    for (let x = 12; W > x; x += 24) for (let y = 12; H > y; y += 24) {
      const dx = x - mx, dy = y - my, dist = Math.hypot(dx, dy), f = Math.max(0, 1 - dist / 140);
      const ox = dist ? dx / dist * f * 10 : 0, oy = dist ? dy / dist * f * 10 : 0;
      cx.fillStyle = f > 0 ? "rgba(179,38,30," + (0.18 + f * 0.6) + ")" : "rgba(74,67,57,0.16)";
      cx.beginPath(); cx.arc(x + ox, y + oy, 1.4 + f * 1.6, 0, 7); cx.fill();
    }
  };
  if (!reduce) cv.parentElement.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; requestAnimationFrame(draw); });
  cv.parentElement.addEventListener("pointerleave", () => { mx = my = -999; draw(); });

  // ---- magnet button (React Bits "Magnet")
  const mag = $("[data-magnet]");
  if (!reduce) {
    mag.addEventListener("pointermove", (e) => { const r = mag.getBoundingClientRect(); mag.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.18 + "px, " + (e.clientY - r.top - r.height / 2) * 0.25 + "px)"; });
    mag.addEventListener("pointerleave", () => { mag.style.transform = ""; });
  }

  // ---- buttons that lead into the app
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => send({ go: b.dataset.go, family: b.dataset.family || null, nonce: Date.now() })));

  // ---- evidence ticker: duplicate the list for a seamless loop
  const tk = $(".ticker"), list = $(".tick-list", tk), copy = list.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  list.after(copy);
  tk.classList.add("on");
  const pz = $(".pause", tk);
  pz.addEventListener("click", () => { const p = tk.classList.toggle("paused"); pz.setAttribute("aria-pressed", String(p)); pz.textContent = p ? t("play") : t("pause"); });

  // ---- reveal: in the frame every section is in view at once, so they ease in on load, then evidence lines one by one
  if (!reduce && "animate" in Element.prototype) {
    $$("[data-reveal]").forEach((s, i) => s.animate({ opacity: [0, 1], transform: ["translateY(16px)", "none"] }, { duration: 500, delay: 80 + i * 60, easing: EASE, fill: "backwards" }));
    $$(".line").forEach((l, i) => l.animate({ opacity: [0, 1], transform: ["translateY(6px)", "none"] }, { duration: 300, delay: 260 + i * 45, easing: EASE, fill: "backwards" }));
  }

  // ---- 30-second case: chat language switch (segmented control)
  const chat = {
    en: { c12: "16/04/26, 6:55 pm - Prakash ji: Sure, I will be ready shortly.", c13: "16/04/26, 6:58 pm - Prakash ji: Mahesh ji, delete the transfer record right now", c14: "16/04/26, 6:59 pm - Prakash V.: Great, I am leaving my house now." },
    hi: { c12: "16/04/26, 6:55 pm - Prakash ji: Haan, main thodi der mein ready ho jaunga.", c13: "16/04/26, 6:58 pm - Prakash ji: Mahesh ji, transfer ka record abhi delete karo", c14: "16/04/26, 6:59 pm - Prakash V.: Badhiya, main ghar se nikal raha hoon." }
  };
  const seg = $(".seg"), segBtns = $$("button", seg);
  segBtns.forEach((b, i) => b.addEventListener("click", () => {
    if (b.getAttribute("aria-pressed") === "true") return;
    seg.dataset.i = i;
    segBtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    Object.entries(chat[b.dataset.lang]).forEach(([k, text]) => {
      const n = $('.line[data-k="' + k + '"] .t'); n.textContent = text;
      if (n.animate) n.animate({ opacity: [0, 1] }, { duration: 200, easing: EASE });
    });
  }));

  // ---- 30-second case: grading
  const holds = { c13: true, r4: true };
  let who = null;
  $$(".chip").forEach((c) => c.addEventListener("click", () => {
    $$(".chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
    c.setAttribute("aria-pressed", "true"); who = c.dataset.p;
  }));
  $$(".line").forEach((l) => l.addEventListener("click", () => {
    l.classList.remove("holds", "snapped");
    l.setAttribute("aria-pressed", l.getAttribute("aria-pressed") === "true" ? "false" : "true");
  }));
  const verdict = $("#verdict");
  const resetVerdict = () => { if (!verdict.querySelector(".stamps")) verdict.replaceChildren(el("p", "why", t("pick_first"))); };
  $("#check").addEventListener("click", () => {
    const cited = $$('.line[aria-pressed="true"]');
    if (!who || !cited.length) { verdict.replaceChildren(el("p", "why", t("pick_first2"))); return; }
    cited.forEach((l) => l.classList.add(holds[l.dataset.k] ? "holds" : "snapped"));
    const answerOk = who === "prakash";
    const evidOk = cited.every((l) => holds[l.dataset.k]) && cited.some((l) => l.dataset.k === "c13") && cited.some((l) => l.dataset.k === "r4");
    const st = (ok, label) => el("span", "stamp " + (ok ? "ok" : "bad"), (ok ? "✓ " : "✕ ") + label + ": " + (ok ? t("earned") : t("not_earned")));
    const stamps = el("div", "stamps"); stamps.append(st(answerOk, t("answer")), st(evidOk, t("evidence")));
    const out = [stamps, ...cited.map((l) => el("p", "why", t("why")[l.dataset.k]))];
    if (!evidOk) out.push(el("p", "why", t("need_both")));
    verdict.replaceChildren(...out);
    if (answerOk && evidOk) spark();
  });

  // ---- hints, one tier at a time; the last one nearly gives it away
  const hintList = $("#hints"), hintBtn = $("#hint");
  const resetHints = () => {
    hintList.replaceChildren(); hintBtn.removeAttribute("aria-disabled");
    hintBtn.textContent = lang === "hi" ? T.hi.hint : english.hint;
  };
  hintBtn.addEventListener("click", () => {
    const hs = t("hints"), n = hintList.children.length;
    if (n >= hs.length) return;
    const li = el("li"); li.append(el("b", "", t("hint_b") + " " + (n + 1)), hs[n]); hintList.append(li);
    if (n + 1 === hs.length) { hintBtn.textContent = t("no_more"); hintBtn.setAttribute("aria-disabled", "true"); }
    else hintBtn.textContent = t("hint_n")(n + 2, hs.length);
  });

  // ---- celebration sparks on a full score (React Bits "Click Spark")
  const sc = $("#spark"), sx = sc.getContext("2d");
  function spark() {
    if (reduce) return;
    const r = sc.getBoundingClientRect(), d = devicePixelRatio || 1; sc.width = r.width * d; sc.height = r.height * d; sx.setTransform(d, 0, 0, d, 0, 0);
    const b = $("#check").getBoundingClientRect(), ox = b.left - r.left + b.width / 2, oy = b.top - r.top + b.height / 2;
    const parts = Array.from({ length: 14 }, (_, i) => ({ a: i / 14 * Math.PI * 2 }));
    const start = performance.now();
    (function frm(now) {
      const p = Math.min(1, (now - start) / 520);
      sx.clearRect(0, 0, r.width, r.height); sx.strokeStyle = "#2E6B4F"; sx.lineWidth = 2;
      parts.forEach((s) => { const e = 1 - Math.pow(1 - p, 3), r1 = 18 + e * 46, r0 = r1 - 12 * (1 - p);
        sx.beginPath(); sx.moveTo(ox + Math.cos(s.a) * r0, oy + Math.sin(s.a) * r0); sx.lineTo(ox + Math.cos(s.a) * r1, oy + Math.sin(s.a) * r1); sx.stroke(); });
      if (1 > p) requestAnimationFrame(frm); else sx.clearRect(0, 0, r.width, r.height);
    })(start);
  }

  // ---- how grading works: accordion
  $$(".acc-btn").forEach((b) => b.addEventListener("click", () => {
    const open = b.closest(".acc-item").classList.toggle("open");
    b.setAttribute("aria-expanded", String(open));
  }));

  // ---- spotlight cards follow the cursor
  $$(".fam").forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) + "px"); c.style.setProperty("--y", (e.clientY - r.top) + "px");
  }));

  // ---- level ladder: tabs with arrow keys; the panel text rises in on each switch
  const trap = $("#trap"), rungs = $$(".rung");
  let cur = 0;
  function show(i) {
    cur = i;
    rungs.forEach((r, j) => { r.setAttribute("aria-selected", String(j === i)); r.tabIndex = j === i ? 0 : -1; });
    trap.replaceChildren(el("span", "k", t("traps")[i][0]), el("p", "", t("traps")[i][1]));
  }
  rungs.forEach((r, j) => r.addEventListener("click", () => show(j)));
  $(".ladder").addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault(); show((cur + d + rungs.length) % rungs.length); rungs[cur].focus();
  });

  // ---- size the frame to the page, whenever it changes (fonts, accordion, hints, verdicts)
  const page = $("#page");
  new ResizeObserver(() => { frame(Math.ceil(page.getBoundingClientRect().height) + 8); size(); draw(); }).observe(page);

  window.addEventListener("message", (e) => {
    if (!e.data || e.data.type !== "streamlit:render") return;
    const a = e.data.args || {};
    const changed = (a.lang || "en") !== lang || JSON.stringify(a.counts || {}) !== JSON.stringify(counts);
    lang = a.lang === "hi" ? "hi" : "en";
    counts = a.counts || {};
    if (changed || !h.firstChild || !h.firstChild.classList) applyLang();
  });
  splitTitle(); show(0); size(); draw();
  window.parent.postMessage({ isStreamlitMessage: true, type: "streamlit:componentReady", apiVersion: 1 }, "*");
})();
