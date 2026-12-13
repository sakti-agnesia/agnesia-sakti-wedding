const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzt890f1lKa1yoC3CP45QVxcrtFW-kfgsX8EUS5qObx8umUL9B-70yVxDM2S6XnbdPQ/exec";
const giftItems = [{"id": "rice-cooker", "name": "Rice Cooker", "url": "https://vt.tokopedia.com/t/ZS95Ea9YEAovS-2wjPl/"}, {"id": "dispenser", "name": "Dispenser", "url": "https://s.shopee.co.id/qlmrnpsr5"}, {"id": "air-fryer", "name": "Air Fryer", "url": "https://s.shopee.co.id/7VIgoDs5Wz"}, {"id": "cookware", "name": "Set Alat Masak", "url": "https://vt.tokopedia.com/t/ZS95oVFdBeApG-TJrTa/"}, {"id": "air-purifier", "name": "Air Purifier", "url": "https://vt.tokopedia.com/t/ZS95oqDPcC8nX-uvZKN/"}, {"id": "water-heater", "name": "Water Heater", "url": "https://vt.tokopedia.com/t/ZS95oqWG8Q57f-Row2X/"}, {"id": "kitchen-rack", "name": "Rak Dapur", "url": "https://vt.tokopedia.com/t/ZS95ogB4ovLt6-91TRd/"}];
const params = new URLSearchParams(location.search);
const guestId = params.get("id") || "";
const guestName = params.get("guest") || "Tamu undangan";
const back = document.getElementById("backToInvite");
if (guestId) back.href = "index.html?id=" + encodeURIComponent(guestId) + "&return=gift#giftRegistrySection";
else back.href = "index.html?return=gift#giftRegistrySection";
back?.addEventListener("click", event => {
  if (window.parent !== window) {
    event.preventDefault();
    window.parent.postMessage({ type: "CLOSE_GIFT_REGISTRY" }, window.location.origin);
  }
});
function jsonp(action) {
 return new Promise(resolve=>{
  const cb="giftCB_"+Date.now()+Math.floor(Math.random()*1000),s=document.createElement("script");
  const timer=setTimeout(()=>{delete window[cb];s.remove();resolve(null)},9000);
  window[cb]=data=>{clearTimeout(timer);delete window[cb];s.remove();resolve(data)};
  s.onerror=()=>{clearTimeout(timer);delete window[cb];s.remove();resolve(null)};
  s.src=APPS_SCRIPT_URL+"?action="+encodeURIComponent(action)+"&callback="+cb;document.head.appendChild(s);
 });
}
function post(action,id) {
 const reservingGuest = guestName;
 let frame=document.getElementById("gift-post-frame");
 if(!frame){frame=document.createElement("iframe");frame.name="gift-post-frame";frame.id="gift-post-frame";frame.hidden=true;document.body.appendChild(frame)}
 const form=document.createElement("form");form.method="POST";form.action=APPS_SCRIPT_URL;form.target=frame.name;form.hidden=true;
 [["action",action],["giftId",id],["guestName",reservingGuest]].forEach(([k,v])=>{const i=document.createElement("input");i.name=k;i.value=v;form.appendChild(i)});
 document.body.appendChild(form);form.submit();form.remove();
}
function update(data) {
 (data?.items||[]).forEach(item=>{
  const card=document.querySelector(`[data-gift-id="${item.id}"]`);if(!card)return;
  const state=String(item.status||"available").toLowerCase(),status=card.querySelector(".status"),reserve=card.querySelector(".reserve"),confirm=card.querySelector(".confirm");
  status.className="status "+(state==="purchased"?"purchased":state==="reserved"?"reserved":"available");
  status.textContent=state==="purchased"?"Sudah dibeli":state==="reserved"?"Sedang dipesan":"Tersedia";
  reserve.disabled=state!=="available";reserve.textContent=state==="available"?"Saya ingin membeli":state==="reserved"?"Sedang dipesan":"Sudah dibeli";
  confirm.hidden=state!=="reserved";
 });
}
async function refresh(){const d=await jsonp("gifts");if(d?.ok)update(d)}
document.querySelectorAll(".reserve").forEach(btn=>btn.addEventListener("click",()=>{
 if(!confirm("Reservasikan hadiah ini? Setelah reservasi, hadiah akan ditandai sedang dipesan."))return;
 btn.disabled=true;btn.textContent="Memproses…";post("giftreserve",btn.dataset.id);setTimeout(refresh,1800);
}));
document.querySelectorAll(".confirm").forEach(btn=>btn.addEventListener("click",()=>{
 if(!confirm("Konfirmasi bahwa kamu sudah menyelesaikan pembelian hadiah ini? Status akan menunggu verifikasi Agnesia & Sakti."))return;
 btn.disabled=true;btn.textContent="Terkirim";post("giftconfirm",btn.dataset.id);setTimeout(refresh,1800);
}));
refresh();setInterval(refresh,60000);
