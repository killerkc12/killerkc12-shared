// src/sso.ts
import { signInWithCustomToken, signOut } from "firebase/auth";

// src/analytics.ts
import posthog from "posthog-js";
var KEY = "phc_CFNWkYzetFBf9KmMQcZn9ej57x5sVqRGod7KDHLRFP6g";
var HOST = "https://us.i.posthog.com";
var started = false;
function initAnalytics(site) {
  if (started || typeof window === "undefined") return;
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return;
  posthog.init(KEY, {
    api_host: HOST,
    defaults: "2026-08-30",
    persistence: "localStorage",
    person_profiles: "identified_only",
    mask_all_text: true,
    disable_session_recording: true
  });
  posthog.register({ site });
  started = true;
}
function identifyUser(uid) {
  if (started && uid) posthog.identify(uid);
}
function resetAnalytics() {
  if (started) posthog.reset();
}

// src/sso.ts
var AUTH = "https://auth.killerkc12.in";
var LAST_REDIRECT = "kc_sso_redirect_at";
async function ssoSignIn(auth) {
  try {
    const r = await fetch(`${AUTH}/api/token`, { credentials: "include" });
    if (!r.ok) return null;
    const { token } = await r.json();
    if (!token) return null;
    const user = (await signInWithCustomToken(auth, token)).user;
    try {
      sessionStorage.removeItem(LAST_REDIRECT);
    } catch {
    }
    identifyUser(user.uid);
    return user;
  } catch {
    return null;
  }
}
function goToLogin() {
  window.location.assign(`${AUTH}/?redirect=${encodeURIComponent(window.location.href)}`);
}
function redirectToLogin() {
  try {
    const last = Number(sessionStorage.getItem(LAST_REDIRECT) || 0);
    if (Date.now() - last < 6e4) return false;
    sessionStorage.setItem(LAST_REDIRECT, String(Date.now()));
  } catch {
  }
  goToLogin();
  return true;
}
async function ssoSignOut(auth) {
  if (auth.currentUser && !auth.currentUser.isAnonymous) {
    try {
      await fetch(`${AUTH}/api/logout`, { method: "POST", credentials: "include" });
    } catch {
    }
  }
  resetAnalytics();
  await signOut(auth);
}

// src/FamilyUI.tsx
import { useEffect, useRef, useState } from "react";

// src/apps.ts
var APPS = [
  { id: "portfolio", code: "PF", name: "Portfolio", text: "My work and projects", url: "https://portfolio.killerkc12.in/", color: "#ff6f59" },
  { id: "masterytech", code: "MT", name: "MasteryTech", text: "System design, DBA, DSA", url: "https://masterytech.killerkc12.in/", color: "#7cc4ff" },
  { id: "fintrack", code: "FT", name: "FinTrack Pro", text: "Money, cards and loans", url: "https://fintrackpro.killerkc12.in/", color: "#8ad66d" },
  { id: "taskboard", code: "TB", name: "TaskBoard", text: "Lists and tasks", url: "https://taskboard.killerkc12.in/", color: "#c9a2ff" },
  { id: "pickshelf", code: "PS", name: "PickShelf", text: "Products I recommend", url: "https://pickshelf.killerkc12.in/", color: "#ffd23f" },
  { id: "carcost", code: "CC", name: "CarCost", text: "EV vs petrol vs CNG costs", url: "https://cars.killerkc12.in/", color: "#3dd6c6" },
  { id: "fittrack", code: "KS", name: "Kasrat", text: "Gym log & workout summary", url: "https://kasrat.killerkc12.in/", color: "#ffa94d" }
  // formerly FitTrack; id kept
];
var HUB_URL = "https://killerkc12.in/";
var KC = {
  green: "#00463c",
  lime: "#e6f5c8",
  coral: "#ff6f59",
  ink: "#0f1f1b",
  soft: "#4f625d",
  line: "#e3ebe7",
  tint: "#f2f8f4",
  night: "#0d1513",
  nightCard: "#14201d",
  nightText: "#eaf2ee",
  nightSoft: "#a6b8b2"
};

// src/FamilyUI.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
var StopMark = ({ app, size = 32 }) => /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: {
  width: size,
  height: size,
  borderRadius: "50%",
  flex: "none",
  boxSizing: "border-box",
  background: KC.green,
  border: `${Math.max(3, Math.round(size / 9))}px solid ${app.color}`,
  color: "#fff",
  display: "inline-grid",
  placeItems: "center",
  fontFamily: FONT,
  fontWeight: 700,
  fontSize: Math.round(size * 0.3),
  lineHeight: 1
}, children: app.code });
var KcBadge = ({ size = 20 }) => /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: {
  width: size,
  height: size,
  borderRadius: "50%",
  flex: "none",
  background: KC.coral,
  color: "#fff",
  display: "inline-grid",
  placeItems: "center",
  fontFamily: FONT,
  fontWeight: 700,
  fontSize: Math.round(size * 0.45),
  lineHeight: 1
}, children: "KC" });
function useDismiss(open, setOpen) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);
  return ref;
}
var panel = {
  position: "absolute",
  right: 0,
  top: "calc(100% + 6px)",
  width: 280,
  maxWidth: "calc(100vw - 24px)",
  background: "#fff",
  color: KC.ink,
  borderRadius: 16,
  boxShadow: "0 20px 40px -12px rgba(0,0,0,.35)",
  border: `1px solid ${KC.line}`,
  padding: 8,
  zIndex: 1e3,
  fontFamily: FONT,
  textAlign: "left"
};
var AppMenu = ({ current }) => /* @__PURE__ */ jsxs("div", { style: panel, role: "menu", children: [
  /* @__PURE__ */ jsx("p", { style: { fontSize: 12, fontWeight: 600, color: KC.soft, padding: "8px 10px 6px", margin: 0 }, children: "killerkc12.in apps" }),
  APPS.map((a) => {
    const here = a.id === current;
    return /* @__PURE__ */ jsxs(
      "a",
      {
        href: a.url,
        role: "menuitem",
        "aria-current": here ? "page" : void 0,
        style: { display: "flex", alignItems: "center", gap: 12, padding: 10, borderRadius: 12, textDecoration: "none", color: KC.ink, background: here ? KC.tint : void 0 },
        onMouseEnter: (e) => {
          e.currentTarget.style.background = KC.tint;
        },
        onMouseLeave: (e) => {
          e.currentTarget.style.background = here ? KC.tint : "";
        },
        children: [
          /* @__PURE__ */ jsx(StopMark, { app: a, size: 34 }),
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 15, fontWeight: 600, lineHeight: 1.2 }, children: a.name }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 12, color: KC.soft, marginTop: 2 }, children: a.text })
          ] }),
          here && /* @__PURE__ */ jsx("span", { style: { marginLeft: "auto", fontSize: 11, fontWeight: 600, color: KC.soft }, children: "You're here" })
        ]
      },
      a.id
    );
  }),
  /* @__PURE__ */ jsx("a", { href: HUB_URL, style: { display: "block", textAlign: "center", fontSize: 13, fontWeight: 600, color: KC.green, textDecoration: "none", padding: 10, marginTop: 4, borderTop: `1px solid ${KC.line}` }, children: "All projects on killerkc12.in \u2192" })
] });
var AppSwitcher = ({ current }) => {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  return /* @__PURE__ */ jsxs("div", { ref, style: { position: "relative", display: "inline-block" }, children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "aria-label": "Switch app",
        "aria-expanded": open,
        "aria-haspopup": "menu",
        title: "Switch app",
        onClick: () => setOpen(!open),
        style: { width: 40, height: 40, borderRadius: 10, border: 0, background: "transparent", cursor: "pointer", display: "grid", placeItems: "center", color: "inherit" },
        children: /* @__PURE__ */ jsx("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "currentColor", "aria-hidden": "true", children: [3, 10, 17].flatMap((x) => [3, 10, 17].map((y) => /* @__PURE__ */ jsx("circle", { cx: x, cy: y, r: "2" }, `${x}-${y}`))) })
      }
    ),
    open && /* @__PURE__ */ jsx(AppMenu, { current })
  ] });
};
var FamilyBar = ({ current, maxWidth = 1152, gutter = 16 }) => {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  return /* @__PURE__ */ jsx("div", { style: { background: KC.green, color: "#fff", fontFamily: FONT, fontSize: 13, position: "relative", zIndex: 900 }, children: /* @__PURE__ */ jsxs("div", { style: { maxWidth, margin: "0 auto", padding: `6px ${typeof gutter === "number" ? `${gutter}px` : gutter}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
    /* @__PURE__ */ jsxs("a", { href: HUB_URL, style: { display: "flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,.92)", textDecoration: "none", fontWeight: 600 }, children: [
      /* @__PURE__ */ jsx(KcBadge, { size: 20 }),
      " killerkc12.in"
    ] }),
    /* @__PURE__ */ jsxs("div", { ref, style: { position: "relative" }, children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: () => setOpen(!open),
          "aria-expanded": open,
          "aria-haspopup": "menu",
          style: { display: "flex", alignItems: "center", gap: 6, background: open ? "rgba(255,255,255,.12)" : "transparent", color: "rgba(255,255,255,.92)", border: 0, borderRadius: 999, padding: "4px 10px", cursor: "pointer", font: "inherit" },
          children: [
            "All apps",
            /* @__PURE__ */ jsx("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "M1 3l4 4 4-4", stroke: "currentColor", strokeWidth: "1.5", fill: "none" }) })
          ]
        }
      ),
      open && /* @__PURE__ */ jsx(AppMenu, { current })
    ] })
  ] }) });
};
var SOCIALS = [
  { label: "GitHub", url: "https://github.com/killerkc12" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/killerkc12/" },
  { label: "YouTube", url: "https://www.youtube.com/channel/UCAmdURTMLgwCJuiswA9P2Gg/" }
];
var FamilyFooter = ({ note, maxWidth = 1152, gutter = 16 }) => {
  const link = { color: KC.nightSoft, textDecoration: "none" };
  return /* @__PURE__ */ jsx("footer", { style: { background: KC.night, color: KC.nightSoft, fontFamily: FONT, fontSize: 14, marginTop: 48 }, children: /* @__PURE__ */ jsxs("div", { style: { maxWidth, margin: "0 auto", padding: `40px ${typeof gutter === "number" ? `${gutter}px` : gutter}`, boxSizing: "border-box", display: "grid", gap: 24 }, children: [
    note && /* @__PURE__ */ jsx("div", { style: { background: KC.nightCard, color: KC.nightText, borderRadius: 12, padding: "12px 16px" }, children: note }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [
      /* @__PURE__ */ jsxs("a", { href: HUB_URL, style: { display: "flex", alignItems: "center", gap: 8, color: KC.nightText, textDecoration: "none", fontWeight: 600 }, children: [
        /* @__PURE__ */ jsx(KcBadge, { size: 24 }),
        " A killerkc12.in project"
      ] }),
      /* @__PURE__ */ jsx("nav", { "aria-label": "killerkc12 apps", style: { display: "flex", flexWrap: "wrap", gap: "8px 20px" }, children: APPS.map((a) => /* @__PURE__ */ jsxs("a", { href: a.url, style: { ...link, display: "flex", alignItems: "center", gap: 6 }, children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: { width: 8, height: 8, borderRadius: "50%", background: a.color } }),
        a.name
      ] }, a.id)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: 20, fontSize: 12 }, children: [
      SOCIALS.map((s) => /* @__PURE__ */ jsx("a", { href: s.url, style: link, children: s.label }, s.label)),
      /* @__PURE__ */ jsxs("span", { style: { marginLeft: "auto" }, children: [
        "\xA9 ",
        (/* @__PURE__ */ new Date()).getFullYear(),
        " Kiran Chavan"
      ] })
    ] })
  ] }) });
};

// src/updateToast.ts
var shown = null;
function showUpdateToast(onReload, options = {}) {
  if (typeof document === "undefined" || shown) return;
  const o = typeof options === "string" ? { message: options } : options;
  const accent = o.accent || "#2684fc";
  const bottom = o.bottom || "16px";
  const el = document.createElement("div");
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.style.cssText = [
    "position:fixed",
    "left:12px",
    "right:12px",
    `bottom:calc(${bottom} + env(safe-area-inset-bottom, 0px))`,
    "margin:0 auto",
    "max-width:440px",
    "box-sizing:border-box",
    "z-index:2147483000",
    "display:flex",
    "align-items:center",
    "gap:10px",
    "padding:10px 8px 10px 14px",
    "border-radius:16px",
    "background:#17181c",
    "color:#f2f2f4",
    "font:500 14px/1.35 Inter,system-ui,-apple-system,sans-serif",
    "box-shadow:0 12px 32px -6px rgba(0,0,0,.55)",
    "border:1px solid #2e3038",
    "transform:translateY(12px)",
    "opacity:0",
    "transition:transform .2s ease-out,opacity .2s ease-out"
  ].join(";");
  const dot = document.createElement("span");
  dot.setAttribute("aria-hidden", "true");
  dot.style.cssText = `flex:none;width:8px;height:8px;border-radius:50%;background:${accent}`;
  const text = document.createElement("span");
  text.textContent = o.message || "A new version is available.";
  text.style.cssText = "flex:1;min-width:0";
  const reload = document.createElement("button");
  reload.type = "button";
  reload.textContent = o.action || "Update";
  reload.style.cssText = `flex:none;border:0;border-radius:10px;min-height:40px;padding:0 16px;background:${accent};color:${o.accentText || "#fff"};font:700 14px Inter,system-ui,-apple-system,sans-serif;cursor:pointer;white-space:nowrap`;
  reload.onclick = () => {
    reload.disabled = true;
    reload.textContent = "Updating\u2026";
    onReload();
  };
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss");
  close.textContent = "\xD7";
  close.style.cssText = "flex:none;border:0;background:transparent;color:#9a9daa;font-size:22px;line-height:1;width:36px;height:40px;cursor:pointer;border-radius:10px";
  close.onclick = () => {
    el.remove();
    shown = null;
  };
  el.append(dot, text, reload, close);
  document.body.appendChild(el);
  shown = el;
  requestAnimationFrame(() => {
    el.style.transform = "none";
    el.style.opacity = "1";
  });
}

// src/pwaUpdates.ts
var registration;
function activateWaiting(reload) {
  const waiting = registration?.waiting;
  if (!waiting) return false;
  if (reload) {
    let done = false;
    const go = () => {
      if (!done) {
        done = true;
        window.location.reload();
      }
    };
    navigator.serviceWorker.addEventListener("controllerchange", go, { once: true });
    setTimeout(go, 3e3);
  }
  waiting.postMessage({ type: "SKIP_WAITING" });
  return true;
}
function applyUpdate() {
  if (!activateWaiting(true)) window.location.reload();
}
function watchForUpdates(options) {
  if (typeof window === "undefined") return;
  const { registerSW, buildId, versionUrl = "/version.json", intervalMs = 30 * 60 * 1e3 } = options;
  const onUpdate = options.onUpdate ?? ((apply) => showUpdateToast(apply, options.toast));
  let prompted = false;
  const deployed = async () => {
    try {
      const res = await fetch(versionUrl, { cache: "no-store" });
      if (!res.ok) return null;
      const data = await res.json();
      return typeof data?.build === "string" ? data.build : null;
    } catch {
      return null;
    }
  };
  const prompt = () => {
    if (prompted) return;
    prompted = true;
    onUpdate(applyUpdate);
  };
  const check = async () => {
    const live = await deployed();
    if (live && live !== buildId) prompt();
  };
  registerSW({
    async onNeedRefresh() {
      const live = await deployed();
      if (live === null || live !== buildId) prompt();
      else activateWaiting(false);
    },
    onRegisteredSW(_url, reg) {
      registration = reg;
      setInterval(() => {
        reg?.update().catch(() => {
        });
        void check();
      }, intervalMs);
    }
  });
  setTimeout(() => void check(), 3e3);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    registration?.update().catch(() => {
    });
    void check();
  });
}
export {
  APPS,
  AppSwitcher,
  FamilyBar,
  FamilyFooter,
  HUB_URL,
  KC,
  KcBadge,
  StopMark,
  applyUpdate,
  goToLogin,
  identifyUser,
  initAnalytics,
  redirectToLogin,
  resetAnalytics,
  showUpdateToast,
  ssoSignIn,
  ssoSignOut,
  watchForUpdates
};
