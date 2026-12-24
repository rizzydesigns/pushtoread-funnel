/*
  PushToRead iOS app site.

  HOW TO CONFIGURE (edit CONFIG below)
  WAITLIST_WEBHOOK_URL  A POST endpoint that receives { email, source, submittedAt, pageUrl } as JSON.
                        Leave empty for placeholder mode (nothing is sent, the thank-you still shows).
                        When you set it, add its domain to connect-src in the Content Security Policy
                        at the top of index.html, or the browser will block the request.
*/
(function () {
  "use strict";

  var CONFIG = {
    WAITLIST_WEBHOOK_URL: ""
  };

  function $(id) { return document.getElementById(id); }

  /* ========== MOBILE NAV ========== */
  function setupNav() {
    var toggle = $("nav-toggle");
    var menu = $("nav-menu");
    if (!toggle || !menu) return;

    function close() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
    function open() {
      menu.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
    }

    toggle.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) close(); else open();
    });
    // Close after choosing a link, on Escape, or on a tap outside the menu.
    menu.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "A") close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) { close(); toggle.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (!menu.classList.contains("is-open")) return;
      if (!menu.contains(e.target) && !toggle.contains(e.target)) close();
    });
  }

  /* ========== PHONE SCREENSHOT ==========
     The built-in mock screen shows by default. A real screenshot at
     assets/app-screenshot.png replaces it once it loads, so a missing
     file never shows a broken image. */
  function setupScreenshot() {
    var phones = document.querySelectorAll("[data-screenshot]");
    for (var i = 0; i < phones.length; i++) {
      (function (phone) {
        var img = phone.querySelector("img");
        if (!img) return;
        var ok = function () { if (img.naturalWidth > 0) phone.classList.add("has-image"); };
        img.addEventListener("load", ok);
        if (img.complete) ok();
      })(phones[i]);
    }
  }

  /* ========== WAITLIST ========== */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function send(payload) {
    if (!CONFIG.WAITLIST_WEBHOOK_URL || typeof fetch !== "function") {
      console.info("[PushToRead] Waitlist placeholder mode. Email not sent.", payload);
      return Promise.resolve();
    }
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 6000);
    return fetch(CONFIG.WAITLIST_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) console.warn("[PushToRead] Waitlist webhook returned " + res.status);
    }).catch(function (err) {
      clearTimeout(timer);
      console.warn("[PushToRead] Waitlist webhook failed.", err);
    });
  }

  function setupWaitlist() {
    var form = $("waitlist-form");
    if (!form) return;
    var input = $("waitlist-email");
    var error = $("waitlist-error");
    var button = $("waitlist-submit");
    var done = $("waitlist-done");

    input.addEventListener("input", function () {
      if (!error.hidden && EMAIL_RE.test(input.value.trim())) {
        error.hidden = true;
        input.removeAttribute("aria-invalid");
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = (input.value || "").trim();
      if (!EMAIL_RE.test(email)) {
        error.hidden = false;
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      error.hidden = true;
      input.removeAttribute("aria-invalid");
      button.disabled = true;
      button.textContent = "Joining...";

      var finish = function () {
        form.hidden = true;
        done.hidden = false;
        try { done.focus({ preventScroll: true }); } catch (err) { done.focus(); }
      };

      // Honeypot: bots fill the hidden field. Skip sending but still say thanks.
      if ($("waitlist-company").value) { finish(); return; }

      send({
        email: email,
        source: "pushtoread-app-waitlist",
        submittedAt: new Date().toISOString(),
        pageUrl: window.location.href
      }).then(finish, finish);
    });
  }

  /* ========== INIT ========== */
  function init() {
    var year = $("year");
    if (year) year.textContent = String(new Date().getFullYear());
    setupNav();
    setupScreenshot();
    setupWaitlist();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
