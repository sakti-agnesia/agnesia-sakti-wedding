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
    set(".gift .registry-note .section-kicker", "UNGKAPAN KASIH"); set(".gift .registry-note > .body-copy", "Kami telah menyiapkan daftar hadiah untuk rumah baru kami. Jika berkenan, silakan melihat pilihan hadiah melalui tautan di bawah ini.");
    set(".gift .registry-note .gift-registry-link", "LIHAT DAFTAR HADIAH"); set(".gift .copy-button", "SALIN NOMOR REKENING");
    set(".gift .script-heading", "Catatan Hadiah");
    set(".gift > .body-copy", "Doa dan kehadiran Anda merupakan hadiah terindah bagi kami. Apabila berkenan memberikan tanda kasih, informasi berikut dapat digunakan.");
    set(".wishes-wall-kicker", "DOA DAN UCAPAN DARI ORANG-ORANG TERSAYANG"); set(".wishes-wall-heading", "Ucapan & Doa"); set(".wishes-wall-intro", "Kumpulan pesan hangat dari keluarga dan sahabat.");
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

    set(".wishes-wall-kicker", "WORDS FROM OUR BELOVED ONES"); set(".wishes-wall-heading", "Wedding Wishes"); set(".wishes-wall-intro", "A collection of heartfelt messages from our family and friends.");
    set(".gift .section-kicker", "BANK TRANSFER"); set(".gift .registry-heading", "Send Us a Gift"); set(".gift .registry-note .section-kicker", "A THOUGHTFUL GESTURE"); set(".gift .registry-note > .body-copy", "We’ve prepared a gift list for our new home. If you wish, you can explore it through the link below."); set(".gift .registry-note .gift-registry-link", "VIEW GIFT LIST"); set(".gift .copy-button", "COPY ACCOUNT");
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

  // Gift registry return: bypass the envelope and personalized greeting,
  // and reopen the main invitation directly for the same guest.
  const returnToInvitation = new URLSearchParams(window.location.search).get("return") === "gift";
  if (returnToInvitation) {
    const opening = document.getElementById("opening");
    const guestPage = document.getElementById("guestRevealPage");
    const invitation = document.getElementById("invitation");
    if (opening) opening.classList.add("is-hidden");
    if (guestPage) {
      guestPage.classList.add("is-hidden");
      guestPage.setAttribute("aria-hidden", "true");
    }
    if (invitation) {
      invitation.classList.remove("is-hidden");
      requestAnimationFrame(() => invitation.classList.add("is-entering"));
      invitation.querySelectorAll(".reveal").forEach(node => node.classList.add("visible"));
    }
    invitationEntered = true;
    history.replaceState(null, "", window.location.pathname + "?id=" + encodeURIComponent(guestId) + "#giftRegistrySection");
    window.setTimeout(() => {
      const giftSection = document.getElementById("giftRegistrySection");
      if (giftSection) giftSection.scrollIntoView({ behavior: "instant", block: "start" });
    }, 450);
  }
}

function loadWeddingWishes() {
  const list = document.getElementById("wishesWallList");
  const count = document.getElementById("wishesCount");
  if (!list) return;
  const messages = () => {
    const family = document.body.classList.contains("family-language");
    return family ? {
      loading: "Memuat ucapan…", empty: "Belum ada ucapan yang dibagikan. Jadilah yang pertama meninggalkan doa melalui formulir RSVP di atas.",
      error: "Ucapan belum dapat dimuat. Silakan coba lagi.", retry: "COBA LAGI", attending: "Hadir", absent: "Tidak Hadir", total: n => `${n} ucapan`
    } : {
      loading: "Loading wishes…", empty: "No wishes have been shared just yet. Leave a note through the RSVP form above.",
      error: "Wishes could not be loaded. Please try again.", retry: "TRY AGAIN", attending: "Attending", absent: "Unable to Attend", total: n => `${n} wishes`
    };
  };
  list.setAttribute("aria-busy", "true");
  list.replaceChildren();
  const loading = document.createElement("p"); loading.className = "wishes-wall-state"; loading.textContent = messages().loading; list.appendChild(loading);
  const callback = "weddingWishes_" + Date.now() + "_" + Math.random().toString(36).slice(2);
  const script = document.createElement("script");
  let finished = false;
  const cleanup = () => { try { delete window[callback]; } catch (_) {} script.remove(); window.clearTimeout(timer); };
  const showState = (message, retry) => {
    list.replaceChildren(); const p = document.createElement("p"); p.className = "wishes-wall-state"; p.textContent = message; list.appendChild(p);
    if (retry) { const button = document.createElement("button"); button.type = "button"; button.className = "wishes-wall-retry"; button.textContent = messages().retry; button.addEventListener("click", loadWeddingWishes, { once: true }); list.appendChild(button); }
  };
  const timer = window.setTimeout(() => { if (finished) return; finished = true; cleanup(); list.setAttribute("aria-busy", "false"); showState(messages().error, true); }, 12000);
  window[callback] = response => {
    if (finished) return; finished = true; cleanup(); list.setAttribute("aria-busy", "false");
    if (!response || !response.ok || !Array.isArray(response.wishes)) { showState(messages().error, true); return; }
    const wishes = response.wishes, labels = messages();
    if (count) count.textContent = labels.total(wishes.length);
    list.replaceChildren();
    if (!wishes.length) { showState(labels.empty, false); return; }
    const fragment = document.createDocumentFragment();
    wishes.forEach(item => {
      const card = document.createElement("article"); card.className = "wishes-wall-card"; card.setAttribute("role", "article");
      const header = document.createElement("div"); header.className = "wishes-wall-card-header";
      const name = document.createElement("h3"); name.className = "wishes-wall-name"; name.textContent = String(item.name || "");
      const badge = document.createElement("span"); badge.className = "wishes-wall-attendance";
      const isAttending = item.attendance === "Hadir"; badge.classList.add(isAttending ? "is-attending" : "is-absent"); badge.textContent = isAttending ? labels.attending : labels.absent;
      header.append(name, badge);
      const wish = document.createElement("p"); wish.className = "wishes-wall-message"; wish.textContent = String(item.wish || "");
      card.append(header, wish); fragment.appendChild(card);
    });
    list.appendChild(fragment);
  };
  script.onerror = () => { if (finished) return; finished = true; cleanup(); list.setAttribute("aria-busy", "false"); showState(messages().error, true); };
  script.src = `${APPS_SCRIPT_URL}?action=wishes&callback=${callback}`;
  document.head.appendChild(script);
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
loadWeddingWishes(); // Start in parallel with guest lookup so the wall is ready sooner.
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
  document.querySelectorAll(".reveal, .reveal-media, .reveal-copy").forEach(el => revealObserver.observe(el));
} else document.querySelectorAll(".reveal, .reveal-media, .reveal-copy").forEach(el => el.classList.add("visible"));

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
  @page{size:148mm 210mm;margin:0}
  *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  html,body{width:148mm!important;min-width:148mm!important;height:210mm!important;min-height:210mm!important;margin:0!important;padding:0!important;overflow:hidden;background:#eee9df;color:#51483d;font-family:Georgia,'Times New Roman',serif}
  body{display:block}
  .ticket{position:relative;display:block;width:148mm;height:210mm;margin:0;padding:13mm 12mm;background:linear-gradient(145deg,#faf8f2 0%,#eee7da 100%);overflow:hidden;text-align:center}
  .outer{position:absolute;inset:5mm;border:1px solid #b9aa91;pointer-events:none}.inner{position:absolute;inset:8mm;border:1px solid #d8cdbb;pointer-events:none}
  .topline{font:7pt Arial,sans-serif;letter-spacing:3px;color:#8b7d68;margin-top:4mm}.monogram{width:30mm;height:24mm;object-fit:contain;margin:0 auto 2mm;filter:drop-shadow(1px 1px 0 #fff)}
  h1{font-size:27pt;font-style:italic;font-weight:400;margin:2mm 0}.date{font:8pt Arial,sans-serif;letter-spacing:2px;color:#8b7d68}
  .perforation{margin:9mm -12mm 7mm;border-top:1px dashed #b8aa94;position:relative}.perforation:before,.perforation:after{content:"";position:absolute;top:-3mm;width:6mm;height:6mm;border-radius:50%;background:#eee9df}.perforation:before{left:-3mm}.perforation:after{right:-3mm}
  .eyebrow{font:8pt Arial,sans-serif;letter-spacing:3px;color:#8b7d68}.guest{font-size:25pt;font-style:italic;margin:5mm 0 2mm;overflow-wrap:anywhere}.category{font:8pt Arial,sans-serif;letter-spacing:2px;color:#8b7d68}
  .status{display:inline-block;margin:7mm auto 6mm;padding:3mm 9mm;border:1px solid #9a8d76;font:7pt Arial,sans-serif;letter-spacing:2px}
  .info{display:flex;justify-content:center;gap:4mm;margin:3mm 0 7mm}.cell{min-width:42mm;padding:4mm 3mm;background:#e5ddcf;border:1px solid #d5c9b7}.cell small{display:block;font:6pt Arial,sans-serif;letter-spacing:1px;color:#887a65}.cell strong{display:block;font-size:16pt;font-weight:400;margin-top:2mm;overflow-wrap:anywhere}
  .venue{font-size:15pt;margin-top:6mm}.address{font:8pt Arial,sans-serif;color:#8b7d68;margin-top:2mm}.issued{font:6.5pt Arial,sans-serif;letter-spacing:.5px;color:#8b7d68;margin-top:9mm}.footer{font:7pt Arial,sans-serif;letter-spacing:2px;color:#8b7d68;margin-top:6mm}
  .print{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);padding:12px 22px;border:0;background:#51483d;color:#fff;font:12px Arial,sans-serif;letter-spacing:1px;cursor:pointer}
  .print-hint{position:fixed;left:12px;right:12px;bottom:68px;text-align:center;color:#756349;font:11px/1.5 Arial,sans-serif}
  @media print{
    html,body{width:148mm!important;height:210mm!important;min-width:148mm!important;min-height:210mm!important;margin:0!important;padding:0!important;overflow:hidden!important}
    .ticket{width:148mm!important;height:210mm!important;margin:0!important;break-inside:avoid;page-break-inside:avoid}
    .print,.print-hint{display:none!important}
  }
  </style></head><body><main class="ticket"><div class="outer"></div><div class="inner"></div>
  <img class="monogram" src="${safe(monogramUrl)}" alt="Embossed A and S monogram"><div class="topline">THE WEDDING CELEBRATION</div>
  <h1>Agnesia &amp; Sakti</h1><div class="date">07 FEBRUARY 2027 · LEMBANG</div>
  <div class="perforation"></div><div class="eyebrow">OFFICIAL DIGITAL GUEST PASS</div><div class="guest">${safe(guestRecord.name)}</div><div class="category">${safe(category)}</div>
  <div class="status">YOUR INVITATION</div><div class="info"><div class="cell"><small>GUEST ALLOCATION</small><strong>${safe(guestRecord.quota)} PERSONS</strong></div><div class="cell"><small>INVITATION ID</small><strong>${safe(guestRecord.id)}</strong></div></div>
  <div class="perforation"></div><div class="venue">Karsa Land Lembang</div><div class="address">Lembang · Kabupaten Bandung Barat</div>
  <div class="issued">ISSUED ${safe(issued)} WIB</div><div class="footer">WE LOOK FORWARD TO CELEBRATING WITH YOU</div></main>
  <div class="print-hint">Agar PDF memenuhi halaman: pilih ukuran kertas A5, Margins: None, matikan Headers and footers, dan aktifkan Background graphics.</div>
  <button class="print" onclick="window.print()">SIMPAN SEBAGAI PDF</button></body></html>`);
  w.document.close();
  w.onload = () => { w.focus(); w.setTimeout(() => w.print(), 650); };
}

function prependWeddingWishAfterRsvp(name, wishText, attendance) {
  const list = document.getElementById("wishesWallList");
  const count = document.getElementById("wishesCount");
  const messageText = String(wishText || "").trim();
  if (!list || !messageText) return;
  const family = document.body.classList.contains("family-language");
  const card = document.createElement("article");
  card.className = "wishes-wall-card";
  card.setAttribute("role", "article");
  card.dataset.justSubmitted = "true";
  const header = document.createElement("div");
  header.className = "wishes-wall-card-header";
  const title = document.createElement("h3");
  title.className = "wishes-wall-name";
  title.textContent = String(name || "");
  const badge = document.createElement("span");
  badge.className = "wishes-wall-attendance";
  const attending = attendance === "Hadir";
  badge.classList.add(attending ? "is-attending" : "is-absent");
  badge.textContent = family ? (attending ? "Hadir" : "Tidak Hadir") : (attending ? "Attending" : "Unable to Attend");
  header.append(title, badge);
  const message = document.createElement("p");
  message.className = "wishes-wall-message";
  message.textContent = messageText;
  card.append(header, message);
  const existing = list.querySelector('[data-just-submitted="true"]');
  if (existing) existing.remove();
  const emptyOrLoading = list.querySelector(".wishes-wall-state");
  if (emptyOrLoading) list.replaceChildren();
  list.prepend(card);
  if (count) {
    const current = Number.parseInt(count.textContent, 10);
    const total = Number.isFinite(current) ? current + 1 : 1;
    count.textContent = family ? `${total} ucapan` : `${total} wishes`;
  }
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
      prependWeddingWishAfterRsvp(guestRecord.name, String(formData.get("wish") || ""), attendance);
      // Reconcile the instant local update with the authoritative server list.
      window.setTimeout(loadWeddingWishes, 1200);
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
document.getElementById("vinylRecord")?.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggleWeddingMusic(); } });


// Gift registry is hosted on a dedicated page.

// Preserve the personalized guest identifier when opening the separate gift registry.
const giftRegistryLink = document.getElementById("openGiftRegistry");
const giftOverlay = document.getElementById("giftOverlay");
const giftFrame = document.getElementById("giftFrame");
function openGiftRegistryOverlay() {
  if (!giftOverlay || !giftFrame) return;
  const params = new URLSearchParams(window.location.search);
  const guestId = params.get("id") || guestRecord?.id || "";
  const guestName = String(guestRecord?.name || params.get("guest") || "");
  giftFrame.src = "gift.html" + (guestId ? "?id=" + encodeURIComponent(guestId) + "&guest=" + encodeURIComponent(guestName) : "");
  giftOverlay.classList.add("is-open");
  giftOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("gift-overlay-active");
}
function closeGiftRegistryOverlay() {
  if (!giftOverlay) return;
  giftOverlay.classList.remove("is-open");
  giftOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("gift-overlay-active");
  const section = document.getElementById("giftRegistrySection");
  if (section) section.scrollIntoView({behavior:"instant",block:"start"});
}
if (giftRegistryLink) {
  const params = new URLSearchParams(window.location.search);
  const guestId = params.get("id");
  if (guestId) giftRegistryLink.href = "gift.html?id=" + encodeURIComponent(guestId);
  giftRegistryLink.addEventListener("click", event => { event.preventDefault(); openGiftRegistryOverlay(); });
}
window.addEventListener("message", event => {
  if (event.origin !== window.location.origin) return;
  if (event.data && event.data.type === "CLOSE_GIFT_REGISTRY") closeGiftRegistryOverlay();
});
