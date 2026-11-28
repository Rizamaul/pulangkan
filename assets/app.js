/*
 * PulangKan — prototipe statis semifinal (tanpa backend).
 * Semua data di sini SINTETIS. Tidak ada data yang dikirim ke server mana pun:
 * hasil "Beri tahu keluarga" hanya disimpan sementara di sessionStorage browser ini
 * agar layar notifikasi simulasi bisa menampilkannya.
 */
(function () {
  "use strict";

  // Profil contoh (sintetis). Di versi Final, data ini diambil dari server lewat satu fungsi
  // yang hanya mengembalikan nama panggilan + panduan untuk token yang valid dan aktif.
  var DEMO = {
    nickname: "Eyang Tini",
    token: "qHL_dqNeCEZDJwrSt27RaA",
    code: "SCSA2G62", // ditampilkan sebagai SCSA-2G62
    contactCount: 2
  };

  // Alamat publik yang DICETAK di tag dan disimpan di QR. Harus sama dengan alamat di
  // scripts/buat-qr.mjs. Bila nama proyek Vercel berubah, ubah di dua tempat itu lalu jalankan `npm run qr`.
  var PUBLIC_HOST = "pulangkan.vercel.app";

  var STORE_KEY = "pulangkan-demo-scan";
  var CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

  // ---------- util ----------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function show(el) { if (el) el.hidden = false; }
  function hide(el) { if (el) el.hidden = true; }

  function saveScan(obj) {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch (e) { /* storage tidak tersedia */ }
  }
  function loadScan() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function formatTime(ms) {
    var d = new Date(ms);
    try {
      return d.toLocaleString("id-ID", {
        weekday: "long", day: "numeric", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit", timeZoneName: "short"
      });
    } catch (e) { return d.toString(); }
  }

  function formatCode(raw) {
    var c = raw.replace(/-/g, "");
    return c.length > 4 ? c.slice(0, 4) + "-" + c.slice(4) : c;
  }

  // Normalisasi gaya Crockford: huruf besar, buang pemisah, I/L -> 1, O -> 0.
  function normalizeCode(input) {
    return input.toUpperCase()
      .replace(/[\s\-_.]/g, "")
      .replace(/[IL]/g, "1")
      .replace(/O/g, "0");
  }

  function fillCommon() {
    $all("[data-nickname]").forEach(function (el) { el.textContent = DEMO.nickname; });
    $all("[data-code]").forEach(function (el) { el.textContent = formatCode(DEMO.code); });
    $all("[data-host]").forEach(function (el) { el.textContent = PUBLIC_HOST; });
    $all("[data-finder-link]").forEach(function (el) { el.setAttribute("href", "/t/" + DEMO.token); });
  }

  // ---------- Alur 1: pendaftaran ----------
  function pageDaftar() {
    var form = $("#form-daftar");
    var list = $("#contacts");
    var addBtn = $("#add-contact");
    var tpl = $("#contact-template");
    var MAX = 3;

    function contactCount() { return $all(".contact", list).length; }

    function renumber() {
      $all(".contact", list).forEach(function (c, i) {
        $(".contact-title", c).textContent = "Kontak " + (i + 1) + (i === 0 ? " (wajib)" : " (opsional)");
        $all("input", c).forEach(function (inp) {
          inp.required = i === 0;
          var base = inp.getAttribute("data-field");
          inp.id = base + "-" + i;
        });
        $all("label[data-for]", c).forEach(function (lab) {
          lab.setAttribute("for", lab.getAttribute("data-for") + "-" + i);
        });
        var rm = $(".remove-contact", c);
        if (rm) rm.hidden = i === 0;
      });
      var n = contactCount();
      addBtn.hidden = n >= MAX;
      $("#nudge-second").hidden = n !== 1;
      $("#max-note").hidden = n < MAX;
    }

    function addContact(prefill) {
      if (contactCount() >= MAX) return;
      var node = tpl.content.firstElementChild.cloneNode(true);
      if (prefill) {
        $('[data-field="contact-name"]', node).value = prefill.name;
        $('[data-field="contact-phone"]', node).value = prefill.phone;
      }
      $(".remove-contact", node).addEventListener("click", function () {
        node.remove();
        renumber();
      });
      list.appendChild(node);
      renumber();
    }

    // Isian awal memakai profil contoh agar demo konsisten dengan QR contoh.
    addContact({ name: "Rina (anak)", phone: "0812-0000-0001" });
    addBtn.addEventListener("click", function () { addContact(); });

    // Pratinjau foto hanya di browser ini; tidak diunggah ke mana pun.
    var photo = $("#photo");
    var preview = $("#photo-preview");
    photo.addEventListener("change", function () {
      var f = photo.files && photo.files[0];
      if (!f) { hide(preview); return; }
      preview.src = URL.createObjectURL(f);
      show(preview);
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var err = $("#form-error");
      hide(err);

      var nick = $("#nickname").value.trim();
      var phones = $all('[data-field="contact-phone"]', list);
      var phoneOk = phones.every(function (p, i) {
        var v = p.value.replace(/[\s\-]/g, "");
        if (i > 0 && v === "") return true;
        return /^(\+62|62|0)8\d{7,12}$/.test(v);
      });
      var consentFamily = $("#consent-family").checked;
      var consentElder = $all('input[name="consent-elder"]').some(function (r) { return r.checked; });

      var problems = [];
      if (!nick) problems.push("Isi nama panggilan.");
      if (!phoneOk) problems.push("Periksa nomor WhatsApp kontak darurat (contoh: 0812-3456-7890).");
      if (!consentFamily) problems.push("Persetujuan keluarga wajib dicentang.");
      if (!consentElder) problems.push("Pilih status persetujuan lansia.");
      if (problems.length) {
        err.textContent = problems.join(" ");
        show(err);
        err.scrollIntoView({ block: "center" });
        return;
      }

      hide(form);
      show($("#after-submit"));
      window.scrollTo(0, 0);
    });
  }

  // ---------- Alur 3: halaman penemu ----------
  function pageFinder() {
    var notifyBtn = $("#notify");
    var panel = $("#consent-panel");
    var status = $("#finder-status");

    function finish(loc, note) {
      saveScan({
        at: Date.now(),
        location: loc, // null bila penemu tidak membagikan lokasi
        note: note || ""
      });
      location.href = "/terkirim";
    }

    notifyBtn.addEventListener("click", function () {
      hide(notifyBtn);
      show(panel);
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    $("#send-with-location").addEventListener("click", function () {
      if (!("geolocation" in navigator)) {
        finish(null, "Browser tidak mendukung lokasi; pesan dikirim tanpa lokasi.");
        return;
      }
      $all("#consent-panel button").forEach(function (b) { b.disabled = true; });
      status.textContent = "Mengambil lokasi… (izinkan bila browser bertanya)";
      show(status);
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          finish({
            lat: Math.round(pos.coords.latitude * 1e5) / 1e5,
            lon: Math.round(pos.coords.longitude * 1e5) / 1e5,
            acc: Math.round(pos.coords.accuracy)
          });
        },
        function () {
          // Ditolak, gagal, atau terlalu lama: notifikasi tetap dikirim tanpa lokasi.
          finish(null, "Lokasi tidak bisa diambil; pesan tetap dikirim tanpa lokasi.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });

    $("#send-without-location").addEventListener("click", function () {
      finish(null, "");
    });
  }

  // ---------- Setelah penemu menekan tombol ----------
  function pageSent() {
    var scan = loadScan();
    var withLoc = $("#sent-with-location");
    var withoutLoc = $("#sent-without-location");
    if (scan && scan.location) { show(withLoc); } else { show(withoutLoc); }
    if (scan && scan.note) {
      var n = $("#sent-note");
      n.textContent = scan.note;
      show(n);
    }
  }

  // ---------- Alur 4: pesan yang diterima keluarga ----------
  function pageNotif() {
    var scan = loadScan();
    if (!scan) {
      show($("#no-scan"));
      scan = { at: Date.now(), location: null, sample: true };
    }
    $("#contact-count").textContent = String(DEMO.contactCount);
    $("#msg-time").textContent = formatTime(scan.at);
    $("#msg-clock").textContent = new Date(scan.at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    if (scan.location) {
      var l = scan.location;
      var a = $("#msg-map");
      a.href = "https://www.openstreetmap.org/?mlat=" + l.lat + "&mlon=" + l.lon + "#map=18/" + l.lat + "/" + l.lon;
      $("#msg-acc").textContent = String(l.acc);
      show($("#msg-loc"));
    } else {
      show($("#msg-noloc"));
    }
  }

  // ---------- Kode pendek cadangan ----------
  function pageKode() {
    var form = $("#form-kode");
    var input = $("#kode");
    var err = $("#kode-error");

    input.addEventListener("input", function () {
      hide(err);
      var pos = input.value.length;
      var clean = normalizeCode(input.value).slice(0, 8);
      input.value = formatCode(clean);
      if (pos >= input.value.length) input.setSelectionRange(input.value.length, input.value.length);
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      hide(err);
      var c = normalizeCode(input.value);
      var valid = c.length === 8 && c.split("").every(function (ch) { return CROCKFORD.indexOf(ch) >= 0; });
      if (valid && c === DEMO.code) {
        location.href = "/t/" + DEMO.token;
        return;
      }
      // Pesan sama untuk kode salah maupun tag nonaktif (tidak membocorkan kode mana yang ada).
      show(err);
    });
  }

  // ---------- Tag cetak ----------
  function pageTag() {
    var printBtn = $("#print");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    fillCommon();
    var page = document.body.getAttribute("data-page");
    var handlers = {
      daftar: pageDaftar,
      penemu: pageFinder,
      terkirim: pageSent,
      notifikasi: pageNotif,
      kode: pageKode,
      tag: pageTag
    };
    if (handlers[page]) handlers[page]();
  });
})();
