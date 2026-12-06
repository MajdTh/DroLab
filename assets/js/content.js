/* ============================================================
   DroLab — content.js
   البيانات الافتراضية + قارئ Google Sheets.
   الموقع يقرأ الجدول إن كان معرّفه مضبوطاً في sheet-config.js،
   وإلا (أو عند تعذّر الاتصال) يستخدم هذه القيم الافتراضية.
   ============================================================ */
(function () {
  "use strict";

  var DEFAULTS = {
    version: 2,

    brand: {
      nameAr: "درو لاب",
      nameEn: "DroLab",
      slogan: "دقة في النتائج، راحة في البال",
      tagline: "مختبر طبي متكامل في مرج الحمام – دوار العلم",
      heroTitle: "صحتك تستحق نتائج تطمّنك",
      heroText:
        "في درو لاب نجمع بين دقة التحاليل، سرعة النتائج، وفريق يشرح لك كل خطوة. زورنا في مرج الحمام – دوار العلم – مجمع عابدين.",
      heroBadges: ["نتائج دقيقة", "فريق متخصص", "خدمة سريعة"]
    },

    contact: {
      phone: "+962772606151",
      phoneDisplay: "+962 7 7260 6151",
      whatsapp: "962772606151",
      address: "مرج الحمام، دوار العلم، مجمع عابدين",
      city: "عمّان، الأردن",
      mapUrl: "https://maps.app.goo.gl/TH6nN2cv46npkxBN9",
      email: "",
      instagram: "",
      facebook: ""
    },

    hours: {
      timezone: "Asia/Amman",
      note: "نستقبلكم طوال أيام الأسبوع ما عدا الجمعة",
      days: [
        { day: 0, label: "الأحد", closed: false, ranges: [{ from: "08:15", to: "22:00" }] },
        { day: 1, label: "الاثنين", closed: false, ranges: [{ from: "08:15", to: "22:00" }] },
        { day: 2, label: "الثلاثاء", closed: false, ranges: [{ from: "08:15", to: "22:00" }] },
        { day: 3, label: "الأربعاء", closed: false, ranges: [{ from: "08:15", to: "22:00" }] },
        { day: 4, label: "الخميس", closed: false, ranges: [{ from: "08:15", to: "22:00" }] },
        { day: 5, label: "الجمعة", closed: true, ranges: [] },
        { day: 6, label: "السبت", closed: false, ranges: [{ from: "08:15", to: "22:00" }] }
      ]
    },

    offer: {
      active: true,
      eyebrow: "عرض هذا الشهر",
      title: "اطمن على سكرك!",
      subtitle: "باقة السكري المتكاملة",
      description:
        "تقييم شامل لمستويات السكر ومقاومة الإنسولين ووظائف الكلى والكبد والدهون، مع متابعة دقيقة تساعدك أنت وطبيبك على اتخاذ القرار الصحيح.",
      items: [
        { group: "دهون الجسم", items: "Cholesterol – Triglycerides – HDL – LDL" },
        { group: "وظائف الكلى", items: "Creatinine – Urea – Uric" },
        { group: "الزلال", items: "Microalbuminuria" },
        { group: "سكر التراكمي", items: "HbA1c" },
        { group: "سكر الصيام", items: "FBS" },
        { group: "إنزيمات الكبد", items: "AST – ALT" },
        { group: "الأنسولين", items: "Insulin" },
        { group: "مقاومة الإنسولين", items: "Insulin resistance" },
        { group: "فحص البول", items: "Urine" }
      ],
      cta: "احجز الباقة عبر واتساب",
      whatsappMessage: "مرحباً درو لاب، أرغب بحجز باقة السكري المتكاملة"
    },

    packages: [
      {
        id: "diabetes",
        name: "باقة السكري",
        badge: "الأكثر طلباً",
        featured: true,
        icon: "drop",
        price: "",
        oldPrice: "",
        description: "فحص متكامل لمتابعة السكري ومقاومة الإنسولين ووظائف الأعضاء.",
        tests: [
          { group: "دهون الجسم", items: "Cholesterol – Triglycerides – HDL – LDL" },
          { group: "وظائف الكلى", items: "Creatinine – Urea – Uric" },
          { group: "الزلال", items: "Microalbuminuria" },
          { group: "سكر التراكمي", items: "HbA1c" },
          { group: "سكر الصيام", items: "FBS" },
          { group: "إنزيمات الكبد", items: "AST – ALT" },
          { group: "الأنسولين", items: "Insulin" },
          { group: "مقاومة الإنسولين", items: "Insulin resistance" },
          { group: "فحص البول", items: "Urine" }
        ]
      },
      {
        id: "full-check",
        name: "باقة الفحص الشامل",
        badge: "",
        featured: false,
        icon: "shield",
        price: "",
        oldPrice: "",
        description: "صورة عامة عن صحتك تشمل الدم والسكر والدهون والكبد والكلى.",
        tests: [
          { group: "صورة الدم الكاملة", items: "CBC" },
          { group: "سكر الصيام", items: "FBS" },
          { group: "السكر التراكمي", items: "HbA1c" },
          { group: "دهون الجسم", items: "Cholesterol – Triglycerides – HDL – LDL" },
          { group: "وظائف الكلى", items: "Creatinine – Urea – Uric" },
          { group: "وظائف الكبد", items: "AST – ALT" },
          { group: "الغدة الدرقية", items: "TSH" },
          { group: "فحص البول", items: "Urine" }
        ]
      },
      {
        id: "thyroid",
        name: "باقة الغدة الدرقية",
        badge: "",
        featured: false,
        icon: "activity",
        price: "",
        oldPrice: "",
        description: "تقييم كامل لوظائف الغدة الدرقية ومتابعة الخمول أو النشاط.",
        tests: [
          { group: "هرمون الغدة المنشط", items: "TSH" },
          { group: "هرمون T3 الحر", items: "FT3" },
          { group: "هرمون T4 الحر", items: "FT4" },
          { group: "أجسام مضادة للغدة", items: "Anti-TPO" },
          { group: "صورة الدم الكاملة", items: "CBC" },
          { group: "فيتامين د", items: "Vitamin D" }
        ]
      },
      {
        id: "women",
        name: "باقة صحة المرأة",
        badge: "",
        featured: false,
        icon: "heart",
        price: "",
        oldPrice: "",
        description: "فحوصات مختارة بعناية لمتابعة الطاقة والحديد والفيتامينات.",
        tests: [
          { group: "صورة الدم الكاملة", items: "CBC" },
          { group: "مخزون الحديد", items: "Ferritin" },
          { group: "فيتامين د", items: "Vitamin D" },
          { group: "فيتامين ب12", items: "Vitamin B12" },
          { group: "هرمون الغدة", items: "TSH" },
          { group: "الكالسيوم", items: "Calcium" },
          { group: "فحص البول", items: "Urine" }
        ]
      }
    ]
  };

  var DAY_LABELS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var DAY_ALIASES = {
    "الاحد": 0, "احد": 0, "الأحد": 0,
    "الاثنين": 1, "الإثنين": 1, "اثنين": 1,
    "الثلاثاء": 2, "ثلاثاء": 2,
    "الاربعاء": 3, "اربعاء": 3, "الأربعاء": 3,
    "الخميس": 4, "خميس": 4,
    "الجمعه": 5, "جمعه": 5, "الجمعة": 5,
    "السبت": 6, "سبت": 6,
    "sunday": 0, "monday": 1, "tuesday": 2, "wednesday": 3,
    "thursday": 4, "friday": 5, "saturday": 6
  };

  var ICON_ALIASES = {
    "قطره": "drop", "سكري": "drop", "دم": "drop",
    "درع": "shield", "حصانة": "shield", "شامل": "shield",
    "نشاط": "activity", "غده": "activity", "موجات": "activity",
    "قلب": "heart", "صحه": "heart", "نساء": "heart"
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function cell(row, index) {
    if (!row || index >= row.length) return "";
    var v = row[index];
    return v == null ? "" : String(v);
  }

  function clean(value) {
    return String(value == null ? "" : value).replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
  }

  /** توحيد النص العربي لمقارنة العناوين بأمان */
  function normKey(value) {
    return clean(value)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[\s:：\-–—_()\[\]{}.,،؛;\/\\"'«»]/g, "")
      .toLowerCase();
  }

  function parseBool(value, fallback) {
    var k = normKey(value);
    if (!k) return fallback;
    if (k === "نعم" || k === "true" || k === "1" || k === "yes" || k === "y" ||
        k === "مفعل" || k === "مفعله" || k === "فعال" || k === "فعاله" || k === "نشط") {
      return true;
    }
    if (k === "لا" || k === "false" || k === "0" || k === "no" || k === "n" ||
        k === "معطل" || k === "معطله" || k === "غيرمفعل" || k === "غيرمفعله" || k === "متوقف") {
      return false;
    }
    return fallback;
  }

  function toAsciiDigits(str) {
    return String(str)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function timeFromParts(h, m, suffix) {
    var s = String(suffix || "").toLowerCase().replace(/\./g, "").replace(/\s+/g, "");
    var hour = parseInt(h, 10);
    var min = parseInt(m == null || m === "" ? 0 : m, 10);
    if (isNaN(hour) || isNaN(min)) return "";
    var isPm = s === "pm" || s === "م" || s === "مساء" || s === "مساءا" || s === "مساءً";
    var isAm = s === "am" || s === "ص" || s === "صباحا" || s === "صباحاً";
    if (isPm && hour < 12) hour += 12;
    if (isAm && hour === 12) hour = 0;
    if (hour > 23 || hour < 0 || min > 59 || min < 0) return "";
    return pad2(hour) + ":" + pad2(min);
  }

  /** يقبل 08:15 و8:15 ص و08:15:00 AM والوقت كرقم من Google Sheets */
  function parseTimeCell(raw) {
    var s = toAsciiDigits(clean(raw));
    if (!s) return "";

    if (/^\d+(\.\d+)?$/.test(s)) {
      var num = parseFloat(s);
      if (num >= 0 && num < 1) {
        var mins = Math.round(num * 1440) % 1440;
        return pad2(Math.floor(mins / 60)) + ":" + pad2(mins % 60);
      }
      if (num >= 1 && num < 24) return timeFromParts(num, 0, "");
      return "";
    }

    var m = s.match(/(\d{1,2})\s*[:.]\s*(\d{1,2})(?:\s*[:.]\s*(\d{1,2}))?\s*(am|pm|a\.m\.|p\.m\.|ص|م|صباح[اً]?|مساء[اً]?)?/i);
    if (m) return timeFromParts(m[1], m[2], m[4]);

    m = s.match(/^(\d{1,2})\s*(am|pm|ص|م|صباح[اً]?|مساء[اً]?)?$/i);
    if (m) return timeFromParts(m[1], 0, m[2]);

    return "";
  }

  function toMinutes(hhmm) {
    var bits = String(hhmm || "").split(":");
    return parseInt(bits[0] || 0, 10) * 60 + parseInt(bits[1] || 0, 10);
  }

  function dayIndexOf(value) {
    var k = normKey(value);
    return Object.prototype.hasOwnProperty.call(DAY_ALIASES, k) ? DAY_ALIASES[k] : -1;
  }

  /* ---------------- CSV ---------------- */

  function parseCsv(text) {
    var src = String(text == null ? "" : text);
    if (src.charCodeAt(0) === 0xFEFF) src = src.slice(1);
    src = src.replace(/\r\n?/g, "\n");
    var rows = [];
    var row = [];
    var field = "";
    var quoted = false;
    var i;
    var ch;

    for (i = 0; i < src.length; i++) {
      ch = src[i];
      if (quoted) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            quoted = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
    if (field !== "" || row.length) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  /* ---------------- ساعات الدوام ---------------- */

  function parseHours(rows) {
    var out = clone(DEFAULTS.hours);
    var byDay = {};
    out.days.forEach(function (d) { byDay[d.day] = d; });

    (rows || []).forEach(function (row) {
      var idx = dayIndexOf(cell(row, 0));
      if (idx === -1) return;

      var closed = parseBool(cell(row, 1), false);
      var ranges = [];
      [[2, 3], [4, 5]].forEach(function (pair) {
        var from = parseTimeCell(cell(row, pair[0]));
        var to = parseTimeCell(cell(row, pair[1]));
        if (from && to && toMinutes(to) !== toMinutes(from)) {
          ranges.push({ from: from, to: to });
        }
      });
      ranges.sort(function (a, b) { return toMinutes(a.from) - toMinutes(b.from); });

      if (!ranges.length) closed = true;
      byDay[idx] = {
        day: idx,
        label: DAY_LABELS[idx],
        closed: closed,
        ranges: closed ? [] : ranges
      };
    });

    out.days = out.days.map(function (d) { return byDay[d.day] || d; });
    return out;
  }

  /* ---------------- بيانات الموقع ---------------- */

  var SITE_KEYS = {
    slogan: "الشعار النصي",
    heroTitle: "عنوان الواجهة",
    heroText: "نص الواجهة",
    heroBadges: "شارات الواجهة",
    phone: "الهاتف",
    phoneDisplay: "الهاتف للعرض",
    whatsapp: "واتساب",
    address: "العنوان",
    city: "المدينة",
    mapUrl: "رابط الخريطة",
    email: "البريد الإلكتروني",
    instagram: "إنستغرام",
    facebook: "فيسبوك",
    hoursNote: "ملاحظة الدوام"
  };

  function keyMap(definitions) {
    var map = {};
    Object.keys(definitions).forEach(function (field) {
      map[normKey(definitions[field])] = field;
    });
    return map;
  }

  var SITE_MAP = keyMap(SITE_KEYS);

  function parseSite(rows) {
    var found = {};
    (rows || []).forEach(function (row) {
      var key = normKey(cell(row, 0));
      if (!key || !Object.prototype.hasOwnProperty.call(SITE_MAP, key)) return;
      var value = clean(cell(row, 1));
      if (value !== "") found[SITE_MAP[key]] = value;
    });
    return found;
  }

  function applySite(data, site) {
    if (!site) return;
    if (site.slogan) data.brand.slogan = site.slogan;
    if (site.heroTitle) data.brand.heroTitle = site.heroTitle;
    if (site.heroText) data.brand.heroText = site.heroText;
    if (site.heroBadges) {
      var badges = site.heroBadges.split(/\s*[،,|]\s*/).filter(function (b) { return b; });
      if (badges.length) data.brand.heroBadges = badges;
    }
    ["phone", "phoneDisplay", "whatsapp", "address", "city", "mapUrl", "email", "instagram", "facebook"].forEach(function (field) {
      if (site[field]) data.contact[field] = site[field];
    });
    if (site.hoursNote) data.hours.note = site.hoursNote;
  }

  /* ---------------- العرض المميز ---------------- */

  var OFFER_KEYS = {
    active: "مفعل",
    eyebrow: "الشارة",
    title: "العنوان",
    subtitle: "العنوان الفرعي",
    description: "الوصف",
    cta: "زر الحجز",
    whatsappMessage: "رسالة واتساب",
    count: "عدد الفحوصات"
  };

  var OFFER_MAP = keyMap(OFFER_KEYS);

  function testsFromRows(rows, startIndex) {
    var items = [];
    (rows || []).slice(startIndex).forEach(function (row) {
      var group = clean(cell(row, 0));
      var value = clean(cell(row, 1));
      if (!group && !value) return;
      if (group.charAt(0) === "#") return;
      if (normKey(group) === normKey("المجموعة")) return;
      if (!group) return;
      items.push({ group: group, items: value });
    });
    return items;
  }

  function parseOffer(rows) {
    var out = clone(DEFAULTS.offer);
    var headerIndex = -1;
    var found = {};

    (rows || []).some(function (row, index) {
      if (normKey(cell(row, 0)) === normKey("المجموعة")) {
        headerIndex = index;
        return true;
      }
      var key = normKey(cell(row, 0));
      if (key && Object.prototype.hasOwnProperty.call(OFFER_MAP, key)) {
        var value = clean(cell(row, 1));
        if (value !== "") found[OFFER_MAP[key]] = value;
      }
      return false;
    });

    if (Object.prototype.hasOwnProperty.call(found, "active")) {
      out.active = parseBool(found.active, out.active);
    }
    ["eyebrow", "title", "subtitle", "description", "cta", "whatsappMessage"].forEach(function (field) {
     if (found[field]) out[field] = found[field];
    });

    if (found.count !== undefined) {
      var count = Number(found.count);
      if (isFinite(count) && count >= 0 && Math.floor(count) === count) out.count = count;
    }

    if (headerIndex !== -1) {
      var items = testsFromRows(rows, headerIndex + 1);
      if (items.length) out.items = items;
    }
    return out;
  }

  /* ---------------- الباقات ---------------- */

  var PACKAGE_KEYS = {
    name: "اسم الباقة",
    description: "الوصف",
    badge: "الشارة",
    price: "السعر",
    oldPrice: "السعر قبل الخصم",
    icon: "الأيقونة",
    featured: "مميزة"
  };

  var PACKAGE_MAP = keyMap(PACKAGE_KEYS);

  function parsePackagesIndex(rows) {
    var list = [];
    (rows || []).forEach(function (row, index) {
      var tab = clean(cell(row, 0));
      if (!tab) return;
      if (tab.charAt(0) === "#") return;
      var key = normKey(tab);
      if (key === normKey("اسم التبويب") || key === normKey("البيان") || key === normKey("الباقات")) return;

      var active = parseBool(cell(row, 2), true);
      if (!active) return;

      var order = parseFloat(toAsciiDigits(clean(cell(row, 1))));
      list.push({ tab: tab, order: isNaN(order) ? 1000 + index : order });
    });
    list.sort(function (a, b) { return a.order - b.order; });
    return list;
  }

  function parsePackage(rows, index, tabName) {
    var headerIndex = -1;
    (rows || []).some(function (row, i) {
      if (normKey(cell(row, 0)) === normKey("المجموعة")) {
        headerIndex = i;
        return true;
      }
      return false;
    });

    var limit = headerIndex === -1 ? rows.length : headerIndex;
    var found = {};
    for (var i = 0; i < limit; i++) {
      var key = normKey(cell(rows[i], 0));
      if (!key || !Object.prototype.hasOwnProperty.call(PACKAGE_MAP, key)) continue;
      var value = clean(cell(rows[i], 1));
      if (value !== "") found[PACKAGE_MAP[key]] = value;
    }

    var items = headerIndex === -1 ? [] : testsFromRows(rows, headerIndex + 1);
    if (!Object.keys(found).length && !items.length) return null;

    var iconRaw = normKey(found.icon || "");
    var icon = ICON_ALIASES[iconRaw] || found.icon || "drop";
    if (!/^(drop|shield|activity|heart)$/.test(icon)) icon = "drop";

    return {
      id: "pkg-" + (index + 1),
      name: found.name || tabName,
      badge: found.badge || "",
      featured: parseBool(found.featured, false),
      icon: icon,
      price: found.price || "",
      oldPrice: found.oldPrice || "",
      description: found.description || "",
      tests: items
    };
  }

  /* ---------------- الاتصال بـ Google Sheets ---------------- */

  function sheetConfig() {
    return (typeof window !== "undefined" && window.DROLAB_SHEET) || {};
  }

  function sheetId() {
    var cfg = sheetConfig();
    return clean(cfg.id || "");
  }

  function tabName(key, fallback) {
    var tabs = sheetConfig().tabs || {};
    return clean(tabs[key] || fallback);
  }

  function sheetUrl(name) {
    return (
      "https://docs.google.com/spreadsheets/d/" +
      encodeURIComponent(sheetId()) +
      "/gviz/tq?tqx=out:csv&sheet=" +
      encodeURIComponent(name) +
      "&t=" + Date.now()
    );
  }

  function fetchTab(name, timeoutMs) {
    if (!sheetId()) return Promise.reject(new Error("لم يتم ضبط معرّف جدول Google Sheets"));

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = window.setTimeout(function () {
      if (controller) controller.abort();
    }, timeoutMs || 15000);

    return fetch(sheetUrl(name), {
      method: "GET",
      cache: "no-store",
      signal: controller ? controller.signal : undefined
    })
      .then(function (response) {
        if (!response.ok) throw new Error("تعذّر تحميل تبويب " + name + " (HTTP " + response.status + ")");
        return response.text();
      })
      .then(function (text) {
        if (/^\s*</.test(text)) throw new Error("التبويب " + name + " غير موجود أو غير منشور");
        return parseCsv(text);
      })
      .then(function (rows) {
        window.clearTimeout(timer);
        return rows;
      })
      .catch(function (err) {
        window.clearTimeout(timer);
        throw err;
      });
  }

  function loadRemote() {
    if (!sheetId()) return Promise.resolve(null);

    var packagesTab = tabName("packages", "الباقات");
    var hoursTab = tabName("hours", "ساعات الدوام");
    var siteTab = tabName("site", "بيانات الموقع");
    var offerTab = tabName("offer", "العرض المميز");

    var hoursPromise = fetchTab(hoursTab).catch(function () { return null; });
    var sitePromise = fetchTab(siteTab).catch(function () { return null; });
    var offerPromise = fetchTab(offerTab).catch(function () { return null; });

    var packagesPromise = fetchTab(packagesTab)
      .then(function (rows) {
        var list = parsePackagesIndex(rows);
        if (!list.length) return [];
        return Promise.all(
          list.map(function (entry, index) {
            return fetchTab(entry.tab)
              .then(function (packageRows) { return parsePackage(packageRows, index, entry.tab); })
              .catch(function () { return null; });
          })
        ).then(function (packages) {
          return packages.filter(function (pkg) { return !!pkg; });
        });
      })
      .catch(function () { return []; });

    return Promise.all([hoursPromise, sitePromise, offerPromise, packagesPromise]).then(function (result) {
      var out = clone(DEFAULTS);
      if (result[0]) out.hours = parseHours(result[0]);
      if (result[1]) applySite(out, parseSite(result[1]));
      if (result[2]) out.offer = parseOffer(result[2]);
      if (result[3] && result[3].length) out.packages = result[3];
      return out;
    });
  }

  /* ---------------- الواجهة العامة ---------------- */

  window.DroLab = {
    defaults: function () { return clone(DEFAULTS); },
    isConfigured: function () { return !!sheetId(); },
    loadRemote: loadRemote,
    load: function () {
      return loadRemote().then(function (remote) { return remote || clone(DEFAULTS); });
    },

    /* أدوات مفيدة للاختبار والصيانة */
    _parse: {
      csv: parseCsv,
      hours: parseHours,
      site: parseSite,
      offer: parseOffer,
      packagesIndex: parsePackagesIndex,
      package: parsePackage,
      time: parseTimeCell
    }
  };
})();
