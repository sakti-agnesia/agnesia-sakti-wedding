// PERSONALISASI — masukkan URL Google Apps Script saat integrasi RSVP siap.
const APPS_SCRIPT_URL = "";
const WEDDING_DATE = new Date("2027-02-07T15:30:00+07:00");

// Nama tamu otomatis dari URL: ?to=Nama%20Tamu
const query = new URLSearchParams(window.location.search);
const guestName = query.get("to");
if (guestName) {
  const decodedName = guestName.replace(/\+/g, " ");
  document.getElementById("guestName").textContent = decodedName;
  document.getElementById("rsvpName").value = decodedName;
}

// Envelope opening sequence: flap hinges, seal lifts, paper slides out,
// then the invitation page fades in.
let hasOpened = false;
function openInvitation() {
  if (hasOpened) return;
  hasOpened = true;
  const opening = document.getElementById("opening");
  opening.classList.add("is-opening");
  window.setTimeout(() => opening.classList.add("is-closing"), 1450);
  window.setTimeout(() => {
    opening.remove();
    const site = document.getElementById("invitation");
    site.classList.remove("is-hidden");
    window.scrollTo({top: 0, behavior: "instant"});
    site.querySelectorAll(".reveal").forEach((el, i) => {
      if (i === 0) el.classList.add("visible");
    });
  }, 2350);
}
document.getElementById("openEnvelope").addEventListener("click", openInvitation);
document.getElementById("openText").addEventListener("click", openInvitation);

// Scroll reveal, matching the slow editorial page transitions.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold: 0.14});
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
  ["days","hours","minutes","seconds"].forEach((id, i) => {
    document.getElementById(id).textContent = String(values[i]).padStart(i === 0 ? 3 : 2, "0");
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Copy bank number (replace placeholder before publishing).
document.getElementById("copyAccount").addEventListener("click", async () => {
  const value = document.getElementById("accountNumber").textContent.trim();
  try {
    await navigator.clipboard.writeText(value);
    document.getElementById("copyAccount").textContent = "COPIED ✓";
  } catch {
    alert("Nomor rekening: " + value);
  }
});

// RSVP requires a connected Google Apps Script endpoint.
document.getElementById("rsvpForm").addEventListener("submit", async event => {
  event.preventDefault();
  const status = document.getElementById("rsvpStatus");
  if (!APPS_SCRIPT_URL) {
    status.textContent = "Form sudah siap. Integrasi Google Sheets perlu dihubungkan agar RSVP tersimpan.";
    return;
  }
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  status.textContent = "Mengirim konfirmasi...";
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: "POST", mode: "no-cors",
      headers: {"Content-Type":"application/x-www-form-urlencoded"},
      body: new URLSearchParams(payload)
    });
    status.textContent = "Terima kasih. Konfirmasi Anda sudah dikirim.";
    event.currentTarget.reset();
  } catch {
    status.textContent = "Pengiriman belum berhasil. Silakan coba kembali.";
  }
});

// Music only plays after a visitor interaction; add a licensed audio file and set src.
const music = document.getElementById("weddingMusic");
document.getElementById("musicToggle").addEventListener("click", async () => {
  if (!music.src) {
    alert("File musik belum dipasang. Tambahkan file audio pilihan dan atur sumbernya di index.html.");
    return;
  }
  if (music.paused) await music.play();
  else music.pause();
});
