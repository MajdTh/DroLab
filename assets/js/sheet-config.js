/* ============================================================
   DroLab — sheet-config.js
   اربط الموقع بجدول Google Sheets من هنا.

   الخطوات:
   1) ارفع ملف DroLab-Sheet.xlsx إلى Google Drive وافتحه بـ Google Sheets.
   2) شارك الجدول: Share ← General access ← Anyone with the link ← Viewer.
   3) انسخ المعرّف من رابط الجدول:
      https://docs.google.com/spreadsheets/d/【المعرّف】/edit
      https://docs.google.com/spreadsheets/d/1XMJ9R0YbgTBzG4VnKF7MnF-EnKCzQcaRfIlRXu330ag/edit?usp=sharing
   4) الصق المعرّف بين علامتي التنصيص في id بالأسفل.
   5) ارفع ملفات الموقع إلى الاستضافة.

   ملاحظة: اترك id فارغاً ليعمل الموقع بالبيانات الافتراضية المدمجة.
   ============================================================ */
window.DROLAB_SHEET = {
  id: "1XMJ9R0YbgTBzG4VnKF7MnF-EnKCzQcaRfIlRXu330ag",

  /* أسماء تبويبات الجدول — غيّرها فقط إذا غيّرت أسماء التبويبات فعلاً */
  tabs: {
    packages: "الباقات",
    hours: "ساعات الدوام",
    site: "بيانات الموقع",
    offer: "العرض المميز"
  }
};
