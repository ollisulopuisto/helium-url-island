import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function createClassList(initial = "") {
  const set = new Set(initial.split(/\s+/).filter(Boolean));
  return {
    add(...tokens) {
      for (const t of tokens) set.add(t);
    },
    remove(...tokens) {
      for (const t of tokens) set.delete(t);
    },
    toggle(token, force) {
      if (force === undefined) {
        if (set.has(token)) {
          set.delete(token);
          return false;
        }
        set.add(token);
        return true;
      }
      if (force) set.add(token);
      else set.delete(token);
      return Boolean(force);
    },
    contains(token) {
      return set.has(token);
    },
  };
}

function createElement(tag) {
  const listeners = new Map();
  const children = [];
  let className = "";
  let classList = createClassList();

  return {
    tagName: tag.toUpperCase(),
    id: "",
    type: "",
    value: "",
    title: "",
    textContent: "",
    spellcheck: true,
    autocomplete: "",
    placeholder: "",
    style: { cssText: "" },
    isConnected: true,
    children,
    focus() {},
    select() {},
    get className() {
      return className;
    },
    set className(val) {
      className = val;
      classList = createClassList(val);
    },
    get classList() {
      return classList;
    },
    get lastElementChild() {
      return children[children.length - 1] || null;
    },
    append(...nodes) {
      children.push(...nodes);
    },
    appendChild(node) {
      const idx = children.indexOf(node);
      if (idx !== -1) children.splice(idx, 1);
      children.push(node);
      return node;
    },
    attachShadow() {
      return createElement("shadow-root");
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, event = {}) {
      let stopped = false;
      const evt = {
        target: this,
        stopPropagation() {
          stopped = true;
        },
        preventDefault() {},
        ...event,
      };
      for (const fn of listeners.get(type) || []) {
        fn(evt);
      }
      return { stopped };
    },
  };
}

function mountForDismissTests() {
  const code = fs.readFileSync(path.join(rootDir, "content.js"), "utf8");
  let closedShadow = null;
  let hostEl = null;
  const winListeners = [];
  const pendingTimers = [];
  let nextTimerId = 1;

  const docEl = createElement("html");
  const bodyEl = createElement("body");
  bodyEl.bg = "rgb(255, 255, 255)";
  docEl.bg = "rgb(255, 255, 255)";

  const document = {
    documentElement: docEl,
    body: bodyEl,
    fullscreenElement: null,
    createElement(tag) {
      const el = createElement(tag);
      if (tag === "div" && !hostEl) {
        hostEl = el;
        const origAttach = el.attachShadow;
        el.attachShadow = (opts) => {
          closedShadow = origAttach.call(el, opts);
          return closedShadow;
        };
      }
      return el;
    },
    elementsFromPoint() {
      return [bodyEl];
    },
    addEventListener() {},
  };

  function normalizeCapture(opts) {
    return typeof opts === "boolean" ? opts : Boolean(opts?.capture);
  }

  const windowObj = {
    innerWidth: 1200,
    innerHeight: 800,
    location: {
      href: "https://example.com/docs",
      protocol: "https:",
      hostname: "example.com",
      pathname: "/docs",
      search: "",
      hash: "",
    },
    navigator: { platform: "MacIntel", clipboard: { writeText: async () => {} } },
    performance: { now: () => 1000 },
    MutationObserver: class {
      observe() {}
    },
    getComputedStyle(el) {
      return { backgroundColor: el?.bg || "rgba(0, 0, 0, 0)" };
    },
    addEventListener(type, fn, opts) {
      winListeners.push({ type, fn, capture: normalizeCapture(opts) });
    },
    removeEventListener(type, fn, opts) {
      const cap = normalizeCapture(opts);
      const idx = winListeners.findIndex(
        (l) => l.type === type && l.fn === fn && l.capture === cap
      );
      if (idx !== -1) winListeners.splice(idx, 1);
    },
    dispatchWindowEvent(type, event = {}) {
      const snapshot = [...winListeners.filter((l) => l.type === type)];
      for (const l of snapshot) {
        l.fn({
          preventDefault() {},
          stopPropagation() {},
          composedPath: () => (event.target ? [event.target] : []),
          ...event,
        });
      }
    },
    requestAnimationFrame(cb) {
      cb();
    },
    setTimeout(fn, ms = 0) {
      const id = nextTimerId++;
      pendingTimers.push({ id, fn, ms });
      return id;
    },
    clearTimeout(id) {
      const idx = pendingTimers.findIndex((t) => t.id === id);
      if (idx !== -1) pendingTimers.splice(idx, 1);
    },
    flushZeroTimers() {
      const ready = pendingTimers.filter((t) => t.ms === 0);
      for (const t of ready) {
        const idx = pendingTimers.indexOf(t);
        if (idx !== -1) pendingTimers.splice(idx, 1);
        t.fn();
      }
    },
    setInterval: () => 1,
  };
  windowObj.window = windowObj;
  windowObj.top = windowObj;
  windowObj.self = windowObj;
  windowObj.document = document;
  windowObj.location = windowObj.location;

  vm.runInNewContext(code, {
    ...windowObj,
    URL,
    Element: class {},
    HTMLTextAreaElement: class {},
    HTMLSelectElement: class {},
    HTMLInputElement: class {},
  });

  const styleEl = closedShadow.children.find((c) => c.tagName === "STYLE");
  const pillEl = closedShadow.children.find((c) => c.tagName === "DIV");
  const hideBtn = pillEl.children.find((c) => c.classList?.contains("hide-btn"));

  return {
    host: hostEl,
    styleText: styleEl.textContent,
    pill: pillEl,
    hideBtn,
    winListeners,
    windowObj,
  };
}

test("content.js renders a Hide button on hover and hides pill completely with click-through CSS", () => {
  const { styleText, pill, hideBtn } = mountForDismissTests();

  assert.ok(hideBtn, "Expected a .hide-btn element inside .pill");
  assert.equal(hideBtn.textContent, "Hide");
  assert.match(styleText, /\.pill\.dismissed\s*\{[^}]*opacity:\s*0\s*!important;[^}]*pointer-events:\s*none\s*!important;/s);

  const { stopped } = hideBtn.dispatch("click");
  assert.equal(stopped, true, "Clicking Hide should stop propagation so pill does not enter edit mode");
  assert.equal(pill.classList.contains("editing"), false);
  assert.equal(pill.classList.contains("dismissed"), true);
});

test("dismissed pill restores automatically on scroll", () => {
  const { pill, hideBtn, windowObj, winListeners } = mountForDismissTests();

  hideBtn.dispatch("click");
  windowObj.flushZeroTimers();
  assert.equal(pill.classList.contains("dismissed"), true);

  const listenersBefore = winListeners.length;
  windowObj.dispatchWindowEvent("scroll", { target: createElement("div") });
  assert.equal(pill.classList.contains("dismissed"), false);
  assert.ok(winListeners.length < listenersBefore, "Temporary restore listeners should be cleaned up");
});

test("dismissed pill lets page clicks land first, then restores and cleans up listeners", () => {
  const { pill, hideBtn, windowObj, winListeners } = mountForDismissTests();

  hideBtn.dispatch("click");
  windowObj.flushZeroTimers();
  assert.equal(pill.classList.contains("dismissed"), true);

  const underlyingLink = createElement("a");
  windowObj.dispatchWindowEvent("click", { target: underlyingLink });
  // Still dismissed synchronously during click dispatch so underlying click/hit-testing completes cleanly
  assert.equal(pill.classList.contains("dismissed"), true);

  windowObj.flushZeroTimers();
  assert.equal(pill.classList.contains("dismissed"), false);
  assert.equal(
    winListeners.some((l) => l.type === "click"),
    false,
    "Temporary window click restore listener should be detached after restore"
  );
});

test("pressing Option+U while dismissed restores the pill and opens edit mode", () => {
  const { pill, hideBtn, windowObj } = mountForDismissTests();

  hideBtn.dispatch("click");
  windowObj.flushZeroTimers();
  assert.equal(pill.classList.contains("dismissed"), true);

  windowObj.dispatchWindowEvent("keydown", {
    key: "¨",
    code: "KeyU",
    altKey: true,
    metaKey: false,
    ctrlKey: false,
    target: createElement("body"),
  });

  assert.equal(pill.classList.contains("dismissed"), false);
  assert.equal(pill.classList.contains("editing"), true);
});
