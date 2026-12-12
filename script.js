// Agnesia & Sakti — Version 8.1
// Guest links: ?type=family|regular|vip&to=Guest%20Name
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzt890f1lKa1yoC3CP45QVxcrtFW-kfgsX8EUS5qObx8umUL9B-70yVxDM2S6XnbdPQ/exec";
const WEDDING_DATE = new Date("2027-02-07T15:30:00+07:00");

const query = new URLSearchParams(window.location.search);
const guestName = query.get("to");
const allowedGuestTypes = ["family", "regular", "vip"];
const requestedGuestType = (query.get("type") || "regular").toLowerCase();
const guestType = allowedGuestTypes.includes(requestedGuestType) ? requestedGuestType : "regular";
const guestTypeLabels = {
  family: "Keluarga",
  regular: "Tamu Undangan",
  vip: "Tamu Kehormatan"
};
const guestNode = document.getElementById("guestName");
const rsvpName = document.getElementById("rsvpName");
const guestTypeInput = document.getElementById("guestType");
if (guestNode) guestNode.textContent = guestName ? guestName.replace(/\+/g, " ") : guestTypeLabels[guestType];
if (rsvpName && guestName) rsvpName.value = guestName.replace(/\+/g, " ");
if (guestTypeInput) guestTypeInput.value = guestType;

// Envelope opening: layered reveal with no blank transition between cover and invitation.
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
    opening.remove();
    window.scrollTo({ top: 0, behavior: "instant" });
    const first = site.querySelector(".reveal");
    if (first) first.classList.add("visible");
  }, 2850);
}
document.getElementById("openEnvelope")?.addEventListener("click", openInvitation);
document.getElementById("openText")?.addEventListener("click", openInvitation);

// Reveal sections as they enter the viewport.
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach(el => el.classList.add("visible"));
}

// Countdown
function updateCountdown() {
  const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const values = [
    Math.floor(diff / 86400000),
    Math.floor(diff % 86400000 / 3600000),
    Math.floor(diff % 3600000 / 60000),
    Math.floor(diff % 60000 / 1000)
  ];
  ["days", "hours", "minutes", "seconds"].forEach((id, i) => {
    const node = document.getElementById(id);
    if (node) node.textContent = String(values[i]).padStart(i === 0 ? 3 : 2, "0");
  });
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

// Copy BCA account number
document.getElementById("copyAccount")?.addEventListener("click", async () => {
  const value = document.getElementById("accountNumber").textContent.trim();
  const button = document.getElementById("copyAccount");
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = "COPIED ✓";
  } catch {
    window.prompt("Copy nomor rekening BCA:", value);
  }
});

// Submit RSVP through a hidden iframe. Apps Script returns a small HTML
// acknowledgement that postMessages the result back to this page.
document.getElementById("rsvpForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.getElementById("rsvpStatus");
  const submitButton = form.querySelector('button[type="submit"]');

  if (!APPS_SCRIPT_URL || !APPS_SCRIPT_URL.endsWith("/exec")) {
    status.textContent = "Koneksi RSVP belum dikonfigurasi. Silakan hubungi kami.";
    return;
  }

  const formData = new FormData(form);
  formData.set("guestType", guestType);

  if (!String(formData.get("name") || "").trim()) {
    status.textContent = "Mohon isi nama terlebih dahulu.";
    return;
  }
  if (!formData.get("attendance")) {
    status.textContent = "Mohon pilih konfirmasi kehadiran terlebih dahulu.";
    return;
  }

  const frameName = "rsvp-submit-frame";
  let frame = document.getElementById(frameName);
  if (!frame) {
    frame = document.createElement("iframe");
    frame.name = frameName;
    frame.id = frameName;
    frame.title = "RSVP submission response";
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:absolute;width:1px;height:1px;border:0;opacity:0;pointer-events:none";
    document.body.appendChild(frame);
  }

  const token = (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  let settled = false;
  const finish = (ok, message) => {
    if (settled) return;
    settled = true;
    window.removeEventListener("message", onMessage);
    window.clearTimeout(timeoutId);
    status.textContent = message;
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "SUBMIT";
    }
    if (ok) {
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "SUBMITTED ✓";
      }
    }
  };

  const onMessage = event => {
    // Apps Script HTML responses can run inside Google's nested iframe.
    // The acknowledgement is posted to window.top, so validate its one-time
    // token rather than requiring event.source to equal the outer iframe.
    const data = event.data;
    if (!data || data.type !== "agnesia-sakti-rsvp" || data.token !== token) return;

    if (data.ok) {
      finish(true, "Terima kasih! Konfirmasi kehadiran kamu berhasil tersimpan.");
      form.reset();
      if (rsvpName && guestName) rsvpName.value = guestName.replace(/\+/g, " ");
      if (guestTypeInput) guestTypeInput.value = guestType;
    } else {
      finish(false, "Maaf, RSVP belum berhasil disimpan. Silakan coba lagi atau hubungi kami.");
    }
  };

  window.addEventListener("message", onMessage);
  const timeoutId = window.setTimeout(() => {
    finish(false, "Belum menerima konfirmasi dari server. Cek koneksi dan Google Sheets, lalu coba lagi.");
  }, 20000);

  const postForm = document.createElement("form");
  postForm.method = "POST";
  postForm.action = APPS_SCRIPT_URL;
  postForm.target = frameName;
  postForm.enctype = "application/x-www-form-urlencoded";
  postForm.style.display = "none";

  for (const [key, value] of formData.entries()) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = String(value);
    postForm.appendChild(input);
  }
  const tokenInput = document.createElement("input");
  tokenInput.type = "hidden";
  tokenInput.name = "responseToken";
  tokenInput.value = token;
  postForm.appendChild(tokenInput);

  document.body.appendChild(postForm);
  status.textContent = "Mengirim konfirmasi RSVP…";
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "SENDING…";
  }
  postForm.submit();
  postForm.remove();
});

// Music source will be connected through the official YouTube IFrame Player API
// after the exact track URL/video ID is confirmed for embedding.
document.getElementById("musicToggle")?.addEventListener("click", () => {
  window.alert("Pemutar musik YouTube resmi akan diaktifkan pada tahap integrasi musik.");
});
