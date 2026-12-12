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

// Envelope opening
let hasOpened = false;
function openInvitation() {
  if (hasOpened) return;
  hasOpened = true;
  const opening = document.getElementById("opening");
  const site = document.getElementById("invitation");
  opening.classList.add("is-opening");
  window.setTimeout(() => {
    site.classList.remove("is-hidden");
    requestAnimationFrame(() => site.classList.add("is-entering"));
    opening.classList.add("is-closing");
  }, 1750);
  window.setTimeout(() => {
    opening.remove(); window.scrollTo({ top: 0, behavior: "instant" });
    const first = site.querySelector(".reveal"); if (first) first.classList.add("visible");
  }, 2850);
}
document.getElementById("openEnvelope")?.addEventListener("click", openInvitation);
document.getElementById("openText")?.addEventListener("click", openInvitation);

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
    if (data.ok) { finish(true, "Terima kasih! Konfirmasi kehadiran kamu berhasil tersimpan."); }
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

document.getElementById("musicToggle")?.addEventListener("click", () => window.alert("Pemutar musik YouTube resmi akan diaktifkan pada tahap integrasi musik."));
