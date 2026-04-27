/* global React */
// Three visual directions. Each returns a CSS variables object + treatment flags.
// The voxel direction is the canonical; others remap palette + textures while preserving layout.

const THEMES = {
  voxel: {
    name: "VOXEL",
    subtitle: "BLOCK SOCIAL",
    cn: "方块社交",
    vars: {
      "--ink": "#1a1c1c",
      "--surface": "#faf9f9",
      "--surface-2": "#eeeeee",
      "--surface-3": "#e3e2e2",
      "--surface-4": "#dadada",
      "--primary": "#226d00",
      "--primary-fill": "#9ef977",
      "--primary-mid": "#55aa33",
      "--secondary": "#7b573b",
      "--secondary-fill": "#fecdab",
      "--accent": "#fbc02d",
      "--danger": "#ba1a1a",
      "--shadow": "rgba(26,28,28,1)",
      "--hi": "rgba(255,255,255,0.85)",
      "--lo": "rgba(0,0,0,0.25)",
      "--grid": "#55aa33",
      "--grid-line": "rgba(0,0,0,0.12)",
      "--map-bg": "#55aa33",
    },
    font: {
      display: "'Space Grotesk', sans-serif",
      body: "'Lexend', sans-serif",
    },
    flags: { beveled: true, pixelated: true, grid: "voxel" },
  },
  constellation: {
    name: "CONSTELLATION",
    subtitle: "STARGAZER",
    cn: "星图",
    vars: {
      "--ink": "#f6efe0",
      "--surface": "#0b0f1d",
      "--surface-2": "#121a2e",
      "--surface-3": "#1b2540",
      "--surface-4": "#233055",
      "--primary": "#f1c54a",
      "--primary-fill": "#ffd86b",
      "--primary-mid": "#b78d2a",
      "--secondary": "#c7b98c",
      "--secondary-fill": "#e8dbaa",
      "--accent": "#8aa7ff",
      "--danger": "#ff6e6e",
      "--shadow": "rgba(0,0,0,0.6)",
      "--hi": "rgba(255,255,255,0.15)",
      "--lo": "rgba(0,0,0,0.55)",
      "--grid": "#0b0f1d",
      "--grid-line": "rgba(241,197,74,0.12)",
      "--map-bg": "#0b0f1d",
    },
    font: {
      display: "'Space Grotesk', sans-serif",
      body: "'Lexend', sans-serif",
    },
    flags: { beveled: false, pixelated: false, grid: "stars" },
  },
  street: {
    name: "STREET",
    subtitle: "HYPERLOCAL",
    cn: "街区",
    vars: {
      "--ink": "#0f0f10",
      "--surface": "#ededea",
      "--surface-2": "#dcdcd6",
      "--surface-3": "#c9c9c2",
      "--surface-4": "#aeada4",
      "--primary": "#ff4d1c",
      "--primary-fill": "#ffb199",
      "--primary-mid": "#ff7a4d",
      "--secondary": "#1a1a1a",
      "--secondary-fill": "#2b2b2b",
      "--accent": "#00e5a0",
      "--danger": "#ff2b2b",
      "--shadow": "rgba(15,15,16,0.7)",
      "--hi": "rgba(255,255,255,0.7)",
      "--lo": "rgba(0,0,0,0.35)",
      "--grid": "#ededea",
      "--grid-line": "rgba(0,0,0,0.08)",
      "--map-bg": "#e6e3dc",
    },
    font: {
      display: "'Space Grotesk', sans-serif",
      body: "'Lexend', sans-serif",
    },
    flags: { beveled: false, pixelated: false, grid: "street" },
  },
};

window.ORBIT_THEMES = THEMES;

function applyTheme(el, themeKey) {
  const t = THEMES[themeKey] || THEMES.voxel;
  Object.entries(t.vars).forEach(([k, v]) => el.style.setProperty(k, v));
  el.style.setProperty("--font-display", t.font.display);
  el.style.setProperty("--font-body", t.font.body);
  el.dataset.theme = themeKey;
}
window.applyOrbitTheme = applyTheme;
