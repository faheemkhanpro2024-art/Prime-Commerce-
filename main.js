/* PRIME COMMERCE - main script (vanilla JS, no dependencies) */
(function () {
  "use strict";
  var doc = document;
  doc.documentElement.classList.remove("no-js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Site settings: edit these before going live ---- */
  var CONFIG = {
    contactEmail: "hello@your-domain.com" // TODO: replace with your real business email
  };

  /* ---- Mobile menu ---- */
  var toggle = doc.querySelector(".menu-toggle");
  var links = doc.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---- Header shadow + back to top ---- */
  var header = doc.querySelector(".site-header");
  var topBtn = doc.querySelector(".to-top");
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle("scrolled", y > 10);
    if (topBtn) topBtn.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (topBtn) topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  /* ---- Scroll reveal ---- */
  var reveals = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Animated counters ---- */
  var counters = doc.querySelectorAll("[data-count]");
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = target + suffix; return; }
    var dur = 1800, start = null;
    function tick(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---- Generic slider (portfolio carousel + testimonials) ---- */
  function initSlider(root) {
    var track = root.querySelector(".slider-track");
    var slides = Array.prototype.slice.call(track.children);
    var dotsBox = root.querySelector(".dots");
    var prev = root.querySelector(".prev");
    var next = root.querySelector(".next");
    var delay = parseInt(root.getAttribute("data-autoplay"), 10) || 0;
    var idx = 0, timer = null, paused = false;

    function perView() {
      var v = parseInt(getComputedStyle(root).getPropertyValue("--pv"), 10);
      return v > 0 ? v : 1;
    }
    function maxIdx() { return Math.max(0, slides.length - perView()); }
    function buildDots() {
      if (!dotsBox) return;
      dotsBox.innerHTML = "";
      for (var i = 0; i <= maxIdx(); i++) {
        (function (n) {
          var b = doc.createElement("button");
          b.type = "button";
          b.setAttribute("aria-label", "Go to slide " + (n + 1));
          b.addEventListener("click", function () { go(n); restart(); });
          dotsBox.appendChild(b);
        })(i);
      }
    }
    function render() {
      var pv = perView();
      track.style.transform = "translateX(-" + (idx * 100 / pv) + "%)";
      if (dotsBox) Array.prototype.forEach.call(dotsBox.children, function (d, i) { d.classList.toggle("on", i === idx); });
      slides.forEach(function (s, i) {
        var visible = i >= idx && i < idx + pv;
        s.setAttribute("aria-hidden", visible ? "false" : "true");
      });
    }
    function go(n) {
      var m = maxIdx();
      if (n > m) n = 0;
      if (n < 0) n = m;
      idx = n; render();
    }
    function restart() {
      if (timer) clearInterval(timer);
      if (delay && !reduce) timer = setInterval(function () { if (!paused) go(idx + 1); }, delay);
    }
    if (prev) prev.addEventListener("click", function () { go(idx - 1); restart(); });
    if (next) next.addEventListener("click", function () { go(idx + 1); restart(); });
    root.addEventListener("mouseenter", function () { paused = true; });
    root.addEventListener("mouseleave", function () { paused = false; });
    root.addEventListener("focusin", function () { paused = true; });
    root.addEventListener("focusout", function () { paused = false; });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { go(idx - 1); restart(); }
      if (e.key === "ArrowRight") { go(idx + 1); restart(); }
    });
    // touch swipe (Android friendly)
    var sx = 0, sy = 0;
    root.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; paused = true; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { go(dx < 0 ? idx + 1 : idx - 1); }
      paused = false; restart();
    }, { passive: true });
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { buildDots(); idx = Math.min(idx, maxIdx()); render(); }, 120);
    });
    buildDots(); render(); restart();
  }
  doc.querySelectorAll("[data-slider]").forEach(initSlider);

  /* ---- Portfolio filter ---- */
  var fbtns = doc.querySelectorAll(".filters button");
  if (fbtns.length) {
    var items = doc.querySelectorAll("[data-cat]");
    fbtns.forEach(function (b) {
      b.addEventListener("click", function () {
        fbtns.forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("on"); b.setAttribute("aria-pressed", "true");
        var f = b.getAttribute("data-filter");
        items.forEach(function (it) {
          it.classList.toggle("hide", !(f === "all" || it.getAttribute("data-cat") === f));
        });
      });
    });
  }

  /* ---- Contact form (validation + opens email app) ---- */
  var form = doc.getElementById("contact-form");
  if (form) {
    var msg = doc.getElementById("form-msg");
    function setErr(field, text) {
      var wrap = field.closest(".field");
      wrap.classList.toggle("invalid", !!text);
      wrap.querySelector(".err").textContent = text || "";
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.hp && form.hp.value) return; // spam trap
      var ok = true;
      var name = form.elements["name"], email = form.elements["email"], message = form.elements["message"];
      setErr(name, name.value.trim().length < 2 ? "Please enter your name." : ""); if (name.value.trim().length < 2) ok = false;
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
      setErr(email, emailOk ? "" : "Please enter a valid email address."); if (!emailOk) ok = false;
      var mOk = message.value.trim().length >= 10;
      setErr(message, mOk ? "" : "Please write at least 10 characters."); if (!mOk) ok = false;
      if (!ok) return;
      var body = "Name: " + name.value.trim() +
        "\nEmail: " + email.value.trim() +
        "\nWhatsApp/Phone: " + (form.elements["phone"].value.trim() || "-") +
        "\nService: " + form.elements["service"].value +
        "\n\n" + message.value.trim();
      var href = "mailto:" + CONFIG.contactEmail +
        "?subject=" + encodeURIComponent("Website enquiry from " + name.value.trim()) +
        "&body=" + encodeURIComponent(body);
      msg.textContent = "Thank you! Your email app should open with your message ready to send. If it does not, please email us directly at " + CONFIG.contactEmail + ".";
      msg.classList.add("show");
      window.location.href = href;
    });
  }

  /* ---- Footer year ---- */
  doc.querySelectorAll(".js-year").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
