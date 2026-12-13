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
      top: 8px;
      left: 50%;
      transform: translateX(-50%);
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 7px;
      height: 26px;
      max-width: 240px;
      padding: 0 12px;
      border-radius: 999px;
      background: rgba(18, 18, 22, 0.78);
      backdrop-filter: blur(16px) saturate(160%);
      -webkit-backdrop-filter: blur(16px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
      color: rgba(255, 255, 255, 0.88);
      font-size: 12px;
      font-weight: 500;
      letter-spacing: -0.01em;
      cursor: pointer;
      user-select: none;
      opacity: 0.72;
      transition:
        max-width 0.22s cubic-bezier(0.2, 0.9, 0.2, 1),
        height 0.22s cubic-bezier(0.2, 0.9, 0.2, 1),
        background 0.18s ease,
        opacity 0.18s ease,
        padding 0.18s ease;
    }

    .pill:hover {
      opacity: 1;
      max-width: min(560px, 88vw);
      background: rgba(18, 18, 22, 0.92);
      border-color: rgba(255, 255, 255, 0.22);
    }

    .pill.editing {
      opacity: 1;
      width: min(560px, 88vw);
      max-width: min(560px, 88vw);
      height: 34px;
      padding: 0 10px 0 13px;
      background: rgba(16, 16, 20, 0.96);
      border-color: rgba(255, 255, 255, 0.3);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
      cursor: text;
    }

    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
      background: #34d399;
    }

    .dot.insecure {
      background: #fbbf24;
    }

    .label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .full-path {
      display: none;
      color: rgba(255, 255, 255, 0.52);
      font-weight: 400;
    }

    .pill:hover:not(.editing) .full-path {
      display: inline;
    }

    .copy-btn {
      display: none;
      margin-left: 4px;
      padding: 2px 6px;
      border: none;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      color: rgba(255, 255, 255, 0.9);
      font-size: 10px;
      font-weight: 600;
      cursor: pointer;
      flex-shrink: 0;
    }

    .copy-btn:hover {
      background: rgba(255, 255, 255, 0.22);
    }

    .pill:hover:not(.editing) .copy-btn {
      display: inline-block;
    }

    input {
      display: none;
      width: 100%;
      border: none;
      outline: none;
      background: transparent;
      color: #ffffff;
      font-size: 13px;
      font-weight: 400;
    }

    .pill.editing .label,
    .pill.editing .copy-btn {
      display: none;
    }

    .pill.editing input {
      display: block;
    }

    .hidden {
      display: none !important;
    }
  `;

  const pill = document.createElement("div");
  pill.className = "pill";
  pill.title = "Click to navigate • Option+U";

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

  const input = document.createElement("input");
  input.type = "text";
  input.spellcheck = false;
  input.autocomplete = "off";
  input.placeholder = "Enter URL or search…";

  pill.append(dot, label, copyBtn, input);
  shadow.append(style, pill);

  function syncUrl() {
    if (pill.classList.contains("editing")) return;
    const { protocol, hostname, pathname, search } = window.location;
    dot.classList.toggle("insecure", protocol !== "https:");
    hostSpan.textContent = hostname.replace(/^www\./, "");
    const tail = pathname + search;
    pathSpan.textContent = tail === "/" ? "" : tail;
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
    const looksLikeUrl =
      /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(query) ||
      (/^[^\s]+\.[^\s]{2,}$/.test(query) && !query.includes(" "));

    if (looksLikeUrl) {
      const target = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(query)
        ? query
        : `https://${query}`;
      window.location.href = target;
    } else {
      window.location.href = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
    }
  }

  pill.addEventListener("click", (e) => {
    if (e.target === copyBtn || pill.classList.contains("editing")) return;
    enterEditMode();
  });

  copyBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1200);
    } catch {
      copyBtn.textContent = "Err";
    }
  });

  input.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      navigateTo(input.value);
    } else if (e.key === "Escape") {
      exitEditMode();
    }
  });

  input.addEventListener("blur", () => {
    exitEditMode();
  });

  // Toggle edit mode with Option+U (Alt+U)
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.altKey && !e.metaKey && !e.ctrlKey && e.code === "KeyU") {
        e.preventDefault();
        if (pill.classList.contains("editing")) {
          exitEditMode();
        } else {
          enterEditMode();
        }
      }
    },
    true
  );

  // Track SPA route changes (pushState / replaceState / popstate)
  const origPush = history.pushState;
  const origReplace = history.replaceState;
  history.pushState = function (...args) {
    origPush.apply(this, args);
    syncUrl();
  };
  history.replaceState = function (...args) {
    origReplace.apply(this, args);
    syncUrl();
  };
  window.addEventListener("popstate", syncUrl);
  window.addEventListener("hashchange", syncUrl);

  // Hide during HTML5 fullscreen video playback
  document.addEventListener("fullscreenchange", () => {
    pill.classList.toggle("hidden", Boolean(document.fullscreenElement));
  });

  const mount = () => {
    if (!document.documentElement.contains(host)) {
      document.documentElement.appendChild(host);
    }
    syncUrl();
  };

  if (document.documentElement) {
    mount();
  } else {
    window.addEventListener("DOMContentLoaded", mount, { once: true });
  }
})();
