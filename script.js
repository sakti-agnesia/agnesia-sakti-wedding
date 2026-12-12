// Agnesia & Sakti — personalized guest invitation + RSVP
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzt890f1lKa1yoC3CP45QVxcrtFW-kfgsX8EUS5qObx8umUL9B-70yVxDM2S6XnbdPQ/exec";
const WEDDING_DATE = new Date("2027-02-07T15:30:00+07:00");
const SITE_URL = "https://sakti-agnesia.github.io/agnesia-sakti-wedding/";
const query = new URLSearchParams(window.location.search);
const guestId = (query.get("id") || "").trim();
const guestNode = document.getElementById("guestName");
const guestCategoryNode = document.getElementById("guestCategory");
const guestTypeInput = document.getElementById("guestType");
const rsvpForm = document.getElementById("rsvpForm");
const statusNode = document.getElementById("rsvpStatus");
let guestRecord = null;
let guestLoaded = false;

function setGuestLoading(message = "Memuat undangan personal…") {
  const status = document.getElementById("guestLoadStatus");
  const retry = document.getElementById("guestRetry");
  if (status) { status.textContent = message; status.classList.remove("is-error"); }
  if (retry) retry.hidden = true;
  const envelopeButton = document.getElementById("openEnvelope");
  if (envelopeButton) envelopeButton.disabled = true;
  const openText = document.getElementById("openText");
  if (openText) openText.disabled = true;
}

function setGuestError(message) {
  if (guestNode) guestNode.textContent = "Nama tamu belum dapat dimuat";
  const envelopeButton = document.getElementById("openEnvelope"); if (envelopeButton) envelopeButton.disabled = true;
  const letterName = document.getElementById("letterGuestName"); if (letterName) letterName.textContent = "Undangan personal";
  if (statusNode) statusNode.textContent = message;
  const loadStatus = document.getElementById("guestLoadStatus");
  const retry = document.getElementById("guestRetry");
  if (loadStatus) { loadStatus.textContent = message; loadStatus.classList.add("is-error"); }
  if (retry) retry.hidden = false;
  if (rsvpForm) {
    rsvpForm.querySelectorAll("input, textarea, button").forEach(el => { el.disabled = true; });
  }
}

function isFamilyGuest() { return String(guestRecord?.category || "").toLowerCase().includes("keluarga"); }
function normalizeCategory(value) {
  const v = String(value || "").trim().toLowerCase();
  if (v.includes("keluarga agnesia")) return "keluarga agnesia";
  if (v.includes("keluarga sakti")) return "keluarga sakti";
  if (v.includes("vip")) return "vip";
  return "regular";
}
function applyGuestPresentation(record) {
  const category = normalizeCategory(record.category);
  const family = category.startsWith("keluarga");
  document.documentElement.lang = family ? "id" : "en";
  document.body.classList.toggle("family-language", family);
  const dress = document.getElementById("personalizedDressCode");
  if (dress) {
    dress.innerHTML = family
      ? `<article class="attire-group personal-attire"><p class="section-kicker">KHUSUS KELUARGA</p><h3>CREAM / CHAMPAGNE</h3><p>Kami mengundang keluarga tercinta untuk mengenakan busana bernuansa <strong>krem atau champagne</strong> agar selaras dengan suasana hari bahagia kami.</p><div class="attire-swatches"><i></i><i></i></div><span>KREM · CHAMPAGNE</span></article>`
      : `<article class="attire-group personal-attire"><p class="section-kicker">A NOTE ON ATTIRE</p><h3>BLACK ATTIRE</h3><p>We kindly invite you to wear <strong>black</strong> for an elegant and timeless look that complements our celebration.</p><div class="attire-swatch black-swatch"></div><span>BLACK · TIMELESS · ELEGANT</span></article>`;
  }
  const set = (selector, text) => { const el=document.querySelector(selector); if(el) el.textContent=text; };
  if (family) {
    set(".opening-kicker", "SURAT CINTA UNTUK SELAMANYA"); set(".opening-subtitle", "TUJUH FEBRUARI · 2027"); set(".letter-kicker", "UNDANGAN UNTUK ANDA"); set("#openText", "BUKA UNDANGAN"); set(".opening-bottom-mark", "DENGAN CINTA, AGNESIA & SAKTI");
    set(".intro .section-kicker", "PERAYAAN PERNIKAHAN KAMI"); set(".intro-date", "MINGGU, 7 FEBRUARI 2027 · BANDUNG, INDONESIA");
    set(".editorial-hero .section-kicker", "DENGAN HORMAT KAMI MENGUNDANG"); set(".editorial-hero .script-heading", "Agnesia & Sakti");
    set(".love-story .script-heading", "Kisah Cinta Kami");
    set(".intro-copy", "Bersama keluarga tercinta, kami mengundang Anda untuk hadir dan menjadi bagian dari hari istimewa kami.");
    set(".editorial-hero .body-copy", "Sebuah perayaan cinta, janji, dan awal perjalanan baru yang akan kami kenang selamanya.");
    set(".love-story .section-kicker", "2012 — 2026");
    set(".venue .section-kicker", "TEMPAT KAMI MEMULAI CERITA");
    set(".venue .script-heading", "Akad & Resepsi");
    set(".venue .body-copy", "Dengan penuh sukacita, kami mengundang Anda untuk hadir dan menjadi bagian dari hari istimewa kami.");
    set(".venue .outline-link", "LIHAT LOKASI");
    set(".schedule .section-kicker", "SIMPAN TANGGALNYA");
    set(".schedule .script-heading", "Susunan Acara");
    set(".schedule-date", "MINGGU · 07 FEBRUARI 2027");
    const events=document.querySelectorAll(".schedule-item");
    if(events[0]) { events[0].querySelector("h3").textContent="Akad Nikah"; events[0].querySelector("p").textContent="Dengan khidmat, kami mengikat janji suci pernikahan."; events[0].querySelector(".schedule-time").textContent="15.30 — 17.00 WIB"; }
    if(events[1]) { events[1].querySelector("h3").textContent="Resepsi Pernikahan"; events[1].querySelector("p").textContent="Merayakan hari bahagia bersama keluarga dan sahabat."; events[1].querySelector(".schedule-time").textContent="18.30 — 21.00 WIB"; }
    set(".attire .section-kicker", "KODE BUSANA"); set(".attire .script-heading", "Busana Pilihan");
    set(".attire > .body-copy", "Panduan warna busana untuk keluarga tercinta.");
    set(".no-kids .section-kicker", "CATATAN KECIL"); set(".no-kids .script-heading", "Perayaan Dewasa");
    set(".no-kids .body-copy", "Dengan hormat, kami ingin menyampaikan bahwa acara ini diselenggarakan khusus untuk tamu dewasa. Terima kasih atas pengertian dan dukungan Anda agar seluruh rangkaian acara dapat berlangsung dengan nyaman dan khidmat.");
    set(".gift .section-kicker", "TRANSFER BANK"); set(".gift .registry-heading", "Kirim Hadiah");
    set(".gift .registry-note .section-kicker", "UNGKAPAN KASIH"); set(".gift .registry-coming", "DAFTAR HADIAH SEDANG KAMI SIAPKAN"); set(".gift .copy-button", "SALIN NOMOR REKENING");
    set(".gift .script-heading", "Catatan Hadiah");
    set(".gift > .body-copy", "Doa dan kehadiran Anda merupakan hadiah terindah bagi kami. Apabila berkenan memberikan tanda kasih, informasi berikut dapat digunakan.");
    set(".rsvp .section-kicker", "KONFIRMASI KEHADIRAN"); set(".rsvp .script-heading", "Mohon Konfirmasi");
    set(".rsvp .body-copy", "Kami akan sangat bahagia dapat merayakan hari istimewa ini bersama Anda. Mohon konfirmasikan kehadiran Anda.");
    set("#rsvpForm legend", "Apakah Anda berkenan hadir?");
    const choices=document.querySelectorAll("#rsvpForm .choice span"); if(choices[0]) choices[0].textContent="Ya, dengan senang hati saya akan hadir."; if(choices[1]) choices[1].textContent="Mohon maaf, saya belum dapat hadir.";
    set("#rsvpForm .submit-button", "KIRIM KONFIRMASI");
    set(".countdown div:nth-child(1) span", "HARI"); set(".countdown div:nth-child(2) span", "JAM"); set(".countdown div:nth-child(3) span", "MENIT"); set(".countdown div:nth-child(4) span", "DETIK");
    set(".closing .script-heading", "Terima Kasih"); set(".closing .body-copy", "Terima kasih telah menjadi bagian dari cerita kami. Semoga hari-hari Anda selalu dipenuhi cinta dan kebahagiaan.");
    set("#musicToggle", "PUTAR MUSIK ♫"); set("#footerMusicToggle", "♫  PUTAR MUSIK");
  } else {
    set(".opening-kicker", "A LOVE LETTER TO FOREVER"); set(".opening-subtitle", "SEVENTH OF FEBRUARY · 2027"); set(".letter-kicker", "YOU'RE INVITED"); set("#openText", "ENTER THE INVITATION"); set(".opening-bottom-mark", "A LOVE LETTER TO FOREVER");
    set(".intro .section-kicker", "THE WEDDING CELEBRATION OF"); set(".intro-date", "SUNDAY, 7 FEBRUARY 2027 · BANDUNG, INDONESIA");
    set(".editorial-hero .section-kicker", "PLEASE JOIN US"); set(".love-story .script-heading", "Our Love Story");
    set(".gift .section-kicker", "BANK TRANSFER"); set(".gift .registry-heading", "Send Us a Gift"); set(".gift .registry-note .section-kicker", "A THOUGHTFUL GESTURE"); set(".gift .registry-coming", "OUR WISHLIST IS BEING PREPARED"); set(".gift .copy-button", "COPY ACCOUNT");
    ["DAYS","HOURS","MINUTES","SECONDS"].forEach((v,i)=>{const el=document.querySelector(`.countdown div:nth-child(${i+1}) span`);if(el)el.textContent=v;});
    set(".intro-copy", "Together with our beloved families, we joyfully invite you to celebrate the beginning of our forever.");
    set(".editorial-hero .body-copy", "A celebration of love, promises, and the beautiful beginning of forever.");
    set(".venue .section-kicker", "A PLACE TO BEGIN FOREVER"); set(".venue .script-heading", "Ceremony & Reception");
    set(".venue .body-copy", "It would mean so much to have you with us on our special day."); set(".venue .outline-link", "VIEW LOCATION");
    set(".schedule .section-kicker", "SAVE THE DATE"); set(".schedule .script-heading", "Schedule of Events"); set(".schedule-date", "SUNDAY · 07 FEBRUARY 2027");
    const events=document.querySelectorAll(".schedule-item");
    if(events[0]) { events[0].querySelector("h3").textContent="Wedding Ceremony"; events[0].querySelector("p").textContent="As we exchange our vows and begin our life together."; events[0].querySelector(".schedule-time").textContent="15.30 — 17.00 WIB"; }
    if(events[1]) { events[1].querySelector("h3").textContent="Wedding Reception"; events[1].querySelector("p").textContent="Join us as we celebrate love with family and friends."; events[1].querySelector(".schedule-time").textContent="18.30 — 21.00 WIB"; }
    set(".attire .section-kicker", "DRESS CODE"); set(".attire .script-heading", "Attire"); set(".attire > .body-copy", "A little guide to the colors we have thoughtfully chosen for our celebration.");
    set(".no-kids .section-kicker", "A GENTLE NOTE"); set(".no-kids .script-heading", "Adults Only");
    set(".no-kids .body-copy", "With love and consideration, we kindly request that our celebration be an adults-only occasion. Thank you for your understanding and for helping us keep this day intimate and special.");
    set(".gift .script-heading", "A Note on Gifts");
    set(".gift > .body-copy", "Your presence and prayers are the greatest gifts to us. Should you wish to share a token of love, the details below are available for your convenience.");
    set(".rsvp .section-kicker", "YOUR PRESENCE MEANS THE WORLD"); set(".rsvp .script-heading", "Kindly Reply");
    set(".rsvp .body-copy", "We would be delighted to celebrate this special day with you. Please let us know whether you will be joining us.");
    set("#rsvpForm legend", "Will you be joining us?");
    const choices=document.querySelectorAll("#rsvpForm .choice span"); if(choices[0]) choices[0].textContent="Joyfully accepts"; if(choices[1]) choices[1].textContent="Regretfully declines";
    set("#rsvpForm .submit-button", "SEND RSVP");
    set(".closing .script-heading", "Thank You"); set(".closing .body-copy", "Thank you for being part of our story. Until then, may your days be filled with love and happiness.");
    set("#musicToggle", "PLAY MUSIC ♫"); set("#footerMusicToggle", "♫  MUSIC");
  }
  const timeline = document.querySelectorAll(".timeline-item");
  const familyTimeline = [
    ["The First Hello", "Berawal dari sapaan sederhana melalui BBM. Kami sempat menjalani kisah singkat, sebelum akhirnya waktu membawa kami ke jalan masing-masing."],
    ["Pertemuan Kembali", "Pada Desember, sebuah pertemuan tak terduga melalui TikTok Live milik saudara membuka kembali percakapan yang lama terputus."],
    ["Memulai Babak Baru", "Kami memutuskan untuk kembali bersama dan merintis Mameun, usaha kecil di dunia F&B, sambil mulai membangun perjalanan bisnis produk Apple."],
    ["Tumbuh Bersama", "Langkah kami terus bertumbuh, termasuk melalui perjalanan berjualan produk Apple dan iPhone."],
    ["Satu Pencapaian demi Pencapaian", "Di tengah perjalanan bersama, kami menuntaskan satu bab penting dalam pendidikan dan merayakan pencapaian masing-masing."],
    ["Cinta Melintasi Jarak", "Jarak Kalimantan dan Bandung menjadi bagian dari cerita kami, mengajarkan arti percaya, sabar, dan saling menguatkan."],
    ["Bertumbuh Berdampingan", "Kami memberi ruang untuk bertumbuh dalam perjalanan dan pekerjaan masing-masing, tanpa berhenti saling mendukung."],
    ["Selamanya Dimulai", "Kami mulai menyiapkan hari istimewa untuk menyatukan dua perjalanan menjadi satu cerita yang akan terus kami tulis bersama."]
  ];
  const englishTimeline = [
    ["The First Hello", "A simple greeting through BBM brought us together. We shared a brief chapter before life led us along separate paths."],
    ["An Unexpected Reunion", "In December, an unexpected moment during a family member’s TikTok Live brought an old conversation back to life."],
    ["A New Chapter", "We found our way back to each other and started Mameun, a small F&B venture, while beginning our journey in Apple products."],
    ["Growing Together", "Our journey continued to grow, including our shared venture in Apple and iPhone products."],
    ["One Milestone at a Time", "Along the way, we completed an important chapter in our education and celebrated each other’s milestones."],
    ["Love Across Distance", "The distance between Kalimantan and Bandung became part of our story, teaching us trust, patience, and support."],
    ["Becoming, Side by Side", "We made room for individual growth and work while continuing to support one another."],
    ["Our Forever Begins", "We began preparing for this special day, bringing two journeys together into one story we will keep writing."]
  ];
  timeline.forEach((item, index) => {
    const copy = family ? familyTimeline[index] : englishTimeline[index];
    if (!copy) return;
    const heading=item.querySelector("h3"), paragraph=item.querySelector("p");
    if (heading) heading.textContent=copy[0];
    if (paragraph) paragraph.textContent=copy[1];
  });
}

function renderGuest(record) {
  guestRecord = record;
  guestLoaded = true;
  if (guestNode) guestNode.textContent = record.name;
  if (guestCategoryNode) {
    const categoryLabels = {
      "keluarga agnesia": "Keluarga Agnesia",
      "keluarga sakti": "Keluarga Sakti",
      "tamu reguler": "Regular",
      "reguler": "Regular",
      "regular": "Regular",
      "tamu vip": "VIP",
      "vip": "VIP"
    };
    const rawCategory = String(record.category || "").trim();
    const displayCategory = categoryLabels[rawCategory.toLowerCase()] || rawCategory;
    guestCategoryNode.textContent = displayCategory ? `(${displayCategory})` : "";
    guestCategoryNode.hidden = !displayCategory;
  }
  if (guestTypeInput) guestTypeInput.value = record.category;
  const letterName = document.getElementById("letterGuestName");
  if (letterName) letterName.textContent = record.name;
  applyGuestPresentation(record);
  const envelopeButton = document.getElementById("openEnvelope");
  if (envelopeButton) envelopeButton.disabled = false;
  const loadStatus = document.getElementById("guestLoadStatus");
  if (loadStatus) { loadStatus.textContent = "Undangan personal untuk " + record.name; loadStatus.classList.remove("is-error"); }
  const retry = document.getElementById("guestRetry");
  if (retry) retry.hidden = true;
}

let guestLookupAttempts = 0;
function loadGuest() {
  if (!guestId) {
    setGuestError("Link undangan personal tidak ditemukan. Silakan gunakan link yang diberikan pengundang.");
    return;
  }
  guestLookupAttempts += 1;
  setGuestLoading(guestLookupAttempts > 1 ? "Mencoba memuat ulang data undangan…" : "Memuat undangan personal…");
  const callback = "guestLookup_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2);
  const script = document.createElement("script");
  let finished = false;
  const cleanup = () => {
    try { delete window[callback]; } catch (_) { window[callback] = undefined; }
    script.remove();
  };
  const finishError = message => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    cleanup();
    setGuestError(message);
  };
  const timer = window.setTimeout(() => {
    finishError("Data tamu belum mendapat respons dari server. Periksa koneksi internet, lalu coba muat ulang.");
  }, 15000);
  window[callback] = response => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    cleanup();
    if (response && response.ok && response.guest && response.guest.name) {
      renderGuest(response.guest);
    } else {
      setGuestError((response && response.message) || "ID undangan tidak ditemukan. Periksa kembali link personal tamu.");
    }
  };
  script.onerror = () => finishError("Koneksi ke layanan data tamu gagal. Coba muat ulang atau periksa deployment Apps Script.");
  script.src = `${APPS_SCRIPT_URL}?action=guest&id=${encodeURIComponent(guestId)}&callback=${encodeURIComponent(callback)}&t=${Date.now()}`;
  document.head.appendChild(script);
}
loadGuest();

// Two-step envelope: first reveal the letter, second enter the invitation.
let envelopeOpened = false, invitationEntered = false;
function revealLetter() {
  if (envelopeOpened || !guestLoaded || !guestRecord?.name) return;
  envelopeOpened = true;
  const opening = document.getElementById("opening");
  const letterName = document.getElementById("letterGuestName");
  if (letterName) letterName.textContent = guestRecord.name;
  opening.classList.add("letter-revealed");
  const btn = document.getElementById("openText");
  if (btn) { btn.disabled = false; btn.textContent = isFamilyGuest() ? "BUKA UNDANGAN" : "ENTER THE INVITATION"; }
}
function enterInvitation() {
  if (!envelopeOpened || invitationEntered) return;
  invitationEntered = true;
  startWeddingMusic({ quietFailure: true });
  const opening = document.getElementById("opening");
  const site = document.getElementById("invitation");
  opening.classList.add("is-closing");
  window.setTimeout(() => {
    site.classList.remove("is-hidden");
    requestAnimationFrame(() => site.classList.add("is-entering"));
  }, 650);
  window.setTimeout(() => {
    opening.remove(); window.scrollTo({ top: 0, behavior: "instant" });
    const first = site.querySelector(".reveal"); if (first) first.classList.add("visible");
  }, 1450);
}
document.getElementById("openEnvelope")?.addEventListener("click", revealLetter);
document.getElementById("openText")?.addEventListener("click", enterInvitation);
document.getElementById("guestRetry")?.addEventListener("click", () => {
  if (guestLoaded) return;
  loadGuest();
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
} else document.querySelectorAll(".reveal").forEach(el => el.classList.add("visible"));

function updateCountdown() {
  const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const values = [Math.floor(diff / 86400000), Math.floor(diff % 86400000 / 3600000), Math.floor(diff % 3600000 / 60000), Math.floor(diff % 60000 / 1000)];
  ["days", "hours", "minutes", "seconds"].forEach((id, i) => { const node = document.getElementById(id); if (node) node.textContent = String(values[i]).padStart(i === 0 ? 3 : 2, "0"); });
}
updateCountdown(); window.setInterval(updateCountdown, 1000);

document.getElementById("copyAccount")?.addEventListener("click", async () => {
  const value = document.getElementById("accountNumber").textContent.trim(); const button = document.getElementById("copyAccount");
  try { await navigator.clipboard.writeText(value); button.textContent = "COPIED ✓"; }
  catch { window.prompt("Copy nomor rekening BCA:", value); }
});


function showGuestPass() {
  if (!guestRecord || !guestRecord.id) return;
  let button = document.getElementById("downloadGuestPass");
  if (!button) {
    button = document.createElement("button");
    button.type = "button";
    button.id = "downloadGuestPass";
    button.className = "outline-link";
    button.textContent = isFamilyGuest() ? "UNDUH PDF GUEST PASS" : "DOWNLOAD PDF GUEST PASS";
    const status = document.getElementById("rsvpStatus");
    status?.insertAdjacentElement("afterend", button);
    button.addEventListener("click", createGuestPassPdf);
  }
  button.hidden = false;
}
function createGuestPassPdf() {
  if (!guestRecord) return;
  const categoryLabels = {
    "keluarga agnesia": "KELUARGA AGNESIA",
    "keluarga sakti": "KELUARGA SAKTI",
    "tamu reguler": "REGULAR",
    "reguler": "REGULAR",
    "regular": "REGULAR",
    "tamu vip": "VIP",
    "vip": "VIP"
  };
  const category = categoryLabels[String(guestRecord.category || "").toLowerCase()] || String(guestRecord.category || "").toUpperCase();
  const safe = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[ch]));
  const w = window.open("", "_blank", "width=760,height=900");
  if (!w) { alert("Izinkan pop-up untuk membuat PDF Guest Pass."); return; }
  w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Guest Pass - ${safe(guestRecord.name)}</title>
  <style>
  @page{size:A5 portrait;margin:12mm}*{box-sizing:border-box}body{margin:0;background:#eeeae1;color:#51483d;font-family:Georgia,serif}
  .pass{min-height:180mm;border:1px solid #b9aa91;padding:18mm 13mm;text-align:center;position:relative;background:linear-gradient(145deg,#f8f5ee,#eee7da)}
  .pass:before{content:"";position:absolute;inset:4mm;border:1px solid #d0c4b1;pointer-events:none}
  .monogram{font-size:34px;letter-spacing:-5px;color:#c1b49e;text-shadow:1px 1px #fff,-1px -1px #b2a58f}
  .kicker{font:10px Arial,sans-serif;letter-spacing:3px;color:#8b7d68;margin-top:8px}
  h1{font-size:34px;font-style:italic;font-weight:400;margin:12px 0 5px}
  .date{font:10px Arial,sans-serif;letter-spacing:2px;color:#8b7d68}
  .rule{border:0;border-top:1px solid #cfc3b0;margin:22px 0}
  .label{font:10px Arial,sans-serif;letter-spacing:3px;color:#8b7d68}
  .name{font-size:27px;font-style:italic;margin:12px 0 7px}
  .category{font:11px Arial,sans-serif;letter-spacing:2px;color:#8b7d68}
  .status{display:inline-block;margin:18px auto;padding:8px 18px;border:1px solid #9a8d76;font:10px Arial,sans-serif;letter-spacing:2px}
  .details{display:flex;justify-content:center;gap:12px;margin:8px 0 24px}
  .detail{background:#e5ddcf;padding:12px 18px;min-width:115px}
  .detail small{display:block;font:9px Arial,sans-serif;letter-spacing:1px;color:#887a65}
  .detail strong{display:block;font-size:20px;font-weight:400;margin-top:5px}
  .venue{font-size:15px;margin-top:24px}.address{font:10px Arial,sans-serif;color:#8b7d68}
  .footer{font:10px Arial,sans-serif;letter-spacing:1px;color:#8b7d68;margin-top:24px}
  .print{margin:18px auto;display:block;padding:12px 24px;border:0;background:#51483d;color:white;letter-spacing:1px}
  @media print{body{background:white}.pass{min-height:180mm}.print{display:none}}
  </style></head><body><main class="pass">
  <div class="monogram">A&amp;S</div><div class="kicker">THE WEDDING CELEBRATION</div>
  <h1>Agnesia &amp; Sakti</h1><div class="date">07 FEBRUARY 2027 · BANDUNG</div><hr class="rule">
  <div class="label">DIGITAL GUEST PASS</div><div class="name">${safe(guestRecord.name)}</div>
  <div class="category">${safe(category)}</div><div class="status">CONFIRMED ATTENDING</div>
  <div class="details"><div class="detail"><small>GUEST ALLOCATION</small><strong>${safe(guestRecord.quota)} Persons</strong></div>
  <div class="detail"><small>INVITATION ID</small><strong>${safe(guestRecord.id)}</strong></div></div>
  <hr class="rule"><div class="venue">Karsa Land Bandung</div>
  <div class="address">Lembang, Kabupaten Bandung Barat</div>
  <div class="footer">WE LOOK FORWARD TO CELEBRATING WITH YOU</div></main>
  <button class="print" onclick="window.print()">SIMPAN / CETAK PDF</button>
  <script>window.onload=()=>setTimeout(()=>window.print(),400);</script></body></html>`);
  w.document.close();
}

rsvpForm?.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  if (!guestLoaded || !guestRecord) { statusNode.textContent = isFamilyGuest() ? "Data undangan belum siap. Muat ulang halaman." : "Your invitation details are not ready. Please reload the page."; return; }
  if (!APPS_SCRIPT_URL.endsWith("/exec")) { statusNode.textContent = isFamilyGuest() ? "Koneksi RSVP belum dikonfigurasi." : "The RSVP connection is not configured yet."; return; }
  const formData = new FormData(form);
  formData.set("guestId", guestRecord.id);
  formData.set("guestType", guestRecord.category);
  formData.set("name", guestRecord.name);
  const attendance = String(formData.get("attendance") || "").trim();
  if (!attendance) { statusNode.textContent = isFamilyGuest() ? "Mohon pilih konfirmasi kehadiran." : "Please select your attendance response."; return; }
  const count = attendance === "Hadir" ? Number(guestRecord.quota) : 0;
  formData.set("guests", String(count));

  const frameName = "rsvp-submit-frame";
  let frame = document.getElementById(frameName);
  if (!frame) { frame = document.createElement("iframe"); frame.name = frameName; frame.id = frameName; frame.title = "RSVP submission response"; frame.setAttribute("aria-hidden", "true"); frame.style.cssText = "position:absolute;width:1px;height:1px;border:0;opacity:0;pointer-events:none"; document.body.appendChild(frame); }
  const token = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let settled = false;
  const finish = (ok, message) => {
    if (settled) return; settled = true; window.removeEventListener("message", onMessage); window.clearTimeout(timeoutId);
    statusNode.textContent = message;
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = isFamilyGuest() ? "KIRIM KONFIRMASI" : "SEND RSVP"; }
    if (ok && submitButton) { submitButton.disabled = true; submitButton.textContent = isFamilyGuest() ? "TERKONFIRMASI ✓" : "CONFIRMED ✓"; }
  };
  const onMessage = event => {
    const data = event.data;
    if (!data || data.type !== "agnesia-sakti-rsvp" || data.token !== token) return;
    if (data.ok) {
      finish(true, isFamilyGuest() ? "Terima kasih! Konfirmasi kehadiran Anda berhasil tersimpan." : "Thank you! Your RSVP has been received.");
      if (attendance === "Hadir") showGuestPass();
    }
    else finish(false, data.message || (isFamilyGuest() ? "Maaf, RSVP belum berhasil disimpan. Silakan hubungi pengantin." : "Sorry, your RSVP could not be saved. Please contact the couple."));
  };
  window.addEventListener("message", onMessage);
  const timeoutId = window.setTimeout(() => finish(false, isFamilyGuest() ? "Konfirmasi belum diterima. Jika RSVP sudah masuk, tidak perlu mengirim ulang; silakan hubungi pengantin." : "We have not received a confirmation yet. If your RSVP was already submitted, please do not send it again; contact the couple."), 20000);
  const postForm = document.createElement("form"); postForm.method = "POST"; postForm.action = APPS_SCRIPT_URL; postForm.target = frameName; postForm.enctype = "application/x-www-form-urlencoded"; postForm.style.display = "none";
  for (const [key, value] of formData.entries()) { const input = document.createElement("input"); input.type = "hidden"; input.name = key; input.value = String(value); postForm.appendChild(input); }
  const tokenInput = document.createElement("input"); tokenInput.type = "hidden"; tokenInput.name = "responseToken"; tokenInput.value = token; postForm.appendChild(tokenInput);
  document.body.appendChild(postForm); statusNode.textContent = isFamilyGuest() ? "Mengirim konfirmasi RSVP…" : "Sending your RSVP…";
  if (submitButton) { submitButton.disabled = true; submitButton.textContent = isFamilyGuest() ? "MENGIRIM…" : "SENDING…"; }
  postForm.submit(); postForm.remove();
});

function startWeddingMusic(options = {}) {
  const audio = document.getElementById("weddingMusic");
  if (!audio) return;
  audio.volume = 0.55;
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.then(() => {
      document.querySelectorAll("#musicToggle,#footerMusicToggle").forEach(button => { button.textContent = "PAUSE MUSIC ♫"; });
      document.getElementById("vinylRecord")?.classList.add("is-playing");
    }).catch(() => {
      document.querySelectorAll("#musicToggle,#footerMusicToggle").forEach(button => { button.textContent = "PLAY MUSIC ♫"; });
      document.getElementById("vinylRecord")?.classList.remove("is-playing");
      if (!options.quietFailure) alert("File musik belum tersedia. Tambahkan file amore-mio-aiutami.mp3 ke folder utama website.");
    });
  }
}
function toggleWeddingMusic() {
  const audio = document.getElementById("weddingMusic");
  if (!audio) return;
  if (audio.paused) startWeddingMusic();
  else { audio.pause(); document.getElementById("vinylRecord")?.classList.remove("is-playing"); document.querySelectorAll("#musicToggle,#footerMusicToggle").forEach(button => { button.textContent = "PLAY MUSIC ♫"; }); }
}
document.getElementById("musicToggle")?.addEventListener("click", toggleWeddingMusic);
document.getElementById("footerMusicToggle")?.addEventListener("click", toggleWeddingMusic);
document.getElementById("vinylRecord")?.addEventListener("click", toggleWeddingMusic);
