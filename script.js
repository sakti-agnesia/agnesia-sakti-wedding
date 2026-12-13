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

function setGuestError(message) {
  if (guestNode) guestNode.textContent = "";
  const envelopeButton = document.getElementById("openEnvelope"); if (envelopeButton) envelopeButton.disabled = true;
  const enterButton = document.getElementById("enterInvitationButton"); if (enterButton) enterButton.disabled = true;
  const loadStatus = document.getElementById("guestLoadStatus");
  if (loadStatus) { loadStatus.textContent = message; loadStatus.hidden = false; }
  const retryButton = document.getElementById("guestRetry");
  if (retryButton) retryButton.hidden = false;
  if (rsvpForm) rsvpForm.querySelectorAll("input, textarea, button").forEach(el => { el.disabled = true; });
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
  document.documentElement.classList.remove("guest-pending");
  document.documentElement.classList.add(family ? "guest-family" : "guest-international");
  const dress = document.getElementById("personalizedDressCode");
  if (dress) {
    dress.innerHTML = family
      ? `<article class="attire-group personal-attire"><p class="section-kicker">KHUSUS KELUARGA</p><h3>CREAM / CHAMPAGNE</h3><p>Kami mengundang keluarga tercinta untuk mengenakan busana bernuansa <strong>krem atau champagne</strong> agar selaras dengan suasana hari bahagia kami.</p><div class="attire-swatches"><i></i><i></i></div><span>KREM · CHAMPAGNE</span></article>`
      : `<article class="attire-group personal-attire"><p class="section-kicker">A NOTE ON ATTIRE</p><h3>BLACK ATTIRE</h3><p>We kindly invite you to wear <strong>black</strong> for an elegant and timeless look that complements our celebration.</p><div class="attire-swatch black-swatch"></div><span>BLACK · TIMELESS · ELEGANT</span></article>`;
  }
  const set = (selector, text) => { const el=document.querySelector(selector); if(el) el.textContent=text; };
  if (family) {
    /* Family guests: keep the envelope-opening screen in English.
       The invitation content below remains Indonesian after the guest enters. */
    set(".opening-kicker", "A LOVE LETTER TO FOREVER"); set(".opening-subtitle", "SEVENTH OF FEBRUARY · 2027"); set(".guest-reveal-kicker", "YOU'RE INVITED"); set("#enterInvitationButton", "ENTER THE INVITATION"); set(".opening-bottom-mark", "A LOVE LETTER TO FOREVER");
    set(".intro .section-kicker", "PERAYAAN PERNIKAHAN KAMI"); set(".intro-date", "MINGGU, 7 FEBRUARI 2027 · LEMBANG, INDONESIA");
    set(".editorial-hero .section-kicker", "DENGAN HORMAT KAMI MENGUNDANG"); set(".editorial-hero .script-heading", "Agnesia & Sakti");
    set(".editorial-hero .editorial-date-line", "MINGGU · 7 FEBRUARI 2027");
    set(".editorial-hero .body-copy", "Perayaan cinta, janji, dan awal perjalanan baru yang akan kami kenang selamanya.");
    set(".editorial-hero .music-track small", "LAGU PENGIRING PERNIKAHAN KAMI");
    set(".editorial-hero .music-track em", "Karya Piero Piccioni");
    set(".editorial-hero .music-action-label", "PUTAR MUSIK");
    set(".editorial-hero .music-credit", "Potret: Piero Piccioni");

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
    const choiceCards=document.querySelectorAll("#rsvpForm .choice-card");
    if(choiceCards[0]) { const title=choiceCards[0].querySelector(".choice-title"); const detail=choiceCards[0].querySelector(".choice-content small"); if(title) title.textContent="Dengan senang hati"; if(detail) detail.textContent="Saya akan hadir"; }
    if(choiceCards[1]) { const title=choiceCards[1].querySelector(".choice-title"); const detail=choiceCards[1].querySelector(".choice-content small"); if(title) title.textContent="Mohon maaf"; if(detail) detail.textContent="Saya belum dapat hadir"; }
    set("#rsvpForm .submit-button", "KIRIM RSVP & UCAPAN");
    set(".wishes-kicker", "SEPATAH KATA DARI HATI"); set(".wishes-heading", "Ucapan & Doa"); set(".wishes-intro", "Tinggalkan pesan dan doa terbaik untuk awal perjalanan baru kami."); set(".wishes-label", "Tuliskan ucapan Anda (opsional)"); const wishBox=document.getElementById("wishMessage"); if(wishBox) wishBox.placeholder="Tuliskan ucapan dan doa di sini…";
    set(".countdown div:nth-child(1) span", "HARI"); set(".countdown div:nth-child(2) span", "JAM"); set(".countdown div:nth-child(3) span", "MENIT"); set(".countdown div:nth-child(4) span", "DETIK");
    set(".closing .script-heading", "Terima Kasih"); set(".closing .body-copy", "Terima kasih telah menjadi bagian dari cerita kami. Semoga hari-hari Anda selalu dipenuhi cinta dan kebahagiaan.");
    set("#musicToggle", "PUTAR MUSIK ♫"); set("#footerMusicToggle", "♫  PUTAR MUSIK");
  } else {
    set(".opening-kicker", "A LOVE LETTER TO FOREVER"); set(".opening-subtitle", "SEVENTH OF FEBRUARY · 2027"); set(".guest-reveal-kicker", "YOU'RE INVITED"); set("#enterInvitationButton", "ENTER THE INVITATION"); set(".opening-bottom-mark", "A LOVE LETTER TO FOREVER");
    set(".intro .section-kicker", "THE WEDDING CELEBRATION OF"); set(".intro-date", "SUNDAY, 7 FEBRUARY 2027 · LEMBANG, INDONESIA");
    set(".editorial-hero .section-kicker", "PLEASE JOIN US"); set(".love-story .script-heading", "Our Love Story");
    set(".editorial-hero .editorial-date-line", "SUNDAY · 7 FEBRUARY 2027");
    set(".editorial-hero .music-track small", "OUR WEDDING SOUNDTRACK");
    set(".editorial-hero .music-track em", "Composed by Piero Piccioni");
    set(".editorial-hero .music-action-label", "PLAY MUSIC");
    set(".editorial-hero .music-credit", "Portrait: Piero Piccioni");

    set(".gift .section-kicker", "BANK TRANSFER"); set(".gift .registry-heading", "Send Us a Gift"); set(".gift .registry-note .section-kicker", "A THOUGHTFUL GESTURE"); set(".gift .registry-coming", "OUR WISHLIST IS BEING PREPARED"); set(".gift .copy-button", "COPY ACCOUNT");
    ["DAYS","HOURS","MINUTES","SECONDS"].forEach((v,i)=>{const el=document.querySelector(`.countdown div:nth-child(${i+1}) span`);if(el)el.textContent=v;});
    set(".intro-copy", "Together with our beloved families, we joyfully invite you to celebrate the beginning of our forever.");
    set(".editorial-hero .body-copy", "A celebration of love, promises, and the beautiful beginning of forever.");
    set(".venue .section-kicker", "A PLACE TO BEGIN FOREVER"); set(".venue .script-heading", "Ceremony & Reception");
    set(".venue .body-copy", "It would mean so much to have you with us on our special day."); set(".venue .outline-link", "VIEW LOCATION");
    set(".schedule .section-kicker", "SAVE THE DATE"); set(".schedule .script-heading", "Schedule of Events"); set(".schedule-date", "SUNDAY · 07 FEBRUARY 2027");
    const events=document.querySelectorAll(".schedule-item");
    if(events[0]) { events[0].querySelector("h3").textContent="Wedding Ceremony"; events[0].querySelector("p").textContent="As we exchange our vows and begin our life together."; events[0].querySelector(".schedule-time").textContent="03.30 PM — 05.00 PM"; }
    if(events[1]) { events[1].querySelector("h3").textContent="Wedding Reception"; events[1].querySelector("p").textContent="Join us as we celebrate love with family and friends."; events[1].querySelector(".schedule-time").textContent="06.30 PM — 09.00 PM"; }
    set(".attire .section-kicker", "DRESS CODE"); set(".attire .script-heading", "Attire"); set(".attire > .body-copy", "A little guide to the colors we have thoughtfully chosen for our celebration.");
    set(".no-kids .section-kicker", "A GENTLE NOTE"); set(".no-kids .script-heading", "Adults Only");
    set(".no-kids .body-copy", "With love and consideration, we kindly request that our celebration be an adults-only occasion. Thank you for your understanding and for helping us keep this day intimate and special.");
    set(".gift .script-heading", "A Note on Gifts");
    set(".gift > .body-copy", "Your presence and prayers are the greatest gifts to us. Should you wish to share a token of love, the details below are available for your convenience.");
    set(".rsvp .section-kicker", "YOUR PRESENCE MEANS THE WORLD"); set(".rsvp .script-heading", "Kindly Reply");
    set(".rsvp .body-copy", "We would be delighted to celebrate this special day with you. Please let us know whether you will be joining us.");
    set("#rsvpForm legend", "Will you be joining us?");
    const choiceCards=document.querySelectorAll("#rsvpForm .choice-card");
    if(choiceCards[0]) { const title=choiceCards[0].querySelector(".choice-title"); const detail=choiceCards[0].querySelector(".choice-content small"); if(title) title.textContent="Joyfully Accepts"; if(detail) detail.textContent="I will be attending"; }
    if(choiceCards[1]) { const title=choiceCards[1].querySelector(".choice-title"); const detail=choiceCards[1].querySelector(".choice-content small"); if(title) title.textContent="Regretfully Declines"; if(detail) detail.textContent="I’m sorry, I won’t be able to attend"; }
    set("#rsvpForm .submit-button", "SEND RSVP & WISHES");
    set(".wishes-kicker", "A FEW WORDS FROM THE HEART"); set(".wishes-heading", "Wedding Wishes"); set(".wishes-intro", "Leave a little note, prayer, or wish for our new chapter."); set(".wishes-label", "Your message (optional)"); const wishBox=document.getElementById("wishMessage"); if(wishBox) wishBox.placeholder="Write your wishes here…";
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
  document.documentElement.classList.remove("guest-pending");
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
  applyGuestPresentation(record);
  const envelopeButton = document.getElementById("openEnvelope");
  if (envelopeButton) envelopeButton.disabled = false;
  const loadStatus = document.getElementById("guestLoadStatus");
  if (loadStatus) { loadStatus.textContent = "THE INVITATION IS READY"; loadStatus.hidden = false; }
  const retryButton = document.getElementById("guestRetry");
  if (retryButton) retryButton.hidden = true;
}

function loadGuest() {
  const envelopeButton = document.getElementById("openEnvelope");
  const retryButton = document.getElementById("guestRetry");
  if (envelopeButton) envelopeButton.disabled = true;
  if (retryButton) retryButton.hidden = true;
  const loadStatus = document.getElementById("guestLoadStatus");
  if (loadStatus) { loadStatus.textContent = ""; loadStatus.hidden = true; }
  if (!guestId) {
    setGuestError("Link undangan personal tidak ditemukan. Silakan gunakan link dari pengundang.");
    return;
  }
  const callback = "guestLookup_" + Math.random().toString(36).slice(2);
  const script = document.createElement("script");
  const cleanup = () => { try { delete window[callback]; } catch (_) {} script.remove(); };
  const timer = window.setTimeout(() => { cleanup(); setGuestError("Data undangan belum dapat dimuat. Periksa koneksi atau hubungi pengantin."); }, 12000);
  window[callback] = response => {
    window.clearTimeout(timer); cleanup();
    if (response && response.ok && response.guest && response.guest.name) renderGuest(response.guest);
    else setGuestError((response && response.message) || "Link undangan tidak dikenali. Silakan hubungi pengantin.");
  };
  script.onerror = () => { window.clearTimeout(timer); cleanup(); setGuestError("Gagal memuat data undangan. Silakan coba lagi."); };
  script.src = `${APPS_SCRIPT_URL}?action=guest&id=${encodeURIComponent(guestId)}&callback=${callback}`;
  document.head.appendChild(script);
}
loadGuest();

// Two-page invitation flow: envelope cover -> personalized guest greeting -> full invitation.
let guestPageShown = false, invitationEntered = false;
function showGuestPage() {
  if (guestPageShown || !guestLoaded || !guestRecord?.name) return;
  guestPageShown = true;
  const opening = document.getElementById("opening");
  const guestPage = document.getElementById("guestRevealPage");
  const guestName = document.getElementById("guestRevealName");
  const enterButton = document.getElementById("enterInvitationButton");
  if (guestName) guestName.textContent = guestRecord.name;
  if (enterButton) enterButton.textContent = "ENTER THE INVITATION";
  opening.classList.add("is-closing");
  window.setTimeout(() => {
    opening.classList.add("is-hidden");
    guestPage.classList.remove("is-hidden");
    guestPage.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => guestPage.classList.add("is-active"));
  }, 500);
}
function enterInvitation() {
  if (!guestPageShown || invitationEntered) return;
  invitationEntered = true;
  startWeddingMusic({ quietFailure: true });
  const guestPage = document.getElementById("guestRevealPage");
  const site = document.getElementById("invitation");
  guestPage.classList.remove("is-active");
  guestPage.classList.add("is-closing");
  window.setTimeout(() => {
    guestPage.classList.add("is-hidden");
    guestPage.setAttribute("aria-hidden", "true");
    site.classList.remove("is-hidden");
    requestAnimationFrame(() => site.classList.add("is-entering"));
  }, 700);
  window.setTimeout(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const first = site.querySelector(".reveal"); if (first) first.classList.add("visible");
  }, 720);
}
document.getElementById("openEnvelope")?.addEventListener("click", showGuestPage);
document.getElementById("guestRetry")?.addEventListener("click", () => {
  if (guestLoaded) return;
  loadGuest();
});
document.getElementById("enterInvitationButton")?.addEventListener("click", enterInvitation);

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
  const categoryLabels = {"keluarga agnesia":"KELUARGA AGNESIA","keluarga sakti":"KELUARGA SAKTI","tamu reguler":"REGULAR","reguler":"REGULAR","regular":"REGULAR","tamu vip":"VIP","vip":"VIP"};
  const category = categoryLabels[String(guestRecord.category || "").toLowerCase()] || String(guestRecord.category || "").toUpperCase();
  const safe = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const issued = new Intl.DateTimeFormat("id-ID", {dateStyle:"long", timeStyle:"short", timeZone:"Asia/Jakarta"}).format(new Date());
  const monogramUrl = new URL("as-monogram-emboss-transparent.png", window.location.href).href;
  const title = `Guest Pass - ${guestRecord.name} - Agnesia & Sakti`;
  const w = window.open("", "AgnesiaSaktiGuestPass", "width=760,height=980");
  if (!w) { alert("Izinkan pop-up untuk membuat PDF Guest Pass."); return; }
  w.document.open();
  w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(title)}</title>
  <style>
  @page{size:A5 portrait;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  html,body{width:148mm;height:210mm;margin:0;padding:0;background:#eee9df;color:#51483d;font-family:Georgia,'Times New Roman',serif}
  body{display:flex;align-items:center;justify-content:center}.ticket{position:relative;width:148mm;height:210mm;padding:13mm 12mm;background:linear-gradient(145deg,#faf8f2 0%,#eee7da 100%);overflow:hidden;text-align:center}
  .outer{position:absolute;inset:5mm;border:1px solid #b9aa91;pointer-events:none}.inner{position:absolute;inset:8mm;border:1px solid #d8cdbb;pointer-events:none}
  .topline{font:7pt Arial,sans-serif;letter-spacing:3px;color:#8b7d68;margin-top:4mm}.monogram{width:30mm;height:24mm;object-fit:contain;margin:0 auto 2mm;filter:drop-shadow(1px 1px 0 #fff)}
  h1{font-size:27pt;font-style:italic;font-weight:400;margin:2mm 0}.date{font:8pt Arial,sans-serif;letter-spacing:2px;color:#8b7d68}
  .perforation{margin:9mm -12mm 7mm;border-top:1px dashed #b8aa94;position:relative}.perforation:before,.perforation:after{content:"";position:absolute;top:-3mm;width:6mm;height:6mm;border-radius:50%;background:#eee9df}.perforation:before{left:-3mm}.perforation:after{right:-3mm}
  .eyebrow{font:8pt Arial,sans-serif;letter-spacing:3px;color:#8b7d68}.guest{font-size:25pt;font-style:italic;margin:5mm 0 2mm;overflow-wrap:anywhere}.category{font:8pt Arial,sans-serif;letter-spacing:2px;color:#8b7d68}
  .status{display:inline-block;margin:7mm auto 6mm;padding:3mm 9mm;border:1px solid #9a8d76;font:7pt Arial,sans-serif;letter-spacing:2px}
  .info{display:flex;justify-content:center;gap:4mm;margin:3mm 0 7mm}.cell{min-width:42mm;padding:4mm 3mm;background:#e5ddcf;border:1px solid #d5c9b7}.cell small{display:block;font:6pt Arial,sans-serif;letter-spacing:1px;color:#887a65}.cell strong{display:block;font-size:16pt;font-weight:400;margin-top:2mm;overflow-wrap:anywhere}
  .venue{font-size:15pt;margin-top:6mm}.address{font:8pt Arial,sans-serif;color:#8b7d68;margin-top:2mm}.issued{font:6.5pt Arial,sans-serif;letter-spacing:.5px;color:#8b7d68;margin-top:9mm}.footer{font:7pt Arial,sans-serif;letter-spacing:2px;color:#8b7d68;margin-top:6mm}
  .print{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);padding:12px 22px;border:0;background:#51483d;color:#fff;font:12px Arial,sans-serif;letter-spacing:1px;cursor:pointer}
  @media print{html,body{width:148mm;height:210mm}.ticket{break-inside:avoid;page-break-inside:avoid}.print{display:none}}
  </style></head><body><main class="ticket"><div class="outer"></div><div class="inner"></div>
  <img class="monogram" src="${safe(monogramUrl)}" alt="Embossed A and S monogram"><div class="topline">THE WEDDING CELEBRATION</div>
  <h1>Agnesia &amp; Sakti</h1><div class="date">07 FEBRUARY 2027 · LEMBANG</div>
  <div class="perforation"></div><div class="eyebrow">OFFICIAL DIGITAL GUEST PASS</div><div class="guest">${safe(guestRecord.name)}</div><div class="category">${safe(category)}</div>
  <div class="status">YOUR INVITATION</div><div class="info"><div class="cell"><small>GUEST ALLOCATION</small><strong>${safe(guestRecord.quota)} PERSONS</strong></div><div class="cell"><small>INVITATION ID</small><strong>${safe(guestRecord.id)}</strong></div></div>
  <div class="perforation"></div><div class="venue">Karsa Land Lembang</div><div class="address">Lembang · Kabupaten Bandung Barat</div>
  <div class="issued">ISSUED ${safe(issued)} WIB</div><div class="footer">WE LOOK FORWARD TO CELEBRATING WITH YOU</div></main>
  <button class="print" onclick="window.print()">SIMPAN SEBAGAI PDF</button></body></html>`);
  w.document.close();
  w.onload = () => { w.focus(); w.setTimeout(() => w.print(), 650); };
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
  formData.set("wish", String(formData.get("wish") || "").trim().slice(0, 600));

  const frameName = "rsvp-submit-frame";
  let frame = document.getElementById(frameName);
  if (!frame) { frame = document.createElement("iframe"); frame.name = frameName; frame.id = frameName; frame.title = "RSVP submission response"; frame.setAttribute("aria-hidden", "true"); frame.style.cssText = "position:absolute;width:1px;height:1px;border:0;opacity:0;pointer-events:none"; document.body.appendChild(frame); }
  const token = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let settled = false;
  const finish = (ok, message) => {
    if (settled) return; settled = true; window.removeEventListener("message", onMessage); window.clearTimeout(timeoutId);
    statusNode.textContent = message;
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = isFamilyGuest() ? "KIRIM RSVP & UCAPAN" : "SEND RSVP & WISHES"; }
    if (ok && submitButton) { submitButton.disabled = true; submitButton.textContent = isFamilyGuest() ? "TERKONFIRMASI ✓" : "CONFIRMED ✓"; }
  };
  const onMessage = event => {
    const data = event.data;
    if (!data || data.type !== "agnesia-sakti-rsvp" || data.token !== token) return;
    if (data.ok) {
      finish(true, isFamilyGuest() ? "Terima kasih! Konfirmasi kehadiran dan ucapan Anda berhasil tersimpan." : "Thank you! Your RSVP and wishes have been received.");
      const wishField = document.getElementById("wishMessage"); if (wishField) wishField.disabled = true;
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


function syncWeddingMusicUI() {
  const audio = document.getElementById("weddingMusic");
  const vinyl = document.getElementById("vinylRecord");
  const playing = !!audio && !audio.paused && !audio.ended;
  vinyl?.classList.toggle("is-playing", playing);
  document.querySelectorAll("#musicToggle,#footerMusicToggle").forEach(button => {
    button.textContent = playing ? "PAUSE MUSIC ♫" : "PLAY MUSIC ♫";
    button.setAttribute("aria-label", playing ? "Pause wedding music" : "Play wedding music");
  });
}
function startWeddingMusic(options = {}) {
  const audio = document.getElementById("weddingMusic");
  if (!audio) return;
  audio.volume = 0.55;
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.then(syncWeddingMusicUI).catch(() => {
      syncWeddingMusicUI();
      if (!options.quietFailure) alert("File musik belum tersedia. Tambahkan file amore-mio-aiutami.mp3 ke folder utama website.");
    });
  }
}
function toggleWeddingMusic() {
  const audio = document.getElementById("weddingMusic");
  if (!audio) return;
  if (audio.paused) startWeddingMusic();
  else audio.pause();
}
const weddingAudio = document.getElementById("weddingMusic");
weddingAudio?.addEventListener("play", syncWeddingMusicUI);
weddingAudio?.addEventListener("pause", syncWeddingMusicUI);
weddingAudio?.addEventListener("ended", syncWeddingMusicUI);
document.getElementById("musicToggle")?.addEventListener("click", toggleWeddingMusic);
document.getElementById("footerMusicToggle")?.addEventListener("click", toggleWeddingMusic);
document.getElementById("vinylRecord")?.addEventListener("click", toggleWeddingMusic);


// V37 — mobile-friendly ICS handoff plus Google Calendar fallback.
function buildWeddingCalendar() {
  const ics = [
    "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Agnesia and Sakti//Wedding Calendar//ID",
    "CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:Agnesia & Sakti Wedding",
    "BEGIN:VEVENT","UID:agnesia-sakti-akad-20270207@sakti-agnesia.github.io",
    "DTSTAMP:20261213T000000Z","DTSTART;TZID=Asia/Jakarta:20270207T153000","DTEND;TZID=Asia/Jakarta:20270207T170000",
    "SUMMARY:Akad Nikah — Agnesia & Sakti","LOCATION:Karsa Land Lembang, Kabupaten Bandung Barat, Jawa Barat",
    "DESCRIPTION:Akad nikah Agnesia & Sakti.","END:VEVENT",
    "BEGIN:VEVENT","UID:agnesia-sakti-reception-20270207@sakti-agnesia.github.io",
    "DTSTAMP:20261213T000000Z","DTSTART;TZID=Asia/Jakarta:20270207T183000","DTEND;TZID=Asia/Jakarta:20270207T210000",
    "SUMMARY:Wedding Reception — Agnesia & Sakti","LOCATION:Karsa Land Lembang, Kabupaten Bandung Barat, Jawa Barat",
    "DESCRIPTION:Wedding reception Agnesia & Sakti.","END:VEVENT","END:VCALENDAR"
  ].join("\r\n");
  const button = document.getElementById("addToCalendar");
  if (button) button.addEventListener("click", () => {
    const blob = new Blob([ics], {type:"text/calendar;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download="Agnesia-Sakti-Wedding-7-Februari-2027.ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  const google = document.getElementById("googleCalendarLink");
  if (google) {
    const base="https://calendar.google.com/calendar/render?action=TEMPLATE";
    const params=new URLSearchParams({text:"Agnesia & Sakti Wedding",dates:"20270207T083000Z/20270207T140000Z",details:"Akad Nikah 15.30–17.00 WIB dan Wedding Reception 18.30–21.00 WIB.",location:"Karsa Land Lembang, Kabupaten Bandung Barat, Jawa Barat",ctz:"Asia/Jakarta"});
    google.href=base+"&"+params.toString();
  }
}
buildWeddingCalendar();

// V36 — gift registry syncs shared status with the wedding spreadsheet.
const GIFT_ITEMS = [
  {id:"rice-cooker",name:"Rice Cooker",url:"https://vt.tokopedia.com/t/ZS95Ea9YEAovS-2wjPl/"},
  {id:"dispenser",name:"Dispenser",url:"https://s.shopee.co.id/qlmrnpsr5"},
  {id:"air-fryer",name:"Air Fryer",url:"https://s.shopee.co.id/7VIgoDs5Wz"},
  {id:"cookware",name:"Set Alat Masak",url:"https://vt.tokopedia.com/t/ZS95oVFdBeApG-TJrTa/"},
  {id:"air-purifier",name:"Air Purifier",url:"https://vt.tokopedia.com/t/ZS95oqDPcC8nX-uvZKN/"},
  {id:"water-heater",name:"Water Heater",url:"https://vt.tokopedia.com/t/ZS95oqWG8Q57f-Row2X/"},
  {id:"kitchen-rack",name:"Rak Dapur",url:"https://vt.tokopedia.com/t/ZS95ogB4ovLt6-91TRd/"}
];
function giftJsonp(action) {
  return new Promise(resolve => {
    const callback = "asGiftCallback_" + Date.now() + Math.floor(Math.random()*1000);
    const script = document.createElement("script");
    const timeout = setTimeout(() => { cleanup(); resolve(null); }, 9000);
    function cleanup(){ clearTimeout(timeout); delete window[callback]; script.remove(); }
    window[callback] = data => { cleanup(); resolve(data); };
    script.src = APPS_SCRIPT_URL + "?action=" + encodeURIComponent(action) + "&callback=" + callback;
    script.onerror = () => { cleanup(); resolve(null); };
    document.head.appendChild(script);
  });
}
function paintGiftStatuses(data) {
  const items = data && data.items ? data.items : [];
  items.forEach(item => {
    const card = document.querySelector(`[data-gift-id="${item.id}"]`); if (!card) return;
    const status = card.querySelector(".gift-status"), button = card.querySelector(".gift-reserve");
    if (!status || !button) return;
    const state = String(item.status || "available").toLowerCase();
    status.className = "gift-status " + (state === "purchased" ? "purchased" : state === "reserved" ? "reserved" : "available");
    status.textContent = state === "purchased" ? "Sudah dibeli" : state === "reserved" ? "Sedang dipesan" : "Tersedia";
    button.disabled = state !== "available";
    button.textContent = state === "purchased" ? "Sudah dipilih" : state === "reserved" ? "Menunggu konfirmasi" : "Saya ingin membeli";
  });
}
async function refreshGiftStatuses(){
  const data = await giftJsonp("gifts");
  if (data && data.ok) paintGiftStatuses(data);
}
function submitGiftAction(action, giftId) {
  const item = GIFT_ITEMS.find(x => x.id === giftId); if (!item) return;
  const guest = String(guestRecord?.name || "Tamu undangan").slice(0,100);
  let frame = document.getElementById("gift-action-frame");
  if (!frame) { frame = document.createElement("iframe"); frame.name = "gift-action-frame"; frame.id = "gift-action-frame"; frame.hidden = true; document.body.appendChild(frame); }
  const form = document.createElement("form"); form.method="POST"; form.action=APPS_SCRIPT_URL; form.target="gift-action-frame"; form.hidden=true;
  [["action",action],["giftId",giftId],["guestName",guest]].forEach(([name,value])=>{const input=document.createElement("input");input.name=name;input.value=value;form.appendChild(input);});
  document.body.appendChild(form); form.submit(); form.remove();
  const status = document.querySelector(`[data-gift-id="${giftId}"] .gift-status`);
  if (status) {status.className="gift-status reserved";status.textContent="Sedang dipesan";}
  const button=document.querySelector(`[data-gift-id="${giftId}"] .gift-reserve`); if(button){button.disabled=true;button.textContent="Menunggu konfirmasi";}
  window.setTimeout(refreshGiftStatuses,1800);
}
document.querySelectorAll(".gift-reserve").forEach(button=>button.addEventListener("click",()=>{
  if (!window.confirm("Reservasikan hadiah ini? Statusnya akan berubah menjadi Sedang dipesan agar tamu lain tidak memilih barang yang sama.")) return;
  submitGiftAction("giftreserve",button.dataset.id);
}));
refreshGiftStatuses();
window.setInterval(refreshGiftStatuses,60000);
