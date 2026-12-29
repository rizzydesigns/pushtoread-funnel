/*
  PushToRead iOS app site.

  HOW TO CONFIGURE (edit CONFIG below)
  APP_STORE_URL  Your live App Store link, for example
                 "https://apps.apple.com/app/pushtoread/id1234567890".
                 Every "Download on the App Store" button on every page uses it.
                 While it is "#" or empty, the buttons say "Coming soon to the App Store"
                 and do nothing when tapped.
*/
(function () {
  "use strict";

  var CONFIG = {
    APP_STORE_URL: "#" // TODO: replace with the live App Store link once the app is approved
  };

  function $(id) { return document.getElementById(id); }

  /* ========== APP STORE BUTTONS ========== */
  function setupAppStore() {
    var url = (CONFIG.APP_STORE_URL || "").trim();
    var live = url !== "" && url !== "#";
    var links = document.querySelectorAll("[data-app-store]");

    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (live) {
        a.setAttribute("href", url);
        a.setAttribute("rel", "noopener");
        a.removeAttribute("aria-disabled");
        a.classList.remove("is-pending");
      } else {
        a.setAttribute("href", "#");
        a.setAttribute("aria-disabled", "true");
        a.classList.add("is-pending");
        var small = a.querySelector("[data-app-store-small]");
        if (small) small.textContent = "Coming soon to the";
        var pending = a.getAttribute("data-pending-text");
        if (pending) a.textContent = pending;
        a.addEventListener("click", function (e) { e.preventDefault(); });
      }
    }
  }

  /* ========== MOBILE NAV ========== */
  function setupNav() {
    var toggle = $("nav-toggle");
    var menu = $("nav-menu");
    if (!toggle || !menu) return;

    function close() { menu.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    function open() { menu.classList.add("is-open"); toggle.setAttribute("aria-expanded", "true"); }

    toggle.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) close(); else open();
    });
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

  /* ========== FAQ ACCORDION ========== */
  function setupFaq() {
    var faqs = document.querySelectorAll("[data-faq]");
    Array.prototype.forEach.call(faqs, function (faq) {
      var buttons = faq.querySelectorAll(".faq__btn");
      Array.prototype.forEach.call(buttons, function (btn) {
        var item = btn.closest(".faq__item");
        btn.setAttribute("aria-expanded", "false");
        btn.addEventListener("click", function () {
          var open = btn.getAttribute("aria-expanded") !== "true";
          btn.setAttribute("aria-expanded", open ? "true" : "false");
          item.classList.toggle("is-open", open);
        });
      });
      faq.classList.add("is-ready");
    });
  }

  /* ========== INIT ========== */
  function init() {
    var year = $("year");
    if (year) year.textContent = String(new Date().getFullYear());
    setupAppStore();
    setupNav();
    setupFaq();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
