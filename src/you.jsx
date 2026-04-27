/* global React, StatusBar, TopBar, BottomNav, VoxelFace, Chip, IconCircle, LabelDivider */

const { useState: useYouState } = React;

/* ═══════════════════════════════════════════════════════════
   YOU — profile hub (folds Profile / Match / Onboard / Feedback)
   ═══════════════════════════════════════════════════════════ */
function ScreenYou({ onNav, onEditMaterial, onViewMatch, onViewFeedback, onOpenEncounter }) {
  const [tab, setTab] = useYouState("profile");
  const [sheet, setSheet] = useYouState(null); // "qr" | "settings" | null
  const s = window.useOrbitStore();
  const material = window.ORBIT_MATERIALS.find(m => m.id === s.material) || window.ORBIT_MATERIALS[1];
  const p = s.profile;

  return (
    <>
      <StatusBar />

      <div className="scroll-y">
        {/* Inline header — absorbs title + settings + QR */}
        <div style={{ padding: "8px 14px 10px", display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div className="t-label" style={{ opacity: 0.55, marginBottom: 2 }}>你</div>
            <div className="t-h1" style={{ fontSize: 28 }}>You</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => setSheet("qr")} className="icon-btn" style={{ width: 36, height: 36, border: "3px solid var(--ink)", background: "var(--surface)" }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>qr_code_2</span></button>
            <button onClick={() => setSheet("settings")} className="icon-btn" style={{ width: 36, height: 36, border: "3px solid var(--ink)", background: "var(--surface)" }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>settings</span></button>
          </div>
        </div>

        {/* Hero card */}
        <div style={{ padding: "0 14px 8px" }}>
          <div className="block block-shadow" style={{ padding: 14, background: "var(--surface)" }}>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ position: "relative" }}>
                <div className="avatar" style={{ width: 88, height: 88 }}>
                  <VoxelFace who="you" size={88} />
                </div>
                <div style={{ position: "absolute", bottom: -6, right: -6, width: 28, height: 28, background: material.bg, border: "3px solid var(--ink)", boxShadow: "2px 2px 0 var(--shadow)" }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="t-label" style={{ opacity: 0.65, marginBottom: 2 }}>LVL 7 · {material.tag.toUpperCase()}</div>
                <div className="t-h2">{p.name} · {p.cn}</div>
                <div className="t-body-sm" style={{ opacity: 0.75, marginBottom: 8, fontSize: 12 }}>{p.age} · {p.job} · {material.name} block</div>
                <div className="xp-bar">
                  <div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg filled" /><div className="xp-seg" />
                </div>
                <div className="t-label" style={{ fontSize: 9, opacity: 0.55, marginTop: 4 }}>820 / 1000 XP TO LVL 8</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab strip */}
        <div style={{ padding: "4px 14px 10px", display: "flex", gap: 5, overflowX: "auto" }}>
          {[
            { id: "profile", label: "Profile", cn: "档案" },
            { id: "encounters", label: "Encounters", cn: "相遇" },
            { id: "crafting", label: "Crafting", cn: "打造" },
            { id: "stats", label: "Stats", cn: "数据" },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className="chip"
              style={{ cursor: "pointer", whiteSpace: "nowrap",
                background: tab === t.id ? "var(--ink)" : "var(--surface)",
                color: tab === t.id ? "var(--surface)" : "var(--ink)" }}>
              {t.label} · {t.cn}
            </button>
          ))}
        </div>

        <div style={{ padding: "0 14px 14px" }}>
          {tab === "profile" && <YouProfileTab material={material} onEditMaterial={() => setTab("crafting")} />}
          {tab === "encounters" && <YouEncountersTab onViewMatch={onViewMatch} onViewFeedback={onViewFeedback} onOpenEncounter={onOpenEncounter} />}
          {tab === "crafting" && <YouCraftingTab />}
          {tab === "stats" && <YouStatsTab />}
        </div>
      </div>

      <BottomNav active="you" onNav={onNav} msgBadge={0} discoverBadge={0} />

      {sheet === "qr" && <QRSheet material={material} onClose={() => setSheet(null)} />}
      {sheet === "settings" && <SettingsSheet onClose={() => setSheet(null)} onOpenCraft={() => { setSheet(null); setTab("crafting"); }} />}
    </>
  );
}

/* ─── Profile tab (was ScreenProfile) ─── */
function YouProfileTab({ material, onEditMaterial }) {
  const s = window.useOrbitStore();
  const p = s.profile;
  const [editing, setEditing] = useYouState(null); // "name" | "age" | "job" | "bio" | null
  const [draft, setDraft] = useYouState("");

  const openEdit = (field) => {
    setDraft(p[field] != null ? String(p[field]) : "");
    setEditing(field);
  };
  const saveEdit = () => {
    if (!editing) return;
    const v = editing === "age" ? parseInt(draft) || p.age : draft;
    window.orbitStore.updateProfile({ [editing]: v });
    setEditing(null);
  };

  return (
    <>
      {/* Stats grid — editable */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
        <EditableStat label="NAME · 昵称" value={p.name} onClick={() => openEdit("name")} />
        <EditableStat label="AGE · 年龄" value={p.age} onClick={() => openEdit("age")} />
        <EditableStat label="JOB · 职业" value={p.job} onClick={() => openEdit("job")} accent />
        <StatBlock label="ENCOUNTERS" value="23" />
      </div>

      {/* Material / class */}
      <div onClick={onEditMaterial} className="block block-shadow" style={{ padding: 12, marginBottom: 12, background: "var(--secondary-fill)", cursor: "pointer" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <MaterialBlock mat={material} size={56} />
          <div style={{ flex: 1 }}>
            <div className="t-label" style={{ marginBottom: 2 }}>YOUR MATERIAL · 方块</div>
            <div className="t-h3">{material.name} · {material.cn}</div>
            <div className="t-body-sm" style={{ opacity: 0.7, fontSize: 11 }}>{material.desc}</div>
          </div>
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>chevron_right</span>
        </div>
      </div>

      {/* Public bio quote — editable */}
      <div onClick={() => openEdit("bio")} className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)", cursor: "pointer", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div className="t-label">YOUR INTRO · 自我介绍</div>
          <span className="material-symbols-outlined" style={{ fontSize: 14, opacity: 0.5 }}>edit</span>
        </div>
        <div style={{ fontSize: 13, lineHeight: 1.5, fontStyle: "italic", opacity: p.bio ? 1 : 0.5 }}>
          "{p.bio || "Tap to write an intro…"}"
        </div>
      </div>

      {/* Linked accounts */}
      <LinkedAccountsBlock linked={p.linked} />
      

      {/* Interests — editable */}
      <EditableInterests />

      {/* Waypoints — editable */}
      <EditableWaypoints />

      {/* Edit modal */}
      {editing && (
        <div onClick={() => setEditing(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} className="block block-shadow-lg" style={{ padding: 16, background: "var(--surface)", border: "4px solid var(--ink)", width: "100%", maxWidth: 320 }}>
            <div className="t-label" style={{ marginBottom: 8, opacity: 0.6 }}>EDIT · {editing.toUpperCase()}</div>
            {editing === "bio" ? (
              <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} rows={4}
                style={{ width: "100%", padding: 10, background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 13, resize: "none", outline: "none", boxSizing: "border-box", marginBottom: 10 }} />
            ) : (
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)}
                type={editing === "age" ? "number" : "text"}
                style={{ width: "100%", padding: 10, background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 10 }} />
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setEditing(null)} className="btn" style={{ flex: 1 }}>Cancel · 取消</button>
              <button onClick={saveEdit} className="btn primary" style={{ flex: 1 }}>Save · 保存</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function EditableStat({ label, value, onClick, accent }) {
  return (
    <div onClick={onClick} style={{ position: "relative", cursor: "pointer" }}>
      <StatBlock label={label} value={value} accent={accent} />
      <span className="material-symbols-outlined" style={{ position: "absolute", top: 6, right: 6, fontSize: 12, opacity: 0.4 }}>edit</span>
    </div>
  );
}

function LinkedAccountsBlock({ linked }) {
  const platforms = [
    { id: "wechat", name: "WeChat", cn: "微信", icon: "chat", color: "#07C160" },
    { id: "rednote", name: "RedNote", cn: "小红书", icon: "favorite", color: "#FE2C55" },
    { id: "douyin", name: "Douyin", cn: "抖音", icon: "music_note", color: "#000" },
  ];
  const [editing, setEditing] = useYouState(null);
  const [draft, setDraft] = useYouState("");
  const openEdit = (id) => { setDraft(linked[id] || ""); setEditing(id); };
  const save = () => {
    window.orbitStore.updateLinked(editing, draft);
    setEditing(null);
  };
  return (
    <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div className="t-label">LINKED · 绑定账号</div>
        <div className="t-label" style={{ fontSize: 9, opacity: 0.55 }}>OPT-IN · 选填</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {platforms.map(p => {
          const handle = linked[p.id];
          const linkedUp = !!handle;
          return (
            <button key={p.id} onClick={() => openEdit(p.id)} className="block-flat" style={{ padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", background: linkedUp ? "var(--primary-fill)" : "var(--surface)", border: "3px solid var(--ink)", textAlign: "left" }}>
              <div style={{ width: 28, height: 28, background: p.color, border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: "#fff" }}>{p.icon}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="t-h3" style={{ fontSize: 13 }}>{p.name} · <span style={{ opacity: 0.6, fontSize: 11 }}>{p.cn}</span></div>
                <div className="t-body-sm" style={{ fontSize: 10, opacity: linkedUp ? 0.8 : 0.5 }}>
                  {linkedUp ? `@${handle}` : "Not linked · 未绑定"}
                </div>
              </div>
              {linkedUp && <span className="chip" style={{ fontSize: 8, padding: "2px 5px", background: "var(--primary)", color: "#fff", borderColor: "var(--ink)" }}>LINKED</span>}
              <span className="material-symbols-outlined" style={{ fontSize: 14, opacity: 0.5 }}>chevron_right</span>
            </button>
          );
        })}
      </div>

      {editing && (
        <div onClick={() => setEditing(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} className="block block-shadow-lg" style={{ padding: 16, background: "var(--surface)", border: "4px solid var(--ink)", width: "100%", maxWidth: 320 }}>
            <div className="t-label" style={{ marginBottom: 6, opacity: 0.6 }}>LINK {platforms.find(x => x.id === editing).name.toUpperCase()}</div>
            <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.65, marginBottom: 10 }}>Your handle is shown to villagers after you chat, not before.</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: 16, opacity: 0.5 }}>@</span>
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value.replace(/^@/, ""))}
                placeholder="handle"
                style={{ flex: 1, padding: 10, background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {linked[editing] && <button onClick={() => { window.orbitStore.updateLinked(editing, ""); setEditing(null); }} className="btn" style={{ background: "var(--danger)", color: "#fff" }}>Unlink</button>}
              <button onClick={() => setEditing(null)} className="btn" style={{ flex: 1 }}>Cancel</button>
              <button onClick={save} className="btn primary" style={{ flex: 1 }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* end of YouProfileTab */

/* ─── Editable Interests block — tappable chips w/ add, edit, remove ─── */
function EditableInterests() {
  const s = window.useOrbitStore();
  const [editing, setEditing] = useYouState(null); // id or "new"
  const [draft, setDraft] = useYouState("");

  const openNew = () => { setDraft(""); setEditing("new"); };
  const openEdit = (chip) => { setDraft(chip.text); setEditing(chip.id); };
  const save = () => {
    const text = draft.trim();
    if (!text) { setEditing(null); return; }
    if (editing === "new") window.orbitStore.addInterest(text);
    else window.orbitStore.updateInterest(editing, text);
    setEditing(null);
  };
  const remove = () => {
    if (editing && editing !== "new") window.orbitStore.removeInterest(editing);
    setEditing(null);
  };

  return (
    <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div className="t-label">INTEREST BLOCKS · 兴趣方块</div>
        <button onClick={openNew} className="icon-btn" style={{ width: 24, height: 24, border: "2px solid var(--ink)", background: "var(--surface)" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add</span>
        </button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {s.interests.map(chip => (
          <button key={chip.id} onClick={() => openEdit(chip)} className="chip" style={{
            cursor: "pointer",
            background: chip.variant === "fill" ? "var(--primary)" : chip.variant === "secondary" ? "var(--secondary-fill)" : "var(--surface)",
            color: chip.variant === "fill" ? "#fff" : "var(--ink)",
          }}>{chip.text}</button>
        ))}
        {s.interests.length === 0 && (
          <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.55, padding: 4 }}>No interests yet · tap + to add</div>
        )}
      </div>

      {editing && (
        <div onClick={() => setEditing(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} className="block block-shadow-lg" style={{ padding: 16, background: "var(--surface)", border: "4px solid var(--ink)", width: "100%", maxWidth: 320 }}>
            <div className="t-label" style={{ marginBottom: 6, opacity: 0.6 }}>{editing === "new" ? "NEW INTEREST" : "EDIT INTEREST"}</div>
            <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.65, marginBottom: 10 }}>Use an emoji + short phrase · e.g. "☕ Specialty coffee"</div>
            <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)}
              placeholder="☕ Specialty coffee"
              style={{ width: "100%", padding: 10, background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 10 }} />
            <div style={{ display: "flex", gap: 8 }}>
              {editing !== "new" && <button onClick={remove} className="btn" style={{ background: "var(--danger)", color: "#fff" }}>Remove</button>}
              <button onClick={() => setEditing(null)} className="btn" style={{ flex: 1 }}>Cancel</button>
              <button onClick={save} className="btn primary" style={{ flex: 1 }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Editable Waypoints block — favorite places, tap to edit ─── */
function EditableWaypoints() {
  const s = window.useOrbitStore();
  const [editing, setEditing] = useYouState(null);
  const [draft, setDraft] = useYouState({ icon: "local_cafe", name: "", detail: "" });

  const iconOptions = ["local_cafe", "menu_book", "restaurant", "park", "storefront", "music_note", "fitness_center", "palette"];

  const openNew = () => { setDraft({ icon: "local_cafe", name: "", detail: "" }); setEditing("new"); };
  const openEdit = (wp) => { setDraft({ icon: wp.icon, name: wp.name, detail: wp.detail }); setEditing(wp.id); };
  const save = () => {
    if (!draft.name.trim()) { setEditing(null); return; }
    if (editing === "new") window.orbitStore.addWaypoint(draft);
    else window.orbitStore.updateWaypoint(editing, draft);
    setEditing(null);
  };
  const remove = () => {
    if (editing && editing !== "new") window.orbitStore.removeWaypoint(editing);
    setEditing(null);
  };

  return (
    <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div className="t-label">WAYPOINTS · 常去的地方</div>
        <button onClick={openNew} className="icon-btn" style={{ width: 24, height: 24, border: "2px solid var(--ink)", background: "var(--surface)" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add</span>
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {s.waypoints.map(wp => (
          <button key={wp.id} onClick={() => openEdit(wp)} className="block-flat" style={{ padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", background: "var(--surface)", border: "3px solid var(--ink)", textAlign: "left" }}>
            <div style={{ width: 32, height: 32, background: "var(--surface-2)", border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{wp.icon}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="t-h3" style={{ fontSize: 13 }}>{wp.name}</div>
              <div className="t-body-sm" style={{ fontSize: 10, opacity: 0.65 }}>{wp.detail}</div>
            </div>
            <span className="material-symbols-outlined" style={{ fontSize: 14, opacity: 0.5 }}>edit</span>
          </button>
        ))}
        {s.waypoints.length === 0 && (
          <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.55, padding: 4 }}>No waypoints yet · tap + to add</div>
        )}
      </div>

      {editing && (
        <div onClick={() => setEditing(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} className="block block-shadow-lg" style={{ padding: 16, background: "var(--surface)", border: "4px solid var(--ink)", width: "100%", maxWidth: 320 }}>
            <div className="t-label" style={{ marginBottom: 10, opacity: 0.6 }}>{editing === "new" ? "NEW WAYPOINT" : "EDIT WAYPOINT"}</div>
            <div className="t-label" style={{ fontSize: 9, marginBottom: 6, opacity: 0.6 }}>ICON</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 }}>
              {iconOptions.map(ic => (
                <button key={ic} onClick={() => setDraft({ ...draft, icon: ic })} className="icon-btn" style={{ width: 32, height: 32, border: "2px solid var(--ink)", background: draft.icon === ic ? "var(--primary-fill)" : "var(--surface-2)" }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{ic}</span>
                </button>
              ))}
            </div>
            <input autoFocus value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="Name · e.g. Metal Hands Coffee"
              style={{ width: "100%", padding: 10, background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 8 }} />
            <input value={draft.detail} onChange={(e) => setDraft({ ...draft, detail: e.target.value })}
              placeholder="Note · e.g. 5★ · 12 visits"
              style={{ width: "100%", padding: 10, background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 13, outline: "none", boxSizing: "border-box", marginBottom: 10 }} />
            <div style={{ display: "flex", gap: 8 }}>
              {editing !== "new" && <button onClick={remove} className="btn" style={{ background: "var(--danger)", color: "#fff" }}>Remove</button>}
              <button onClick={() => setEditing(null)} className="btn" style={{ flex: 1 }}>Cancel</button>
              <button onClick={save} className="btn primary" style={{ flex: 1 }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SharedSpotMini({ icon, name, detail }) {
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

/* ─── Encounters tab (was Match + Feedback as history) ─── */
function YouEncountersTab({ onViewMatch, onViewFeedback, onOpenEncounter }) {
  const [showAll, setShowAll] = useYouState(false);
  // Every villager you've ever crossed paths with — chronological history
  const allEncounters = [
    { who: "mira", name: "Mira", tagline: "Coffee quest · 80 XP", detail: "2 weeks ago · Blue Bottle Sanlitun", vibe: "🤩", chat: true },
    { who: "kenji", name: "Kenji", tagline: "Jam session · 140 XP", detail: "2 days ago · Dongzhimen studio", vibe: "🤩", chat: true },
    { who: "zoe", name: "Zoe", tagline: "Scouting walk · 200 XP", detail: "1 week ago · Guomao loop", vibe: "😊", chat: true },
    { who: "mira", name: "Nadia", tagline: "Noodle raid · 60 XP", detail: "3 weeks ago · Zhang's", vibe: "😊", chat: true },
    { who: "kenji", name: "Rio", tagline: "Brief chat · 10 XP", detail: "1 month ago · Rednote HQ", vibe: "🙂" },
    { who: "zoe", name: "Lex", tagline: "Said hi · 5 XP", detail: "1 month ago · Blue Bottle", vibe: "🙂" },
    { who: "mira", name: "Mira", tagline: "Bookstore run · 40 XP", detail: "6 weeks ago · Page One", vibe: "🤩", chat: true },
    { who: "kenji", name: "Kenji", tagline: "Pedal swap · 30 XP", detail: "2 months ago · 798 Art District", vibe: "😊", chat: true },
    { who: "zoe", name: "Theo", tagline: "Missed the meet", detail: "2 months ago · no-show", vibe: "😶" },
    { who: "mira", name: "Yuki", tagline: "Group coffee · 50 XP", detail: "3 months ago · Soloist", vibe: "😊" },
  ];
  const visible = showAll ? allEncounters : allEncounters.slice(0, 4);
  return (
    <>
      {/* Active encounter — the in-flight one */}
      <div onClick={onViewMatch} className="block block-shadow" style={{ padding: 12, background: "var(--primary-fill)", marginBottom: 14, cursor: "pointer" }}>
        <div className="t-label" style={{ marginBottom: 6 }}>ACTIVE · 进行中</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", marginRight: 4 }}>
            <div className="avatar" style={{ width: 40, height: 40 }}><VoxelFace who="you" /></div>
            <div className="avatar" style={{ width: 40, height: 40, marginLeft: -10 }}><VoxelFace who="mira" /></div>
          </div>
          <div style={{ flex: 1 }}>
            <div className="t-h3" style={{ fontSize: 15 }}>Meeting Mira</div>
            <div className="t-body-sm" style={{ opacity: 0.75, fontSize: 11 }}>12m · Blue Bottle Sanlitun</div>
          </div>
          <span className="material-symbols-outlined">arrow_forward</span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
        <div className="t-label" style={{ opacity: 0.65 }}>HISTORY · 相遇记录 ({allEncounters.length})</div>
        <button onClick={() => setShowAll(s => !s)} className="chip" style={{ fontSize: 9, cursor: "pointer", background: "var(--surface-2)" }}>
          {showAll ? "Show less · 收起" : "See all · 查看全部"}
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
        {visible.map((e, i) => (
          <EncounterRow key={i} who={e.who} name={e.name} result={e.tagline} detail={e.detail} vibe={e.vibe} chat={e.chat} onClick={i === 1 ? onViewFeedback : undefined} />
        ))}
      </div>

      {/* Pending feedback nudge */}
      <div onClick={onViewFeedback} className="block-flat" style={{ padding: 12, marginBottom: 10, background: "var(--accent)", cursor: "pointer" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 22 }}>rate_review</span>
          <div style={{ flex: 1 }}>
            <div className="t-label">FEEDBACK PENDING · 待反馈</div>
            <div className="t-body-sm" style={{ fontSize: 12 }}>Log how the Kenji encounter went · +20 XP</div>
          </div>
          <span className="material-symbols-outlined">chevron_right</span>
        </div>
      </div>
    </>
  );
}

function EncounterRow({ who, name, result, detail, vibe, chat, onClick }) {
  return (
    <div onClick={onClick} className="block-flat" style={{ padding: 10, display: "flex", gap: 10, alignItems: "center", cursor: onClick ? "pointer" : "default", background: "var(--surface)" }}>
      <div className="avatar" style={{ width: 40, height: 40 }}><VoxelFace who={who} /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="t-h3" style={{ fontSize: 14 }}>{name}</span>
          {chat && <span className="material-symbols-outlined" style={{ fontSize: 12, opacity: 0.55 }}>chat_bubble</span>}
          <span className="t-label" style={{ fontSize: 9, opacity: 0.6 }}>{result}</span>
        </div>
        <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.65 }}>{detail}</div>
      </div>
      <div style={{ fontSize: 20 }}>{vibe}</div>
    </div>
  );
}

/* ─── Shared material palette (also used by profile + QR) ─── */
const ORBIT_MATERIALS = [
  { id: "dirt", name: "Dirt", cn: "泥土", tag: "Grounded", desc: "Down-to-earth · Honest · Real", bg: "#7b573b", pattern: "radial" },
  { id: "stone", name: "Stone", cn: "石头", tag: "Resilient", desc: "Resilient · Foundational · Built to last", bg: "#9a9a9a", pattern: "diag" },
  { id: "gold", name: "Gold", cn: "黄金", tag: "Valued", desc: "Warm · Generous · Rare", bg: "#fbc02d", pattern: "shine" },
  { id: "obsidian", name: "Obsidian", cn: "黑曜石", tag: "Mysterious", desc: "Sharp · Quiet · Deep", bg: "#27272a", pattern: "diag" },
  { id: "emerald", name: "Emerald", cn: "绿宝石", tag: "Social", desc: "Vibrant · Connecting · Alive", bg: "#4ade80", pattern: "shine" },
  { id: "quartz", name: "Quartz", cn: "石英", tag: "Elegant", desc: "Crisp · Clear · Bright", bg: "#f1f5f9", pattern: "diag" },
];
window.ORBIT_MATERIALS = ORBIT_MATERIALS;

/* Material block tile */
function MaterialBlock({ mat, size = 56, selected = false }) {
  const dim = size == null ? { width: "100%", height: "100%" } : { width: size, height: size };
  return (
    <div style={{ ...dim, background: mat.bg, border: "3px solid var(--ink)", flexShrink: 0, position: "relative", overflow: "hidden", boxShadow: "inset -4px -4px 0 rgba(0,0,0,0.2), inset 4px 4px 0 rgba(255,255,255,0.2)" }}>
      {mat.pattern === "radial" && <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.3) 2px, transparent 2px), radial-gradient(circle at 70% 70%, rgba(0,0,0,0.3) 2px, transparent 2px)", backgroundSize: "10px 10px" }} />}
      {mat.pattern === "diag" && <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(45deg, rgba(0,0,0,0.15) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.15) 75%)", backgroundSize: "14px 14px" }} />}
      {mat.pattern === "shine" && <div style={{ position: "absolute", top: 4, right: 4, width: Math.max(10, size * 0.18), height: Math.max(10, size * 0.18), background: "rgba(255,255,255,0.7)" }} />}
      {selected && <div style={{ position: "absolute", top: 3, right: 3, width: 18, height: 18, background: "var(--surface)", border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-symbols-outlined" style={{ fontSize: 12 }}>check</span></div>}
    </div>
  );
}

/* ─── Crafting tab (was ScreenOnboard) ─── */
function YouCraftingTab() {
  const s = window.useOrbitStore();
  const [selected, setSelected] = useYouState(s.material);
  const [saved, setSaved] = useYouState(false);
  return (
    <>
      <div className="t-label" style={{ marginBottom: 10, opacity: 0.65 }}>PICK YOUR BLOCK · 选择你的方块</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
        {ORBIT_MATERIALS.map(m => {
          const sel = selected === m.id;
          return (
            <button key={m.id} onClick={() => { setSelected(m.id); setSaved(false); }}
              className={sel ? "block block-shadow" : "block-flat"}
              style={{ padding: 8, background: sel ? "var(--primary-fill)" : "var(--surface)", cursor: "pointer", textAlign: "left", border: "4px solid var(--ink)" }}>
              <div style={{ width: "100%", aspectRatio: "1", marginBottom: 6 }}>
                <MaterialBlock mat={m} size={null} selected={sel} />
              </div>
              <div className="t-h3" style={{ fontSize: 13 }}>{m.name}</div>
              <div className="t-label" style={{ fontSize: 8, opacity: 0.6 }}>{m.cn} · {m.tag}</div>
            </button>
          );
        })}
      </div>

      <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)" }}>
        <div className="t-label" style={{ marginBottom: 8 }}>CLASS · 职业</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          <Chip variant="fill">✍️ Writer</Chip>
          <Chip>🎨 Maker</Chip>
          <Chip>💼 Builder</Chip>
          <Chip>🎓 Student</Chip>
          <Chip>📸 Creator</Chip>
        </div>
      </div>

      <button onClick={() => { window.orbitStore.setMaterial(selected); setSaved(true); setTimeout(() => setSaved(false), 2000); }} className="btn primary full" style={{ background: saved ? "var(--primary)" : undefined, color: saved ? "#fff" : undefined }}>
        {saved ? <>Saved · 已保存 <span className="material-symbols-outlined" style={{ fontSize: 18 }}>check_circle</span></> : <>Save craft · 保存 <span className="material-symbols-outlined" style={{ fontSize: 18 }}>check</span></>}
      </button>
    </>
  );
}

/* ─── Stats tab ─── */
function YouStatsTab() {
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
        <StatBlock label="TOTAL XP" value="4,820" accent />
        <StatBlock label="STREAK · 连续" value="12 days" />
        <StatBlock label="QUESTS HOSTED" value="7" />
        <StatBlock label="SLOTS TAKEN" value="16" />
      </div>

      <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)" }}>
        <div className="t-label" style={{ marginBottom: 10 }}>BADGES · 徽章</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {[
            { icon: "local_cafe", name: "Barista", bg: "var(--secondary-fill)" },
            { icon: "ramen_dining", name: "Noodle", bg: "var(--primary-fill)" },
            { icon: "edit_note", name: "Scribe", bg: "var(--accent)" },
            { icon: "forum", name: "Talker", bg: "var(--surface)" },
            { icon: "radar", name: "Scout", bg: "var(--primary-fill)" },
            { icon: "auto_awesome", name: "Spark", bg: "var(--accent)" },
            { icon: "lock", name: "???", bg: "var(--surface-3)", locked: true },
            { icon: "lock", name: "???", bg: "var(--surface-3)", locked: true },
          ].map((b, i) => (
            <div key={i} style={{ textAlign: "center", opacity: b.locked ? 0.4 : 1 }}>
              <div style={{ width: "100%", aspectRatio: "1", background: b.bg, border: "3px solid var(--ink)", boxShadow: "2px 2px 0 var(--shadow)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 22 }}>{b.icon}</span>
              </div>
              <div className="t-label" style={{ fontSize: 8 }}>{b.name}</div>
            </div>
          ))}
        </div>
      </div>

      <SparkMap />
    </>
  );
}

/* ─── Spark Map — interactive map of your encounters ─── */
function SparkMap() {
  const pins = [
    { id: "p1", t: "28%", l: "18%", who: "mira", name: "Mira", place: "Blue Bottle", when: "2 weeks ago", vibe: "🤩", spark: 5 },
    { id: "p2", t: "58%", l: "42%", who: "kenji", name: "Kenji", place: "Dongzhimen studio", when: "2 days ago", vibe: "🤩", spark: 5 },
    { id: "p3", t: "22%", l: "68%", who: "zoe", name: "Zoe", place: "Guomao loop", when: "1 week ago", vibe: "😊", spark: 4 },
    { id: "p4", t: "72%", l: "78%", who: "mira", name: "Nadia", place: "Zhang's Noodles", when: "3 weeks ago", vibe: "😊", spark: 3 },
    { id: "p5", t: "44%", l: "30%", who: "kenji", name: "Rio", place: "Rednote HQ", when: "1 month ago", vibe: "🙂", spark: 2 },
    { id: "p6", t: "78%", l: "20%", who: "mira", name: "Mira", place: "Page One", when: "6 weeks ago", vibe: "🤩", spark: 4 },
    { id: "p7", t: "35%", l: "85%", who: "zoe", name: "Theo", place: "no-show", when: "2 months ago", vibe: "😶", spark: 1 },
  ];
  const [openPin, setOpenPin] = useYouState(null);
  return (
    <div className="block-flat" style={{ padding: 12, background: "var(--surface-2)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div className="t-label">SPARK MAP · 火花地图</div>
        <div className="t-label" style={{ fontSize: 9, opacity: 0.55 }}>{pins.length} PINS</div>
      </div>
      <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 10, lineHeight: 1.5 }}>
        Every encounter becomes a pin. Brighter pin = stronger spark. Tap to revisit.
      </div>
      <div style={{ position: "relative", height: 220, background: "var(--surface-3)", border: "3px solid var(--ink)", overflow: "hidden", boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.15)" }}>
        <div className="overworld" style={{ position: "absolute", inset: 0, opacity: 0.85 }} />
        {/* Center "you" anchor */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 3 }}>
          <div style={{ position: "absolute", inset: -18, border: "2px dashed var(--ink)", borderRadius: "50%", opacity: 0.45 }} />
          <div style={{ width: 20, height: 20, background: "var(--ink)", border: "2px solid var(--surface)" }} />
        </div>
        {/* Pins */}
        {pins.map(p => {
          const alpha = 0.35 + (p.spark / 5) * 0.65;
          const size = 14 + p.spark * 2;
          const color = p.spark >= 4 ? "#39ff7a" : p.spark >= 3 ? "#c8e85b" : "#c0bdb1";
          return (
            <div key={p.id} onClick={() => setOpenPin(p)} style={{ position: "absolute", top: p.t, left: p.l, cursor: "pointer", zIndex: 2, transform: "translate(-50%, -50%)" }}>
              {/* halo */}
              <div style={{ position: "absolute", inset: -6, background: color, opacity: alpha * 0.4, filter: "blur(4px)", borderRadius: "50%" }} />
              <div style={{ width: size, height: size, background: color, border: "2px solid var(--ink)", boxShadow: `2px 2px 0 var(--shadow)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size - 6 }}>
                {p.vibe}
              </div>
            </div>
          );
        })}
        {/* Legend */}
        <div style={{ position: "absolute", bottom: 4, left: 4, background: "var(--surface)", border: "2px solid var(--ink)", padding: "3px 6px", display: "flex", alignItems: "center", gap: 4 }}>
          <span className="t-label" style={{ fontSize: 8 }}>SPARK</span>
          <span style={{ width: 6, height: 6, background: "#c0bdb1", border: "1px solid var(--ink)" }} />
          <span style={{ width: 8, height: 8, background: "#c8e85b", border: "1px solid var(--ink)" }} />
          <span style={{ width: 10, height: 10, background: "#39ff7a", border: "1px solid var(--ink)", boxShadow: "0 0 4px #39ff7a" }} />
        </div>
      </div>
      {/* Unlock strip — now unlocked */}
      <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
        <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--primary)" }}>bolt</span>
        <div className="t-body-sm" style={{ flex: 1, fontSize: 11, opacity: 0.75 }}>Unlocked at LVL 5 · grows with every new encounter</div>
      </div>

      {openPin && (
        <div onClick={() => setOpenPin(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} className="block block-shadow-lg" style={{ padding: 14, background: "var(--surface)", border: "4px solid var(--ink)", width: "100%", maxWidth: 320 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
              <div className="avatar" style={{ width: 48, height: 48 }}><VoxelFace who={openPin.who} /></div>
              <div style={{ flex: 1 }}>
                <div className="t-label" style={{ opacity: 0.6 }}>ENCOUNTER LOG · 相遇记录</div>
                <div className="t-h3">{openPin.name} {openPin.vibe}</div>
              </div>
              <button onClick={() => setOpenPin(null)} className="icon-btn" style={{ width: 28, height: 28, border: "3px solid var(--ink)", background: "var(--surface-2)" }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
              </button>
            </div>
            <div className="block-inset" style={{ padding: 10, background: "var(--surface-2)", marginBottom: 10 }}>
              <div className="t-body-sm" style={{ fontSize: 12 }}>📍 {openPin.place}</div>
              <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.65, marginTop: 3 }}>{openPin.when}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <span className="t-label" style={{ fontSize: 9, opacity: 0.6 }}>SPARK</span>
              {[1,2,3,4,5].map(i => (
                <span key={i} style={{ width: 10, height: 10, background: i <= openPin.spark ? "#39ff7a" : "var(--surface-3)", border: "2px solid var(--ink)" }} />
              ))}
            </div>
            <button onClick={() => setOpenPin(null)} className="btn full">Close · 关闭</button>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { ScreenYou });

/* ─── QR sheet — voxel-rendered business card ─── */
function QRSheet({ material, onClose }) {
  // pseudo-QR grid — deterministic voxel pattern
  const cells = React.useMemo(() => {
    const n = 13;
    const out = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        // Pattern: corner finders + noise
        const inCorner = (x < 3 && y < 3) || (x >= n - 3 && y < 3) || (x < 3 && y >= n - 3);
        const border = inCorner && (x === 0 || x === 2 || x === n - 1 || x === n - 3 || y === 0 || y === 2 || y === n - 1 || y === n - 3);
        const inner = inCorner && x >= 1 && x <= 1 && y >= 1 && y <= 1;
        const innerRight = inCorner && x >= n - 2 && x <= n - 2 && y >= 1 && y <= 1;
        const innerBottom = inCorner && x >= 1 && x <= 1 && y >= n - 2 && y <= n - 2;
        const isFinder = border || inner || innerRight || innerBottom;
        // deterministic noise using material id hash
        const seed = (x * 31 + y * 17 + material.id.length * 7) % 5;
        out.push({ on: isFinder || seed === 0 || (x + y) % 5 === 2 });
      }
    }
    return out;
  }, [material.id]);
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={(e) => e.stopPropagation()} className="block block-shadow-lg" style={{ padding: 18, background: material.bg, border: "4px solid var(--ink)", maxWidth: "100%", width: 320 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div>
            <div className="t-label">YOUR BLOCK CARD</div>
            <div className="t-h2" style={{ fontSize: 20 }}>You · 你</div>
          </div>
          <button onClick={onClose} className="icon-btn" style={{ width: 32, height: 32, border: "3px solid var(--ink)", background: "var(--surface)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
          </button>
        </div>

        <div className="block-inset" style={{ background: "var(--surface)", padding: 14, marginBottom: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(13, 1fr)", gap: 1, aspectRatio: "1" }}>
            {cells.map((c, i) => (
              <div key={i} style={{ background: c.on ? "var(--ink)" : "var(--surface)" }} />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
          <MaterialBlock mat={material} size={44} />
          <div style={{ flex: 1 }}>
            <div className="t-h3" style={{ fontSize: 14 }}>{material.name} · {material.cn}</div>
            <div className="t-label" style={{ fontSize: 9, opacity: 0.75 }}>LVL 7 · WRITER · 三里屯</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6 }}>
          <button className="btn" style={{ flex: 1 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>download</span>
            Save
          </button>
          <button className="btn" style={{ flex: 1 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>ios_share</span>
            Share
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Settings sheet — consolidated functional menu ─── */
function SettingsSheet({ onClose, onOpenCraft }) {
  const s = window.useOrbitStore();
  const material = window.ORBIT_MATERIALS.find(m => m.id === s.material) || window.ORBIT_MATERIALS[1];
  const p = s.profile;

  // local pref state (persisted via edit-mode would be overkill; local is fine for demo)
  const [goDarkDefault, setGoDarkDefault] = useYouState(false);
  const [matchThreshold, setMatchThreshold] = useYouState(70);
  const [pushSensitivity, setPushSensitivity] = useYouState("high"); // "all" | "high" | "none"
  const [blurBio, setBlurBio] = useYouState(false);

  // field being edited inline
  const [edit, setEdit] = useYouState(null); // "name" | "age" | "job" | "bio" | null
  const [draft, setDraft] = useYouState("");
  const openEdit = (field) => { setDraft(p[field] != null ? String(p[field]) : ""); setEdit(field); };
  const saveEdit = () => {
    if (!edit) return;
    const v = edit === "age" ? parseInt(draft) || p.age : draft;
    window.orbitStore.updateProfile({ [edit]: v });
    setEdit(null);
  };

  // section → rows
  const sections = [
    {
      title: "IDENTITY · 身份",
      rows: [
        { icon: "deployed_code", label: "Block material", cn: "方块", hint: material.name + " · " + material.cn, action: onOpenCraft, accent: true },
        { icon: "badge", label: "Display name", cn: "昵称", hint: p.name, action: () => openEdit("name") },
        { icon: "cake", label: "Age", cn: "年龄", hint: String(p.age), action: () => openEdit("age") },
        { icon: "work", label: "Job / role", cn: "职业", hint: p.job, action: () => openEdit("job") },
        { icon: "edit_note", label: "Intro blurb", cn: "简介", hint: (p.bio || "").slice(0, 30) + (p.bio?.length > 30 ? "…" : ""), action: () => openEdit("bio") },
      ],
    },
    {
      title: "DISCOVERY · 发现",
      rows: [
        { icon: "tune", label: "Match threshold", cn: "匹配阈值", hint: matchThreshold + "% and up", control: (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input type="range" min={40} max={95} step={5} value={matchThreshold} onChange={(e) => setMatchThreshold(parseInt(e.target.value))} style={{ width: 100 }} />
          </div>
        ) },
        { icon: "notifications", label: "Push sensitivity", cn: "推送敏感度", hint: { all: "All encounters", high: "Only high match", none: "Silent" }[pushSensitivity], control: (
          <select value={pushSensitivity} onChange={(e) => setPushSensitivity(e.target.value)} style={{ fontFamily: "var(--font-body)", fontSize: 11, padding: "4px 6px", border: "2px solid var(--ink)", background: "var(--surface)" }}>
            <option value="all">All</option>
            <option value="high">High match</option>
            <option value="none">Silent</option>
          </select>
        ) },
        { icon: "visibility_off", label: "Go dark by default", cn: "默认隐身", hint: goDarkDefault ? "On" : "Off", control: (
          <Toggle on={goDarkDefault} onChange={setGoDarkDefault} />
        ) },
        { icon: "blur_on", label: "Blur bio until chat", cn: "聊天前模糊", hint: blurBio ? "On" : "Off", control: (
          <Toggle on={blurBio} onChange={setBlurBio} />
        ) },
      ],
    },
    {
      title: "CONNECTIONS · 连接",
      rows: [
        { icon: "link", label: "Linked accounts", cn: "绑定账号", hint: Object.values(p.linked).filter(Boolean).length + " linked", action: onClose, subAction: "scroll" },
        { icon: "interests", label: "Interest Blocks", cn: "兴趣方块", hint: s.interests.length + " chips", action: onClose },
        { icon: "pin_drop", label: "Waypoints", cn: "常去的地方", hint: s.waypoints.length + " places", action: onClose },
      ],
    },
    {
      title: "PRIVACY · 隐私",
      rows: [
        { icon: "shield", label: "Hidden villagers", cn: "已屏蔽", hint: "3 hidden · manage" },
        { icon: "history", label: "Encounter history", cn: "相遇记录", hint: "Keep forever" },
        { icon: "data_usage", label: "Data & export", cn: "数据导出" },
      ],
    },
    {
      title: "SUPPORT · 支持",
      rows: [
        { icon: "help", label: "Help center", cn: "帮助中心" },
        { icon: "feedback", label: "Send feedback", cn: "反馈" },
        { icon: "info", label: "About Orbit", cn: "关于", hint: "v0.7.2 · 轨道" },
        { icon: "logout", label: "Sign out", cn: "退出登录", danger: true },
      ],
    },
  ];

  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 50, display: "flex", alignItems: "flex-end" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxHeight: "92%", overflowY: "auto", background: "var(--surface)", borderTop: "4px solid var(--ink)" }}>
        <div style={{ padding: "14px 14px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, background: "var(--surface)", borderBottom: "3px solid var(--ink)", zIndex: 2 }}>
          <div>
            <div className="t-label" style={{ opacity: 0.55 }}>设置</div>
            <div className="t-h2" style={{ fontSize: 22 }}>Settings</div>
          </div>
          <button onClick={onClose} className="icon-btn" style={{ width: 32, height: 32, border: "3px solid var(--ink)", background: "var(--surface-2)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
          </button>
        </div>

        {/* Current block preview */}
        <div style={{ padding: "12px 14px" }}>
          <div onClick={onOpenCraft} className="block block-shadow" style={{ padding: 12, background: "var(--primary-fill)", display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
            <MaterialBlock mat={material} size={52} />
            <div style={{ flex: 1 }}>
              <div className="t-label" style={{ marginBottom: 2 }}>CURRENT BLOCK · 当前方块</div>
              <div className="t-h3" style={{ fontSize: 15 }}>{material.name} · {material.cn}</div>
              <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.75 }}>{material.desc}</div>
            </div>
            <span className="material-symbols-outlined">chevron_right</span>
          </div>
        </div>

        {sections.map((sec, si) => (
          <div key={si} style={{ padding: "0 14px 4px" }}>
            <div className="t-label" style={{ fontSize: 9, opacity: 0.55, marginTop: 10, marginBottom: 6 }}>{sec.title}</div>
            <div className="block-flat" style={{ background: "var(--surface-2)", padding: 0 }}>
              {sec.rows.map((r, i) => (
                <div key={i} onClick={r.action} style={{
                  display: "flex", gap: 10, alignItems: "center", padding: "10px 10px",
                  borderBottom: i < sec.rows.length - 1 ? "2px solid var(--ink)" : "none",
                  cursor: r.action ? "pointer" : "default",
                  background: r.accent ? "var(--accent-fill)" : "transparent",
                }}>
                  <div style={{ width: 28, height: 28, background: r.danger ? "var(--danger)" : "var(--surface)", border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: r.danger ? "#fff" : "var(--ink)" }}>{r.icon}</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="t-h3" style={{ fontSize: 12, color: r.danger ? "var(--danger)" : "var(--ink)" }}>{r.label}</div>
                    <div className="t-body-sm" style={{ fontSize: 9, opacity: 0.6 }}>{r.cn}{r.hint ? " · " + r.hint : ""}</div>
                  </div>
                  {r.control ? r.control : <span className="material-symbols-outlined" style={{ fontSize: 16, opacity: 0.4 }}>chevron_right</span>}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div style={{ height: 20 }} />

        {/* Inline edit modal */}
        {edit && (
          <div onClick={() => setEdit(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <div onClick={(e) => e.stopPropagation()} className="block block-shadow-lg" style={{ padding: 16, background: "var(--surface)", border: "4px solid var(--ink)", width: "100%", maxWidth: 320 }}>
              <div className="t-label" style={{ marginBottom: 8, opacity: 0.6 }}>EDIT · {edit.toUpperCase()}</div>
              {edit === "bio" ? (
                <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} rows={4}
                  style={{ width: "100%", padding: 10, background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 13, resize: "none", outline: "none", boxSizing: "border-box", marginBottom: 10 }} />
              ) : (
                <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)}
                  type={edit === "age" ? "number" : "text"}
                  style={{ width: "100%", padding: 10, background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 10 }} />
              )}
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setEdit(null)} className="btn" style={{ flex: 1 }}>Cancel · 取消</button>
                <button onClick={saveEdit} className="btn primary" style={{ flex: 1 }}>Save · 保存</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Toggle({ on, onChange }) {
  return (
    <button onClick={(e) => { e.stopPropagation(); onChange(!on); }} style={{
      width: 38, height: 22, border: "2px solid var(--ink)", background: on ? "var(--primary)" : "var(--surface-3)",
      padding: 0, position: "relative", cursor: "pointer", flexShrink: 0
    }}>
      <div style={{
        position: "absolute", top: 1, left: on ? 17 : 1, width: 16, height: 16,
        background: "var(--surface)", border: "2px solid var(--ink)", transition: "left 120ms",
      }} />
    </button>
  );
}