/* global React */

const { useMemo } = React;

/* ─── Phone chrome ─── */
function StatusBar() {
  return (
    <div className="statusbar">
      <span>9:41</span>
      <span className="sb-right" style={{ fontSize: 13 }}>
        <span style={{ letterSpacing: 1.5 }}>●●●●</span>
        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>wifi</span>
        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>battery_full</span>
      </span>
    </div>
  );
}

function TopBar({ title = "ORBIT", cn = "轨道", left, right }) {
  return (
    <div className="topbar">
      <div style={{ width: 40 }}>
        {left ?? (
          <button className="icon-btn"><span className="material-symbols-outlined">menu</span></button>
        )}
      </div>
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
        <div className="topbar-title">{title}</div>
        {cn && <div className="t-cn" style={{ fontSize: 9, opacity: 0.6, letterSpacing: "0.24em" }}>{cn}</div>}
      </div>
      <div style={{ width: 40, display: "flex", justifyContent: "flex-end" }}>
        {right ?? (
          <button className="icon-btn"><span className="material-symbols-outlined">notifications</span></button>
        )}
      </div>
    </div>
  );
}

function BottomNav({ active = "orbit", onNav, msgBadge = 0, discoverBadge = 0 }) {
  const items = [
    { id: "orbit", icon: "public", label: "Orbit", cn: "轨道" },
    { id: "discover", icon: "radar", label: "Discover", cn: "发现", badge: discoverBadge },
    { id: "messages", icon: "forum", label: "Messages", cn: "消息", badge: msgBadge },
    { id: "you", icon: "account_box", label: "You", cn: "你" },
  ];
  return (
    <div className="bottomnav">
      {items.map((it) => (
        <button
          key={it.id}
          onClick={() => onNav && onNav(it.id)}
          className={`bottomnav-item ${active === it.id ? "active" : ""}`}
          style={{ position: "relative", cursor: "pointer" }}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: active === it.id ? "'FILL' 1" : undefined }}>{it.icon}</span>
          <span>{it.label}</span>
          {it.badge > 0 && (
            <span style={{
              position: "absolute", top: 6, right: "22%",
              minWidth: 18, height: 18, padding: "0 4px",
              background: "var(--danger)", color: "#fff",
              border: "2px solid var(--ink)",
              fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>{it.badge}</span>
          )}
        </button>
      ))}
    </div>
  );
}

function StatBlock({ label, value, accent = false }) {
  return (
    <div className="block-flat" style={{
      padding: "8px 10px",
      background: accent ? "var(--primary-fill)" : "var(--surface-2)",
      textAlign: "center",
    }}>
      <div className="t-label" style={{ fontSize: 9, opacity: 0.65, marginBottom: 2 }}>{label}</div>
      <div className="t-h3" style={{ fontSize: 16 }}>{value}</div>
    </div>
  );
}

/* ─── Voxel avatar — procedural pixel face ───
 * Build an N×N grid of cells with theme-aware colors.
 * Each persona has a deterministic face pattern.
 */
const FACES = {
  mira: {
    hair: "#b34a2f",
    skin: "#f4c9a3",
    shirt: "#2b6f3e",
    accent: "#fbc02d",
    eyes: "#1a1c1c",
  },
  kenji: {
    hair: "#2a1f1a",
    skin: "#e2b088",
    shirt: "#2b4f8f",
    accent: "#e14b4b",
    eyes: "#1a1c1c",
  },
  you: {
    hair: "#3a2a1f",
    skin: "#efc7a0",
    shirt: "#7b573b",
    accent: "#9ef977",
    eyes: "#1a1c1c",
  },
  zoe: {
    hair: "#d4a83a",
    skin: "#f2d4b1",
    shirt: "#b33a6f",
    accent: "#fbc02d",
    eyes: "#1a1c1c",
  },
};

function VoxelFace({ who = "mira", size = 96 }) {
  const p = FACES[who] ?? FACES.mira;
  // 12x12 grid. 0=bg, 1=hair, 2=skin, 3=eye, 4=shirt, 5=accent
  const pattern = useMemo(() => {
    const M = {
      mira: [
        "000011111100",
        "001111111110",
        "011115111511",
        "011111111111",
        "001122222110",
        "001232232110",
        "001222222110",
        "001222222110",
        "000112222110",
        "000044444000",
        "000444444400",
        "004444554440",
      ],
      kenji: [
        "000011111100",
        "001111111100",
        "011111111110",
        "001122222210",
        "001223322110",
        "002222222210",
        "002222522210",
        "000122222100",
        "000044444000",
        "000444444400",
        "004444554440",
        "004444444440",
      ],
      you: [
        "000111111000",
        "001111111110",
        "011122222110",
        "001232232110",
        "001222222110",
        "001222552110",
        "000122221100",
        "000044444000",
        "000444444400",
        "000444444400",
        "004444444400",
        "044044004404",
      ],
      zoe: [
        "000011111100",
        "000111111110",
        "001111151110",
        "011122221110",
        "011232232110",
        "011222222110",
        "011225522110",
        "001122221100",
        "000444444000",
        "000444444400",
        "004454545440",
        "004444444400",
      ],
    }[who] || M?.mira;
    return M || null;
  }, [who]);

  // Fallback lookup (useMemo quirk)
  const pat = pattern || FACES[who];
  const rows = Array.isArray(pat) ? pat : [
    "000011111100",
    "001111111110",
    "011115111511",
    "011111111111",
    "001122222110",
    "001232232110",
    "001222222110",
    "001222222110",
    "000112222110",
    "000044444000",
    "000444444400",
    "004444554440",
  ];

  const palette = ["transparent", p.hair, p.skin, p.eyes, p.shirt, p.accent];
  return (
    <div style={{ width: "100%", height: "100%", display: "grid", gridTemplateColumns: `repeat(12, 1fr)`, gridTemplateRows: `repeat(12, 1fr)`, backgroundColor: "var(--surface-3)" }}>
      {rows.flatMap((row, r) =>
        row.split("").map((c, i) => (
          <div key={`${r}-${i}`} style={{ background: palette[+c] || "transparent" }} />
        ))
      )}
    </div>
  );
}

/* ─── Small utility components ─── */
function Chip({ children, variant = "" }) {
  return <span className={`chip ${variant}`}>{children}</span>;
}

function IconCircle({ icon, bg = "var(--primary-fill)", size = 44 }) {
  return (
    <div style={{
      width: size, height: size, background: bg,
      border: "3px solid var(--ink)",
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "3px 3px 0 var(--shadow)",
    }}>
      <span className="material-symbols-outlined" style={{ fontSize: size * 0.55 }}>{icon}</span>
    </div>
  );
}

/* Divider with a centered label */
function LabelDivider({ children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "8px 0" }}>
      <div style={{ flex: 1, height: 3, background: "var(--ink)" }} />
      <span className="t-label" style={{ opacity: 0.7 }}>{children}</span>
      <div style={{ flex: 1, height: 3, background: "var(--ink)" }} />
    </div>
  );
}

Object.assign(window, { StatusBar, TopBar, BottomNav, VoxelFace, Chip, IconCircle, LabelDivider, StatBlock });
