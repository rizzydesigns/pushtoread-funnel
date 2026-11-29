/*
  PushToRead diagnostic quiz.

  HOW TO CONFIGURE (edit the CONFIG object below)
  CHECKOUT_URL            Your Gumroad or Lemon Squeezy product link.
  CHECKOUT_PLATFORM_NAME  Shown under the buy button, for example "Gumroad".
  PRICE_LABEL             For example "$19". Leave empty to hide the price.
  REFUND_NOTE             For example "14 day refund if it isn't for you." Leave empty to hide.
  EMAIL_WEBHOOK_URL       A POST endpoint that receives the email as JSON.
                          Leave empty for placeholder mode (nothing is sent).
                          When you set it, also add its domain to connect-src
                          in the Content Security Policy in index.html.
*/
(function () {
  "use strict";

  /* ========== CONFIG ========== */
  var CONFIG = {
    CHECKOUT_URL: "https://example.com/checkout-placeholder",
    CHECKOUT_PLATFORM_NAME: "our checkout partner",
    PRICE_LABEL: "",
    REFUND_NOTE: "",
    EMAIL_WEBHOOK_URL: "",
    NEWSLETTER_URL: "https://pushtoread.substack.com",
    STORAGE_KEY: "ptr_quiz_v1",
    DRILL_KEY: "ptr_drill_v1"
  };

  /* ========== DATA ========== */
  var QUESTIONS = [
    {
      id: "stamina",
      legend: "When you sit down with a book, how long do you usually read before you reach for your phone?",
      options: [
        { value: "0", label: "30 minutes or more" },
        { value: "1", label: "15 to 30 minutes" },
        { value: "2", label: "5 to 15 minutes" },
        { value: "3", label: "Under 5 minutes, if I start at all" }
      ]
    },
    {
      id: "skim",
      legend: "How often do you realize you've read a paragraph and kept nothing, so you go back and reread it?",
      options: [
        { value: "0", label: "Rarely" },
        { value: "1", label: "A few times a chapter" },
        { value: "2", label: "Most pages" },
        { value: "3", label: "Almost every paragraph" }
      ]
    },
    {
      id: "feed",
      legend: "On a typical day, how much time do you spend on short-form video or endless-scroll feeds (Reels, TikTok, Shorts, and similar)?",
      options: [
        { value: "0", label: "Under 30 minutes" },
        { value: "1", label: "30 minutes to 1 hour" },
        { value: "2", label: "1 to 2 hours" },
        { value: "3", label: "More than 2 hours" }
      ]
    },
    {
      id: "goal",
      legend: "What do you want most right now?",
      options: [
        { value: "finish", label: "Finish books again" },
        { value: "work", label: "Focus better for work or study" },
        { value: "phone", label: "Spend less time on my phone" },
        { value: "deep", label: "Read more deeply and remember more" }
      ]
    },
    {
      id: "time",
      legend: "When is focus hardest for you?",
      options: [
        { value: "morning", label: "Morning" },
        { value: "midday", label: "Midday" },
        { value: "evening", label: "Evening" },
        { value: "bedtime", label: "Right before bed" }
      ]
    }
  ];
  var TOTAL_STEPS = 6; // 5 questions plus the email step

  var ARCHETYPES = {
    looper: {
      name: "The Dopamine Looper",
      tagline: "Your phone is setting the pace.",
      body: "Feeds have trained a fast reward loop, and a quiet page feels flat next to it. You probably pick up your phone before you decide to. Your first job isn't to read more. It's to make the feed harder to reach while you read.",
      tweak: "Before each session, put your phone in another room, not just face down. Distance breaks the reflex faster than willpower."
    },
    skimmer: {
      name: "The Fragmented Skimmer",
      tagline: "You read the words. The meaning slips away.",
      body: "You catch the shape of a paragraph and lose the substance, so you reread. That's skimming habits from screens showing up on paper. Your first job is to slow down on purpose and check what you kept.",
      tweak: "Read with a pencil. After every page, mark one line that mattered. If you can't find one, reread that page slowly once, then move on."
    },
    stalled: {
      name: "The Stalled Reader",
      tagline: "You want to read. Your stamina runs out fast.",
      body: "You start books and mean it. Then ten minutes in, you're done. Stamina comes back through short sessions that grow a little each day, not big weekend marathons that leave you drained.",
      tweak: "Stop each session one minute before you want to. Ending while it still feels easy makes tomorrow's session easier to start."
    },
    steady: {
      name: "The Steady Reader",
      tagline: "Your focus is in good shape. Let's protect it.",
      body: "Feeds haven't taken much from you yet, and you can still settle into a book. The risk is slow drift. The drill below helps you keep that focus and push into longer, deeper reading.",
      tweak: "Pick a book slightly harder than your usual. Use the drill to stretch, not just maintain."
    }
  };

  var GOAL_LINES = {
    finish: "You want to finish books again. This drill builds the stamina that gets you to the last page.",
    work: "You want better focus for work or study. Reading practice trains the same skill: staying with one thing.",
    phone: "You want less phone time. Every session in this drill is time your phone isn't getting.",
    deep: "You want to read deeply and remember more. The short recaps in this drill are where that starts."
  };

  var TIME_TIPS = {
    morning: "Mornings are hardest for you. Keep your phone out of the bedroom overnight and read for ten minutes before you open any app.",
    midday: "Midday is your weak spot. Take your session right after lunch, with your phone in a drawer until the timer ends.",
    evening: "Evenings pull you toward the couch and the scroll. Pick a fixed time after dinner and plug your phone in to charge in another room.",
    bedtime: "Bedtime is when the scroll wins. Keep a paper book by your bed and charge your phone outside the room."
  };

  var DRILL = [
    {
      day: 1, title: "Baseline", time: "10 minutes",
      steps: [
        "Put your phone in another room.",
        "Set a timer for 10 minutes and read.",
        "Every time you feel the urge to check something, make a tally mark. Don't fight the urge. Just mark it and keep reading.",
        "When the timer ends, write one sentence about what you read, from memory.",
        "Write down your tally count. This is your starting point."
      ]
    },
    {
      day: 2, title: "Ride the urge", time: "15 minutes",
      steps: [
        "Same setup, 15 minutes.",
        "When an urge hits, finish the sentence you're on, take one slow breath, make your tally mark, and keep going.",
        "When the timer ends, write three sentences about what you read, from memory.",
        "Compare today's tally with yesterday's. Don't judge it. Just notice."
      ]
    },
    {
      day: 3, title: "Stretch", time: "20 minutes",
      steps: [
        "Two 10-minute blocks with a 2-minute break between them.",
        "During the break, look out a window or stretch. No phone.",
        "When you finish, write a short recap and your tally count.",
        "Look at all three days side by side. Fewer marks, more pages, or a clearer recap all count as progress."
      ]
    }
  ];

  /* ========== STATE ========== */
  function freshState() {
    return {
      started: false,
      step: 0,
      answers: { stamina: null, skim: null, feed: null, goal: null, time: null },
      newsletterOptIn: false,
      completed: false
    };
  }
  var state = freshState();
  var drillDone = {};

  /* ========== STORAGE HELPERS ========== */
  function safeGet(store, key) {
    try {
      var raw = window[store].getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function safeSet(store, key, value) {
    try { window[store].setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
  }
  function safeRemove(store, key) {
    try { window[store].removeItem(key); } catch (e) { /* storage blocked */ }
  }
  function saveState() {
    // The email is never stored. Session only, and only quiz answers.
    safeSet("sessionStorage", CONFIG.STORAGE_KEY, state);
  }

  /* ========== SCORING ========== */
  function num(v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; }

  function computeResult(a) {
    var stamina = num(a.stamina), skim = num(a.skim), feed = num(a.feed);
    var total = stamina + skim + feed;
    var band = total <= 3 ? "Light" : (total <= 6 ? "Moderate" : "Heavy");
    var key;
    if (total <= 2) {
      key = "steady";
    } else if (feed >= skim && feed >= stamina) {
      key = "looper";
    } else if (skim >= stamina) {
      key = "skimmer";
    } else {
      key = "stalled";
    }
    return { total: total, band: band, key: key };
  }

  /* ========== DOM HELPERS ========== */
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        if (k === "text") node.textContent = attrs[k];
        else if (k === "className") node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      }
    }
    if (children) {
      for (var i = 0; i < children.length; i++) {
        if (children[i]) node.appendChild(children[i]);
      }
    }
    return node;
  }
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { /* old browser */ }
  function scrollToEl(node) {
    if (!node) return;
    try { node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); }
    catch (e) { node.scrollIntoView(true); }
  }
  function focusEl(node) {
    if (!node) return;
    try { node.focus({ preventScroll: true }); } catch (e) { node.focus(); }
  }

  /* ========== RENDERING: QUIZ ========== */
  var quizCard, questionForm, emailForm, mount, btnBack, btnNext, liveRegion;

  function updateProgress() {
    var n = state.step + 1;
    $("progress-label").textContent = "Question " + n + " of " + TOTAL_STEPS;
    $("progress-bar").setAttribute("aria-valuenow", String(n));
    $("progress-fill").setAttribute("data-step", String(n));
    liveRegion.textContent = "Question " + n + " of " + TOTAL_STEPS;
  }

  function renderStep(moveFocus) {
    updateProgress();

    if (state.step >= QUESTIONS.length) {
      questionForm.hidden = true;
      emailForm.hidden = false;
      if (moveFocus) focusEl($("email-title"));
      return;
    }

    emailForm.hidden = true;
    questionForm.hidden = false;

    var q = QUESTIONS[state.step];
    var current = state.answers[q.id];
    var legendId = "q-" + q.id;

    var options = el("div", { className: "options" });
    for (var i = 0; i < q.options.length; i++) {
      var opt = q.options[i];
      var input = el("input", { type: "radio", name: q.id, value: opt.value, id: q.id + "-" + i });
      if (current === opt.value) input.checked = true;
      options.appendChild(el("label", { className: "option", "for": q.id + "-" + i }, [
        input,
        el("span", { text: opt.label })
      ]));
    }

    var fieldset = el("fieldset", null, [
      el("legend", { className: "quiz-q", id: legendId, tabindex: "-1", text: q.legend }),
      options
    ]);

    mount.innerHTML = "";
    mount.appendChild(fieldset);

    btnBack.hidden = state.step === 0;
    btnNext.disabled = current === null;

    if (moveFocus) focusEl($(legendId));
  }

  function startQuiz() {
    if (state.completed) {
      // Already finished in this session. Show results again.
      showResults(true);
      return;
    }
    state.started = true;
    saveState();
    setFocused(true);
    hideIntro();
    quizCard.hidden = false;
    renderStep(true);
    scrollToTop();
  }

  /* ========== FOCUSED VIEW ==========
     While the diagnostic or results are active, hide the landing sections
     (hero, why, protocol) so only the header, banner, quiz or results,
     and footer remain. */
  function setFocused(on) {
    if (on) document.body.classList.add("is-focused");
    else document.body.classList.remove("is-focused");
  }

  function scrollToTop() {
    try { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); }
    catch (e) { window.scrollTo(0, 0); }
  }

  function backToOverview() {
    // Keeps quiz progress and results. The hero button resumes where they left off.
    setFocused(false);
    scrollToTop();
    var heroTitle = $("hero-title");
    if (heroTitle) {
      heroTitle.setAttribute("tabindex", "-1");
      focusEl(heroTitle);
    }
  }

  /* ========== RENDERING: RESULTS ========== */
  function buildMeter(result) {
    var track = el("div", { className: "meter__track", "aria-hidden": "true" });
    for (var i = 1; i <= 9; i++) {
      track.appendChild(el("span", { className: "meter__seg" + (i <= result.total ? " is-on" : "") }));
    }
    return el("div", { className: "meter" }, [
      el("div", { className: "meter__top" }, [
        el("span", { text: "Focus friction: " + result.total + " out of 9" }),
        el("span", { className: "meter__band", text: result.band })
      ]),
      track
    ]);
  }

  function buildDrill(arch) {
    var list = el("div", { className: "drill" });
    for (var i = 0; i < DRILL.length; i++) {
      var d = DRILL[i];
      var ul = el("ul");
      for (var j = 0; j < d.steps.length; j++) ul.appendChild(el("li", { text: d.steps[j] }));

      var cb = el("input", { type: "checkbox", "data-day": String(d.day) });
      if (drillDone[d.day]) cb.checked = true;

      list.appendChild(el("article", { className: "drill-day" }, [
        el("div", { className: "drill-day__head" }, [
          el("div", null, [
            el("p", { className: "drill-day__label", text: "Day " + d.day }),
            el("h4", { text: d.title })
          ]),
          el("span", { className: "badge", text: d.time })
        ]),
        ul,
        el("label", { className: "check" }, [cb, el("span", { text: "Done" })])
      ]));
    }

    return el("div", { className: "result-block result-step", id: "results-drill" }, [
      el("p", { className: "eyebrow", text: "Step 2. Start tonight" }),
      el("h3", { text: "Your free 3-day starter drill" }),
      el("p", { text: "Start tonight. You need one paper book or an e-reader with no notifications, a timer that isn't your phone (a kitchen timer works), and a scrap of paper for tally marks." }),
      el("div", { className: "callout" }, [
        el("strong", { text: "Your tweak" }),
        el("span", { text: arch.tweak })
      ]),
      list,
      el("p", { className: "drill__close", text: "Three days won't rebuild your focus. They will show you that you can still do this, and give you a baseline to build on." })
    ]);
  }

  function buildCheckoutUrl(key) {
    try {
      var u = new URL(CONFIG.CHECKOUT_URL);
      u.searchParams.set("utm_source", "pushtoread");
      u.searchParams.set("utm_medium", "quiz");
      u.searchParams.set("utm_campaign", "21day");
      u.searchParams.set("archetype", key);
      return u.toString();
    } catch (e) {
      return CONFIG.CHECKOUT_URL;
    }
  }

  function buildOffer(arch, key) {
    var items = [
      ["Progressive timed sprints.", " Your starter goes from 10 to 20 minutes. The protocol keeps building a few minutes at a time until you're reading in long, steady blocks."],
      ["Active recall checks.", " The one-line recaps you start tonight grow into short written summaries, so you stop rereading and start keeping what you read."],
      ["Phone-friction habits.", " Putting the phone in another room is step one. The protocol adds simple setups that keep it out of reach without relying on willpower."],
      ["Low-energy book picks.", " A way to choose what to read on tired days, so one bad day doesn't end the streak."]
    ];
    var ul = el("ul");
    for (var i = 0; i < items.length; i++) {
      var li = el("li");
      li.appendChild(el("strong", { text: items[i][0] }));
      li.appendChild(document.createTextNode(items[i][1]));
      ul.appendChild(li);
    }

    var micro = "Secure checkout through " + CONFIG.CHECKOUT_PLATFORM_NAME + ". Instant download after purchase.";
    if (CONFIG.REFUND_NOTE) micro += " " + CONFIG.REFUND_NOTE;

    return el("div", { className: "result-block result-step", id: "results-offer" }, [
      el("section", { className: "offer", "aria-labelledby": "offer-title" }, [
        el("p", { className: "eyebrow", text: "Step 3. Keep going" }),
        el("h3", { id: "offer-title", text: "The 21-Day Reading & Focus Drill Protocol" }),
        el("p", { className: "offer__lead", text: "The 3-day starter shows you where you are. The 21-day workbook picks up where it ends, with one short drill a day for three weeks: break the reflex, build stamina, then read deep." }),
        ul,
        el("p", { className: "offer__personal", text: "Built with patterns like " + arch.name + " in mind." }),
        CONFIG.PRICE_LABEL ? el("p", { className: "offer__price", text: CONFIG.PRICE_LABEL }) : null,
        el("a", { className: "btn btn--primary btn--lg", href: buildCheckoutUrl(key), id: "checkout-link", text: "Get the 21-Day Protocol" }),
        el("p", { className: "offer__micro", text: micro }),
        el("p", { className: "offer__note", text: "PushToRead is a self-paced reading and focus workbook. It isn't medical, psychological, or clinical care, and it can't diagnose or treat attention conditions like ADHD. If you're worried about your attention or your mood, talk to a qualified professional." })
      ])
    ]);
  }

  function showResults(moveFocus) {
    var result = computeResult(state.answers);
    var arch = ARCHETYPES[result.key];
    var resultsSection = $("results-view");
    var rm = $("results-mount");

    var personal = el("div", { className: "personal" }, [
      GOAL_LINES[state.answers.goal] ? el("p", { text: GOAL_LINES[state.answers.goal] }) : null,
      TIME_TIPS[state.answers.time] ? el("p", { text: TIME_TIPS[state.answers.time] }) : null
    ]);

    var retake = el("button", { type: "button", className: "linklike", id: "btn-retake", text: "Retake the diagnostic" });
    retake.addEventListener("click", retakeQuiz);

    rm.innerHTML = "";

    // Step 1. Diagnostic result and archetype
    rm.appendChild(el("div", { className: "result-step", id: "results-profile" }, [
      el("p", { className: "eyebrow", text: "Step 1. Your result" }),
      el("h2", { id: "results-title", tabindex: "-1", text: arch.name }),
      el("p", { className: "results__tagline", text: arch.tagline }),
      buildMeter(result),
      el("div", { className: "result-block" }, [
        el("h3", { text: "What's pulling you off the page" }),
        el("p", { text: arch.body }),
        personal
      ])
    ]));

    // Step 2. Free 3-day starter drill
    rm.appendChild(buildDrill(arch));

    // Step 3. Full 21-day protocol offer
    rm.appendChild(buildOffer(arch, result.key));

    rm.appendChild(el("p", { className: "results__links" }, [
      retake,
      el("a", { href: CONFIG.NEWSLETTER_URL, rel: "noopener", text: "Read the newsletter" })
    ]));

    // Dedicated view: hide the quiz section so results sit right under the banner.
    quizCard.hidden = true;
    hideIntro();
    $("quiz").hidden = true;
    resultsSection.hidden = false;
    setFocused(true);
    scrollToTop();
    if (moveFocus) focusEl($("results-title"));
  }

  function retakeQuiz() {
    state = freshState();
    safeRemove("sessionStorage", CONFIG.STORAGE_KEY);
    $("results-view").hidden = true;
    $("results-mount").innerHTML = "";
    $("quiz").hidden = false;
    $("email").value = "";
    $("newsletter").checked = false;
    $("company").value = "";
    resetEmailButton();
    startQuiz();
  }

  /* ========== EMAIL SUBMIT ========== */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function resetEmailButton() {
    var b = $("btn-email");
    b.disabled = false;
    b.textContent = "Show my results";
  }

  function sendEmail(payload) {
    if (!CONFIG.EMAIL_WEBHOOK_URL) {
      console.info("[PushToRead] Placeholder mode. Email not sent.", payload);
      return Promise.resolve();
    }
    if (typeof fetch !== "function") return Promise.resolve();

    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 6000);

    return fetch(CONFIG.EMAIL_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) console.warn("[PushToRead] Webhook returned " + res.status);
    }).catch(function (err) {
      clearTimeout(timer);
      console.warn("[PushToRead] Webhook failed.", err);
    });
  }

  function onEmailSubmit(e) {
    e.preventDefault();
    var input = $("email");
    var error = $("email-error");
    var email = (input.value || "").trim();

    if (!EMAIL_RE.test(email)) {
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      focusEl(input);
      return;
    }
    error.hidden = true;
    input.removeAttribute("aria-invalid");

    var btn = $("btn-email");
    btn.disabled = true;
    btn.textContent = "One moment...";

    state.newsletterOptIn = $("newsletter").checked;
    var result = computeResult(state.answers);
    var isBot = !!$("company").value;

    var payload = {
      email: email,
      newsletterOptIn: state.newsletterOptIn,
      archetype: result.key,
      score: result.total,
      band: result.band,
      goal: state.answers.goal,
      time: state.answers.time,
      source: "pushtoread-quiz",
      submittedAt: new Date().toISOString(),
      pageUrl: window.location.href
    };

    var done = function () {
      state.completed = true;
      saveState();
      resetEmailButton();
      showResults(true);
    };

    if (isBot) { done(); return; }
    sendEmail(payload).then(done, done);
  }

  /* ========== EVENTS ========== */
  function bindEvents() {
    var starters = document.querySelectorAll(".js-start");
    for (var i = 0; i < starters.length; i++) starters[i].addEventListener("click", startQuiz);

    questionForm.addEventListener("change", function (e) {
      var t = e.target;
      if (t && t.type === "radio") {
        state.answers[t.name] = t.value;
        btnNext.disabled = false;
        saveState();
      }
    });

    questionForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = QUESTIONS[state.step];
      if (!q || state.answers[q.id] === null) return;
      state.step += 1;
      saveState();
      renderStep(true);
      scrollToEl(quizCard);
    });

    btnBack.addEventListener("click", function () {
      if (state.step > 0) {
        state.step -= 1;
        saveState();
        renderStep(true);
      }
    });

    $("btn-email-back").addEventListener("click", function () {
      state.step = QUESTIONS.length - 1;
      saveState();
      renderStep(true);
    });

    emailForm.addEventListener("submit", onEmailSubmit);

    $("btn-overview").addEventListener("click", backToOverview);
    $("btn-restart").addEventListener("click", retakeQuiz);

    // The logo links to #top, which is hidden in the focused view, so use it as a way back.
    var brand = document.querySelector(".brand");
    if (brand) brand.addEventListener("click", function (e) {
      if (document.body.classList.contains("is-focused")) {
        e.preventDefault();
        backToOverview();
      }
    });

    $("email").addEventListener("input", function () {
      if (!$("email-error").hidden && EMAIL_RE.test(this.value.trim())) {
        $("email-error").hidden = true;
        this.removeAttribute("aria-invalid");
      }
    });

    // Drill checkboxes live inside results, which are re-rendered, so delegate.
    $("results-view").addEventListener("change", function (e) {
      var t = e.target;
      if (t && t.type === "checkbox" && t.getAttribute("data-day")) {
        drillDone[t.getAttribute("data-day")] = t.checked;
        safeSet("localStorage", CONFIG.DRILL_KEY, drillDone);
      }
    });
  }

  /* ========== BRAND IMAGE FALLBACKS ==========
     If assets/logo.jpg or assets/header-banner.jpg is missing,
     show the styled text wordmark instead of a broken image. */
  function setupImageFallbacks() {
    var imgs = document.querySelectorAll("img[data-fallback]");
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        var wrap = img.closest ? img.closest("[data-brand]") : img.parentNode;
        if (!wrap) return;
        var fail = function () { wrap.classList.add("is-fallback"); };
        if (img.complete && img.naturalWidth === 0) fail();
        else img.addEventListener("error", fail);
      })(imgs[i]);
    }
  }

  function hideIntro() {
    var intro = $("quiz-intro");
    if (intro) intro.hidden = true;
  }

  /* ========== INIT ========== */
  function init() {
    setupImageFallbacks();
    quizCard = $("quiz-card");
    questionForm = $("question-form");
    emailForm = $("email-form");
    mount = $("question-mount");
    btnBack = $("btn-back");
    btnNext = $("btn-next");
    liveRegion = $("quiz-live");

    var yearEl = $("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    drillDone = safeGet("localStorage", CONFIG.DRILL_KEY) || {};

    var saved = safeGet("sessionStorage", CONFIG.STORAGE_KEY);
    if (saved && saved.answers && typeof saved.step === "number") {
      state = freshState();
      state.started = !!saved.started;
      state.step = Math.max(0, Math.min(saved.step, TOTAL_STEPS - 1));
      state.completed = !!saved.completed;
      state.newsletterOptIn = !!saved.newsletterOptIn;
      for (var k in state.answers) {
        if (Object.prototype.hasOwnProperty.call(saved.answers, k)) state.answers[k] = saved.answers[k];
      }
    }

    bindEvents();

    // Email note: only promise an emailed copy once an email tool is connected.
    if (CONFIG.EMAIL_WEBHOOK_URL && $("email-note")) {
      $("email-note").textContent = "Your reader profile and free 3-day starter drill appear right here on the next screen, so you can start tonight. We'll also email you a copy so you can find it later.";
    }

    if (state.completed) {
      showResults(false);
    } else if (state.started) {
      setFocused(true);
      hideIntro();
      quizCard.hidden = false;
      renderStep(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
