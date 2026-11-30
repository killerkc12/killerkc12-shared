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

// src/AppSwitcher.tsx
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var APPS = [
  { id: "fintrack", name: "FinTrack Pro", text: "Money, cards and loans", url: "https://fintrackpro.killerkc12.in/", color: "#4f46e5", mark: "FP" },
  { id: "masterytech", name: "MasteryTech", text: "System design, DBA, DSA", url: "https://masterytech.killerkc12.in/", color: "#5A5A40", mark: "M" },
  { id: "taskboard", name: "TaskBoard", text: "Lists and tasks", url: "https://taskboard.killerkc12.in/", color: "#2684fc", mark: "TB" }
];
var s = {
  wrap: { position: "relative", display: "inline-block", fontFamily: "Inter, system-ui, sans-serif" },
  button: { width: 40, height: 40, borderRadius: 10, border: 0, background: "transparent", cursor: "pointer", display: "grid", placeItems: "center", color: "inherit" },
  panel: { position: "absolute", right: 0, top: 46, width: 280, maxWidth: "calc(100vw - 24px)", background: "#fff", color: "#111827", borderRadius: 16, boxShadow: "0 20px 40px -12px rgba(0,0,0,.35)", border: "1px solid #e5e7eb", padding: 8, zIndex: 1e3 },
  heading: { fontSize: 12, fontWeight: 600, color: "#6b7280", padding: "8px 10px 6px", margin: 0 },
  item: { display: "flex", alignItems: "center", gap: 12, padding: "10px", borderRadius: 12, textDecoration: "none", color: "#111827" },
  mark: { width: 36, height: 36, borderRadius: 10, color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 13, flex: "none" },
  name: { fontSize: 15, fontWeight: 600, lineHeight: 1.2, margin: 0 },
  text: { fontSize: 12, color: "#6b7280", margin: "2px 0 0" },
  here: { marginLeft: "auto", fontSize: 11, fontWeight: 600, color: "#6b7280" },
  footer: { display: "block", textAlign: "center", fontSize: 13, fontWeight: 600, color: "#374151", textDecoration: "none", padding: "10px", marginTop: 4, borderTop: "1px solid #f3f4f6" }
};
var AppSwitcher = ({ current }) => {
  const [open, setOpen] = useState(false);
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
  }, [open]);
  return /* @__PURE__ */ jsxs("div", { ref, style: s.wrap, children: [
    /* @__PURE__ */ jsx("button", { type: "button", style: s.button, "aria-label": "Switch app", "aria-expanded": open, title: "Switch app", onClick: () => setOpen(!open), children: /* @__PURE__ */ jsx("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "currentColor", "aria-hidden": "true", children: [3, 10, 17].flatMap((x) => [3, 10, 17].map((y) => /* @__PURE__ */ jsx("circle", { cx: x, cy: y, r: "2" }, `${x}-${y}`))) }) }),
    open && /* @__PURE__ */ jsxs("div", { style: s.panel, role: "menu", children: [
      /* @__PURE__ */ jsx("p", { style: s.heading, children: "killerkc12.in apps" }),
      APPS.map((a) => /* @__PURE__ */ jsxs(
        "a",
        {
          href: a.url,
          role: "menuitem",
          style: { ...s.item, background: a.id === current ? "#f3f4f6" : void 0 },
          onMouseEnter: (e) => {
            e.currentTarget.style.background = "#f3f4f6";
          },
          onMouseLeave: (e) => {
            e.currentTarget.style.background = a.id === current ? "#f3f4f6" : "";
          },
          children: [
            /* @__PURE__ */ jsx("span", { style: { ...s.mark, background: a.color }, children: a.mark }),
            /* @__PURE__ */ jsxs("span", { children: [
              /* @__PURE__ */ jsx("p", { style: s.name, children: a.name }),
              /* @__PURE__ */ jsx("p", { style: s.text, children: a.text })
            ] }),
            a.id === current && /* @__PURE__ */ jsx("span", { style: s.here, children: "Here" })
          ]
        },
        a.id
      )),
      /* @__PURE__ */ jsx("a", { href: "https://killerkc12.in/", style: s.footer, children: "All projects \u2192" })
    ] })
  ] });
};

// src/updateToast.ts
var shown = null;
function showUpdateToast(onReload, message = "A new version is available.") {
  if (typeof document === "undefined" || shown) return;
  const el = document.createElement("div");
  el.setAttribute("role", "status");
  el.style.cssText = [
    "position:fixed",
    "left:50%",
    "bottom:20px",
    "transform:translateX(-50%)",
    "z-index:2147483000",
    "display:flex",
    "align-items:center",
    "gap:12px",
    "max-width:calc(100vw - 24px)",
    "padding:10px 10px 10px 16px",
    "border-radius:14px",
    "background:#17181c",
    "color:#f2f2f4",
    "font:500 14px/1.4 Inter,system-ui,sans-serif",
    "box-shadow:0 12px 32px -8px rgba(0,0,0,.45)",
    "border:1px solid #2e3038"
  ].join(";");
  const text = document.createElement("span");
  text.textContent = message;
  const reload = document.createElement("button");
  reload.type = "button";
  reload.textContent = "Reload";
  reload.style.cssText = "border:0;border-radius:10px;padding:8px 14px;background:#2684fc;color:#fff;font:600 14px Inter,system-ui,sans-serif;cursor:pointer";
  reload.onclick = () => {
    reload.disabled = true;
    reload.textContent = "Updating\u2026";
    onReload();
  };
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss");
  close.textContent = "\xD7";
  close.style.cssText = "border:0;background:transparent;color:#9a9daa;font-size:20px;line-height:1;padding:4px 6px;cursor:pointer";
  close.onclick = () => {
    el.remove();
    shown = null;
  };
  el.append(text, reload, close);
  document.body.appendChild(el);
  shown = el;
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
  const onUpdate = options.onUpdate ?? ((apply) => showUpdateToast(apply));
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
  AppSwitcher,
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
