/* ============================================================
   DroLab — main.js
   يعرض المحتوى، يحسب حالة الدوام، ويجهّز روابط واتساب والاتصال
   ============================================================ */
(function () {
  "use strict";

  /* المحتوى يُحمَّل من assets/js/content-data.js (مولَّد من content/*.json)
     ويُستخدم defaults فقط كاحتياط عند فتح الموقع محلياً بدون تشغيل البناء. */
  var data = window.DROLAB_DATA || (window.DroLab ? window.DroLab.defaults() : {});
  var contact = data.contact;
  var tz = (data.hours && data.hours.timezone) || "Asia/Amman";

  var ICONS = {
    drop:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3.5 4.2 6 7.4 6 10.2A6 6 0 0 1 6 13.2C6 10.4 8.5 7.2 12 3z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.4 12.6c.4-1.4 1.4-2.7 2.6-3.7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    shield:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    activity:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2.5-7 4 14 2.7-7H21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    heart:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.6 4.5 4.5 0 0 1 19.5 11c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.4V12l3.1 1.9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var DAY_ORDER = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  function $(sel, scope) {
    return (scope || document).querySelector(sel);
  }
  function $$(sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  }
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function waNumber() {
    return String(contact.whatsapp || "").replace(/\D/g, "");
  }
  function waLink(message) {
    return "https://wa.me/" + waNumber() + "?text=" + encodeURIComponent(message || "");
  }
  function telLink() {
    var raw = String(contact.phone || "").replace(/[^\d+]/g, "");
    return "tel:" + raw;
  }
   
  function socialLink(value) {
   var v = String(value || "").trim();
   if (!v) return "";
   if (/^https?:\/\//i.test(v)) return v;
   if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return "";
   return "https://" + v.replace(/^\/+/, "");
  }
   
  /* ---------- الوقت والتاريخ ---------- */
  function nowInLabTZ() {
    try {
      var fmt = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
      var parts = {};
      fmt.formatToParts(new Date()).forEach(function (p) {
        parts[p.type] = p.value;
      });
      var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      var hour = parseInt(parts.hour, 10);
      if (hour === 24) hour = 0;
      return { day: map[parts.weekday], minutes: hour * 60 + parseInt(parts.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function toMinutes(hhmm) {
    var bits = String(hhmm || "").split(":");
    return parseInt(bits[0] || 0, 10) * 60 + parseInt(bits[1] || 0, 10);
  }

  function formatTime(hhmm) {
    var m = toMinutes(hhmm);
    var h24 = Math.floor(m / 60) % 24;
    var min = m % 60;
    var suffix = h24 < 12 ? "ص" : "م";
    var h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ":" + (min < 10 ? "0" : "") + min + " " + suffix;
  }

  function daySchedule(dayIndex) {
    var days = (data.hours && data.hours.days) || [];
    for (var i = 0; i < days.length; i++) {
      if (days[i].day === dayIndex) return days[i];
    }
    return null;
  }

  function isOpenAt(dayIndex, minutes) {
    var sched = daySchedule(dayIndex);
    if (!sched || sched.closed) return false;
    var ranges = sched.ranges || [];
    for (var i = 0; i < ranges.length; i++) {
      var from = toMinutes(ranges[i].from);
      var to = toMinutes(ranges[i].to);
      if (to <= from) to += 24 * 60;
      if (minutes >= from && minutes < to) return true;
    }
    return false;
  }

  function findNextOpening(now) {
    for (var offset = 0; offset < 8; offset++) {
      var dayIndex = (now.day + offset) % 7;
      var sched = daySchedule(dayIndex);
      if (!sched || sched.closed) continue;
      var ranges = (sched.ranges || []).slice().sort(function (a, b) {
        return toMinutes(a.from) - toMinutes(b.from);
      });
      for (var i = 0; i < ranges.length; i++) {
        var from = toMinutes(ranges[i].from);
        if (offset > 0 || from > now.minutes) {
          return { day: dayIndex, offset: offset, from: ranges[i].from };
        }
      }
    }
    return null;
  }

  function renderStatus() {
    var now = nowInLabTZ();
    var open = isOpenAt(now.day, now.minutes);
    var topbar = $("#topbarStatus");
    var card = $("#statusCard");
    var title = $("#statusTitle");
    var sub = $("#statusSub");

    if (open) {
      var today = daySchedule(now.day);
      var closing = "";
      (today.ranges || []).forEach(function (r) {
        if (now.minutes >= toMinutes(r.from) && now.minutes < toMinutes(r.to)) closing = r.to;
      });
      if (topbar) {
        topbar.className = "topbar__status is-open";
        $(".topbar__statusText", topbar).textContent = "مفتوح الآن";
      }
      if (card) card.setAttribute("data-state", "open");
      if (title) title.textContent = "مفتوح الآن";
      if (sub) sub.textContent = closing ? "نستقبلك حتى " + formatTime(closing) : "نستقبلك الآن";
    } else {
      var next = findNextOpening(now);
      if (topbar) {
        topbar.className = "topbar__status is-closed";
        $(".topbar__statusText", topbar).textContent = "مغلق الآن";
      }
      if (card) card.setAttribute("data-state", "closed");
      if (title) title.textContent = "مغلق الآن";
      if (sub) {
        if (!next) {
          sub.textContent = "تابعنا على واتساب لمعرفة المواعيد";
        } else if (next.offset === 0) {
          sub.textContent = "نفتح اليوم الساعة " + formatTime(next.from);
        } else if (next.offset === 1) {
          sub.textContent = "نفتح غداً الساعة " + formatTime(next.from);
        } else {
          sub.textContent = "نفتح " + DAY_ORDER[next.day] + " الساعة " + formatTime(next.from);
        }
      }
    }
  }

  function renderHours() {
    var list = $("#hoursList");
    if (!list) return;
    var now = nowInLabTZ();
    var days = (data.hours && data.hours.days) || [];
    var ordered = days.slice().sort(function (a, b) { return a.day - b.day; });

    list.innerHTML = ordered
      .map(function (d) {
        var isToday = d.day === now.day;
        var text;
        if (d.closed || !d.ranges || !d.ranges.length) {
          text = '<span class="hours-list__closed">مغلق</span>';
        } else {
          text = d.ranges
            .map(function (r) {
              return '<span class="hours-list__time">' + esc(formatTime(r.from)) + " – " + esc(formatTime(r.to)) + "</span>";
            })
            .join("");
        }
        return (
          '<li class="hours-list__row' + (isToday ? " is-today" : "") + '">' +
            '<span class="hours-list__day">' + esc(d.label || DAY_ORDER[d.day]) +
              (isToday ? '<span class="hours-list__today">اليوم</span>' : "") +
            "</span>" +
            '<span class="hours-list__times">' + text + "</span>" +
          "</li>"
        );
      })
      .join("");
  }

  /* ---------- ملخص الدوام في التواصل والفوتر ---------- */
  function scheduleText(d) {
    if (!d || d.closed || !d.ranges || !d.ranges.length) return "";
    return d.ranges
      .slice()
      .sort(function (a, b) { return toMinutes(a.from) - toMinutes(b.from); })
      .map(function (r) { return formatTime(r.from) + " – " + formatTime(r.to); })
      .join(" · ");
  }

  function renderHoursSummary() {
    var days = ((data.hours && data.hours.days) || []).slice().sort(function (a, b) { return a.day - b.day; });
    if (!days.length) return;

    var open = days.filter(function (d) { return !d.closed && d.ranges && d.ranges.length; });
    var closed = days.filter(function (d) { return d.closed || !d.ranges || !d.ranges.length; });

    var contactEl = $("#contactHours");
    if (contactEl) {
      if (!open.length) {
        contactEl.textContent = "مغلق حالياً";
      } else {
        var schedules = open.map(scheduleText);
        var sameSchedule = schedules.every(function (s) { return s === schedules[0]; });
        if (sameSchedule) {
          contactEl.textContent = "يومياً " + schedules[0];
        } else {
          var now = nowInLabTZ();
          var today = null;
          days.forEach(function (d) { if (d.day === now.day) today = d; });
          if (today && !today.closed && today.ranges && today.ranges.length) {
            contactEl.textContent = "اليوم " + scheduleText(today);
          } else {
            contactEl.textContent = "مغلق اليوم";
          }
        }
      }
    }

    var noteEl = $("#contactHoursNote");
    if (noteEl) {
      var closedLabels = closed.map(function (d) { return d.label || DAY_ORDER[d.day]; });
      noteEl.textContent = closedLabels.length
        ? closedLabels.join("، ") + " مغلق"
        : (data.hours.note || "");
    }

    var footer = $("#footerHours");
    if (footer) {
      var groups = [];
      days.forEach(function (d) {
        var key = d.closed || !d.ranges || !d.ranges.length ? "__closed" : scheduleText(d);
        var last = groups[groups.length - 1];
        if (last && last.key === key) last.days.push(d);
        else groups.push({ key: key, days: [d] });
      });

      footer.innerHTML = groups
        .map(function (g) {
          var first = g.days[0];
          var last = g.days[g.days.length - 1];
          var label =
            g.days.length > 1
              ? (first.label || DAY_ORDER[first.day]) + " – " + (last.label || DAY_ORDER[last.day])
              : first.label || DAY_ORDER[first.day];
          if (g.key === "__closed") {
            return '<p class="footer__hours is-closed">' + esc(label) + " <span>مغلق</span></p>";
          }
          return (
            '<p class="footer__hours">' + esc(label) +
            ' <span>' + esc(g.key) + "</span></p>"
          );
        })
        .join("");
    }
  }

  /* ---------- الهوية والتواصل ---------- */
  function renderBrandAndContact() {
    var brand = data.brand || {};
    var titleEl = $(".hero__title");
    if (titleEl && brand.heroTitle) {
      var words = brand.heroTitle.split(" ");
      var last = words.pop();
      titleEl.innerHTML = esc(words.join(" ")) + ' <span class="hl">' + esc(last) + "</span>";
    }
    var heroText = $("#heroText");
    if (heroText && brand.heroText) heroText.textContent = brand.heroText;

    var caption = $(".hero__logoCaption");
    if (caption && brand.slogan) caption.textContent = brand.slogan;

    if (contact.address) {
      var addr = $("#contactAddress");
      if (addr) addr.textContent = contact.address;
      var topAddr = $(".topbar__group span");
      if (topAddr) topAddr.textContent = contact.address;
    }
    if (contact.city) {
      var city = $("#contactCity");
      if (city) city.textContent = contact.city;
    }

    var display = contact.phoneDisplay || contact.phone;
    ["#topbarPhone", "#heroPhone", "#contactPhone", "#footerPhone", "#mobilePhone", "#contactPhoneLink"].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      el.setAttribute("href", telLink());
      var span = el.querySelector("span");
      if (span) span.textContent = display;
      else if (el.id === "contactPhoneLink" || el.id === "footerPhone") el.textContent = display;
    });

    var mapUrl = contact.mapUrl || "#";
    ["#mapBtn", "#footerMap"].forEach(function (sel) {
      var el = $(sel);
      if (el) el.setAttribute("href", mapUrl);
    });

    [
      { sel: "#instagramBtn", url: socialLink(contact.instagram) },
      { sel: "#facebookBtn", url: socialLink(contact.facebook) }
    ].forEach(function (s) {
      var el = $(s.sel);
      if (!el) return;
      if (s.url) {
        el.setAttribute("href", s.url);
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });  

    $$("[data-wa]").forEach(function (el) {
      el.setAttribute("href", waLink(el.getAttribute("data-wa-msg") || "مرحباً درو لاب"));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    });

    var badges = $("#heroBadges");
    if (badges && brand.heroBadges) {
      badges.innerHTML = brand.heroBadges
        .map(function (b) {
          return (
            '<li><span class="hero__badgeIco">' + ICONS.check + "</span>" + esc(b) + "</li>"
          );
        })
        .join("");
    }

    var yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- العرض ---------- */
  function renderOffer() {
    var section = $("#offer");
    var offer = data.offer;
    if (!section || !offer) return;
    var navLink = $('.nav__link[href="#offer"]');
    if (!offer.active) {
      section.hidden = true;
      if (navLink) navLink.hidden = true;
      return;
    }
    section.hidden = false;
    if (navLink) navLink.hidden = false;

    var eyebrow = $("#offerEyebrow");
    if (eyebrow) eyebrow.innerHTML = '<span class="eyebrow__dot"></span>' + esc(offer.eyebrow || "عرض هذا الشهر");
    var title = $("#offerTitle");
    if (title) title.textContent = offer.title || "";
    var subtitle = $("#offerSubtitle");
    if (subtitle) subtitle.textContent = offer.subtitle || "";
    var text = $("#offerText");
    if (text) text.textContent = offer.description || "";

    var count = $("#offerCount");
    if (count) count.textContent = String(offer.count != null ? offer.count : (offer.items || []).length);

    var tests = $("#offerTests");
    if (tests) {
      tests.innerHTML = (offer.items || [])
        .map(function (item) {
          return (
            '<span class="offer__chip" title="' + esc(item.items) + '">' +
              '<span class="offer__chipDot"></span>' + esc(item.group) +
            "</span>"
          );
        })
        .join("");
    }

    var cta = $("#offerCta");
    if (cta) {
      cta.setAttribute("data-wa-msg", offer.whatsappMessage || "مرحباً درو لاب، أرغب بحجز " + (offer.title || ""));
      cta.setAttribute("href", waLink(offer.whatsappMessage || "مرحباً درو لاب"));
      cta.setAttribute("target", "_blank");
      cta.setAttribute("rel", "noopener");
      cta.childNodes[0].nodeValue = (offer.cta || "احجز الباقة عبر واتساب") + " ";
    }
  }

  /* ---------- الباقات ---------- */
  function renderPackages() {
    var grid = $("#packagesGrid");
    if (!grid) return;
    var packages = data.packages || [];
    var waBase = contact.whatsapp;

    if (!packages.length) {
      grid.innerHTML = '<p class="packages__empty">سيتم الإعلان عن الباقات قريباً.</p>';
      return;
    }

    grid.innerHTML = packages
      .map(function (pkg) {
        var hasPrice = pkg.price !== "" && pkg.price != null;
        var oldPrice = pkg.oldPrice !== "" && pkg.oldPrice != null;
        var icon = ICONS[pkg.icon] || ICONS.drop;
        var msg = "مرحباً درو لاب، أرغب بحجز " + (pkg.name || "");
        var tests = (pkg.tests || [])
          .map(function (t) {
            return (
              '<li class="pkg-test">' +
                '<span class="pkg-test__group">' + esc(t.group) + "</span>" +
                (t.items ? '<span class="pkg-test__items" dir="ltr">' + esc(t.items) + "</span>" : "") +
              "</li>"
            );
          })
          .join("");

        return (
          '<article class="package' + (pkg.featured ? " package--featured" : "") + ' reveal">' +
            '<div class="package__head">' +
              '<span class="package__icon">' + icon + "</span>" +
              (pkg.badge ? '<span class="package__badge">' + esc(pkg.badge) + "</span>" : "") +
            "</div>" +
            '<h3 class="package__name">' + esc(pkg.name) + "</h3>" +
            (pkg.description ? '<p class="package__desc">' + esc(pkg.description) + "</p>" : "") +
            '<ul class="package__tests">' + tests + "</ul>" +
            '<div class="package__footer">' +
              (hasPrice
                ? '<div class="package__price"><strong>' + esc(pkg.price) + ' د.أ</strong>' +
                  (oldPrice ? '<s>' + esc(pkg.oldPrice) + " د.أ</s>" : "") + "</div>"
                : "") +
              '<a class="btn btn--wa btn--block" href="' + waLink(msg) + '" target="_blank" rel="noopener">' +
                '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 1.67c2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.42 5.83c0 4.54-3.7 8.24-8.25 8.24a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.25 8.24-8.25zm4.52 10.33c-.25-.12-1.47-.72-1.7-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.35-.76-1.85-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.16 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.11-.23-.17-.48-.29z" fill="currentColor"/></svg>' +
                "احجز عبر واتساب</a>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* ---------- واجهة التنقل ---------- */
  function setupHeader() {
    var header = $("#siteHeader");
    var menuBtn = $("#menuBtn");
    var nav = $("#nav");

    function onScroll() {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        menuBtn.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        document.body.classList.toggle("nav-open", open);
      });
      $$(".nav__link", nav).forEach(function (link) {
        link.addEventListener("click", function () {
          nav.classList.remove("is-open");
          menuBtn.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
          document.body.classList.remove("nav-open");
        });
      });
    }

    var sections = $$("main section[id]");
    var links = $$(".nav__link");
    if ("IntersectionObserver" in window && sections.length) {
      var spy = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            links.forEach(function (l) {
              l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id);
            });
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      sections.forEach(function (s) { spy.observe(s); });
    }
  }

  function setupReveal() {
    var items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  function applyData(next) {
    if (!next) return;
    data = next;
    contact = data.contact || {};
    tz = (data.hours && data.hours.timezone) || "Asia/Amman";

    renderBrandAndContact();
    renderOffer();
    renderPackages();
    renderHours();
    renderHoursSummary();
    renderStatus();
    setupReveal();
  }

  function init() {
    /* المحتوى موجود مسبقاً في content-data.js — عرض واحد فقط بدون أي جلب */
    applyData(data);
    setupHeader();

    window.setInterval(function () {
      renderStatus();
      renderHours();
    }, 60000);
  }

  /* السكربت في نهاية body، لذا كل العناصر جاهزة ويمكن العرض قبل أول paint */
  if (document.getElementById("packagesGrid")) {
    init();
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
