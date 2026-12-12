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
  if (guestNode) guestNode.textContent = "Nama tamu belum dapat dimuat";
  if (statusNode) statusNode.textContent = message;
  if (rsvpForm) {
    rsvpForm.querySelectorAll("input, textarea, button").forEach(el => { el.disabled = true; });
  }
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
}

function loadGuest() {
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

// Two-step envelope: first reveal the letter, second enter the invitation.
let envelopeOpened = false, invitationEntered = false;
function revealLetter() {
  if (envelopeOpened) return;
  envelopeOpened = true;
  const opening = document.getElementById("opening");
  opening.classList.add("letter-revealed");
  const letterName = document.getElementById("letterGuestName");
  if (letterName) letterName.textContent = guestRecord?.name || "Agnesia & Sakti";
  const btn = document.getElementById("openText");
  const hint = document.getElementById("openingHint");
  if (btn) { btn.disabled = false; btn.textContent = "ENTER THE INVITATION"; }
  if (hint) hint.textContent = "YOU'RE INVITED";
}
function enterInvitation() {
  if (!envelopeOpened || invitationEntered) return;
  invitationEntered = true;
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
    button.textContent = "UNDUH PDF GUEST PASS";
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
  if (!guestLoaded || !guestRecord) { statusNode.textContent = "Data undangan belum siap. Muat ulang halaman."; return; }
  if (!APPS_SCRIPT_URL.endsWith("/exec")) { statusNode.textContent = "Koneksi RSVP belum dikonfigurasi."; return; }
  const formData = new FormData(form);
  formData.set("guestId", guestRecord.id);
  formData.set("guestType", guestRecord.category);
  formData.set("name", guestRecord.name);
  const attendance = String(formData.get("attendance") || "").trim();
  if (!attendance) { statusNode.textContent = "Mohon pilih konfirmasi kehadiran."; return; }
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
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = "KONFIRMASI KEHADIRAN"; }
    if (ok && submitButton) { submitButton.disabled = true; submitButton.textContent = "TERKONFIRMASI ✓"; }
  };
  const onMessage = event => {
    const data = event.data;
    if (!data || data.type !== "agnesia-sakti-rsvp" || data.token !== token) return;
    if (data.ok) {
      finish(true, "Terima kasih! Konfirmasi kehadiran kamu berhasil tersimpan.");
      if (attendance === "Hadir") showGuestPass();
    }
    else finish(false, data.message || "Maaf, RSVP belum berhasil disimpan. Silakan hubungi pengantin.");
  };
  window.addEventListener("message", onMessage);
  const timeoutId = window.setTimeout(() => finish(false, "Konfirmasi belum diterima. Jika RSVP sudah masuk, tidak perlu mengirim ulang; silakan hubungi pengantin."), 20000);
  const postForm = document.createElement("form"); postForm.method = "POST"; postForm.action = APPS_SCRIPT_URL; postForm.target = frameName; postForm.enctype = "application/x-www-form-urlencoded"; postForm.style.display = "none";
  for (const [key, value] of formData.entries()) { const input = document.createElement("input"); input.type = "hidden"; input.name = key; input.value = String(value); postForm.appendChild(input); }
  const tokenInput = document.createElement("input"); tokenInput.type = "hidden"; tokenInput.name = "responseToken"; tokenInput.value = token; postForm.appendChild(tokenInput);
  document.body.appendChild(postForm); statusNode.textContent = "Mengirim konfirmasi RSVP…";
  if (submitButton) { submitButton.disabled = true; submitButton.textContent = "MENGIRIM…"; }
  postForm.submit(); postForm.remove();
});

function startWeddingMusic() {
  const player = document.getElementById("youtubePlayer");
  const frame = document.getElementById("musicFrame");
  if (player) player.hidden = false;
  if (frame && !frame.dataset.started) {
    frame.src = "https://www.youtube-nocookie.com/embed/hG4fpefx1a0?autoplay=1&enablejsapi=1&origin=https://sakti-agnesia.github.io";
    frame.dataset.started = "1";
  } else if (frame && frame.contentWindow) {
    frame.contentWindow.postMessage(JSON.stringify({event:"command",func:"playVideo",args:[]}), "https://www.youtube-nocookie.com");
  }
  document.querySelectorAll("#musicToggle,#footerMusicToggle").forEach(b=>b.textContent="MUSIC PLAYER OPENED ♫");
  player?.scrollIntoView({behavior:"smooth",block:"center"});
}
document.getElementById("musicToggle")?.addEventListener("click", startWeddingMusic);
document.getElementById("footerMusicToggle")?.addEventListener("click", startWeddingMusic);
