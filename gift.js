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

    // Cache-buster is important: every visitor must read the latest sheet status.
    const query = new URLSearchParams({
      action,
      callback,
      _: String(Date.now())
    });
    script.src = APPS_SCRIPT_URL + "?" + query.toString();
    document.head.appendChild(script);
  });
}

function post(action, id) {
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
      finish(false, "Server belum memberi respons. Periksa koneksi lalu coba muat ulang.");
    }, 20000);

    const form = document.createElement("form");
    form.method = "POST";
    form.action = APPS_SCRIPT_URL;
    form.target = frame.name;
    form.enctype = "application/x-www-form-urlencoded";
    form.hidden = true;

    const fields = {
      action,
      giftId: id,
      guestName,
      responseToken: token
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

    // Only a reserved item can be confirmed as purchased by its reserving guest.
    confirmButton.hidden = normalized !== "reserved";
    confirmButton.disabled = false;
    confirmButton.textContent = "Saya sudah membeli";
    card.dataset.status = normalized;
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

async function handleGiftAction(button, action) {
  const id = button.dataset.id;
  const originalText = action === "giftreserve" ? "Saya ingin membeli" : "Saya sudah membeli";

  if (action === "giftreserve") {
    if (!confirm("Reservasikan hadiah ini? Setelah reservasi berhasil, hadiah akan ditandai sedang dipesan untuk semua tamu.")) return;
  } else {
    if (!confirm("Konfirmasi bahwa kamu sudah menyelesaikan pembelian hadiah ini? Status akan menunggu verifikasi Agnesia & Sakti.")) return;
  }

  button.disabled = true;
  button.textContent = "Memproses…";

  try {
    await post(action, id);
    // The server only responds after the Sheet write has completed.
    await refresh(true);
  } catch (error) {
    alert(error.message || "Terjadi kendala. Silakan coba lagi.");
    await refresh(true);
  } finally {
    if (button.isConnected && button.disabled && button.textContent === "Memproses…") {
      button.disabled = false;
      button.textContent = originalText;
    }
  }
}

document.querySelectorAll(".reserve").forEach(button => {
  button.addEventListener("click", () => handleGiftAction(button, "giftreserve"));
});
document.querySelectorAll(".confirm").forEach(button => {
  button.addEventListener("click", () => handleGiftAction(button, "giftconfirm"));
});

// Update other guests' pages promptly. A visitor's status may lag by at most
// 10 seconds while the page remains open, and refreshes immediately on return.
refresh(true);
setInterval(() => {
  if (!document.hidden) refresh();
}, 10000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh(true);
});
window.addEventListener("focus", () => refresh(true));
