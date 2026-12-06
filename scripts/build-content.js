#!/usr/bin/env node
/* ============================================================
   DroLab — build-content.js
   Converts content/*.json (edited with Pages CMS) into
   assets/js/content-data.js, which index.html loads before
   main.js. Runs in GitHub Actions before the Pages deploy.

   Usage: node scripts/build-content.js
   ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const CONTENT = path.join(ROOT, "content");
const OUT = path.join(ROOT, "assets", "js", "content-data.js");
const INDEX = path.join(ROOT, "index.html");

const DAYS = [
  ["sunday", "الأحد"],
  ["monday", "الاثنين"],
  ["tuesday", "الثلاثاء"],
  ["wednesday", "الأربعاء"],
  ["thursday", "الخميس"],
  ["friday", "الجمعة"],
  ["saturday", "السبت"]
];

const ICONS = ["drop", "shield", "activity", "heart"];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function fail(message) {
  console.error("build-content: " + message);
  process.exit(1);
}

function readJson(name) {
  const file = path.join(CONTENT, name);
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (err) {
    fail("cannot read " + path.relative(ROOT, file) + " (" + err.code + ")");
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    fail(path.relative(ROOT, file) + " is not valid JSON: " + err.message);
  }
}

function text(value) {
  return String(value == null ? "" : value).trim();
}

function requireText(value, label) {
  const out = text(value);
  if (!out) fail("missing required value: " + label);
  return out;
}

function normRanges(list, label) {
  if (!Array.isArray(list)) fail(label + " must be a list of time ranges");
  const ranges = [];
  list.forEach((range, index) => {
    const from = text(range && range.from);
    const to = text(range && range.to);
    if (!from && !to) return;
    if (!TIME_RE.test(from)) {
      fail(label + "[" + index + "].from must be HH:MM (got \"" + from + "\")");
    }
    if (!TIME_RE.test(to)) {
      fail(label + "[" + index + "].to must be HH:MM (got \"" + to + "\")");
    }
    ranges.push({ from: from, to: to });
  });
  ranges.sort(function (a, b) { return a.from.localeCompare(b.from); });
  return ranges;
}

function buildHours(src) {
  if (!src || typeof src !== "object") fail("content/hours.json must be an object");
  const daysSrc = src.days || {};
  const days = DAYS.map(function (entry, index) {
    const key = entry[0];
    const label = entry[1];
    const day = daysSrc[key];
    if (!day || typeof day !== "object") fail("content/hours.json is missing days." + key);
    const closed = Boolean(day.closed);
    const ranges = normRanges(closed ? [] : day.ranges, "days." + key + ".ranges");
    return {
      day: index,
      label: label,
      closed: closed || ranges.length === 0,
      ranges: closed || ranges.length === 0 ? [] : ranges
    };
  });
  return {
    timezone: text(src.timezone) || "Asia/Amman",
    note: text(src.note),
    days: days
  };
}

function buildOffer(src) {
  if (!src || typeof src !== "object") fail("content/offer.json must be an object");
  const items = Array.isArray(src.items) ? src.items : [];
  const cleanItems = items
    .map(function (item) {
      return { group: text(item && item.group), items: text(item && item.items) };
    })
    .filter(function (item) { return item.group || item.items; });

  let count;
  const raw = src.count;
  if (raw !== null && raw !== undefined && String(raw).trim() !== "") {
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) fail("offer.count must be a positive number or empty");
    count = Math.floor(n);
  } else {
    count = cleanItems.length;
  }

  return {
    active: src.active !== false,
    eyebrow: text(src.eyebrow),
    title: text(src.title),
    subtitle: text(src.subtitle),
    description: text(src.description),
    items: cleanItems,
    count: count,
    cta: text(src.cta),
    whatsappMessage: text(src.whatsappMessage)
  };
}

function buildPackages(src) {
  if (!Array.isArray(src)) fail("content/packages.json must be a top-level list");
  if (!src.length) fail("content/packages.json must contain at least one package");

  return src.map(function (pkg, index) {
    if (!pkg || typeof pkg !== "object") fail("packages[" + index + "] must be an object");
    const icon = text(pkg.icon);
    const tests = (Array.isArray(pkg.tests) ? pkg.tests : [])
      .map(function (test) {
        return { group: text(test && test.group), items: text(test && test.items) };
      })
      .filter(function (test) { return test.group || test.items; });

    return {
      id: "pkg-" + (index + 1),
      name: requireText(pkg.name, "packages[" + index + "].name"),
      badge: text(pkg.badge),
      featured: Boolean(pkg.featured),
      icon: ICONS.indexOf(icon) !== -1 ? icon : "drop",
      price: text(pkg.price),
      oldPrice: text(pkg.oldPrice),
      description: text(pkg.description),
      tests: tests
    };
  });
}

function main() {
  const site = readJson("site.json");
  const hours = readJson("hours.json");
  const offer = readJson("offer.json");
  const packages = readJson("packages.json");

  if (!site || typeof site !== "object") fail("content/site.json must be an object");
  const brand = site.brand || {};
  const contact = site.contact || {};

  const heroBadges = Array.isArray(brand.heroBadges) ? brand.heroBadges : [];

  const data = {
    version: 3,
    brand: {
      nameAr: text(brand.nameAr),
      nameEn: text(brand.nameEn),
      slogan: text(brand.slogan),
      tagline: text(brand.tagline),
      heroTitle: requireText(brand.heroTitle, "brand.heroTitle"),
      heroText: requireText(brand.heroText, "brand.heroText"),
      heroBadges: heroBadges.map(text).filter(Boolean)
    },
    contact: {
      phone: requireText(contact.phone, "contact.phone"),
      phoneDisplay: text(contact.phoneDisplay),
      whatsapp: requireText(contact.whatsapp, "contact.whatsapp"),
      address: text(contact.address),
      city: text(contact.city),
      mapUrl: text(contact.mapUrl),
      email: text(contact.email),
      instagram: text(contact.instagram),
      facebook: text(contact.facebook)
    },
    hours: buildHours(hours),
    offer: buildOffer(offer),
    packages: buildPackages(packages)
  };

  const json = JSON.stringify(data, null, 2);
  const hash = crypto.createHash("sha1").update(json).digest("hex").slice(0, 10);

  const output = [
    "/* ============================================================",
    "   DroLab — content-data.js",
    "   تم إنشاؤه تلقائياً من content/*.json بواسطة scripts/build-content.js",
    "   لا تعدّله يدوياً — عدّل الملفات في content/ عبر Pages CMS.",
    "   ============================================================ */",
    "window.DROLAB_DATA = " + json + ";",
    "window.DROLAB_DATA_VERSION = \"" + hash + "\";",
    ""
  ].join("\n");

  fs.writeFileSync(OUT, output, "utf8");

  let html = fs.readFileSync(INDEX, "utf8");
  const tag = /(<script\s+src="assets\/js\/content-data\.js)(\?v=[^"]*)?(\")/;
  if (!tag.test(html)) {
    fail("index.html must load assets/js/content-data.js before main.js");
  }
  html = html.replace(tag, "$1?v=" + hash + "$3");
  fs.writeFileSync(INDEX, html, "utf8");

  console.log("build-content: wrote " + path.relative(ROOT, OUT) + " (version " + hash + ")");
  console.log(
    "build-content: " + data.packages.length + " packages, " +
    data.offer.items.length + " offer tests, " + data.hours.days.length + " days"
  );
}

main();
