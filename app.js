/*
  PushToRead diagnostic quiz.

  HOW TO CONFIGURE (edit the CONFIG object below)
  CHECKOUT_URL            Your Gumroad or Lemon Squeezy product link.
  CHECKOUT_PLATFORM_NAME  Shown under the buy button, for example "Gumroad".
  PRICE_LABEL             Today's price, for example "$12". Leave empty to hide the price block.
  VALUE_LABEL             Total value of everything included, for example "$70".
  VALUE_ITEMS             The value stack shown on the offer card (name, detail, value).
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
    PRICE_LABEL: "$12",
    VALUE_LABEL: "$70",
    VALUE_ITEMS: [
      { name: "21-Day Reading & Focus Drill Workbook", detail: "Daily drills, urge tallies, and active recall checks", value: "$29" },
      { name: "Phone-Friction Setup & Low-Energy Rescue Guide", detail: "Environment setups and bad-day floor rules", value: "$19" },
      { name: "Baseline Audit & Weekly / Day 21 Progress Trackers", detail: "Before-and-after proof of your focus", value: "$22" }
    ],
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
      body: "Feeds trained a fast reward loop, so a quiet page feels flat. Your hand reaches for the phone before you decide to. First move: distance, not willpower.",
      tweak: "Before each session, put your phone in another room, not just face down. Distance breaks the reflex faster than willpower."
    },
    skimmer: {
      name: "The Fragmented Skimmer",
      tagline: "You read the words. The meaning slips away.",
      body: "Screens trained your eyes to grab the point and move on. On paper, that means the meaning slips and you reread. First move: slow down and check what you kept.",
      tweak: "Read with a pencil. After every page, mark one line that mattered. If you can't find one, reread that page slowly once, then move on."
    },
    stalled: {
      name: "The Stalled Reader",
      tagline: "You want to read. Your stamina runs out fast.",
      body: "You start books and mean it, then run out of steam ten minutes in. Stamina is a skill, and it's rusty. First move: short sessions that grow a little each day.",
      tweak: "Stop each session one minute before you want to. Ending while it still feels easy makes tomorrow's session easier to start."
    },
    steady: {
      name: "The Steady Reader",
      tagline: "Your focus is in good shape. Let's protect it.",
      body: "You can still settle into a book. The risk is slow drift as the feed chips away at it. First move: stretch into longer, deeper sessions while it's easy.",
      tweak: "Pick a book slightly harder than your usual. Use the drill to stretch, not just maintain."
    }
  };

  /* Workbook preview carousel. Swap src paths or captions here. */
  var PREVIEW_SLIDES = [
    {
      src: "assets/preview-1.png",
      alt: "Workbook preview, Week 1",
      week: "Week 1",
      title: "Break the reflex",
      lines: ["Sprint: 10 to 15 minutes", "Phone-friction setup", "Urge tally"],
      payoff: "Stop grabbing your phone on autopilot.",
      caption: "Week 1 trains the pause between the urge and the grab, so the reflex loosens its hold on your evenings."
    },
    {
      src: "assets/preview-2.png",
      alt: "Workbook preview, Week 2",
      week: "Week 2",
      title: "Build stamina",
      lines: ["Sprint: up to 30 minutes", "Three-line recall check", "Pages read"],
      payoff: "Read longer without burning out.",
      caption: "Sessions grow a few minutes at a time, so your stamina builds before reading ever feels like a chore."
    },
    {
      src: "assets/preview-3.png",
      alt: "Workbook preview, Week 3",
      week: "Week 3",
      title: "Hold the page",
      lines: ["Longer reading blocks", "Harder books, on purpose", "Low-energy night picks"],
      payoff: "Remember what you read.",
      caption: "Recall checks help you keep it the first time, and low-energy picks keep the streak alive on tired nights."
    }
  ];

  var GOAL_SHORT = {
    finish: "finish books again",
    work: "focus better for work or study",
    phone: "spend less time on your phone",
    deep: "read deeply and remember more"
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
    showIntro();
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

  function buildCarousel() {
    var total = PREVIEW_SLIDES.length;
    var track = el("div", {
      className: "carousel__track",
      tabindex: "0",
      "aria-label": "Workbook preview slides. Use the arrow keys to move between slides."
    });
    var dots = el("div", { className: "carousel__dots" });
    var dotButtons = [];

    for (var i = 0; i < total; i++) {
      var sl = PREVIEW_SLIDES[i];
      var lineList = el("ul", { className: "mock__lines" });
      for (var j = 0; j < sl.lines.length; j++) lineList.appendChild(el("li", { text: sl.lines[j] }));

      var img = el("img", { className: "carousel__img", src: sl.src, alt: sl.alt, decoding: "async" });
      var slide = el("div", {
        className: "carousel__slide",
        role: "group",
        "aria-roledescription": "slide",
        "aria-label": (i + 1) + " of " + total
      }, [
        img,
        // Shown only when the preview image is missing.
        el("div", { className: "mock", "aria-hidden": "true" }, [
          el("p", { className: "mock__tag", text: "Workbook preview" }),
          el("p", { className: "mock__week", text: sl.week }),
          el("p", { className: "mock__title", text: sl.title }),
          lineList,
          el("span", { className: "mock__rule" }),
          el("span", { className: "mock__rule" }),
          el("span", { className: "mock__rule mock__rule--short" })
        ])
      ]);
      // The styled mock card shows by default. The real image only appears
      // once it has loaded, so a missing file never shows a broken icon.
      (function (slideEl, imgEl) {
        var ok = function () { if (imgEl.naturalWidth > 0) slideEl.classList.add("has-image"); };
        imgEl.addEventListener("load", ok);
        if (imgEl.complete) ok();
      })(slide, img);
      track.appendChild(slide);

      var dot = el("button", { type: "button", className: "carousel__dot", "aria-label": "Go to slide " + (i + 1) });
      dotButtons.push(dot);
      dots.appendChild(dot);
    }

    var prev = el("button", { type: "button", className: "carousel__arrow carousel__arrow--prev", "aria-label": "Previous slide" }, [el("span", { "aria-hidden": "true", text: "\u2039" })]);
    var next = el("button", { type: "button", className: "carousel__arrow carousel__arrow--next", "aria-label": "Next slide" }, [el("span", { "aria-hidden": "true", text: "\u203A" })]);
    var counter = el("p", { className: "carousel__count", text: "1 / " + total });
    var payoff = el("p", { className: "carousel__payoff", text: PREVIEW_SLIDES[0].payoff });
    var detail = el("p", { className: "carousel__detail", text: PREVIEW_SLIDES[0].caption });
    var caption = el("div", { className: "carousel__caption", "aria-live": "polite" }, [payoff, detail]);

    var current = 0;
    function update(index) {
      current = index;
      counter.textContent = (index + 1) + " / " + total;
      payoff.textContent = PREVIEW_SLIDES[index].payoff;
      detail.textContent = PREVIEW_SLIDES[index].caption;
      for (var k = 0; k < dotButtons.length; k++) {
        if (k === index) { dotButtons[k].classList.add("is-active"); dotButtons[k].setAttribute("aria-current", "true"); }
        else { dotButtons[k].classList.remove("is-active"); dotButtons[k].removeAttribute("aria-current"); }
      }
      prev.disabled = index === 0;
      next.disabled = index === total - 1;
    }
    function goTo(index) {
      index = Math.max(0, Math.min(total - 1, index));
      var left = index * track.clientWidth;
      try { track.scrollTo({ left: left, behavior: reduceMotion ? "auto" : "smooth" }); }
      catch (e) { track.scrollLeft = left; }
      update(index);
    }

    prev.addEventListener("click", function () { goTo(current - 1); });
    next.addEventListener("click", function () { goTo(current + 1); });
    for (var d = 0; d < dotButtons.length; d++) {
      (function (idx) { dotButtons[idx].addEventListener("click", function () { goTo(idx); }); })(d);
    }
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(current + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo(current - 1); }
    });

    // Swipe support comes from native scroll snapping. Sync the caption after a swipe.
    var scrollTimer = null;
    track.addEventListener("scroll", function () {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        var w = track.clientWidth || 1;
        var idx = Math.round(track.scrollLeft / w);
        if (idx !== current) update(Math.max(0, Math.min(total - 1, idx)));
      }, 80);
    });

    // Keep the current slide in place if the screen rotates or resizes.
    window.addEventListener("resize", function () {
      track.scrollLeft = current * track.clientWidth;
    });

    update(0);

    var jump = el("a", { className: "carousel__jump", href: "#results-offer", text: "Get all 21 days" + (CONFIG.PRICE_LABEL ? " for " + CONFIG.PRICE_LABEL : "") + " \u2193" });
    jump.addEventListener("click", function (e) {
      e.preventDefault();
      scrollToEl($("results-offer"));
    });

    var carousel = el("div", {
      className: "carousel",
      role: "region",
      "aria-roledescription": "carousel",
      "aria-label": "21-Day Protocol workbook preview"
    }, [
      el("div", { className: "carousel__frame" }, [track]),
      el("div", { className: "carousel__nav" }, [
        prev,
        el("div", { className: "carousel__status" }, [dots, counter]),
        next
      ]),
      caption
    ]);

    return el("div", { className: "result-block result-step", id: "results-preview" }, [
      el("p", { className: "eyebrow", text: "Step 2. Your next 21 days" }),
      el("h3", { text: "Flip through the workbook" }),
      el("p", { className: "muted preview__intro", text: "One short drill a day. Here's what each week builds." }),
      carousel,
      jump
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

  function buildValueStack() {
    var list = el("ul", { className: "value-stack" });
    var items = CONFIG.VALUE_ITEMS || [];
    for (var i = 0; i < items.length; i++) {
      list.appendChild(el("li", { className: "value-stack__item" }, [
        el("div", { className: "value-stack__text" }, [
          el("p", { className: "value-stack__name", text: items[i].name }),
          el("p", { className: "value-stack__detail", text: items[i].detail })
        ]),
        el("p", { className: "value-stack__value", text: items[i].value + " value" })
      ]));
    }
    return list;
  }

  function buildOffer(arch, key) {
    var outcomes = [
      ["Less rereading.", "Recall checks train you to keep it the first time."],
      ["Fewer automatic phone grabs.", "Friction habits turn the reflex into a choice."],
      ["Longer, steadier sessions.", "Timed sprints grow from 15 minutes to real reading blocks."],
      ["Reading on tired days too.", "Low-energy book picks keep the streak alive."]
    ];
    var ul = el("ul", { className: "offer__outcomes" });
    for (var i = 0; i < outcomes.length; i++) {
      ul.appendChild(el("li", null, [
        el("strong", { text: outcomes[i][0] }),
        el("span", { text: " " + outcomes[i][1] })
      ]));
    }

    var goal = GOAL_SHORT[state.answers.goal];
    var personal = goal
      ? "You said you want to " + goal + ". This is the plan for it."
      : "Built for " + arch.name + ".";

    var micro = "Instant PDF download · One-time payment";
    if (CONFIG.REFUND_NOTE) micro += " " + CONFIG.REFUND_NOTE;

    return el("div", { className: "result-block result-step", id: "results-offer" }, [
      el("section", { className: "offer", "aria-labelledby": "offer-title" }, [
        el("p", { className: "eyebrow", text: "Get the workbook" }),
        el("h3", { id: "offer-title", text: "The 21-Day Reading & Focus Drill Protocol" }),
        el("p", { className: "offer__lead", text: "Your result shows where you are. Twenty-one days of short drills rebuilds what the feed wore down." }),
        el("p", { className: "offer__subhead", text: "What changes over 21 days" }),
        ul,
        el("p", { className: "offer__subhead", text: "What you get" }),
        buildValueStack(),
        el("p", { className: "offer__personal", text: personal }),
        el("div", { className: "offer__buy" }, [
          CONFIG.PRICE_LABEL ? el("div", { className: "offer__price" }, [
            CONFIG.VALUE_LABEL ? el("p", { className: "offer__value-line" }, [
              el("span", { text: "Total value" }),
              el("span", { className: "offer__value-amount", text: CONFIG.VALUE_LABEL })
            ]) : null,
            el("p", { className: "offer__today" }, [
              el("span", { className: "offer__today-label", text: "Your price today" }),
              el("span", { className: "offer__amount", text: CONFIG.PRICE_LABEL })
            ])
          ]) : null,
          el("a", { className: "btn btn--primary btn--lg offer__cta", href: buildCheckoutUrl(key), id: "checkout-link", text: "Get the 21-Day Protocol" }),
          el("p", { className: "offer__micro", text: micro })
        ]),
        el("p", { className: "offer__note", text: "A self-paced reading and focus habit workbook, not medical, psychological, or clinical care." })
      ])
    ]);
  }

  function showResults(moveFocus) {
    var result = computeResult(state.answers);
    var arch = ARCHETYPES[result.key];
    var resultsSection = $("results-view");
    var rm = $("results-mount");

    var retake = el("button", { type: "button", className: "linklike", id: "btn-retake", text: "Retake the diagnostic" });
    retake.addEventListener("click", retakeQuiz);

    rm.innerHTML = "";

    // Step 1. Diagnostic result and archetype
    rm.appendChild(el("div", { className: "result-step", id: "results-profile" }, [
      el("p", { className: "eyebrow", text: "Step 1. Your result" }),
      el("h2", { id: "results-title", tabindex: "-1", text: arch.name }),
      el("p", { className: "results__tagline", text: arch.tagline }),
      buildMeter(result),
      el("p", { className: "results__body", text: arch.body })
    ]));

    // Step 2. Workbook preview, leading into the offer
    rm.appendChild(buildCarousel());
    rm.appendChild(el("div", { className: "bridge" }, [
      el("p", { className: "bridge__line", text: "Day 1 takes 10 minutes." }),
      el("p", { className: "bridge__sub", text: "You could start it tonight." })
    ]));
    var offer = buildOffer(arch, result.key);
    offer.className = "result-block result-offer";
    rm.appendChild(offer);

    rm.appendChild(el("div", { className: "results__links" }, [
      retake,
      el("a", { className: "results__link", href: CONFIG.NEWSLETTER_URL, rel: "noopener", text: "Read the newsletter" })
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

  // The intro is the "Six questions. One minute." header above the quiz card.
  // It shows during the quiz and hides on the results view.
  function hideIntro() {
    var intro = $("quiz-intro");
    if (intro) intro.hidden = true;
  }
  function showIntro() {
    var intro = $("quiz-intro");
    if (intro) intro.hidden = false;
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
      $("email-note").textContent = "Your reader profile and first move appear right here on the next screen. We'll also email you a copy so you can find it later.";
    }

    // Every page load starts on the landing view. Saved progress stays in
    // the background and only comes back when the visitor taps a
    // "Take the 60-second focus diagnostic" button (see startQuiz).
    setFocused(false);
    if ("scrollRestoration" in history) {
      try { history.scrollRestoration = "manual"; } catch (e) { /* ignore */ }
    }
    if (window.location.hash) {
      try { history.replaceState(null, "", window.location.pathname + window.location.search); } catch (e) { /* ignore */ }
    }
    window.scrollTo(0, 0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
