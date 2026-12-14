const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzt890f1lKa1yoC3CP45QVxcrtFW-kfgsX8EUS5qObx8umUL9B-70yVxDM2S6XnbdPQ/exec";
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

let latestRefresh = 0;
let refreshPromise = null;

function jsonp(action) {
  return new Promise(resolve => {
    const callback = "giftCB_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      delete window[callback];
      script.remove();
      resolve(null);
    }, 12000);

    window[callback] = data => {
      clearTimeout(timer);
      delete window[callback];
      script.remove();
      resolve(data);
    };
    script.onerror = () => {
      clearTimeout(timer);
      delete window[callback];
      script.remove();
      resolve(null);
    };

    const query = new URLSearchParams({
      action,
      callback,
      guestId,
      _: String(Date.now())
    });
    script.src = APPS_SCRIPT_URL + "?" + query.toString();
    document.head.appendChild(script);
  });
}

function post(action, id, extraFields = {}) {
  return new Promise((resolve, reject) => {
    const token = (window.crypto?.randomUUID)
      ? window.crypto.randomUUID()
      : "gift-" + Date.now() + "-" + Math.random().toString(36).slice(2);

    let frame = document.getElementById("gift-post-frame");
    if (!frame) {
      frame = document.createElement("iframe");
      frame.name = "gift-post-frame";
      frame.id = "gift-post-frame";
      frame.title = "Gift registry response";
      frame.hidden = true;
      document.body.appendChild(frame);
    }

    let finished = false;
    const finish = (ok, value) => {
      if (finished) return;
      finished = true;
      window.removeEventListener("message", onMessage);
      clearTimeout(timer);
      ok ? resolve(value) : reject(new Error(value || "Permintaan gagal."));
    };
    const onMessage = event => {
      const data = event.data;
      if (!data || data.type !== "agnesia-sakti-gift" || data.token !== token) return;
      finish(!!data.ok, data.message);
    };

    window.addEventListener("message", onMessage);
    const timer = setTimeout(() => {
      finish(false, "Maaf, proses belum dapat dikonfirmasi. Jangan kirim ulang dulu. Silakan coba beberapa saat lagi atau hubungi pengantin.");
    }, 90000);

    const form = document.createElement("form");
    form.method = "POST";
    form.action = APPS_SCRIPT_URL;
    form.target = frame.name;
    form.enctype = "application/x-www-form-urlencoded";
    form.hidden = true;

    const fields = {
      action,
      giftId: id,
      guestId,
      guestName,
      responseToken: token,
      ...extraFields
    };
    Object.entries(fields).forEach(([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = String(value ?? "");
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
    form.remove();
  });
}


function setGiftCardState(giftId, status, proofSubmitted = false) {
  const card = document.querySelector(`[data-gift-id="${CSS.escape(giftId)}"]`);
  if (!card) return;
  const statusEl = card.querySelector(".status");
  const reserve = card.querySelector(".reserve");
  const confirmButton = card.querySelector(".confirm");
  const cancelButton = card.querySelector(".cancel-reservation");
  statusEl.className = "status " + status;
  statusEl.textContent = status === "reserved" ? "Sedang dipesan" : status === "purchased" ? "Sudah dibeli" : "Tersedia";
  reserve.disabled = status !== "available";
  reserve.textContent = status === "available" ? "Saya ingin membeli" : status === "reserved" ? "Sedang dipesan" : "Sudah dibeli";
  if (status === "reserved" && guestId) {
    confirmButton.hidden = false;
    confirmButton.disabled = proofSubmitted;
    confirmButton.textContent = proofSubmitted ? "Menunggu Approval" : "Unggah bukti pembelian";
  } else {
    confirmButton.hidden = true;
  }
  if (cancelButton) cancelButton.hidden = !(status === "reserved" && guestId && !proofSubmitted);
  card.dataset.status = status;
  card.dataset.proofSubmitted = proofSubmitted ? "true" : "false";
}

function update(data) {
  const items = Array.isArray(data?.items) ? data.items : [];
  items.forEach(item => {
    const card = document.querySelector(`[data-gift-id="${CSS.escape(item.id)}"]`);
    if (!card) return;

    const state = String(item.status || "available").toLowerCase();
    const normalized = ["reserved", "purchased"].includes(state) ? state : "available";
    const status = card.querySelector(".status");
    const reserve = card.querySelector(".reserve");
    const confirmButton = card.querySelector(".confirm");
    const cancelButton = card.querySelector(".cancel-reservation");

    status.className = "status " + normalized;
    status.textContent = normalized === "purchased"
      ? "Sudah dibeli"
      : normalized === "reserved"
        ? "Sedang dipesan"
        : "Tersedia";

    reserve.disabled = normalized !== "available";
    reserve.textContent = normalized === "available"
      ? "Saya ingin membeli"
      : normalized === "reserved"
        ? "Sedang dipesan"
        : "Sudah dibeli";

    // Only the guest ID stored on the reservation can see the proof-upload action.
    // Once proof is submitted, keep the action visible but disabled as a clear
    // "Menunggu Approval" state until the couple verifies it in Google Sheets.
    const ownsReservation = normalized === "reserved" && item.canConfirm === true;
    const proofSubmitted = item.proofSubmitted === true;
    confirmButton.hidden = !ownsReservation;
    confirmButton.disabled = proofSubmitted;
    confirmButton.textContent = proofSubmitted
      ? "Menunggu Approval"
      : "Unggah bukti pembelian";
    confirmButton.setAttribute("aria-label", proofSubmitted
      ? "Bukti pembelian sudah diterima, menunggu approval"
      : "Unggah bukti pembelian");
    if (cancelButton) cancelButton.hidden = !(ownsReservation && !proofSubmitted);
    card.dataset.status = normalized;
    card.dataset.proofSubmitted = proofSubmitted ? "true" : "false";
  });

  document.documentElement.dataset.giftStatusUpdated = String(Date.now());
}

async function refresh(force = false) {
  if (refreshPromise && !force) return refreshPromise;

  const currentPromise = (async () => {
    const requestId = ++latestRefresh;
    const data = await jsonp("gifts");
    if (requestId !== latestRefresh) return false;

    if (data?.ok) {
      update(data);
      return true;
    }
    return false;
  })();
  refreshPromise = currentPromise;

  try {
    return await currentPromise;
  } finally {
    if (refreshPromise === currentPromise) refreshPromise = null;
  }
}

async function compressProofImage(file) {
  if (!file || !file.type || !file.type.startsWith("image/")) {
    throw new Error("Pilih file gambar berupa screenshot atau foto bukti pembelian.");
  }
  if (!window.createImageBitmap) {
    throw new Error("Browser ini belum mendukung pemrosesan gambar. Coba gunakan Chrome terbaru.");
  }

  const bitmap = await createImageBitmap(file);
  let width = bitmap.width;
  let height = bitmap.height;
  // 1200px is sufficient for readable order/receipt screenshots and reduces upload time.
  const maxDimension = 1200;
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  let blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.68));
  if (!blob) throw new Error("Screenshot tidak dapat diproses. Coba pilih gambar lain.");
  if (blob.size > 1_200_000) {
    const smaller = document.createElement("canvas");
    const scaleAgain = Math.min(1, 1000 / Math.max(width, height));
    smaller.width = Math.max(1, Math.round(width * scaleAgain));
    smaller.height = Math.max(1, Math.round(height * scaleAgain));
    smaller.getContext("2d").drawImage(canvas, 0, 0, smaller.width, smaller.height);
    blob = await new Promise(resolve => smaller.toBlob(resolve, "image/jpeg", 0.60));
  }
  if (!blob || blob.size > 1_500_000) {
    throw new Error("Ukuran screenshot masih terlalu besar. Coba crop atau kompres gambar terlebih dahulu.");
  }

  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Screenshot gagal dibaca."));
    reader.readAsDataURL(blob);
  });
}

async function handleReserve(button) {
  if (!guestId) {
    alert("Silakan buka gift list melalui link undangan personal agar reservasi tercatat atas nama kamu.");
    return;
  }
  if (!confirm("Reservasikan hadiah ini? Setelah berhasil, hadiah akan ditandai sedang dipesan untuk semua tamu.")) return;

  button.disabled = true;
  button.textContent = "Memproses…";
  try {
    await post("giftreserve", button.dataset.id);
    setGiftCardState(button.dataset.id, "reserved", false);
    alert("Reservasi berhasil. Menu unggah bukti pembelian hanya akan muncul pada link undangan kamu.");
  } catch (error) {
    alert(error.message || "Terjadi kendala. Silakan coba lagi.");
    refresh(true);
  } finally {
    if (button.isConnected && button.textContent === "Memproses…") {
      button.disabled = false;
      button.textContent = "Saya ingin membeli";
    }
  }
}

async function handleProofUpload(button, file) {
  if (!guestId) {
    alert("Identitas tamu tidak ditemukan. Buka kembali gift list melalui link undangan personal.");
    return;
  }
  if (!file) return;
  if (!confirm("Kirim screenshot ini sebagai bukti pembelian? Bukti akan disimpan di Google Drive dan tautannya dicatat di Google Sheets.")) return;

  button.disabled = true;
  button.textContent = "Menyiapkan bukti…";
  try {
    const proofData = await compressProofImage(file);
    button.textContent = "Mengirim bukti…";
    await post("giftconfirm", button.dataset.id, {
      proofData,
      proofName: file.name,
      proofType: "image/jpeg"
    });
    setGiftCardState(button.dataset.id, "reserved", true);
    alert("Bukti pembelian berhasil dikirim. Terima kasih! Status: Menunggu Approval.");
  } catch (error) {
    alert(error.message || "Bukti gagal dikirim. Silakan coba lagi.");
    refresh(true);
  } finally {
    if (button.isConnected && ["Menyiapkan bukti…", "Mengirim bukti…"].includes(button.textContent)) {
      button.disabled = false;
      button.textContent = "Unggah bukti pembelian";
    }
  }
}


async function handleCancelReservation(button) {
  const giftId = button.dataset.id;
  if (!confirm("Batalkan reservasi hadiah ini? Hadiah akan tersedia kembali untuk tamu lain.")) return;
  button.disabled = true;
  button.textContent = "Membatalkan…";
  try {
    await post("giftcancel", giftId);
    setGiftCardState(giftId, "available", false);
    alert("Reservasi berhasil dibatalkan.");
  } catch (error) {
    alert(error.message || "Maaf, reservasi belum dapat dibatalkan. Silakan coba kembali.");
    refresh(true);
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = "Batalkan reservasi";
    }
  }
}

document.querySelectorAll(".reserve").forEach(button => {
  button.addEventListener("click", () => handleReserve(button));
});

document.querySelectorAll(".confirm").forEach(button => {
  const fileInput = button.parentElement.querySelector(".proof-file");
  button.addEventListener("click", () => fileInput?.click());
  fileInput?.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (file) handleProofUpload(button, file);
    fileInput.value = "";
  });
});

refresh(true);
setInterval(() => {
  if (!document.hidden) refresh();
}, 6000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh(true);
});
window.addEventListener("focus", () => refresh(true));

document.querySelectorAll(".cancel-reservation").forEach(button => {
  button.addEventListener("click", () => handleCancelReservation(button));
});
