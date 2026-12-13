(() => {
  const storage =
    typeof chrome !== "undefined" && chrome.storage
      ? chrome.storage.sync || chrome.storage.local
      : null;
  const modeButtons = document.querySelectorAll("[data-mode]");
  const positionButtons = document.querySelectorAll("[data-position]");
  const preview = document.getElementById("preview");

  function renderMode(mode) {
    const normalized = mode === "domain" ? "domain" : "full";
    for (const btn of modeButtons) {
      const active = btn.dataset.mode === normalized;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    }
    preview.classList.toggle("domain-only", normalized === "domain");
  }

  function renderPosition(pos) {
    const normalized = pos === "bottom" ? "bottom" : "top";
    for (const btn of positionButtons) {
      const active = btn.dataset.position === normalized;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    }
  }

  renderMode("full");
  renderPosition("top");

  storage?.get({ displayMode: "full", position: "top" }, (res) => {
    renderMode(res?.displayMode);
    renderPosition(res?.position);
  });

  for (const btn of modeButtons) {
    btn.addEventListener("click", () => {
      const displayMode = btn.dataset.mode === "domain" ? "domain" : "full";
      renderMode(displayMode);
      storage?.set({ displayMode });
    });
  }

  for (const btn of positionButtons) {
    btn.addEventListener("click", () => {
      const position = btn.dataset.position === "bottom" ? "bottom" : "top";
      renderPosition(position);
      storage?.set({ position });
    });
  }
})();
