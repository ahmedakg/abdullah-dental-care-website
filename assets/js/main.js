/* =========================================================
   Abdullah Dental Care — site interactions
   - mobile navigation
   - scroll reveal + sticky header state
   - pricing tabs
   - appointment form -> WhatsApp message builder
   ========================================================= */
(function () {
  "use strict";

  var CLINIC = {
    name: "Abdullah Dental Care",
    phones: [
      { label: "+92 334 5822622", wa: "923345822622", role: "Main line" },
      { label: "+92 332 5822622", wa: "923325822622", role: "Second line" }
    ]
  };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- privacy-friendly analytics (GoatCounter) ---------- */
  function track(name) {
    try {
      if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        window.goatcounter.count({ path: name, title: name, event: true });
      }
    } catch (e) {}
  }

  /* ---------- sticky header ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- mobile nav ---------- */
  var mobileNav = document.getElementById("mobileNav");
  var navToggle = document.querySelector(".nav-toggle");
  var navClose = document.querySelector(".mobile-nav__close");

  function openNav() {
    if (!mobileNav) return;
    mobileNav.classList.add("is-open");
    document.body.style.overflow = "hidden";
    if (navToggle) navToggle.setAttribute("aria-expanded", "true");
    if (navClose) navClose.focus();
  }
  function closeNav() {
    if (!mobileNav) return;
    mobileNav.classList.remove("is-open");
    document.body.style.overflow = "";
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
    if (navToggle) navToggle.focus();
  }
  if (navToggle) navToggle.addEventListener("click", openNav);
  if (navClose) navClose.addEventListener("click", closeNav);
  if (mobileNav) {
    mobileNav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) closeNav();
    });
  }

  /* ---------- treatment card -> preselect service in booking form ---------- */
  document.querySelectorAll(".card__book").forEach(function (a) {
    a.addEventListener("click", function () {
      var service = a.getAttribute("data-book");
      var select = document.getElementById("pService");
      if (service && select) {
        Array.prototype.forEach.call(select.options, function (opt) {
          if (opt.value === service) opt.selected = true;
        });
      }
      track("book-click");
    });
  });

  var quickBook = document.getElementById("quickBook");
  if (quickBook) quickBook.addEventListener("click", function () { track("quick-book-click"); });
  var waFloat = document.getElementById("waFloat");
  if (waFloat) waFloat.addEventListener("click", function () { track("floating-wa-click"); });

  /* ---------- scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- pricing tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"][data-tab]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-panel]"));

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", selected ? "true" : "false");
      t.setAttribute("tabindex", selected ? "0" : "-1");
    });
    panels.forEach(function (p) {
      p.hidden = p.getAttribute("data-panel") !== tab.getAttribute("data-tab");
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        selectTab(next);
        next.focus();
      }
    });
  });

  /* ---------- hours highlight ---------- */
  (function markToday() {
    var row = document.querySelector('.hours-table tr[data-day="' + new Date().getDay() + '"]');
    if (row) row.classList.add("is-today");
  })();

  /* ---------- live open / closed badge (clinic time, Asia/Karachi) ---------- */
  (function liveStatus() {
    var status = document.getElementById("openStatus");
    var detail = document.getElementById("openDetail");
    var card = document.getElementById("openCard");
    if (!status) return;

    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    var OPEN = 17 * 60 + 30;
    var CLOSE = 20 * 60 + 30;

    function update() {
      var parts = {};
      fmt.formatToParts(new Date()).forEach(function (p) {
        if (p.type !== "literal") parts[p.type] = p.value;
      });
      var day = parts.weekday;
      var hour = parseInt(parts.hour, 10);
      if (hour === 24) hour = 0;
      var mins = hour * 60 + parseInt(parts.minute, 10);
      var text, sub, closed = false;

      if (day === "Sun") {
        text = "Closed today · Sunday";
        sub = "Reopens Monday at 5:30 PM";
        closed = true;
      } else if (mins < OPEN) {
        text = "Opens today at 5:30 PM";
        sub = "Closed on Sundays";
      } else if (mins <= CLOSE) {
        text = "Open now · until 8:30 PM";
        sub = "Walk-ins welcome";
      } else {
        text = "Closed now";
        sub = day === "Sat" ? "Reopens Monday at 5:30 PM" : "Opens tomorrow at 5:30 PM";
        closed = true;
      }

      status.textContent = text;
      if (detail) detail.textContent = sub;
      if (card) card.classList.toggle("is-closed", closed);

      /* after-hours banner */
      var banner = document.getElementById("afterHoursBanner");
      if (banner && !sessionStorage.getItem("ahDismissed")) {
        banner.hidden = !closed;
        banner.classList.toggle("is-visible", closed);
      }
    }

    update();
    setInterval(update, 60000);
  })();

  /* ---------- after-hours banner dismiss ---------- */
  (function afterHoursDismiss() {
    var banner = document.getElementById("afterHoursBanner");
    if (!banner) return;
    var closeBtn = banner.querySelector(".afterhours__close");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        banner.hidden = true;
        banner.classList.remove("is-visible");
        try { sessionStorage.setItem("ahDismissed", "1"); } catch (e) {}
      });
    }
  })();

  /* ---------- appointment form ---------- */
  var form = document.getElementById("bookingForm");
  if (!form) return;

  var result = document.getElementById("bookingResult");
  var preview = document.getElementById("messagePreview");
  var formIntro = form.querySelector(".form-grid");
  var formNote = document.getElementById("formNote");
  var submitBtn = form.querySelector('button[type="submit"]');
  var resetLink = document.getElementById("bookingAgain");
  var msg = "";

  /* date limits: today .. +120 days */
  var dateInput = form.querySelector("#apptDate");
  if (dateInput) {
    var today = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
    var max = new Date(today.getTime() + 120 * 864e5);
    dateInput.min = iso(today);
    dateInput.max = iso(max);
    dateInput.addEventListener("change", function () {
      var warn = form.querySelector("#sundayWarn");
      if (!warn) return;
      var d = new Date(dateInput.value + "T12:00:00");
      warn.hidden = !(dateInput.value && d.getDay() === 0);
    });
  }

  function setError(field, message) {
    var wrap = field.closest(".field");
    if (!wrap) return;
    wrap.classList.toggle("is-invalid", Boolean(message));
    var err = wrap.querySelector(".field__error");
    if (err && message) err.textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validate() {
    var ok = true;
    var required = form.querySelectorAll("[required]");
    required.forEach(function (field) {
      var value = (field.value || "").trim();
      var invalid = !value;
      if (!invalid && field.type === "tel") {
        invalid = value.replace(/[^\d]/g, "").length < 10;
      }
      if (!invalid && field.type === "date" && value) {
        var d = new Date(value + "T12:00:00");
        if (d.getDay() === 0) invalid = true;
      }
      setError(field, invalid ? (field.type === "tel" ? "Enter a valid phone number." : field.type === "date" ? "We are closed on Sundays — pick another day." : "This field is required.") : "");
      if (invalid) ok = false;
    });
    return ok;
  }

  function formatDate(value) {
    if (!value) return "";
    var d = new Date(value + "T12:00:00");
    if (isNaN(d)) return value;
    return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function formatTime(value) {
    if (!value) return "";
    var parts = value.split(":");
    var h = parseInt(parts[0], 10);
    var m = parts[1];
    var suffix = h >= 12 ? "PM" : "AM";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + m + " " + suffix;
  }

  function buildMessage(data) {
    var lines = [
      "NEW APPOINTMENT REQUEST",
      "— Abdullah Dental Care, Hayatabad —",
      "",
      "Name: " + data.name,
      "Phone: " + data.phone,
      "Service: " + data.service,
    ];
    if (data.date) lines.push("Preferred date: " + formatDate(data.date));
    if (data.time) lines.push("Preferred time: " + formatTime(data.time));
    if (data.patient) lines.push("Patient type: " + data.patient);
    if (data.notes) lines.push("Notes: " + data.notes);
    lines.push("", "Sent from the Abdullah Dental Care website");
    return lines.join("\n");
  }

  function waLink(number, text) {
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) {
      var firstInvalid = form.querySelector(".field.is-invalid input, .field.is-invalid select");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var data = {
      name: form.querySelector("#pName").value.trim(),
      phone: form.querySelector("#pPhone").value.trim(),
      service: form.querySelector("#pService").value,
      date: form.querySelector("#apptDate").value,
      time: form.querySelector("#apptTime").value,
      patient: form.querySelector("#pType").value,
      notes: form.querySelector("#pNotes").value.trim()
    };

    msg = buildMessage(data);

    if (preview) preview.textContent = msg;

    var links = result.querySelectorAll("[data-wa]");
    links.forEach(function (a) {
      a.href = waLink(a.getAttribute("data-wa"), msg);
    });

    /* auto-open the main line to cut the final tap */
    var primaryWa = result.querySelector('[data-wa="923345822622"]');
    var autoOpened = false;
    if (primaryWa) {
      try {
        var openedWin = window.open(primaryWa.href, "_blank", "noopener");
        autoOpened = !!openedWin && !openedWin.closed;
      } catch (err) { autoOpened = false; }
    }

    formIntro.hidden = true;
    if (formNote) formNote.hidden = true;
    if (submitBtn) submitBtn.hidden = true;
    if (resetLink) resetLink.hidden = false;
    result.classList.add("is-active");
    result.setAttribute("aria-hidden", "false");
    result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });

    var isMobile = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0) || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    var autoStatus = document.getElementById("waAutoStatus");
    if (autoStatus) {
      if (isMobile) {
        /* On phones, window.open to wa.me usually hands off to the WhatsApp app
           and returns null even on success, so we can't detect blocking. */
        autoStatus.textContent = "Opening WhatsApp… if it doesn't open, tap the green button below.";
        autoStatus.classList.remove("is-blocked");
        if (primaryWa) primaryWa.classList.add("is-pulse");
      } else if (autoOpened) {
        autoStatus.textContent = "WhatsApp opened in a new tab — just press send.";
        autoStatus.classList.remove("is-blocked");
      } else {
        autoStatus.textContent = "WhatsApp didn't open automatically (popup blocked). Tap the green button below.";
        autoStatus.classList.add("is-blocked");
        if (primaryWa) primaryWa.classList.add("is-pulse");
      }
    }

    var primary = result.querySelector("[data-wa]");
    if (primary) primary.focus({ preventScroll: true });

    track("booking-submitted");
  });

  if (resetLink) {
    resetLink.addEventListener("click", function () {
      result.classList.remove("is-active");
      result.setAttribute("aria-hidden", "true");
      formIntro.hidden = false;
      if (formNote) formNote.hidden = false;
      if (submitBtn) submitBtn.hidden = false;
      resetLink.hidden = true;
    var autoStatusReset = document.getElementById("waAutoStatus");
    if (autoStatusReset) { autoStatusReset.textContent = ""; autoStatusReset.classList.remove("is-blocked"); }
    result.querySelectorAll(".is-pulse").forEach(function (el) { el.classList.remove("is-pulse"); });
    });
  }

  /* copy message */
  var copyBtn = document.getElementById("copyMessage");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var done = function () {
        var original = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = original; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(msg).then(done, function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = msg;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  }
})();
