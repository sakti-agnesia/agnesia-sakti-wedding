// Agnesia & Sakti — Version 8
// Personalization: guest name is read from ?to=Nama%20Tamu.
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzt890f1lKa1yoC3CP45QVxcrtFW-kfgsX8EUS5qObx8umUL9B-70yVxDM2S6XnbdPQ/exec"; // Paste the deployed Google Apps Script Web App URL here.
const WEDDING_DATE = new Date("2027-02-07T15:30:00+07:00");

const query = new URLSearchParams(window.location.search);
const guestName = query.get("to");
if (guestName) {
  const decodedName = guestName.replace(/\+/g, " ");
  const guestNode = document.getElementById("guestName");
  const rsvpName = document.getElementById("rsvpName");
  if (guestNode) guestNode.textContent = decodedName;
  if (rsvpName) rsvpName.value = decodedName;
}

// Envelope opening: seal releases, flap hinges, letter rises, then the page
// fades in underneath before the opening layer dissolves (no blank interval).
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

// Reveal each section gently as it enters the viewport.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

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

// RSVP — Google Apps Script endpoint is intentionally left blank until deployed.
document.getElementById("rsvpForm")?.addEventListener("submit", async event => {
  event.preventDefault();
  const status = document.getElementById("rsvpStatus");
  if (!APPS_SCRIPT_URL) {
    status.textContent = "Terima kasih. Formulir siap; koneksi Google Sheets perlu diaktifkan.";
    return;
  }
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  status.textContent = "Mengirim konfirmasi...";
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(payload)
    });
    status.textContent = "Terima kasih. Konfirmasi Anda sudah dikirim.";
    event.currentTarget.reset();
  } catch {
    status.textContent = "Pengiriman belum berhasil. Silakan coba kembali.";
  }
});

// Music playback requires a licensed/authorized audio source to be supplied.
const music = document.getElementById("weddingMusic");
document.getElementById("musicToggle")?.addEventListener("click", async () => {
  if (!music || !music.src) {
    window.alert("Pemutar musik akan diaktifkan setelah sumber audio resmi ditambahkan.");
    return;
  }
  if (music.paused) await music.play();
  else music.pause();
});
