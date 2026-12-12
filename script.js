// Konfigurasi RSVP: isi URL Google Apps Script setelah integrasi Google Sheets.
const APPS_SCRIPT_URL = "";
const WEDDING_DATE = new Date("2027-02-07T15:30:00+07:00");

const params = new URLSearchParams(location.search);
const guest = params.get("to");
if (guest) {
  const name = guest.replace(/\+/g, " ");
  document.getElementById("guestName").textContent = name;
  document.getElementById("rsvpName").value = name;
}

function tick() {
  const ms = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const vals = [Math.floor(ms/86400000),Math.floor(ms%86400000/3600000),Math.floor(ms%3600000/60000),Math.floor(ms%60000/1000)];
  ["days","hours","minutes","seconds"].forEach((id,i)=>document.getElementById(id).textContent=String(vals[i]).padStart(i===0?3:2,"0"));
}
tick();
setInterval(tick,1000);

const gate = document.getElementById("envelopeGate");
const envelope = document.getElementById("envelopeWrap");
let envelopeOpened = false;
function revealEnvelope() {
  if (envelopeOpened) return;
  envelopeOpened = true;
  envelope.querySelector(".envelope").classList.add("opened");
  gate.classList.add("opening");
  window.setTimeout(() => gate.classList.add("dismissed"), 1500);
  window.setTimeout(() => gate.remove(), 2500);
}
document.getElementById("openEnvelope").addEventListener("click", revealEnvelope);
document.getElementById("openEnvelopeText").addEventListener("click", revealEnvelope);

const audio = document.getElementById("weddingAudio");
const music = document.getElementById("musicToggle");
function musicState(){music.classList.toggle("playing",!audio.paused);}
music.addEventListener("click",async()=>{if(!audio.src){alert("Musik belum dipasang. Nanti unggah file musik pilihan ke repository dan isi sumber audio di index.html.");return;}if(audio.paused)await audio.play();else audio.pause();musicState();});
audio.addEventListener("play",musicState);
audio.addEventListener("pause",musicState);

document.getElementById("openInvitation").addEventListener("click",()=>{
  document.getElementById("invitation").classList.remove("hidden");
  document.getElementById("invitation").scrollIntoView({behavior:"smooth"});
  if(audio.src) audio.play().catch(()=>{});
});

document.getElementById("copyAccount").addEventListener("click",async()=>{
  const n=document.getElementById("accountNumber").textContent.trim();
  try{await navigator.clipboard.writeText(n);document.getElementById("copyAccount").textContent="COPIED ✓";}
  catch{alert("Nomor rekening: "+n);}
});

document.getElementById("rsvpForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const status=document.getElementById("rsvpStatus");
  if(!APPS_SCRIPT_URL){status.textContent="Form siap. Integrasi Google Sheets perlu diaktifkan sebelum RSVP diterima.";return;}
  const data=Object.fromEntries(new FormData(e.currentTarget).entries());
  status.textContent="Mengirim...";
  try{
    await fetch(APPS_SCRIPT_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(data)});
    status.textContent="Terima kasih! Konfirmasi Anda sudah dikirim.";
    e.currentTarget.reset();
  }catch{status.textContent="Pengiriman belum berhasil. Silakan coba kembali.";}
});