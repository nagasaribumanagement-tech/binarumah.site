/* ============================================================
   BINARUMAH.SITE — GA4 intent-event tracking (GTM-only)
   - GA4 G-RYK3F6GNT0 dipasang melalui GTM-559HHV25; tiada gtag.js
     langsung di sini supaya tiada pemasangan/kira berganda.
   - whatsapp_click: klik pautan WhatsApp (wa.me/api.whatsapp.com).
     Ini event niat sahaja — BUKAN lead disahkan dan tidak boleh
     ditandakan sebagai key event GA4 yang mewakili lead.
   - phone_click: klik pautan tel:.
   - Klik sahaja tidak pernah menghantar generate_lead. Lead hanya
     disahkan melalui proses backend/CRM yang disahkan.
   ============================================================ */
(function () {
  "use strict";

  window.dataLayer = window.dataLayer || [];

  // Elak listener berganda jika skrip dimuatkan lebih daripada sekali.
  if (window.__binarumahWaTrackingBound) return;
  window.__binarumahWaTrackingBound = true;

  var WA_HOST_RE = /^(?:https?:)?\/\/(?:www\.)?(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i;

  function trimText(value) {
    return (value || "").replace(/\s+/g, " ").trim();
  }

  // Satu format page_path untuk semua halaman:
  // /waterproofing.html -> /waterproofing
  // /blog/panduan-....html -> /blog/panduan-...
  // /index.html -> /
  function normalizePath(path) {
    var clean = (path || "/").split("?")[0].split("#")[0];
    if (!clean) return "/";

    clean = clean.replace(/\/index\.html$/i, "/");
    clean = clean.replace(/\.html$/i, "");
    if (clean.length > 1) clean = clean.replace(/\/+$/, "");

    return clean || "/";
  }

  function currentPagePath() {
    var explicit = document.body ? document.body.getAttribute("data-page-path") : "";
    return normalizePath(explicit && explicit.trim() ? explicit : window.location.pathname);
  }

  function findWhatsAppElement(eventTarget) {
    if (!eventTarget || typeof eventTarget.closest !== "function") return null;

    // Butang WhatsApp yang membuka pautan melalui JavaScript.
    var control = eventTarget.closest("#waBtn, [data-whatsapp]");
    if (control) return control;

    // Pautan WhatsApp biasa.
    var link = eventTarget.closest("a[href]");
    if (!link) return null;

    var href = (link.getAttribute("href") || "").trim();
    if (WA_HOST_RE.test(href) || /^whatsapp:/i.test(href)) return link;

    return null;
  }

  function sectionId(el) {
    var section = el.closest("section[id], header[id], footer[id], nav[id]");
    return section && section.id ? section.id : "";
  }

  function leadSource(el) {
    var explicit = el.getAttribute("data-lead-source");
    if (explicit && explicit.trim()) return explicit.trim();
    if (el.id) return el.id;

    // Fallback: guna id seksyen terdekat supaya lokasi butang masih jelas.
    var section = sectionId(el);
    if (section) return section;

    var text = trimText(el.textContent);
    return text ? text.slice(0, 80) : "whatsapp";
  }

  function pageLocation() {
    return (window.location.href || "").split("#")[0];
  }

  var SERVICE_TYPES = ["house_construction", "renovation", "waterproofing", "general_enquiry"];

  // service_type GA4: atribut eksplisit diutamakan, kemudian konteks
  // pautan (teks butang + mesej WhatsApp), kemudian halaman semasa.
  function serviceType(el, href) {
    var explicit = el.getAttribute("data-service-type");
    if (explicit && SERVICE_TYPES.indexOf(explicit.trim().toLowerCase()) !== -1) {
      return explicit.trim().toLowerCase();
    }

    var haystack = (
      trimText(el.textContent) + " " +
      leadSource(el) + " " +
      (href || "")
    ).toLowerCase();
    try { haystack = decodeURIComponent(haystack); } catch (e) { /* kekalkan teks asal */ }

    if (/waterproof|bocor/.test(haystack)) return "waterproofing";
    if (/ubah suai|renovas/.test(haystack)) return "renovation";
    if (/bina rumah|kelayakan tanah|tanah sendiri|sebut harga bina/.test(haystack)) {
      return "house_construction";
    }
    if (currentPagePath() === "/waterproofing") return "waterproofing";
    return "general_enquiry";
  }

  document.addEventListener(
    "click",
    function (event) {
      var el = findWhatsAppElement(event.target);
      if (!el) return;

      var link = el.closest("a[href]");
      var href = link ? (link.getAttribute("href") || "").trim() : "";
      var text = trimText(el.textContent);
      var cta = leadSource(el);

      window.dataLayer.push({
        event: "whatsapp_click",
        // Parameter standard GA4
        page_location: pageLocation(),
        page_path: currentPagePath(),
        link_url: href ? href.split("?")[0] : "",
        service_type: serviceType(el, href),
        cta_location: cta,
        // Parameter sedia ada (kekal untuk pemicu GTM semasa)
        lead_source: cta,
        section_id: sectionId(el),
        link_text: text ? text.slice(0, 80) : ""
      });
    },
    false
  );

  // phone_click: klik pautan tel: — event niat sahaja, navigasi kekal.
  document.addEventListener(
    "click",
    function (event) {
      if (!event.target || typeof event.target.closest !== "function") return;
      var link = event.target.closest('a[href^="tel:"]');
      if (!link) return;

      var href = (link.getAttribute("href") || "").trim();
      window.dataLayer.push({
        event: "phone_click",
        page_location: pageLocation(),
        page_path: currentPagePath(),
        link_url: href,
        service_type: serviceType(link, href),
        cta_location: leadSource(link)
      });
    },
    false
  );
})();
