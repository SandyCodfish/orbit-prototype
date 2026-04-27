/* global React, StatusBar, TopBar, BottomNav, VoxelFace, Chip, IconCircle, LabelDivider */

const { useState } = React;

/* ═══════════════════════════════════════════════════════════
   SCREEN 1 — HOME / OVERWORLD (ambient state)
   The map. Voxel-grass pattern. Villager avatars drift. You at center.
   ═══════════════════════════════════════════════════════════ */
/* ─── Match halo palette: low → high % ─── */
function matchHalo(pct) {
  // Higher match = brighter, more luminous, green-leaning and "glowing"
  // Lower match = dimmer, desaturated, smaller shadow
  if (pct >= 90) return { color: "#39ff7a", tier: "PERFECT", glow: true, glowColor: "#39ff7a", ringWidth: 5 };     // neon green
  if (pct >= 75) return { color: "#7dfb6e", tier: "STRONG",  glow: true, glowColor: "#7dfb6e", ringWidth: 4 };     // bright lime
  if (pct >= 60) return { color: "#c8e85b", tier: "WARM",    glow: false, glowColor: "#c8e85b", ringWidth: 3 };    // warm yellow-green
  if (pct >= 40) return { color: "#c0bdb1", tier: "MILD",    glow: false, glowColor: "#c0bdb1", ringWidth: 3 };    // muted stone
  return          { color: "#8f8b7c", tier: "COLD",    glow: false, glowColor: "#8f8b7c", ringWidth: 2 };          // dim grey
}

/* Villagers on the overworld (positions + persona + match + where) */
const MAP_VILLAGERS = [
  { id: "mira", who: "mira", name: "Mira", top: "42%", left: "56%", match: 94, distance: 40, featured: true, at: "Blue Bottle", atIcon: "local_cafe", tags: ["☕ cortado snob", "📖 essay writer", "🌙 night owl"], bio: "Writing a book about third places. Lives on espresso and walks." },
  { id: "kenji", who: "kenji", name: "Kenji", top: "24%", left: "30%", match: 72, distance: 180, at: "Rednote HQ", atIcon: "storefront", taskSlot: "JAM SESSION", tags: ["🎸 bedroom pop", "🎧 synthesist", "🥡 late dinners"], bio: "Rednote PM by day, jam sessions by night." },
  { id: "zoe", who: "zoe", name: "Zoe", top: "72%", left: "55%", match: 61, distance: 220, at: "Chaoyang Park", atIcon: "park", taskSlot: "SCOUTING RUN", tags: ["🏃 runner", "🌿 botany", "📷 film cams"], bio: "Weekend scouting routes. Always has a film camera." },
  { id: "nadia", who: "mira", name: "Nadia", top: "58%", left: "22%", match: 82, distance: 90, at: "Zhang's Noodles", atIcon: "restaurant", tags: ["🍜 ramen hunter", "🎨 illustrator", "🐈 cat person"], bio: "Illustrator. Eating her way through every noodle shop in Dongcheng." },
  { id: "rio", who: "kenji", name: "Rio", top: "20%", left: "70%", match: 45, distance: 260, at: "Rednote HQ", atIcon: "storefront", tags: ["💼 growth PM", "🏋️ crossfit", "🍺 craft beer"], bio: "Growth team. Weekend lifter." },
  { id: "lex", who: "zoe", name: "Lex", top: "80%", left: "30%", match: 33, distance: 310, at: "Blue Bottle", atIcon: "local_cafe", tags: ["🧑‍💻 indie dev", "🎮 roguelikes", "☕ pour-over"], bio: "Indie game dev, currently on a roguelike." },
];

/* POI list with visit history */
const MAP_POIS = [
  { id: "bb", icon: "local_cafe", label: "Blue Bottle", bg: "#7b573b", top: "18%", left: "10%", visits: 12, lastVisit: "3 days ago", metHere: [{ who: "mira", name: "Mira", when: "2 weeks ago" }, { who: "kenji", name: "Kenji", when: "Apr 2" }] },
  { id: "park", icon: "park", label: "Chaoyang Pk", bg: "#3d7a22", top: "70%", left: "15%", visits: 4, lastVisit: "Last month", metHere: [{ who: "zoe", name: "Zoe", when: "Mar 18" }] },
  { id: "rednote", icon: "storefront", label: "Rednote HQ", bg: "#b33a3a", top: "28%", right: "8%", visits: 8, lastVisit: "Yesterday", metHere: [{ who: "kenji", name: "Kenji", when: "Apr 12" }] },
  { id: "zhang", icon: "restaurant", label: "Zhang's", bg: "#d4a83a", top: "62%", right: "12%", visits: 19, lastVisit: "Today", metHere: [{ who: "mira", name: "Mira", when: "Last week" }, { who: "zoe", name: "Zoe", when: "Mar 3" }, { who: "kenji", name: "Kenji", when: "Feb 20" }] },
];

window.MAP_VILLAGERS = MAP_VILLAGERS;
window.MAP_POIS = MAP_POIS;

/* ═══════════════════════════════════════════════════════════
   SCREEN 1 — ORBIT OVERWORLD
   Features: Go-Dark toggle, People/Quests filters, match-halo
   avatars, clickable villagers + POIs with detail sheets.
   ═══════════════════════════════════════════════════════════ */
function ScreenHome({ onOpenNudge, onNav, onOpenCompose }) {
  const [dark, setDark] = useState(false);
  const [layer, setLayer] = useState("all"); // "all" | "people" | "quests"
  const [openVillager, setOpenVillager] = useState(null);
  const [openPOI, setOpenPOI] = useState(null);
  const [routedPOI, setRoutedPOI] = useState(null);
  const [legendHidden, setLegendHidden] = useState(false);
  const [zoom, setZoom] = useState(1);
  const s = window.useOrbitStore();

  // clamp helper
  const clampZoom = (z) => Math.max(0.5, Math.min(2.5, z));
  const zoomIn = () => setZoom(z => clampZoom(z + 0.2));
  const zoomOut = () => setZoom(z => clampZoom(z - 0.2));

  // Wheel-to-zoom + pinch-to-zoom on the map area
  const mapRef = React.useRef(null);
  React.useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 2) {
        e.preventDefault();
        setZoom(z => clampZoom(z - e.deltaY * 0.0025));
      }
    };
    // Pinch gesture state
    let pinchStart = null;
    const touchDist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        pinchStart = { d: touchDist(e.touches), z: zoom };
      }
    };
    const onTouchMove = (e) => {
      if (e.touches.length === 2 && pinchStart) {
        e.preventDefault();
        const d = touchDist(e.touches);
        setZoom(clampZoom(pinchStart.z * (d / pinchStart.d)));
      }
    };
    const onTouchEnd = () => { pinchStart = null; };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [zoom]);

  // Hide villagers under 60% match — never render those on the map
  const villagers = MAP_VILLAGERS.filter(v => v.match >= 60);
  const questFolk = villagers.filter(v => v.taskSlot);

  // Proximity popup: high-match villager (Mira 94%, <50m) triggers a popup
  // Only the single highest-match + closest villager (>=85% and <=80m) triggers auto-push
  const proximityTarget = !dark && !s.proximityDismissed
    ? [...villagers]
        .filter(v => v.match >= 85 && v.distance <= 80)
        .sort((a, b) => (b.match - a.match) || (a.distance - b.distance))[0] || null
    : null;

  return (
    <>
      <StatusBar />
      {/* Map */}
      <div ref={mapRef} style={{ flex: 1, position: "relative" }}>
        <div className="overworld" style={{ filter: dark ? "grayscale(0.9) brightness(0.55)" : "none", transition: "filter 300ms, transform 180ms ease-out", transform: `scale(${zoom})`, transformOrigin: "50% 50%" }} />
        {dark && (
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 55%, transparent 0, transparent 120px, rgba(0,0,0,0.55) 260px)", pointerEvents: "none", zIndex: 1 }} />
        )}

        {/* Top banner */}
        <div style={{ position: "absolute", top: 8, left: 12, right: 12, zIndex: 10, display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="block-flat block-shadow" style={{ padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, background: dark ? "var(--ink)" : "var(--surface)", color: dark ? "var(--surface)" : "var(--ink)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{dark ? "visibility_off" : "location_on"}</span>
            <div style={{ flex: 1 }}>
              <div className="t-label" style={{ color: dark ? "var(--surface)" : "var(--ink)" }}>{dark ? "GHOST MODE · 隐身中" : "SANLITUN · 三里屯"}</div>
              <div className="t-body-sm" style={{ opacity: 0.7 }}>{dark ? "You're hidden. Nobody sees you." : `${villagers.length} villagers within 300m`}</div>
            </div>
            <button className="chip fill" style={{ cursor: "pointer" }}>LVL 7</button>
          </div>

          <div style={{ display: "flex", gap: 6, overflowX: "auto" }}>
            <button className="chip" style={{ background: "var(--ink)", color: "var(--surface)", cursor: "pointer" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>my_location</span> Re-center
            </button>
            <button onClick={() => setLayer(layer === "people" ? "all" : "people")} className="chip" style={{ cursor: "pointer", background: layer === "people" ? "var(--primary-fill)" : "var(--surface)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>group</span> People · 人
            </button>
            <button onClick={() => setLayer(layer === "quests" ? "all" : "quests")} className="chip" style={{ cursor: "pointer", background: layer === "quests" ? "var(--accent)" : "var(--surface)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>flag</span> Quests · 任务
            </button>
            <button onClick={() => setDark(!dark)} className="chip" style={{ cursor: "pointer", background: dark ? "var(--danger)" : "var(--surface)", color: dark ? "#fff" : "var(--ink)", borderColor: dark ? "var(--ink)" : undefined }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>{dark ? "visibility" : "visibility_off"}</span> {dark ? "Exit dark · 退出" : "Go dark · 隐身"}
            </button>
          </div>
        </div>

        {/* Zoomable map layer — POIs, villagers, you, routed pins */}
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 50%", transition: "transform 180ms ease-out", zIndex: 2 }}>
        {/* POIs (scenery) */}
        {MAP_POIS.map(p => (
          <VoxelPOI key={p.id} {...p} dark={dark} onClick={() => !dark && setOpenPOI(p)} />
        ))}

        {/* Villagers with match halos */}
        {villagers.map(v => {
          if (layer === "quests" && !v.taskSlot) return null;
          const rel = s.relations[v.id] || { met: 0 };
          return (
            <MapVillager key={v.id} v={v} dark={dark} highlighted={layer !== "all"} metIntensity={Math.min(1, rel.met / 5)} onClick={() => !dark && (v.featured ? onOpenNudge() : setOpenVillager(v))} />
          );
        })}

        {/* You — anchored */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 4 }}>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", inset: -30, border: "3px dashed var(--ink)", borderRadius: "50%", opacity: dark ? 0.15 : 0.35 }} />
            <div className="avatar" style={{ width: 52, height: 52, filter: dark ? "grayscale(1) brightness(0.6)" : "none" }}>
              <VoxelFace who="you" />
            </div>
            {dark && (
              <div style={{ position: "absolute", top: -8, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap" }}>
                <div className="chip" style={{ fontSize: 8, padding: "2px 5px", background: "var(--danger)", color: "#fff", borderColor: "var(--ink)" }}>HIDDEN</div>
              </div>
            )}
          </div>
        </div>
        </div>
        {/* end zoomable map layer */}

        {/* Zoom controls — fixed, not zoomed */}
        <div style={{ position: "absolute", right: 12, top: 120, zIndex: 10, display: "flex", flexDirection: "column", gap: 4 }}>
          <button onClick={zoomIn} className="icon-btn" style={{ width: 32, height: 32, border: "3px solid var(--ink)", background: "var(--surface)", boxShadow: "2px 2px 0 var(--shadow)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
          </button>
          <div className="t-label" style={{ fontSize: 8, textAlign: "center", opacity: 0.6, background: "var(--surface)", border: "2px solid var(--ink)", padding: "2px 0" }}>{Math.round(zoom * 100)}%</div>
          <button onClick={zoomOut} className="icon-btn" style={{ width: 32, height: 32, border: "3px solid var(--ink)", background: "var(--surface)", boxShadow: "2px 2px 0 var(--shadow)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>remove</span>
          </button>
          <button onClick={() => setZoom(1)} className="icon-btn" style={{ width: 32, height: 32, border: "3px solid var(--ink)", background: "var(--surface)", boxShadow: "2px 2px 0 var(--shadow)" }} title="Reset zoom">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>center_focus_strong</span>
          </button>
        </div>

        {/* Legend for halos (only when people layer active) — auto-positioned in least-dense quadrant, dismissable */}
        {/* MATCH HALO legend removed per product direction — halo colors speak for themselves */}

        {/* Quest layer overlay — lists hosts + where they are */}
        {layer === "quests" && !dark && (
          <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, zIndex: 9 }}>
            <div className="block block-shadow-lg" style={{ padding: 12, background: "var(--surface)" }}>
              <div className="t-label" style={{ marginBottom: 8 }}>{questFolk.length} QUEST HOSTS ON MAP · 任务发起人</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {questFolk.map(v => (
                  <div key={v.id} onClick={() => setOpenVillager(v)} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                    <HaloAvatar who={v.who} pct={v.match} size={32} dark={false} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="t-h3" style={{ fontSize: 13 }}>{v.name} · {v.taskSlot}</div>
                      <div className="t-body-sm" style={{ fontSize: 10, opacity: 0.7 }}>At {v.at} · {v.distance}m</div>
                    </div>
                    <span className="chip" style={{ fontSize: 9, padding: "2px 6px", background: matchHalo(v.match).color }}>{(v.tags && v.tags[0]) || "✨ villager"}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom nudge preview (hidden in dark or when layer is quests) */}
        {layer !== "quests" && !dark && (
          <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, zIndex: 5 }}>
            <div onClick={onOpenNudge} className="block block-shadow-lg" style={{ padding: 12, background: "var(--primary-fill)", cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <HaloAvatar who="mira" pct={94} size={48} dark={false} />
                <div style={{ flex: 1 }}>
                  <div className="t-label" style={{ marginBottom: 2 }}>A VILLAGER APPEARED · 5 SHARED</div>
                  <div className="t-h3" style={{ fontSize: 16 }}>Mira is 40m away</div>
                  <div className="t-body-sm" style={{ opacity: 0.75 }}>7 shared places · 4 overlap tags</div>
                </div>
                <span className="material-symbols-outlined" style={{ fontSize: 24 }}>arrow_forward</span>
              </div>
            </div>
          </div>
        )}

        {dark && (
          <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, zIndex: 5 }}>
            <div className="block" style={{ padding: 12, background: "var(--ink)", color: "var(--surface)", border: "4px solid var(--ink)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 28 }}>visibility_off</span>
                <div style={{ flex: 1 }}>
                  <div className="t-label" style={{ color: "var(--surface)", marginBottom: 2 }}>YOU'RE INVISIBLE · 已隐身</div>
                  <div className="t-body-sm" style={{ opacity: 0.75 }}>No pushes, no pings. Nobody can see or match with you until you exit.</div>
                </div>
                <button onClick={() => setDark(false)} className="chip" style={{ background: "var(--primary-fill)", cursor: "pointer" }}>EXIT</button>
              </div>
            </div>
          </div>
        )}

        {/* Sheets */}
        {openVillager && <VillagerSheet v={openVillager} onClose={() => setOpenVillager(null)} onMessage={onOpenNudge} />}
        {openPOI && <POISheet poi={openPOI} onClose={() => setOpenPOI(null)} onRoute={(p) => { setRoutedPOI(p); setOpenPOI(null); setTimeout(() => setRoutedPOI(null), 4500); }} />}

        {/* Routed pin — bobbing arrow pin highlighting the POI you navigated to */}
        {routedPOI && (
          <div style={{ position: "absolute", top: routedPOI.top, ...(routedPOI.left ? { left: routedPOI.left } : { right: routedPOI.right }), zIndex: 30, pointerEvents: "none", transform: "translate(-50%, -100%)", marginTop: -8 }}>
            <div className="bob" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <div className="chip" style={{ background: "var(--primary)", color: "#fff", borderColor: "var(--ink)", padding: "3px 7px", fontSize: 9, whiteSpace: "nowrap" }}>ROUTING · {routedPOI.label}</div>
              <div style={{ width: 0, height: 0, borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderTop: "12px solid var(--ink)", filter: "drop-shadow(0 2px 0 var(--shadow))" }} />
            </div>
          </div>
        )}
        {routedPOI && (
          <div style={{ position: "absolute", left: 12, right: 12, bottom: 76, zIndex: 25, pointerEvents: "none" }}>
            <div className="block" style={{ padding: 10, background: "var(--primary-fill)", border: "3px solid var(--ink)", boxShadow: "3px 3px 0 var(--shadow)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>directions</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="t-label">ROUTING · 前往</div>
                  <div className="t-body-sm" style={{ fontSize: 11 }}>{routedPOI.label} · {routedPOI.visits} past visits</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Proximity auto-popup — high match + close range */}
        {proximityTarget && !openVillager && !openPOI && (
          <ProximityPopup
            v={proximityTarget}
            onDismiss={() => window.orbitStore.dismissProximity()}
            onSayHi={() => {
              window.orbitStore.addHi(proximityTarget.id);
              window.orbitStore.addMet(proximityTarget.id, proximityTarget.at);
              window.orbitStore.dismissProximity();
              onOpenNudge();
            }}
          />
        )}
      </div>

      <BottomNav active="orbit" onNav={onNav} msgBadge={4} discoverBadge={3} />
    </>
  );
}

/* ─── MATCH HALO legend — dismissable, auto-positions to least-dense quadrant ─── */
function MatchHaloLegend({ villagers, hidden, onToggle }) {
  // Compute density in each corner (30% square from corner). Legend goes in lowest density.
  const spot = React.useMemo(() => {
    const corners = [
      { key: "tr", pos: { top: 128, right: 12 }, xMin: 70, xMax: 100, yMin: 0, yMax: 30 },
      { key: "tl", pos: { top: 128, left: 12 }, xMin: 0, xMax: 30, yMin: 0, yMax: 30 },
      { key: "br", pos: { bottom: 140, right: 12 }, xMin: 70, xMax: 100, yMin: 70, yMax: 100 },
      { key: "bl", pos: { bottom: 140, left: 12 }, xMin: 0, xMax: 30, yMin: 70, yMax: 100 },
    ];
    const scored = corners.map(c => {
      const count = villagers.filter(v => {
        const x = parseFloat(v.x), y = parseFloat(v.y);
        return x >= c.xMin && x <= c.xMax && y >= c.yMin && y <= c.yMax;
      }).length;
      return { ...c, count };
    });
    scored.sort((a, b) => a.count - b.count);
    return scored[0];
  }, [villagers]);

  if (hidden) {
    return (
      <button onClick={onToggle} className="block-flat block-shadow" style={{ position: "absolute", ...spot.pos, zIndex: 8, padding: "6px 8px", background: "var(--surface)", display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>palette</span>
        <span className="t-label" style={{ fontSize: 9 }}>HALO</span>
      </button>
    );
  }

  return (
    <div style={{ position: "absolute", ...spot.pos, zIndex: 8 }}>
      <div className="block-flat block-shadow" style={{ padding: "8px 10px", background: "var(--surface)", minWidth: 96 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, gap: 8 }}>
          <span className="t-label">MATCH HALO</span>
          <button onClick={onToggle} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }} aria-label="Hide legend">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
          </button>
        </div>
        {[
          { c: "#22c55e", t: "90%+" },
          { c: "#9ef977", t: "75–89%" },
          { c: "#fbc02d", t: "60–74%" },
        ].map(l => (
          <div key={l.t} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
            <div style={{ width: 10, height: 10, background: l.c, border: "2px solid var(--ink)" }} />
            <span className="t-body-sm" style={{ fontSize: 10 }}>{l.t}</span>
          </div>
        ))}
        <div className="t-body-sm" style={{ fontSize: 9, opacity: 0.55, marginTop: 4 }}>Only 60%+ shown</div>
      </div>
    </div>
  );
}

/* ─── Halo avatar ─── */
function HaloAvatar({ who, pct, size = 48, dark = false, metIntensity = 0 }) {
  const h = matchHalo(pct);
  // Darker inner shadow ring scales with met frequency (0→1)
  const trailAlpha = Math.min(0.85, 0.2 + metIntensity * 0.7);
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      {!dark && (
        <div style={{
          position: "absolute", inset: -5, background: h.color,
          border: "3px solid var(--ink)",
          boxShadow: metIntensity > 0
            ? `0 0 0 2px ${h.color}55, inset 0 0 0 4px rgba(0,0,0,${trailAlpha})`
            : `0 0 0 2px ${h.color}55`,
        }} />
      )}
      <div className="avatar" style={{
        position: "absolute", inset: 0, width: size, height: size,
        filter: dark ? "grayscale(1) brightness(0.4)" : "none",
      }}>
        <VoxelFace who={who} />
      </div>
      {metIntensity > 0.15 && !dark && (
        <div style={{ position: "absolute", bottom: -6, right: -6, background: "var(--ink)", color: "var(--surface)", border: "2px solid var(--surface)", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 9, padding: "1px 4px", whiteSpace: "nowrap" }}>
          MET {Math.round(metIntensity * 5)}×
        </div>
      )}
    </div>
  );
}

/* ─── Proximity popup ─── */
function ProximityPopup({ v, onDismiss, onSayHi }) {
  const h = matchHalo(v.match);
  const rel = window.orbitStore.get().relations[v.id] || { met: 0, hi: 0 };
  return (
    <div style={{
      position: "absolute", top: 130, left: 12, right: 12, zIndex: 25,
      animation: "bob 1.2s ease-in-out infinite",
    }}>
      <div className="block block-shadow-lg" style={{ padding: 12, background: h.color, border: "4px solid var(--ink)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <HaloAvatar who={v.who} pct={v.match} size={56} metIntensity={Math.min(1, rel.met / 5)} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="t-label" style={{ marginBottom: 2 }}>★ HIGH MATCH NEARBY</div>
            <div className="t-h3" style={{ fontSize: 16 }}>{v.name} is {v.distance}m away!</div>
            <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.85, marginTop: 2 }}>
              {rel.met > 0 ? `You've met ${rel.met}× before · ${rel.hi} hi's` : "First encounter — worth a wave?"}
            </div>
          </div>
          <button onClick={onDismiss} className="icon-btn" style={{ width: 28, height: 28, border: "2px solid var(--ink)", background: "var(--surface)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
          </button>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
          <button onClick={onDismiss} className="chip" style={{ flex: 1, cursor: "pointer", background: "var(--surface)", justifyContent: "center" }}>Not now</button>
          <button onClick={onSayHi} className="chip fill" style={{ flex: 1.4, cursor: "pointer", background: "var(--ink)", color: "var(--surface)", justifyContent: "center" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>waving_hand</span>
            Wave hello · 打招呼
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Villager on the map with match halo ─── */
function MapVillager({ v, dark, highlighted, onClick, metIntensity = 0 }) {
  const size = v.featured ? 64 : 44;
  const h = matchHalo(v.match);
  const trailAlpha = Math.min(0.85, 0.2 + metIntensity * 0.7);
  return (
    <div onClick={onClick} style={{ position: "absolute", top: v.top, left: v.left, cursor: dark ? "default" : "pointer", zIndex: v.featured ? 6 : 3 }} className={v.featured ? "bob" : ""}>
      <div style={{ position: "relative", width: size, height: size }}>
        {v.featured && !dark && h.glow && <div className="pulse-ring" />}
        {/* Halo */}
        {!dark && (
          <div className={h.glow ? "halo-glow" : ""} style={{
            position: "absolute", inset: -5,
            background: h.color,
            border: "3px solid var(--ink)",
            boxShadow: [
              h.glow ? `0 0 ${v.featured ? 22 : 14}px ${h.glowColor}` : null,
              h.glow ? `0 0 ${v.featured ? 38 : 24}px ${h.glowColor}88` : null,
              metIntensity > 0 ? `inset 0 0 0 ${Math.round(3 + metIntensity * 3)}px rgba(0,0,0,${trailAlpha})` : null,
              highlighted ? `0 0 0 3px ${h.color}66` : null,
              "2px 2px 0 var(--shadow)",
            ].filter(Boolean).join(", "),
          }} />
        )}
        <div className="avatar" style={{
          position: "absolute", inset: 0, width: size, height: size,
          filter: dark ? "grayscale(1) brightness(0.3) blur(1px)" : "none",
          border: dark ? "3px solid var(--ink)" : "3px solid var(--ink)",
        }}>
          {dark ? (
            <div style={{ width: "100%", height: "100%", background: "var(--ink)" }} />
          ) : (
            <VoxelFace who={v.who} />
          )}
        </div>
        {/* Match % label → signature tags (tap to expand) */}
        {!dark && !v.featured && (
          <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap", pointerEvents: "none" }}>
            <div className="chip" style={{ fontSize: 8, padding: "1px 5px", background: h.color, borderColor: "var(--ink)", color: "var(--ink)" }}>{(v.tags && v.tags[0]) || "villager"}</div>
          </div>
        )}
        {!dark && v.featured && (
          <div style={{ position: "absolute", top: -16, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap", pointerEvents: "none" }}>
            <div className="chip" style={{ fontSize: 9, padding: "2px 6px", background: h.color, borderColor: "var(--ink)", color: "var(--ink)" }}>{(v.tags && v.tags[0]) || "villager"}</div>
          </div>
        )}
        {/* Met-count trail pip */}
        {metIntensity > 0.15 && !dark && (
          <div style={{ position: "absolute", bottom: -8, right: -8, background: "var(--ink)", color: "var(--surface)", border: "2px solid var(--surface)", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 8, padding: "1px 4px", whiteSpace: "nowrap" }}>
            {Math.round(metIntensity * 5)}×
          </div>
        )}
        {v.taskSlot && !dark && (
          <div style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap" }}>
            <div className="chip" style={{ fontSize: 8, padding: "2px 5px", background: "var(--accent)", borderColor: "var(--ink)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 10 }}>flag</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Villager detail sheet ─── */
function VillagerSheet({ v, onClose, onMessage }) {
  const h = matchHalo(v.match);
  const s = window.useOrbitStore();
  const rel = s.relations[v.id] || { met: 0, hi: 0, lastMetAt: null };
  const encounterIntensity = Math.min(1, rel.met / 5);
  const [expanded, setExpanded] = React.useState(false);
  return (
    <SheetOverlay onClose={onClose}>
      <div className="block" style={{ padding: 14, background: "var(--surface)", border: "4px solid var(--ink)", maxHeight: "88%", overflowY: "auto" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
          <HaloAvatar who={v.who} pct={v.match} size={64} metIntensity={encounterIntensity} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="t-label" style={{ opacity: 0.6, marginBottom: 2 }}>LVL 5 · EXPLORER</div>
            <div className="t-h2" style={{ fontSize: 22 }}>{v.name}</div>
            <div className="t-body-sm" style={{ opacity: 0.7, fontSize: 12 }}>At {v.at} · {v.distance}m away</div>
          </div>
          <button onClick={onClose} className="icon-btn" style={{ width: 32, height: 32, border: "3px solid var(--ink)", background: "var(--surface-2)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
          </button>
        </div>

        {/* Relationship strip */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 10 }}>
          <div className="block-flat" style={{ padding: "8px 10px", background: "var(--surface-2)", textAlign: "center" }}>
            <div className="t-display" style={{ fontSize: 22, lineHeight: 1 }}>{rel.hi}</div>
            <div className="t-label" style={{ fontSize: 8, opacity: 0.7, marginTop: 3 }}>HI'S · 打招呼</div>
          </div>
          <div className="block-flat" style={{ padding: "8px 10px", background: `rgba(251,192,45,${0.25 + encounterIntensity * 0.6})`, textAlign: "center" }}>
            <div className="t-display" style={{ fontSize: 22, lineHeight: 1 }}>{rel.met}×</div>
            <div className="t-label" style={{ fontSize: 8, opacity: 0.8, marginTop: 3 }}>MET · 相遇</div>
          </div>
          <div className="block-flat" style={{ padding: "8px 10px", background: "var(--surface-2)", textAlign: "center" }}>
            <div className="t-h3" style={{ fontSize: 12, lineHeight: 1.15 }}>{rel.lastMetAt || "—"}</div>
            <div className="t-label" style={{ fontSize: 8, opacity: 0.7, marginTop: 3 }}>LAST · 上次</div>
          </div>
        </div>

        {/* Signature tags — three distinguishing marks */}
        <div className="block-flat" style={{ padding: 12, marginBottom: 10, background: h.color, border: "4px solid var(--ink)" }}>
          <div className="t-label" style={{ marginBottom: 6 }}>SIGNATURE · 标签</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {(v.tags || []).map(t => (
              <div key={t} className="chip" style={{ fontSize: 12, padding: "6px 10px", background: "var(--surface)", justifyContent: "flex-start", display: "inline-flex", width: "fit-content" }}>{t}</div>
            ))}
          </div>
          {v.bio && <div className="t-body-sm" style={{ fontSize: 11, marginTop: 8, opacity: 0.8, lineHeight: 1.4 }}>{v.bio}</div>}
        </div>

        {/* Breakdown bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
          <MatchBar label="Interests" pct={Math.min(100, v.match + 2)} />
          <MatchBar label="Places" pct={Math.max(20, v.match - 8)} />
          <MatchBar label="Rhythm" pct={Math.max(30, v.match - 4)} />
          <MatchBar label="Taste" pct={Math.min(100, v.match + 5)} />
        </div>

        {v.taskSlot && (
          <div className="block-flat" style={{ padding: 10, marginBottom: 10, background: "var(--accent)" }}>
            <div className="t-label" style={{ marginBottom: 2 }}>HOSTING A QUEST · 正在发布</div>
            <div className="t-h3" style={{ fontSize: 14 }}>{v.taskSlot}</div>
          </div>
        )}

        {/* Expanded "Tell me more" content — stays in sheet, shows richer villager info */}
        {expanded && <VillagerDeepInfo v={v} />}

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onClose} className="btn" style={{ flex: 0.9 }}>Close</button>
          <button onClick={() => setExpanded(x => !x)} className="btn" style={{ flex: 1.1, background: expanded ? "var(--surface-3)" : "var(--surface)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{expanded ? "expand_less" : "expand_more"}</span>
            {expanded ? "Less · 收起" : "Tell me more · 了解更多"}
          </button>
          <button onClick={() => { window.orbitStore.addHi(v.id); onMessage(); }} className="btn primary" style={{ flex: 1.3 }}>
            Say hi · 打招呼
          </button>
        </div>
      </div>
    </SheetOverlay>
  );
}

/* ─── Villager deep info — appears inside VillagerSheet on "Tell me more" ─── */
function VillagerDeepInfo({ v }) {
  // Curated deep content keyed by villager id (or generic fallback)
  const deep = {
    mira: {
      class: "Editor · 编辑", vibe: "INFP", age: 26,
      quote: "Cortado at Metal Hands is a genuinely religious experience. The barista remembered my name after two visits.",
      quoteSrc: "Rednote · 3 weeks ago · 42 likes",
      interests: ["☕ Specialty coffee", "📖 Ted Chiang", "🎸 Mogwai", "✍️ Writing", "🏃 Trail running", "🍜 Noodle hunter", "📷 Film photo"],
      shared: [
        { icon: "local_cafe", name: "Metal Hands Coffee", detail: "You: 5★ · Her: 5★" },
        { icon: "menu_book", name: "The Bookworm", detail: "Both reviewed May 12" },
        { icon: "restaurant", name: "Zhang's Noodles", detail: "3-star crave list" },
        { icon: "park", name: "Chaoyang Park", detail: "Both ran the loop last week" },
      ],
      routines: ["Morning pages before coffee", "Reads at Bookworm Sun afternoons", "Runs Chaoyang Tue/Thu 7am"],
    },
    zoe: {
      class: "Designer · 设计师", vibe: "ENFP", age: 29,
      quote: "Rooftop yoga at 7am is underrated. Zero phones, max sunrise.",
      quoteSrc: "Douyin · yesterday · 128 likes",
      interests: ["🧘 Yoga", "🍵 Matcha", "🎨 Graphic design", "📚 Essays", "🌅 Sunrise rituals"],
      shared: [
        { icon: "spa", name: "Yogi studio Gulou", detail: "Both regulars" },
        { icon: "storefront", name: "Matcha + Matcha", detail: "Both 4★" },
      ],
      routines: ["Rooftop yoga daily 7am", "Matcha after class"],
    },
    kenji: {
      class: "Dev · 开发者", vibe: "INTJ", age: 31,
      quote: "Ramen cures 72% of code reviews. Statistically significant.",
      quoteSrc: "Personal blog · Apr 12",
      interests: ["🍜 Ramen obsessive", "⌨️ Mech keyboards", "🎮 Soulslike", "🎷 Jazz"],
      shared: [
        { icon: "restaurant", name: "Menya Musashi", detail: "Both 4★ · same order" },
        { icon: "storefront", name: "Rednote HQ", detail: "You met Apr 12" },
      ],
      routines: ["Ramen crawl Friday nights", "Jazz at Blue Note Sundays"],
    },
    nadia: {
      class: "Writer · 作家", vibe: "ISFJ", age: 28,
      quote: "Third places are dying and someone should write a thousand love letters about them.",
      quoteSrc: "Wechat moments · Mar 30",
      interests: ["✍️ Essays", "☕ Coffee geek", "🌿 Houseplants", "🎞 Old films"],
      shared: [
        { icon: "local_cafe", name: "Blue Bottle", detail: "Both camped for 3+ hrs" },
        { icon: "menu_book", name: "The Bookworm", detail: "Mutual regulars" },
      ],
      routines: ["Writes at Blue Bottle Wed mornings"],
    },
  };
  const info = deep[v.id] || deep.mira; // fallback

  return (
    <div style={{ marginBottom: 12, display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Quote card */}
      <div className="block block-shadow" style={{ padding: 12, background: "var(--secondary-fill)" }}>
        <div className="t-label" style={{ marginBottom: 6 }}>FROM THEIR FEED · 来自Ta的记录</div>
        <div style={{ fontSize: 13, lineHeight: 1.5, fontStyle: "italic", textWrap: "pretty" }}>"{info.quote}"</div>
        <div className="t-body-sm" style={{ marginTop: 6, opacity: 0.7, fontSize: 10 }}>— {info.quoteSrc}</div>
      </div>

      {/* Class / Vibe / Age */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
        <MiniStat label="CLASS" value={info.class.split(" · ")[0]} />
        <MiniStat label="VIBE" value={info.vibe} accent />
        <MiniStat label="AGE" value={String(info.age)} />
      </div>

      {/* Interest blocks */}
      <div className="block-flat" style={{ padding: 10, background: "var(--surface-2)" }}>
        <div className="t-label" style={{ marginBottom: 6 }}>INTEREST BLOCKS · 兴趣方块</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {info.interests.map((t, i) => <Chip key={i} variant={i % 3 === 0 ? "fill" : i % 3 === 1 ? "secondary" : undefined}>{t}</Chip>)}
        </div>
      </div>

      {/* Shared waypoints */}
      <div className="block-flat" style={{ padding: 10, background: "var(--surface-2)" }}>
        <div className="t-label" style={{ marginBottom: 6 }}>SHARED WAYPOINTS · 共同去过</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          {info.shared.map((sp, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0" }}>
              <div style={{ width: 24, height: 24, background: "var(--primary-fill)", border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{sp.icon}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="t-h3" style={{ fontSize: 11 }}>{sp.name}</div>
                <div className="t-body-sm" style={{ fontSize: 9, opacity: 0.7 }}>{sp.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Routines */}
      <div className="block-flat" style={{ padding: 10, background: "var(--primary-fill)" }}>
        <div className="t-label" style={{ marginBottom: 6 }}>LIKELY ROUTINES · 常见轨迹</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {info.routines.map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12, opacity: 0.7 }}>schedule</span>
              <span style={{ flex: 1 }}>{r}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, accent }) {
  return (
    <div className="block-flat" style={{ padding: "8px 8px", background: accent ? "var(--accent)" : "var(--surface-2)", textAlign: "center" }}>
      <div className="t-h3" style={{ fontSize: 13, lineHeight: 1 }}>{value}</div>
      <div className="t-label" style={{ fontSize: 8, opacity: 0.7, marginTop: 4 }}>{label}</div>
    </div>
  );
}

function MatchBar({ label, pct }) {
  const h = matchHalo(pct);
  const pips = pct >= 85 ? 5 : pct >= 70 ? 4 : pct >= 55 ? 3 : pct >= 40 ? 2 : 1;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span className="t-label" style={{ fontSize: 9, opacity: 0.7, flex: 1 }}>{label}</span>
      <div style={{ display: "flex", gap: 2 }}>
        {[0,1,2,3,4].map(i => (
          <div key={i} style={{ width: 10, height: 10, background: i < pips ? h.color : "var(--surface-3)", border: "2px solid var(--ink)" }} />
        ))}
      </div>
    </div>
  );
}

/* ─── POI detail sheet ─── */
function POISheet({ poi, onClose, onRoute }) {
  const [openMet, setOpenMet] = React.useState(null);
  // resolve full villager data from the MAP_VILLAGERS list if possible
  const resolveVillager = (m) => {
    const full = MAP_VILLAGERS.find(v => v.id === m.who);
    if (full) return { ...full, lastSeenHere: m.when };
    // fallback stub so tapping still works for folks not on the map
    return {
      id: m.who, who: m.who, name: m.name, match: 72, distance: 0,
      at: poi.label, atIcon: poi.icon,
      tags: ["✨ encountered here", "📍 " + poi.label, "🕑 " + m.when],
      lastSeenHere: m.when,
    };
  };
  return (
    <SheetOverlay onClose={onClose}>
      <div className="block" style={{ padding: 14, background: "var(--surface)", border: "4px solid var(--ink)" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
          <div style={{ width: 56, height: 56, background: poi.bg, border: "3px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "3px 3px 0 var(--shadow)", color: "#fff", flexShrink: 0 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 30 }}>{poi.icon}</span>
          </div>
          <div style={{ flex: 1 }}>
            <div className="t-label" style={{ opacity: 0.6, marginBottom: 2 }}>WAYPOINT · 地标</div>
            <div className="t-h2" style={{ fontSize: 22 }}>{poi.label}</div>
          </div>
          <button onClick={onClose} className="icon-btn" style={{ width: 32, height: 32, border: "3px solid var(--ink)", background: "var(--surface-2)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
          </button>
        </div>

        {/* Visit stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          <div className="block-flat" style={{ padding: "10px 12px", background: "var(--primary-fill)" }}>
            <div className="t-label" style={{ fontSize: 9, opacity: 0.7, marginBottom: 2 }}>YOUR VISITS</div>
            <div className="t-display" style={{ fontSize: 26 }}>{poi.visits}×</div>
          </div>
          <div className="block-flat" style={{ padding: "10px 12px", background: "var(--surface-2)" }}>
            <div className="t-label" style={{ fontSize: 9, opacity: 0.7, marginBottom: 2 }}>LAST SEEN</div>
            <div className="t-h3" style={{ fontSize: 14 }}>{poi.lastVisit}</div>
          </div>
        </div>

        {/* Encounter history here */}
        <div className="block-flat" style={{ padding: 12, marginBottom: 10, background: "var(--secondary-fill)" }}>
          <div className="t-label" style={{ marginBottom: 8 }}>ENCOUNTERED HERE · 在这里相遇</div>
          {poi.metHere.length === 0 ? (
            <div className="t-body-sm" style={{ fontSize: 12, opacity: 0.65 }}>No encounters logged here yet.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {poi.metHere.map((m, i) => (
                <div key={i} onClick={() => setOpenMet(resolveVillager(m))} role="button" tabIndex={0} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "4px 6px", margin: "0 -6px", borderRadius: 2, background: "transparent" }} onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0,0,0,0.06)"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <div className="avatar" style={{ width: 36, height: 36 }}><VoxelFace who={m.who} /></div>
                  <div style={{ flex: 1 }}>
                    <div className="t-h3" style={{ fontSize: 13 }}>{m.name}</div>
                    <div className="t-body-sm" style={{ fontSize: 10, opacity: 0.65 }}>{m.when}</div>
                  </div>
                  <span className="material-symbols-outlined" style={{ fontSize: 18, opacity: 0.5 }}>chevron_right</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onClose} className="btn" style={{ flex: 1 }}>Close</button>
          <button onClick={() => onRoute && onRoute(poi)} className="btn primary" style={{ flex: 1 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>directions</span>
            Route here
          </button>
        </div>
      </div>
      {openMet && <VillagerSheet v={openMet} onClose={() => setOpenMet(null)} onMessage={() => setOpenMet(null)} />}
    </SheetOverlay>
  );
}

/* ─── Sheet overlay primitive ─── */
function SheetOverlay({ onClose, children }) {
  return (
    <div
      style={{
        position: "absolute", inset: 0,
        background: "rgba(0,0,0,0.55)",
        zIndex: 50,
        display: "flex", alignItems: "flex-end",
        padding: 12,
      }}
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ width: "100%" }}>
        {children}
      </div>
    </div>
  );
}

function VoxelPOI({ top, left, right, icon, label, bg, dark, onClick }) {
  return (
    <div onClick={onClick} style={{ position: "absolute", top, left, right, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, zIndex: 2, cursor: onClick && !dark ? "pointer" : "default", filter: dark ? "grayscale(1) brightness(0.45)" : "none", transition: "filter 300ms" }}>
      <div style={{ width: 44, height: 44, background: bg, border: "3px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "3px 3px 0 var(--shadow)", color: "#fff" }}>
        <span className="material-symbols-outlined" style={{ fontSize: 22 }}>{icon}</span>
      </div>
      <div className="t-label" style={{ fontSize: 8, background: "var(--surface)", padding: "2px 5px", border: "2px solid var(--ink)" }}>{label}</div>
    </div>
  );
}

function Villager({ top, left, right, who, dim }) {
  return (
    <div style={{ position: "absolute", top, left, right, width: 40, height: 40, opacity: dim ? 0.55 : 1, zIndex: 3 }}>
      <div className="avatar" style={{ width: 40, height: 40 }}>
        <VoxelFace who={who} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SCREEN 2 — THE NUDGE (hero)
   Expanded notification card. Who, why-you, distance, action.
   ═══════════════════════════════════════════════════════════ */
function ScreenNudge({ onYes, onNo, onProfile }) {
  return (
    <>
      <StatusBar />
      <div className="scroll-y" style={{ padding: "12px 16px 16px" }}>
        {/* Notification-style wrapper */}
        <div className="block block-shadow-lg" style={{ padding: 0, background: "var(--surface)", marginBottom: 16 }}>
          {/* Notif header */}
          <div style={{ background: "var(--ink)", color: "var(--surface)", padding: "8px 12px", display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 18, height: 18, background: "var(--primary-fill)", border: "2px solid var(--surface)" }} />
            <span className="t-label" style={{ color: "var(--surface)" }}>ORBIT · NOW</span>
            <span className="t-label" style={{ color: "var(--surface)", opacity: 0.5, marginLeft: "auto" }}>PUSH</span>
          </div>

          {/* Body */}
          <div style={{ padding: 14 }}>
            <div className="t-label" style={{ marginBottom: 6, opacity: 0.7 }}>A VILLAGER APPEARED · 附近出现了有意思的人</div>
            <div className="t-h1" style={{ fontSize: 30, marginBottom: 4 }}>Mira · 米拉</div>
            <div className="t-body-sm" style={{ opacity: 0.65, marginBottom: 12 }}>~40m · Blue Bottle Sanlitun</div>

            <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
              <div className="avatar bob" style={{ width: 92, height: 92 }}>
                <VoxelFace who="mira" size={92} />
              </div>
              <div style={{ flex: 1 }}>
                <div className="t-label" style={{ marginBottom: 4 }}>WHY YOU · 为你</div>
                <div style={{ fontSize: 14, lineHeight: 1.45, textWrap: "pretty" }}>
                  She reviewed the same 3 Sanlitun coffee shops you did last month — and gave Metal Hands the same 5-star rant about their cortado.
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
              <Chip variant="fill">☕ COFFEE NERD</Chip>
              <Chip variant="secondary">📖 SCI-FI READER</Chip>
              <Chip>🎸 POST-ROCK</Chip>
            </div>

            <LabelDivider>OVERLAP · 交集</LabelDivider>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
              <OverlapStat n="7" label="Shared places" />
              <OverlapStat n="12" label="Tag overlap" />
              <OverlapStat n="★★★★★" label="Vibe fit" accent />
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn ghost" style={{ flex: 0 }} onClick={onNo}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
              <button className="btn" style={{ flex: 1 }} onClick={onProfile}>
                Tell me more
              </button>
              <button className="btn primary" style={{ flex: 1.1 }} onClick={onYes}>
                Say hi · 打招呼
              </button>
            </div>
          </div>
        </div>

        <div className="t-body-sm" style={{ textAlign: "center", opacity: 0.55, padding: "0 16px" }}>
          Both of you have to tap "yes" before anything happens. Nothing is shared otherwise.
        </div>
      </div>
    </>
  );
}

function OverlapStat({ n, label, accent }) {
  return (
    <div className="block-inset" style={{ padding: "8px 6px", textAlign: "center", background: accent ? "var(--primary-fill)" : "var(--surface-3)" }}>
      <div className="t-display" style={{ fontSize: 22 }}>{n}</div>
      <div className="t-label" style={{ fontSize: 9, opacity: 0.7 }}>{label}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SCREEN 3 — PROFILE DEEP-DIVE
   Tapped "tell me more". Interests, overlap, a curated quote.
   ═══════════════════════════════════════════════════════════ */
function ScreenProfile({ onBack, onYes }) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  return (
    <>
      <StatusBar />
      <TopBar
        title="VILLAGER"
        cn="旅人档案"
        left={<button className="icon-btn" onClick={onBack}><span className="material-symbols-outlined">arrow_back</span></button>}
        right={<button className="icon-btn" onClick={() => setMenuOpen(true)}><span className="material-symbols-outlined">more_vert</span></button>}
      />
      {menuOpen && <ProfileMenuSheet onClose={() => setMenuOpen(false)} />}
      <div className="scroll-y" style={{ padding: 16 }}>
        {/* Hero */}
        <div className="block block-shadow" style={{ padding: 14, marginBottom: 12, background: "var(--surface)" }}>
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <div className="avatar" style={{ width: 96, height: 96 }}>
              <VoxelFace who="mira" size={96} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="t-label" style={{ opacity: 0.65, marginBottom: 2 }}>LVL 5 · EXPLORER · 探索者</div>
              <div className="t-h2">Mira</div>
              <div className="t-body-sm" style={{ opacity: 0.75, marginBottom: 8 }}>书虫 · coffee · post-rock</div>
              <div className="xp-bar">
                <div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <StatBlock label="CLASS · 职业" value="Editor" />
          <StatBlock label="VIBE · 氛围" value="INFP" />
          <StatBlock label="DISTANCE" value="40m" accent />
          <StatBlock label="OVERLAP" value="7 spots" />
        </div>

        {/* The quote */}
        <div className="block block-shadow" style={{ padding: 14, marginBottom: 12, background: "var(--secondary-fill)" }}>
          <div className="t-label" style={{ marginBottom: 6 }}>FROM HER REDNOTE · 小红书摘录</div>
          <div style={{ fontSize: 15, lineHeight: 1.5, fontStyle: "italic", textWrap: "pretty" }}>
            "Cortado at Metal Hands is a genuinely religious experience. The barista remembered my name after two visits. This is the coffee shop I've been looking for since I moved to Beijing."
          </div>
          <div className="t-body-sm" style={{ marginTop: 8, opacity: 0.7 }}>— 3 weeks ago · 42 likes</div>
        </div>

        {/* Interests tags */}
        <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)" }}>
          <div className="t-label" style={{ marginBottom: 8 }}>INTEREST BLOCKS · 兴趣方块</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <Chip variant="fill">☕ Specialty coffee</Chip>
            <Chip>📖 Ted Chiang</Chip>
            <Chip>🎸 Mogwai</Chip>
            <Chip variant="secondary">✍️ Writing</Chip>
            <Chip>🏃 Trail running</Chip>
            <Chip variant="fill">🍜 Noodle hunter</Chip>
            <Chip>📷 Film photography</Chip>
          </div>
        </div>

        {/* Shared spots */}
        <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)" }}>
          <div className="t-label" style={{ marginBottom: 8 }}>SHARED WAYPOINTS · 共同去过</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <SharedSpot icon="local_cafe" name="Metal Hands Coffee" detail="You: 5★ · Her: 5★" />
            <SharedSpot icon="menu_book" name="The Bookworm" detail="Both reviewed May 12" />
            <SharedSpot icon="restaurant" name="Zhang's Noodles" detail="3-star crave list" />
          </div>
        </div>

        <button className="btn primary full" onClick={onYes}>
          Say hi · 打招呼
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
        </button>
      </div>
    </>
  );
}

function StatBlock({ label, value, accent }) {
  return (
    <div className="block-flat" style={{ padding: "10px 12px", background: accent ? "var(--primary-fill)" : "var(--surface)" }}>
      <div className="t-label" style={{ opacity: 0.65, marginBottom: 4 }}>{label}</div>
      <div className="t-display" style={{ fontSize: 20 }}>{value}</div>
    </div>
  );
}

function SharedSpot({ icon, name, detail }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 32, height: 32, background: "var(--surface)", border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{icon}</span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="t-h3" style={{ fontSize: 14 }}>{name}</div>
        <div className="t-body-sm" style={{ opacity: 0.65, fontSize: 11 }}>{detail}</div>
      </div>
    </div>
  );
}

/* ─── Villager profile overflow menu sheet ─── */
function ProfileMenuSheet({ onClose }) {
  const [toast, setToast] = React.useState(null);
  const act = (msg) => { setToast(msg); setTimeout(() => { setToast(null); onClose(); }, 900); };
  return (
    <SheetOverlay onClose={onClose}>
      <div className="block" style={{ padding: 12, background: "var(--surface)", border: "4px solid var(--ink)" }}>
        <div className="t-label" style={{ marginBottom: 8, opacity: 0.6 }}>OPTIONS · 选项</div>
        {toast && <div className="block-flat" style={{ padding: 10, marginBottom: 8, background: "var(--accent)", textAlign: "center", fontSize: 12 }}>{toast}</div>}
        <ProfileMenuItem icon="share" label="Share villager card · 分享" onClick={() => act("✓ Link copied · 已复制")} />
        <ProfileMenuItem icon="bookmark" label="Save to favorites · 收藏" onClick={() => act("✓ Saved · 已收藏")} />
        <ProfileMenuItem icon="visibility_off" label="Mute for 7 days · 静音" onClick={() => act("Muted for 7 days")} />
        <ProfileMenuItem icon="flag" label="Report · 举报" onClick={() => act("Report sent · 已举报")} danger />
        <button onClick={onClose} className="btn" style={{ width: "100%", marginTop: 6 }}>Close</button>
      </div>
    </SheetOverlay>
  );
}
function ProfileMenuItem({ icon, label, onClick, danger }) {
  return (
    <button onClick={onClick} className="block-flat" style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", marginBottom: 6, background: "var(--surface-2)", textAlign: "left", color: danger ? "#c03737" : "var(--ink)" }}>
      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{icon}</span>
      <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════\n   SCREEN 4 — MATCH CONFIRMED\n   Both said yes. Countdown, opener suggestion, proximity.\n   ═══════════════════════════════════════════════════════════ */
function ScreenMatch({ onMet, distance = 12 }) {
  return (
    <>
      <StatusBar />
      <TopBar title="ENCOUNTER" cn="相遇时刻" left={<div style={{ width: 40 }} />} right={<button className="icon-btn" onClick={() => alert('Report a safety issue or block this villager. 举报或屏蔽。')}><span className="material-symbols-outlined">more_horiz</span></button>} />
      <div className="scroll-y" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="t-label" style={{ textAlign: "center", opacity: 0.65 }}>BOTH TAPPED YES · 双方都说 YES</div>

        {/* Facing avatars */}
        <div className="block block-shadow" style={{ padding: 18, background: "var(--primary-fill)", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <div style={{ textAlign: "center" }}>
              <div className="avatar" style={{ width: 84, height: 84, margin: "0 auto 6px" }}>
                <VoxelFace who="you" size={84} />
              </div>
              <div className="t-label">YOU</div>
            </div>

            {/* Connector */}
            <div style={{ flex: 1, position: "relative", height: 84, display: "flex", alignItems: "center" }}>
              <div style={{ flex: 1, height: 6, background: "var(--ink)", position: "relative" }}>
                {[0, 1, 2, 3, 4].map(i => (
                  <div key={i} style={{ position: "absolute", top: "50%", left: `${i * 22 + 4}%`, transform: "translateY(-50%)", width: 10, height: 10, background: "var(--accent)", border: "2px solid var(--ink)" }} />
                ))}
              </div>
              <div style={{ position: "absolute", top: "-2px", left: "50%", transform: "translateX(-50%)", background: "var(--ink)", color: "var(--surface)", padding: "2px 8px" }}>
                <span className="t-label" style={{ color: "var(--surface)" }}>{distance}m</span>
              </div>
            </div>

            <div style={{ textAlign: "center" }}>
              <div className="avatar bob" style={{ width: 84, height: 84, margin: "0 auto 6px" }}>
                <VoxelFace who="mira" size={84} />
              </div>
              <div className="t-label">MIRA</div>
            </div>
          </div>
        </div>

        {/* Opener suggestion */}
        <div className="block-flat" style={{ padding: 14, background: "var(--surface-2)" }}>
          <div className="t-label" style={{ marginBottom: 8 }}>TRY OPENING WITH · 破冰开场白</div>
          <div style={{ fontSize: 15, lineHeight: 1.5, marginBottom: 10, textWrap: "pretty" }}>
            "I saw you rant about Metal Hands' cortado — I did the same last week. Where are you ranking them now?"
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="chip" style={{ cursor: "pointer" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>refresh</span> NEW OPENER
            </button>
            <button className="chip" style={{ cursor: "pointer" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>content_copy</span> COPY
            </button>
          </div>
        </div>

        {/* Meeting spot */}
        <div className="block-flat" style={{ padding: 14, background: "var(--secondary-fill)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <IconCircle icon="local_cafe" bg="var(--secondary)" size={44} />
            <div style={{ flex: 1 }}>
              <div className="t-label" style={{ opacity: 0.7 }}>SHE'S AT</div>
              <div className="t-h3">Blue Bottle Sanlitun</div>
              <div className="t-body-sm" style={{ opacity: 0.7 }}>Window seat · blue sweater</div>
            </div>
          </div>
        </div>

        {/* Bluetooth handshake indicator */}
        <div className="block-flat" style={{ padding: 12, display: "flex", alignItems: "center", gap: 10, background: "var(--surface-2)" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>bluetooth_searching</span>
          <div style={{ flex: 1 }}>
            <div className="t-label">BLUETOOTH HANDSHAKE</div>
            <div className="t-body-sm" style={{ opacity: 0.7 }}>We'll confirm you actually met. No tracking before that.</div>
          </div>
          <div style={{ width: 10, height: 10, background: "var(--primary)", borderRadius: 50, boxShadow: "0 0 0 3px var(--primary-fill)" }} />
        </div>

        <button className="btn primary full" onClick={onMet}>
          I met Mira · 我们见面了
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>check</span>
        </button>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   SCREEN 5 — ONBOARDING (material pick)
   Forked from the provided "The Crafting" template. Persona = block.
   ═══════════════════════════════════════════════════════════ */
function ScreenOnboard({ onNext }) {
  const [selected, setSelected] = useState("stone");
  const mats = [
    { id: "dirt", name: "Dirt", cn: "泥土", tag: "Grounded", desc: "Dependable, essential for growth", bg: "#7b573b", pattern: "radial" },
    { id: "stone", name: "Stone", cn: "石头", tag: "Resilient", desc: "Foundational, built to last", bg: "#9a9a9a", pattern: "diag" },
    { id: "gold", name: "Gold", cn: "黄金", tag: "Valued", desc: "Rare, malleable, prized", bg: "#fbc02d", pattern: "shine" },
    { id: "obsidian", name: "Obsidian", cn: "黑曜石", tag: "Mysterious", desc: "Tough, intensely private", bg: "#27272a", pattern: "diag" },
    { id: "emerald", name: "Emerald", cn: "绿宝石", tag: "Social", desc: "A master of trade", bg: "#4ade80", pattern: "shine" },
    { id: "quartz", name: "Quartz", cn: "石英", tag: "Elegant", desc: "Pure, meticulously structured", bg: "#f1f5f9", pattern: "diag" },
  ];
  return (
    <>
      <StatusBar />
      <TopBar title="THE CRAFTING" cn="第一步 · 1 OF 5" left={<button className="icon-btn" onClick={() => window.history.back()}><span className="material-symbols-outlined">arrow_back</span></button>} right={<div style={{ width: 40 }} />} />

      <div className="scroll-y" style={{ padding: 16 }}>
        {/* XP Level progress */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span className="t-label">LVL 1</span>
            <span className="t-label" style={{ opacity: 0.55 }}>LVL 2</span>
          </div>
          <div className="xp-bar">
            <div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg" /><div className="xp-seg" /><div className="xp-seg" />
          </div>
        </div>

        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <h1 className="t-h1" style={{ fontSize: 26, marginBottom: 6, textWrap: "balance" }}>Which block defines you?</h1>
          <p className="t-body-sm" style={{ opacity: 0.7 }}>你是什么方块? · Pick the material that feels most like you.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
          {mats.map(m => (
            <MaterialCard key={m.id} mat={m} selected={selected === m.id} onSelect={() => setSelected(m.id)} />
          ))}
        </div>

        <button className="btn primary full" onClick={onNext}>
          Craft character · 打造角色
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
        </button>
      </div>
    </>
  );
}

function MaterialCard({ mat, selected, onSelect }) {
  return (
    <button onClick={onSelect} className={selected ? "block block-shadow" : "block-flat"} style={{
      padding: 10, background: selected ? "var(--primary-fill)" : "var(--surface)", cursor: "pointer", textAlign: "left", transition: "transform 80ms",
      transform: selected ? "translate(0, 0)" : "translate(0, 0)",
      border: "4px solid var(--ink)",
    }}>
      {/* Material sample */}
      <div style={{ width: "100%", aspectRatio: "1", background: mat.bg, border: "3px solid var(--ink)", marginBottom: 8, position: "relative", overflow: "hidden", boxShadow: "inset -4px -4px 0 rgba(0,0,0,0.2), inset 4px 4px 0 rgba(255,255,255,0.2)" }}>
        {mat.pattern === "radial" && (
          <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.3) 2px, transparent 2px), radial-gradient(circle at 70% 70%, rgba(0,0,0,0.3) 2px, transparent 2px)", backgroundSize: "10px 10px" }} />
        )}
        {mat.pattern === "diag" && (
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(45deg, rgba(0,0,0,0.15) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.15) 75%)", backgroundSize: "14px 14px" }} />
        )}
        {mat.pattern === "shine" && (
          <div style={{ position: "absolute", top: 6, right: 6, width: 16, height: 16, background: "rgba(255,255,255,0.7)" }} />
        )}
        {selected && (
          <div style={{ position: "absolute", top: 4, right: 4, width: 22, height: 22, background: "var(--surface)", border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span>
          </div>
        )}
      </div>
      <div className="t-h3" style={{ fontSize: 15, marginBottom: 2 }}>{mat.name}</div>
      <div className="t-label" style={{ fontSize: 9, opacity: 0.6, marginBottom: 4 }}>{mat.cn} · {mat.tag}</div>
      <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.7, lineHeight: 1.35 }}>{mat.desc}</div>
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════
   SCREEN 6 — POST-MEETING FEEDBACK
   ═══════════════════════════════════════════════════════════ */
function ScreenFeedback({ onDone }) {
  const [vibe, setVibe] = useState(null);
  const [dropped, setDropped] = useState([]);
  const drops = [
    { id: "coffee", icon: "☕", label: "Coffee nerd energy" },
    { id: "kind", icon: "🌱", label: "Genuinely kind" },
    { id: "smart", icon: "⚡", label: "Thought-provoking" },
    { id: "funny", icon: "🎭", label: "Actually funny" },
    { id: "music", icon: "🎸", label: "Music taste legit" },
    { id: "again", icon: "🔁", label: "Would see again" },
  ];
  return (
    <>
      <StatusBar />
      <TopBar title="ENCOUNTER LOG" cn="相遇记录" left={<button className="icon-btn" onClick={() => window.history.back()}><span className="material-symbols-outlined">close</span></button>} right={<div style={{ width: 40 }} />} />

      <div className="scroll-y" style={{ padding: 16 }}>
        <div className="block block-shadow" style={{ padding: 14, background: "var(--primary-fill)", marginBottom: 14, textAlign: "center" }}>
          <div className="t-label" style={{ marginBottom: 4 }}>+120 XP · ENCOUNTER CONFIRMED</div>
          <div className="t-h1" style={{ fontSize: 24, textWrap: "balance" }}>You met Mira.</div>
          <div className="t-body-sm" style={{ opacity: 0.75 }}>34 minutes · Blue Bottle Sanlitun</div>
        </div>

        {/* Vibe picker */}
        <div style={{ marginBottom: 16 }}>
          <div className="t-label" style={{ marginBottom: 10 }}>HOW WAS IT? · 感觉怎么样?</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
            {["💀", "😐", "🙂", "😊", "🤩"].map((e, i) => (
              <button key={i} onClick={() => setVibe(i)} className={vibe === i ? "block block-shadow" : "block-flat"} style={{ padding: "10px 0", background: vibe === i ? "var(--primary-fill)" : "var(--surface)", fontSize: 24, cursor: "pointer" }}>
                {e}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
            <span className="t-label" style={{ fontSize: 9, opacity: 0.5 }}>TRAGIC</span>
            <span className="t-label" style={{ fontSize: 9, opacity: 0.5 }}>LIFE-CHANGING</span>
          </div>
        </div>

        {/* XP drops — what they're bringing */}
        <div className="block-flat" style={{ padding: 14, marginBottom: 12, background: "var(--surface-2)" }}>
          <div className="t-label" style={{ marginBottom: 10 }}>XP DROPS · 给她这些标签</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {drops.map(d => {
              const on = dropped.includes(d.id);
              return (
                <button key={d.id} onClick={() => setDropped(p => on ? p.filter(x => x !== d.id) : [...p, d.id])}
                  className="chip" style={{ cursor: "pointer", background: on ? "var(--primary-fill)" : "var(--surface)" }}>
                  <span style={{ marginRight: 3 }}>{d.icon}</span>{d.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Private note */}
        <div className="block-flat" style={{ padding: 14, marginBottom: 14, background: "var(--surface-2)" }}>
          <div className="t-label" style={{ marginBottom: 8 }}>PRIVATE NOTE · 私人笔记</div>
          <div className="block-inset" style={{ padding: 10, background: "var(--surface)", minHeight: 72 }}>
            <div className="t-body-sm" style={{ opacity: 0.45, fontStyle: "italic" }}>Talked about Ted Chiang for an hour. She recommended "Exhalation." Next time: ask about her editing work…</div>
          </div>
          <div className="t-body-sm" style={{ fontSize: 10, opacity: 0.55, marginTop: 6 }}>Only you see this. Mira never does.</div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <button className="btn full" onClick={onDone}>Keep exploring</button>
          <button className="btn primary full" onClick={onDone}>
            Save · 保存
          </button>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   SCREEN 7 — ORBITS (encounter history / trajectory log)
   The "path" you've traveled. Past villagers, filter by outcome.
   ═══════════════════════════════════════════════════════════ */
function ScreenOrbits({ onOpenEntry, onNav }) {
  const [filter, setFilter] = useState("all");
  const entries = [
    { id: 1, who: "mira", name: "Mira", cn: "米拉", when: "Today · 2:14pm", place: "Blue Bottle Sanlitun", vibe: 4, tag: "met", xp: 120, note: "Talked Ted Chiang for an hour" },
    { id: 2, who: "kenji", name: "Kenji", cn: "健二", when: "Tue · 8:02pm", place: "Dada Bar", vibe: 3, tag: "met", xp: 80, note: "Drummer — swapped playlists" },
    { id: 3, who: "zoe", name: "Zoe", cn: "卓依", when: "Mon · 11:30am", place: "Soho Galleria", vibe: null, tag: "passed", xp: 10, note: "Both said yes, didn't connect" },
    { id: 4, who: "mira", name: "Arjun", cn: "阿俊", when: "Sat · 4:45pm", place: "The Bookworm", vibe: 5, tag: "met", xp: 150, note: "Will see again — book club" },
    { id: 5, who: "kenji", name: "Lin", cn: "小林", when: "Fri · 9:20pm", place: "Modernista", vibe: null, tag: "skipped", xp: 0, note: "Wasn't feeling it" },
  ];
  const filtered = filter === "all" ? entries : entries.filter(e => e.tag === filter);
  const tabs = [
    { id: "all", label: "All", cn: "全部" },
    { id: "met", label: "Met", cn: "见过" },
    { id: "passed", label: "Passed", cn: "错过" },
    { id: "skipped", label: "Skipped", cn: "跳过" },
  ];
  return (
    <>
      <StatusBar />
      <TopBar title="ORBITS" cn="轨迹" right={<button className="icon-btn" onClick={() => alert('Filter orbits by time, place, or vibe.')}><span className="material-symbols-outlined">filter_list</span></button>} />
      <div className="scroll-y" style={{ padding: 16 }}>
        {/* Stats strip */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
          <StatBlock label="ENCOUNTERS" value="23" />
          <StatBlock label="THIS WEEK" value="4" accent />
          <StatBlock label="STREAK" value="7🔥" />
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 14, overflowX: "auto" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setFilter(t.id)} className={filter === t.id ? "chip fill" : "chip"} style={{ cursor: "pointer", whiteSpace: "nowrap" }}>
              {t.label} · {t.cn}
            </button>
          ))}
        </div>

        {/* Timeline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((e, i) => (
            <div key={e.id} onClick={onOpenEntry} style={{ cursor: "pointer", position: "relative" }}>
              {/* Connector line */}
              {i < filtered.length - 1 && (
                <div style={{ position: "absolute", left: 24, top: 60, bottom: -10, width: 3, background: "var(--ink)", opacity: 0.25, zIndex: 0 }} />
              )}
              <div className="block block-shadow" style={{
                padding: 10, background: e.tag === "met" ? "var(--surface)" : e.tag === "passed" ? "var(--surface-2)" : "var(--surface-3)",
                display: "flex", gap: 10, alignItems: "center", position: "relative", zIndex: 1,
              }}>
                <div className="avatar" style={{ width: 48, height: 48, flexShrink: 0, opacity: e.tag === "skipped" ? 0.5 : 1 }}>
                  <VoxelFace who={e.who} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                    <div className="t-h3" style={{ fontSize: 15 }}>{e.name}</div>
                    <div className="t-label" style={{ fontSize: 9, opacity: 0.55 }}>· {e.cn}</div>
                    {e.vibe && <div style={{ marginLeft: "auto", fontSize: 12 }}>{"★".repeat(e.vibe)}</div>}
                  </div>
                  <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.7, marginBottom: 3 }}>{e.when} · {e.place}</div>
                  <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.85, textWrap: "pretty" }}>{e.note}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                  <div className={`chip ${e.tag === "met" ? "fill" : e.tag === "passed" ? "secondary" : ""}`} style={{ fontSize: 8, padding: "3px 5px" }}>
                    {e.tag.toUpperCase()}
                  </div>
                  {e.xp > 0 && <div className="t-label" style={{ fontSize: 10, opacity: 0.65 }}>+{e.xp}XP</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <BottomNav active="orbits" onNav={onNav} />
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   SCREEN 8 — YOU (character inventory + MBTI breakdown + linked realms)
   ═══════════════════════════════════════════════════════════ */
function ScreenYou({ onNav }) {
  const [linked, setLinked] = useState({ rednote: true, dianping: true, netease: true, wechat: false });
  const traits = [
    { key: "I", label: "Introvert", cn: "内向", pct: 72, opp: "Extrovert", color: "var(--primary)" },
    { key: "N", label: "Intuition", cn: "直觉", pct: 84, opp: "Sensing", color: "var(--accent)" },
    { key: "F", label: "Feeling", cn: "情感", pct: 61, opp: "Thinking", color: "var(--secondary)" },
    { key: "P", label: "Perceiving", cn: "感知", pct: 58, opp: "Judging", color: "var(--primary-mid)" },
  ];
  const realms = [
    { id: "rednote", name: "Rednote", cn: "小红书", handle: "@block_walker", icon: "book_5", bg: "#ff2442" },
    { id: "dianping", name: "Dianping", cn: "大众点评", handle: "42 reviews", icon: "star_rate", bg: "#ff6e00" },
    { id: "netease", name: "NetEase Music", cn: "网易云", handle: "Post-rock · Jazz", icon: "music_note", bg: "#c20c0c" },
    { id: "wechat", name: "WeChat", cn: "微信", handle: "Not connected", icon: "forum", bg: "#07c160" },
  ];
  return (
    <>
      <StatusBar />
      <TopBar
        title="YOU" cn="角色档案"
        left={<button className="icon-btn" onClick={() => alert('Jump to: Interest Blocks · Orbit Map · Linked accts · Settings')}><span className="material-symbols-outlined">menu</span></button>}
        right={<button className="icon-btn" onClick={() => {}}><span className="material-symbols-outlined">settings</span></button>}
      />
      <div className="scroll-y" style={{ padding: 16 }}>
        {/* Avatar block */}
        <div className="block block-shadow" style={{ padding: 14, marginBottom: 12, background: "var(--surface)" }}>
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <div className="avatar" style={{ width: 96, height: 96 }}>
              <VoxelFace who="you" size={96} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="t-label" style={{ opacity: 0.65, marginBottom: 2 }}>LVL 7 · BUILDER</div>
              <div className="t-h2" style={{ marginBottom: 2 }}>You_99</div>
              <div className="t-body-sm" style={{ opacity: 0.7, marginBottom: 8 }}>Discovering the depths of intuition · 探索直觉的深度</div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span className="t-label" style={{ fontSize: 9 }}>XP 1,240 / 2,000</span>
                <span className="t-label" style={{ fontSize: 9, opacity: 0.55 }}>LVL 8</span>
              </div>
              <div className="xp-bar">
                <div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats quadrant */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <StatBlock label="MBTI" value="INFP" accent />
          <StatBlock label="CLASS" value="Builder" />
          <StatBlock label="MET" value="23" />
          <StatBlock label="STREAK" value="7d 🔥" />
        </div>

        {/* MBTI breakdown */}
        <div className="block-flat" style={{ padding: 14, marginBottom: 12, background: "var(--surface-2)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>psychology</span>
            <div className="t-label">PERSONALITY BLOCKS · 人格方块</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {traits.map(t => (
              <div key={t.key}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span className="t-label" style={{ fontSize: 10 }}>{t.label} · {t.cn} ({t.pct}%)</span>
                  <span className="t-label" style={{ fontSize: 10, opacity: 0.5 }}>{t.opp}</span>
                </div>
                <div style={{ height: 14, background: "var(--surface-3)", border: "2px solid var(--ink)", padding: 1, display: "flex" }}>
                  <div style={{ width: `${t.pct}%`, background: t.color, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.15)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interest Blocks */}
        <div className="block-flat" style={{ padding: 14, marginBottom: 12, background: "var(--surface-2)" }}>
          <div className="t-label" style={{ marginBottom: 8 }}>YOUR INTEREST BLOCKS · 兴趣方块</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <Chip variant="fill">☕ Third-wave coffee</Chip>
            <Chip variant="secondary">📚 Sci-fi</Chip>
            <Chip>🎸 Post-rock</Chip>
            <Chip variant="fill">🏃 Trail running</Chip>
            <Chip>🍜 Noodles</Chip>
            <Chip>✍️ Writing</Chip>
            <Chip variant="secondary">🎮 Indie games</Chip>
            <Chip>+ ADD</Chip>
          </div>
        </div>

        {/* Synced Realms */}
        <div className="block-flat" style={{ padding: 14, marginBottom: 14, background: "var(--surface-2)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>link</span>
            <div className="t-label">SYNCED REALMS · 同步领域</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {realms.map(r => (
              <div key={r.id} className="block-inset" style={{ padding: 10, background: "var(--surface)", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, background: r.bg, border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{r.icon}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="t-h3" style={{ fontSize: 13 }}>{r.name} · <span style={{ opacity: 0.55, fontSize: 11 }}>{r.cn}</span></div>
                  <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.65 }}>{r.handle}</div>
                </div>
                <button
                  onClick={() => setLinked(p => ({ ...p, [r.id]: !p[r.id] }))}
                  className="chip"
                  style={{ cursor: "pointer", background: linked[r.id] ? "var(--primary-fill)" : "var(--surface)", fontSize: 9 }}
                >
                  {linked[r.id] ? "ON" : "CONNECT"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy toggle */}
        <div className="block-flat" style={{ padding: 12, marginBottom: 14, background: "var(--surface-2)", display: "flex", alignItems: "center", gap: 10 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>visibility</span>
          <div style={{ flex: 1 }}>
            <div className="t-label">DISCOVERABLE · 可被发现</div>
            <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.65 }}>Others can be nudged about you</div>
          </div>
          <div style={{ width: 40, height: 22, background: "var(--primary)", border: "2px solid var(--ink)", padding: 1, display: "flex", justifyContent: "flex-end" }}>
            <div style={{ width: 16, height: "100%", background: "var(--surface)", border: "1px solid var(--ink)" }} />
          </div>
        </div>

        <button className="btn full">
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>logout</span>
          Edit Character · 编辑角色
        </button>
      </div>
      <BottomNav active="profile" onNav={onNav} />
    </>
  );
}

Object.assign(window, { ScreenHome, ScreenNudge, ScreenProfile, ScreenMatch, ScreenOnboard, ScreenFeedback, ScreenOrbits, ScreenYou });
