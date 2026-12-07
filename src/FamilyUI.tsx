import React, { useEffect, useRef, useState } from 'react';
import { APPS, HUB_URL, KC, type AppId, type FamilyApp } from './apps';

// Shared killerkc12.in look: the stop mark, the app switcher, the family bar and the footer.
// Styles are inline so they look the same in every app, whatever CSS setup that app uses.

const FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

/** An app's "stop" on the line map: dark green disc, the app's colour as the ring */
export const StopMark: React.FC<{ app: FamilyApp; size?: number }> = ({ app, size = 32 }) => (
  <span aria-hidden="true" style={{
    width: size, height: size, borderRadius: '50%', flex: 'none', boxSizing: 'border-box',
    background: KC.green, border: `${Math.max(3, Math.round(size / 9))}px solid ${app.color}`,
    color: '#fff', display: 'inline-grid', placeItems: 'center',
    fontFamily: FONT, fontWeight: 700, fontSize: Math.round(size * 0.3), lineHeight: 1,
  }}>{app.code}</span>
);

/** The KC badge for killerkc12.in itself */
export const KcBadge: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <span aria-hidden="true" style={{
    width: size, height: size, borderRadius: '50%', flex: 'none', background: KC.coral, color: '#fff',
    display: 'inline-grid', placeItems: 'center', fontFamily: FONT, fontWeight: 700, fontSize: Math.round(size * 0.45), lineHeight: 1,
  }}>KC</span>
);

function useDismiss(open: boolean, setOpen: (o: boolean) => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, [open, setOpen]);
  return ref;
}

const panel: React.CSSProperties = {
  position: 'absolute', right: 0, top: 'calc(100% + 6px)', width: 280, maxWidth: 'calc(100vw - 24px)',
  background: '#fff', color: KC.ink, borderRadius: 16, boxShadow: '0 20px 40px -12px rgba(0,0,0,.35)',
  border: `1px solid ${KC.line}`, padding: 8, zIndex: 1000, fontFamily: FONT, textAlign: 'left',
};

/** The list of apps shown by both the switcher and the family bar */
const AppMenu: React.FC<{ current?: AppId }> = ({ current }) => (
  <div style={panel} role="menu">
    <p style={{ fontSize: 12, fontWeight: 600, color: KC.soft, padding: '8px 10px 6px', margin: 0 }}>killerkc12.in apps</p>
    {APPS.map((a) => {
      const here = a.id === current;
      return (
        <a key={a.id} href={a.url} role="menuitem" aria-current={here ? 'page' : undefined}
           style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, textDecoration: 'none', color: KC.ink, background: here ? KC.tint : undefined }}
           onMouseEnter={(e) => { e.currentTarget.style.background = KC.tint; }}
           onMouseLeave={(e) => { e.currentTarget.style.background = here ? KC.tint : ''; }}>
          <StopMark app={a} size={34} />
          <span>
            <span style={{ display: 'block', fontSize: 15, fontWeight: 600, lineHeight: 1.2 }}>{a.name}</span>
            <span style={{ display: 'block', fontSize: 12, color: KC.soft, marginTop: 2 }}>{a.text}</span>
          </span>
          {here && <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, color: KC.soft }}>You&apos;re here</span>}
        </a>
      );
    })}
    <a href={HUB_URL} style={{ display: 'block', textAlign: 'center', fontSize: 13, fontWeight: 600, color: KC.green, textDecoration: 'none', padding: 10, marginTop: 4, borderTop: `1px solid ${KC.line}` }}>
      All projects on killerkc12.in →
    </a>
  </div>
);

/** Grid-icon button that opens the app menu. Takes the surrounding text colour. */
export const AppSwitcher: React.FC<{ current: AppId }> = ({ current }) => {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button type="button" aria-label="Switch app" aria-expanded={open} aria-haspopup="menu" title="Switch app" onClick={() => setOpen(!open)}
        style={{ width: 40, height: 40, borderRadius: 10, border: 0, background: 'transparent', cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'inherit' }}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          {[3, 10, 17].flatMap((x) => [3, 10, 17].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />))}
        </svg>
      </button>
      {open && <AppMenu current={current} />}
    </div>
  );
};

/** Slim green strip for the very top of public pages: KC badge home link + "All apps" menu */
/** `maxWidth` and `gutter` (side padding: px number or any CSS length, e.g. 'max(5vw, 16px)') should match the page's own nav so the edges line up */
export const FamilyBar: React.FC<{ current: AppId; maxWidth?: number | string; gutter?: number | string }> = ({ current, maxWidth = 1152, gutter = 16 }) => {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  return (
    <div style={{ background: KC.green, color: '#fff', fontFamily: FONT, fontSize: 13, position: 'relative', zIndex: 900 }}>
      <div style={{ maxWidth, margin: '0 auto', padding: `6px ${typeof gutter === 'number' ? `${gutter}px` : gutter}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <a href={HUB_URL} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,.92)', textDecoration: 'none', fontWeight: 600 }}>
          <KcBadge size={20} /> killerkc12.in
        </a>
        <div ref={ref} style={{ position: 'relative' }}>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu"
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: open ? 'rgba(255,255,255,.12)' : 'transparent', color: 'rgba(255,255,255,.92)', border: 0, borderRadius: 999, padding: '4px 10px', cursor: 'pointer', font: 'inherit' }}>
            All apps
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
          </button>
          {open && <AppMenu current={current} />}
        </div>
      </div>
    </div>
  );
};

const SOCIALS = [
  { label: 'GitHub', url: 'https://github.com/killerkc12' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/killerkc12/' },
  { label: 'YouTube', url: 'https://www.youtube.com/channel/UCAmdURTMLgwCJuiswA9P2Gg/' },
];

/** Dark family footer for public pages. `note` = the app's own line (disclaimer, disclosure...) */
export const FamilyFooter: React.FC<{ note?: React.ReactNode; maxWidth?: number | string; gutter?: number | string }> = ({ note, maxWidth = 1152, gutter = 16 }) => {
  const link: React.CSSProperties = { color: KC.nightSoft, textDecoration: 'none' };
  return (
    <footer style={{ background: KC.night, color: KC.nightSoft, fontFamily: FONT, fontSize: 14, marginTop: 48 }}>
      <div style={{ maxWidth, margin: '0 auto', padding: `40px ${typeof gutter === 'number' ? `${gutter}px` : gutter}`, boxSizing: 'border-box', display: 'grid', gap: 24 }}>
        {note && <div style={{ background: KC.nightCard, color: KC.nightText, borderRadius: 12, padding: '12px 16px' }}>{note}</div>}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <a href={HUB_URL} style={{ display: 'flex', alignItems: 'center', gap: 8, color: KC.nightText, textDecoration: 'none', fontWeight: 600 }}>
            <KcBadge size={24} /> A killerkc12.in project
          </a>
          <nav aria-label="killerkc12 apps" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}>
            {APPS.map((a) => (
              <a key={a.id} href={a.url} style={{ ...link, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', background: a.color }} />{a.name}
              </a>
            ))}
          </nav>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, fontSize: 12 }}>
          {SOCIALS.map((s) => <a key={s.label} href={s.url} style={link}>{s.label}</a>)}
          <span style={{ marginLeft: 'auto' }}>© {new Date().getFullYear()} Kiran Chavan</span>
        </div>
      </div>
    </footer>
  );
};
