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
  const attrs = new Map();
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
    dataset: {},
    style: { cssText: "" },
    isConnected: true,
    children,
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
      const shadowRoot = createElement("shadow-root");
      return shadowRoot;
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    getAttribute(k) {
      return attrs.get(k) ?? null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, event = {}) {
      for (const fn of listeners.get(type) || []) {
        fn({ stopPropagation() {}, preventDefault() {}, ...event });
      }
    },
  };
}

function mountContentScript({ initialStorage = {}, topBg = "rgb(250, 250, 250)", bottomBg = "rgb(15, 15, 20)", deferFrames = false } = {}) {
  const code = fs.readFileSync(path.join(rootDir, "content.js"), "utf8");
  let closedShadow = null;
  const sampledPoints = [];
  const frames = [];
  const handlers = new Map();
  let mutation;
  const storageState = { ...initialStorage };
  const storageListeners = [];

  const topEl = { bg: topBg };
  const bottomEl = { bg: bottomBg };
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
      if (tag === "div") {
        const origAttach = el.attachShadow;
        el.attachShadow = (opts) => {
          closedShadow = origAttach.call(el, opts);
          return closedShadow;
        };
      }
      return el;
    },
    elementsFromPoint(x, y) {
      sampledPoints.push({ x, y });
      return [y > 400 ? bottomEl : topEl];
    },
    addEventListener() {},
  };

  const chrome = {
    storage: {
      sync: {
        get(defaults, cb) {
          const out = { ...defaults };
          for (const k of Object.keys(defaults)) {
            if (k in storageState) out[k] = storageState[k];
          }
          cb(out);
        },
      },
      onChanged: {
        addListener(fn) {
          storageListeners.push(fn);
        },
      },
    },
  };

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
      constructor(cb) { mutation = cb; }
      observe() {}
    },
    getComputedStyle(el) {
      return { backgroundColor: el?.bg || "rgba(0, 0, 0, 0)" };
    },
    addEventListener(type, cb) {
      if (!handlers.has(type)) handlers.set(type, []);
      handlers.get(type).push(cb);
    },
    requestAnimationFrame(cb) {
      if (deferFrames) frames.push(cb);
      else cb();
    },
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
  };
  windowObj.window = windowObj;
  windowObj.top = windowObj;
  windowObj.self = windowObj;
  windowObj.document = document;
  windowObj.location = windowObj.location;
  windowObj.chrome = chrome;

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

  return {
    styleText: styleEl.textContent,
    pill: pillEl,
    sampledPoints,
    mutation: () => mutation(),
    emit: (type) => handlers.get(type).forEach((cb) => cb()),
    flushFrame: () => frames.splice(0).forEach((cb) => cb()),
    setTop: (bg) => { topEl.bg = bg; },
    triggerStorageChange(changes) {
      for (const fn of storageListeners) fn(changes);
    },
  };
}

test("content.js defines .pill.at-bottom CSS and defaults to top position", () => {
  const { styleText, pill, sampledPoints } = mountContentScript();

  assert.match(styleText, /\.pill\.at-bottom\s*\{[^}]*top:\s*auto;[^}]*bottom:\s*6px;/s);
  assert.equal(pill.classList.contains("at-bottom"), false);
  assert.ok(
    sampledPoints.some((pt) => pt.y === 18),
    "Expected top pill to sample contrast near top (y = 18)"
  );
});

test("content.js applies bottom position from storage and samples bottom backdrop contrast", () => {
  const { pill, sampledPoints, triggerStorageChange } = mountContentScript({
    initialStorage: { position: "bottom" },
    topBg: "rgb(250, 250, 250)", // light at top
    bottomBg: "rgb(12, 12, 16)", // dark at bottom
  });

  assert.equal(pill.classList.contains("at-bottom"), true);
  const lastSample = sampledPoints[sampledPoints.length - 1];
  assert.equal(lastSample.y, 800 - 18, "Expected bottom pill to sample contrast at innerHeight - 18");
  assert.equal(pill.classList.contains("on-dark"), true, "Expected dark backdrop at bottom to set on-dark");

  // Live toggle back to top via chrome.storage.onChanged
  triggerStorageChange({ position: { oldValue: "bottom", newValue: "top" } });
  assert.equal(pill.classList.contains("at-bottom"), false);
  assert.equal(sampledPoints[sampledPoints.length - 1].y, 18);
  assert.equal(pill.classList.contains("on-light"), true, "Expected light backdrop at top to set on-light");
});

test("popup.html and popup.js expose Top / Bottom pill position controls synced to chrome.storage", () => {
  const popupHtml = fs.readFileSync(path.join(rootDir, "popup.html"), "utf8");
  const popupJs = fs.readFileSync(path.join(rootDir, "popup.js"), "utf8");

  assert.match(popupHtml, /data-position="top"/);
  assert.match(popupHtml, /data-position="bottom"/);

  const btnDomain = createElement("button");
  btnDomain.dataset.mode = "domain";
  const btnFull = createElement("button");
  btnFull.dataset.mode = "full";
  const btnTop = createElement("button");
  btnTop.dataset.position = "top";
  const btnBottom = createElement("button");
  btnBottom.dataset.position = "bottom";
  const preview = createElement("span");

  const savedCalls = [];
  const storageData = { displayMode: "full", position: "top" };

  const context = {
    document: {
      querySelectorAll(sel) {
        if (sel === "[data-mode]") return [btnDomain, btnFull];
        if (sel === "[data-position]") return [btnTop, btnBottom];
        return [];
      },
      getElementById(id) {
        if (id === "preview") return preview;
        return null;
      },
    },
    chrome: {
      storage: {
        sync: {
          get(defaults, cb) {
            cb({ ...defaults, ...storageData });
          },
          set(patch) {
            savedCalls.push({ ...patch });
          },
        },
      },
    },
  };

  vm.runInNewContext(popupJs, context);

  assert.equal(btnTop.classList.contains("active"), true);
  assert.equal(btnTop.getAttribute("aria-checked"), "true");
  assert.equal(btnBottom.classList.contains("active"), false);

  btnBottom.dispatch("click");
  assert.equal(btnBottom.classList.contains("active"), true);
  assert.equal(btnBottom.getAttribute("aria-checked"), "true");
  assert.equal(btnTop.classList.contains("active"), false);
  assert.equal(btnTop.getAttribute("aria-checked"), "false");
  assert.deepEqual(savedCalls[savedCalls.length - 1], { position: "bottom" });
});


test("contrast samples once per frame across root mutations, scroll and resize", () => {
  const script = mountContentScript({ deferFrames: true });
  const before = script.sampledPoints.length;
  for (let i = 0; i < 20; i++) script.mutation();
  script.emit("scroll");
  script.emit("resize");
  script.setTop("rgb(0, 0, 0)");
  script.flushFrame();
  assert.equal(script.sampledPoints.length - before, 1);
  assert.equal(script.pill.classList.contains("on-dark"), true);

  script.setTop("rgb(255, 255, 255)");
  script.mutation();
  script.flushFrame();
  assert.equal(script.sampledPoints.length - before, 2);
  assert.equal(script.pill.classList.contains("on-light"), true);
});
