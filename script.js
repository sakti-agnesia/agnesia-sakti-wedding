// Agnesia & Sakti Wedding — konfigurasi awal
// Isi APPS_SCRIPT_URL setelah Google Apps Script dipasang.
// Ganti nomor rekening, nama bank, foto, dan musik sesuai petunjuk README.

const APPS_SCRIPT_URL = ""; // contoh: https://script.google.com/macros/s/XXXXX/exec
const WEDDING_DATE = new Date("2027-02-07T15:30:00+07:00");

// Nama tamu otomatis dari URL: ?to=Nama%20Tamu
const params = new URLSearchParams(window.location.search);
const guest = params.get("to");
if (guest) {
  document.getElementById("guestName").textContent = guest.replace(/\+/g, " ");
  document.getElementById("rsvpName").value = guest.replace(/\+/g, " ");
}

function updateCountdown() {
  const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  document.getElementById("days").textContent = String(days).padStart(3, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

document.getElementById("openInvitation").addEventListener("click", () => {
  document.getElementById("invitationContent").classList.remove("hidden");
  document.getElementById("invitationContent").scrollIntoView({ behavior: "smooth" });
  const audio = document.getElementById("weddingAudio");
  if (audio.src) audio.play().then(setMusicState).catch(() => {});
});

const audio = document.getElementById("weddingAudio");
const musicButton = document.getElementById("musicToggle");
function setMusicState() {
  const playing = !audio.paused;
  musicButton.classList.toggle("playing", playing);
  musicButton.setAttribute("aria-label", playing ? "Jeda musik" : "Putar musik");
}
musicButton.addEventListener("click", async () => {
  if (!audio.src) {
    alert("Tambahkan file musik ke folder assets, lalu isi sumber audio di script.js.");
    return;
  }
  if (audio.paused) await audio.play(); else audio.pause();
  setMusicState();
});
audio.addEventListener("play", setMusicState);
audio.addEventListener("pause", setMusicState);

document.getElementById("copyAccount").addEventListener("click", async () => {
  const number = document.getElementById("accountNumber").textContent.trim();
  try {
    await navigator.clipboard.writeText(number);
    document.getElementById("copyAccount").textContent = "Berhasil disalin ✓";
  } catch {
    alert("Nomor rekening: " + number);
  }
});

document.getElementById("rsvpForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.getElementById("rsvpStatus");
  const form = event.currentTarget;
  if (!APPS_SCRIPT_URL) {
    status.textContent = "Formulir tampilan sudah siap. Integrasi Google Sheets perlu diaktifkan sebelum menerima RSVP.";
    return;
  }
  const data = Object.fromEntries(new FormData(form).entries());
  data.submittedAt = new Date().toISOString();
  status.textContent = "Mengirim konfirmasi...";
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString()
    });
    status.textContent = "Terima kasih! Konfirmasi Anda sudah dikirim.";
    form.reset();
  } catch {
    status.textContent = "Maaf, pengiriman belum berhasil. Silakan coba kembali.";
  }
});
