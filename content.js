(() => {
  if (window.top !== window.self) return;

  const host = document.createElement("div");
  host.id = "helium-url-island-host";
  host.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647;pointer-events:none;";

  const shadow = host.attachShadow({ mode: "closed" });

  const style = document.createElement("style");
  style.textContent = `
    * {
      box-sizing: border-box;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif;
    }

    .pill {
      position: fixed;
      top: 6px;
      left: 50%;
      transform: translateX(-50%);
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 6px;
      height: 24px;
      max-width: min(460px, 74vw);
      padding: 0 11px;
      border-radius: 999px;
      backdrop-filter: blur(24px) saturate(180%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      font-size: 11.5px;
      font-weight: 500;
      letter-spacing: -0.01em;
      cursor: pointer;
      user-select: none;
      transition:
        max-width 0.2s cubic-bezier(0.2, 0.9, 0.2, 1),
        width 0.2s cubic-bezier(0.2, 0.9, 0.2, 1),
        height 0.2s cubic-bezier(0.2, 0.9, 0.2, 1),
        font-size 0.18s ease,
        padding 0.2s ease,
        background 0.22s ease,
        color 0.22s ease,
        border-color 0.22s ease,
        box-shadow 0.22s ease,
        opacity 0.18s ease;
    }

    .pill.at-bottom {
      top: auto;
      bottom: 6px;
    }

    /* Light backdrop behind pill -> dark crisp text, airy glass */
    .pill.on-light {
      background: rgba(255, 255, 255, 0.36);
      border: 1px solid rgba(0, 0, 0, 0.09);
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05), inset 0 0.5px 0 rgba(255, 255, 255, 0.65);
      color: rgba(18, 18, 22, 0.86);
    }
    .pill.on-light .full-path {
      color: rgba(18, 18, 22, 0.5);
    }
    .pill.on-light:hover,
    .pill.on-light.editing {
      background: rgba(252, 252, 254, 0.97);
      border-color: rgba(0, 0, 0, 0.18);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);
      color: rgba(18, 18, 22, 0.96);
    }
    .pill.on-light .copy-btn,
    .pill.on-light .hide-btn {
      background: rgba(0, 0, 0, 0.07);
      color: rgba(18, 18, 22, 0.88);
    }
    .pill.on-light .copy-btn:hover,
    .pill.on-light .hide-btn:hover {
      background: rgba(0, 0, 0, 0.14);
    }
    .pill.on-light input {
      color: #111114;
    }

    /* Dark backdrop behind pill -> white crisp text, smoky glass */
    .pill.on-dark {
      background: rgba(24, 24, 28, 0.32);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.16), inset 0 0.5px 0 rgba(255, 255, 255, 0.16);
      color: rgba(255, 255, 255, 0.9);
    }
    .pill.on-dark .full-path {
      color: rgba(255, 255, 255, 0.54);
    }
    .pill.on-dark:hover,
    .pill.on-dark.editing {
      background: rgba(18, 18, 22, 0.97);
      border-color: rgba(255, 255, 255, 0.26);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
      color: #ffffff;
    }
    .pill.on-dark .copy-btn,
    .pill.on-dark .hide-btn {
      background: rgba(255, 255, 255, 0.14);
      color: rgba(255, 255, 255, 0.94);
    }
    .pill.on-dark .copy-btn:hover,
    .pill.on-dark .hide-btn:hover {
      background: rgba(255, 255, 255, 0.24);
    }
    .pill.on-dark input {
      color: #ffffff;
    }

    /* Identical expanded size for both hover and editing */
    .pill:hover:not(.editing),
    .pill.editing {
      max-width: min(680px, 92vw);
      height: 36px;
      padding: 0 12px 0 15px;
      font-size: 14px;
    }

    .pill.editing {
      pointer-events: auto;
      opacity: 1;
      width: min(680px, 92vw);
      cursor: text;
    }

    /* Hold Option/Alt to click straight through the pill to links/banners underneath */
    .pill.passthrough:not(.editing) {
      pointer-events: none;
      opacity: 0.12;
    }

    /* Momentarily dismissed via Hide button; restores on scroll, click, or Option+U */
    .pill.dismissed {
      opacity: 0 !important;
      pointer-events: none !important;
    }

    .dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      flex-shrink: 0;
      background: #10b981;
      opacity: 0.85;
    }

    .dot.insecure {
      background: #f59e0b;
    }

    .label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .full-path {
      font-weight: 400;
    }

    .pill.domain-only:not(:hover):not(.editing) .full-path {
      display: none;
    }

    .copy-btn,
    .hide-btn {
      display: none;
      margin-left: 6px;
      padding: 3px 9px;
      border: none;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      flex-shrink: 0;
    }

    .hide-btn {
      margin-left: 0;
    }

    .pill:hover:not(.editing) .copy-btn,
    .pill:hover:not(.editing) .hide-btn {
      display: inline-block;
    }

    input {
      display: none;
      width: 100%;
      border: none;
      outline: none;
      background: transparent;
      font-size: 14px;
      font-weight: 500;
      letter-spacing: -0.01em;
    }

    .pill.editing .label,
    .pill.editing .copy-btn,
    .pill.editing .hide-btn {
      display: none;
    }

    .pill.editing input {
      display: block;
    }

    .hidden {
      display: none !important;
    }

    @media print {
      .pill {
        display: none !important;
      }
    }
  `;

  const pill = document.createElement("div");
  pill.className = "pill on-light";
  const altName = /Mac|iPhone|iPad/.test(navigator.platform) ? "Option" : "Alt";
  pill.title = `Click: edit URL • Hover: copy or hide • Hold ${altName}: click through • ${altName}+U`;

  const dot = document.createElement("span");
  dot.className = "dot";

  const label = document.createElement("span");
  label.className = "label";

  const hostSpan = document.createElement("span");
  const pathSpan = document.createElement("span");
  pathSpan.className = "full-path";
  label.append(hostSpan, pathSpan);

  const copyBtn = document.createElement("button");
  copyBtn.className = "copy-btn";
  copyBtn.textContent = "Copy";

  const hideBtn = document.createElement("button");
  hideBtn.className = "hide-btn";
  hideBtn.textContent = "Hide";
  hideBtn.title = "Hide until scroll or click";

  const input = document.createElement("input");
  input.type = "text";
  input.spellcheck = false;
  input.autocomplete = "off";
  input.placeholder = "Enter URL or search…";

  pill.append(dot, label, copyBtn, hideBtn, input);
  shadow.append(style, pill);

  // Sample actual element stack (including open shadow roots) directly beneath pill
  function sampleUnderlyingContrast() {
    if (!document.body) return;

    const parseRgba = (bg) => {
      const m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
      return a > 0.05 ? [Number(m[1]), Number(m[2]), Number(m[3]), a] : null;
    };

    const cx = Math.floor(window.innerWidth / 2);
    const cy = pill.classList.contains("at-bottom")
      ? Math.max(0, window.innerHeight - 18)
      : 18;
    const stack = document.elementsFromPoint(cx, cy);

    let bgRgb = null;
    for (const el of stack) {
      if (el === host || el === document.documentElement) continue;
      if (el.shadowRoot) {
        const inner = el.shadowRoot.elementsFromPoint?.(cx, cy) || [];
        for (const sub of inner) {
          const parsedSub = parseRgba(getComputedStyle(sub).backgroundColor);
          if (parsedSub && parsedSub[3] >= 0.4) {
            bgRgb = parsedSub;
            break;
          }
        }
        if (bgRgb) break;
      }
      const parsed = parseRgba(getComputedStyle(el).backgroundColor);
      if (parsed && parsed[3] >= 0.4) {
        bgRgb = parsed;
        break;
      }
    }

    if (!bgRgb) {
      bgRgb =
        parseRgba(getComputedStyle(document.body).backgroundColor) ||
        parseRgba(getComputedStyle(document.documentElement).backgroundColor) ||
        [255, 255, 255, 1];
    }

    const luminance = (0.299 * bgRgb[0] + 0.587 * bgRgb[1] + 0.114 * bgRgb[2]) / 255;
    const isLight = luminance > 0.52;
    pill.classList.toggle("on-light", isLight);
    pill.classList.toggle("on-dark", !isLight);
  }

  function syncUrl() {
    if (pill.classList.contains("editing")) return;
    const { protocol, hostname, pathname, search, hash } = window.location;
    dot.classList.toggle("insecure", protocol !== "https:");
    hostSpan.textContent = hostname.replace(/^www\./, "");
    const tail = pathname + search + hash;
    pathSpan.textContent = tail === "/" ? "" : tail;
    sampleUnderlyingContrast();
  }

  function enterEditMode() {
    pill.classList.add("editing");
    input.value = window.location.href;
    input.focus();
    input.select();
  }

  function exitEditMode() {
    pill.classList.remove("editing");
    syncUrl();
  }

  function navigateTo(raw) {
    const query = raw.trim();
    if (!query) {
      exitEditMode();
      return;
    }
    const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(query) && !/^[^\s/:]+:\d/.test(query);
    // Bare domain: last host label must contain a letter, or be an IPv4 address, so "3.14" stays a search.
    const looksLikeDomain =
      /^[^\s]+\.[^\s]{2,}$/.test(query) &&
      (/\.[a-z\d-]*[a-z][a-z\d-]*\.?(?::\d+)?(?:[/?#]|$)/i.test(query) ||
        /^\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?(?:[/?#]|$)/.test(query));

    let target = null;
    if (hasScheme) {
      target = /^https?:\/\//i.test(query) ? query : null;
    } else if (looksLikeDomain) {
      target = `https://${query}`;
    }

    if (target) {
      try {
        const url = new URL(target);
        if (url.protocol === "http:" || url.protocol === "https:") {
          window.location.href = url.href;
          return;
        }
      } catch {}
    }
    window.location.href = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
  }

  pill.addEventListener("click", (e) => {
    if (e.target === copyBtn || e.target === hideBtn || pill.classList.contains("editing")) return;
    enterEditMode();
  });

  function restorePill() {
    if (!pill.classList.contains("dismissed")) return;
    pill.classList.remove("dismissed");
    window.removeEventListener("scroll", restorePill, true);
    window.removeEventListener("click", onWindowClickRestore, true);
  }

  function onWindowClickRestore(e) {
    if (e.target === host || e.composedPath?.().includes(host)) return;
    setTimeout(restorePill, 0);
  }

  function dismissPill() {
    if (pill.classList.contains("dismissed")) return;
    pill.classList.add("dismissed");
    setTimeout(() => {
      if (!pill.classList.contains("dismissed")) return;
      window.addEventListener("scroll", restorePill, { capture: true, passive: true });
      window.addEventListener("click", onWindowClickRestore, true);
    }, 0);
  }

  hideBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    dismissPill();
  });

  let copyResetTimer = 0;
  copyBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyBtn.textContent = "Copied";
    } catch {
      copyBtn.textContent = "Err";
    }
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1200);
  });

  // Keep typed keys away from page shortcut handlers (bubble phase).
  for (const type of ["keyup", "keypress"]) {
    input.addEventListener(type, (e) => e.stopPropagation());
  }

  input.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      navigateTo(input.value);
    } else if (e.key === "Escape") {
      exitEditMode();
    }
  });

  input.addEventListener("blur", exitEditMode);

  // Option+U is the macOS dead key for ¨ (ü, ë…): leave it alone in text fields.
  function isEditableTarget(e) {
    const el = e.composedPath()[0];
    if (!(el instanceof Element)) return false;
    if (el.isContentEditable) return true;
    if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return true;
    if (el instanceof HTMLInputElement) {
      return !["button", "checkbox", "color", "file", "image", "radio", "range", "reset", "submit"].includes(
        el.type
      );
    }
    return false;
  }

  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Alt") {
        pill.classList.add("passthrough");
      }
      if (
        e.altKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        e.code === "KeyU" &&
        (e.target === host || !isEditableTarget(e))
      ) {
        e.preventDefault();
        restorePill();
        pill.classList.remove("passthrough");
        if (pill.classList.contains("editing")) {
          exitEditMode();
        } else {
          enterEditMode();
        }
      }
    },
    true
  );

  window.addEventListener(
    "keyup",
    (e) => {
      if (e.key === "Alt") {
        pill.classList.remove("passthrough");
      }
    },
    true
  );

  window.addEventListener("blur", () => {
    pill.classList.remove("passthrough");
  });

  let contrastTick = false;
  const scheduleContrastSample = () => {
    if (contrastTick) return;
    contrastTick = true;
    requestAnimationFrame(() => {
      sampleUnderlyingContrast();
      contrastTick = false;
    });
  };
  window.addEventListener("scroll", scheduleContrastSample, { passive: true });
  window.addEventListener("resize", scheduleContrastSample, { passive: true });

  // Content scripts run in an isolated world, so patching history.pushState here
  // never sees the page's own calls. The Navigation API reports every same-document
  // navigation (pushState, replaceState, popstate, hash) across worlds.
  if (window.navigation?.addEventListener) {
    // Some sites call replaceState many times a second (e.g. on scroll): sync once per frame.
    let navTick = false;
    window.navigation.addEventListener("currententrychange", () => {
      if (navTick) return;
      navTick = true;
      requestAnimationFrame(() => {
        navTick = false;
        syncUrl();
      });
    });
  } else {
    let lastHref = location.href;
    setInterval(() => {
      if (location.href !== lastHref) {
        lastHref = location.href;
        syncUrl();
      }
    }, 1000);
  }
  window.addEventListener("popstate", syncUrl);
  window.addEventListener("hashchange", syncUrl);

  document.addEventListener("fullscreenchange", () => {
    pill.classList.toggle("hidden", Boolean(document.fullscreenElement));
  });

  if (typeof chrome !== "undefined" && chrome.storage) {
    const applyDisplayMode = (mode) => {
      pill.classList.toggle("domain-only", mode === "domain");
    };
    const applyPosition = (pos) => {
      pill.classList.toggle("at-bottom", pos === "bottom");
      sampleUnderlyingContrast();
    };
    const storage = chrome.storage.sync || chrome.storage.local;
    storage.get({ displayMode: "full", position: "top" }, (res) => {
      applyDisplayMode(res?.displayMode);
      applyPosition(res?.position);
    });
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.displayMode) {
        applyDisplayMode(changes.displayMode.newValue);
      }
      if (changes.position) {
        applyPosition(changes.position.newValue);
      }
    });
  }

  // Keep host as the last child of <html> so it wins max z-index ties against Readwise etc.
  // Rate-limited: if another script also insists on being last, back off instead
  // of ping-ponging MutationObserver callbacks forever and hanging the tab.
  let reappendWindowStart = 0;
  let reappendCount = 0;
  const keepOnTop = () => {
    const root = document.documentElement;
    if (!root) return;
    if (root.lastElementChild === host) return;
    const now = performance.now();
    if (now - reappendWindowStart > 1000) {
      reappendWindowStart = now;
      reappendCount = 0;
    }
    if (++reappendCount > 10) {
      if (!host.isConnected) root.appendChild(host);
      return;
    }
    root.appendChild(host);
  };

  const mount = () => {
    keepOnTop();
    syncUrl();
    setTimeout(sampleUnderlyingContrast, 350);

    const observer = new MutationObserver(() => {
      keepOnTop();
      // A host reappend can trigger the observer again before the next frame.
      scheduleContrastSample();
    });
    observer.observe(document.documentElement, { childList: true });
  };

  if (document.documentElement) {
    mount();
  } else {
    window.addEventListener("DOMContentLoaded", mount, { once: true });
  }
})();
