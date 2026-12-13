(() => {
  const storage =
    typeof chrome !== "undefined" && chrome.storage
      ? chrome.storage.sync || chrome.storage.local
      : null;
  const buttons = document.querySelectorAll("[data-mode]");
  const preview = document.getElementById("preview");

  function render(mode) {
    const normalized = mode === "domain" ? "domain" : "full";
    for (const btn of buttons) {
      const active = btn.dataset.mode === normalized;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    }
    preview.classList.toggle("domain-only", normalized === "domain");
  }

  storage?.get({ displayMode: "full" }, (res) => {
    render(res?.displayMode);
  });

  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      const displayMode = btn.dataset.mode === "domain" ? "domain" : "full";
      render(displayMode);
      storage?.set({ displayMode });
    });
  }
})();
