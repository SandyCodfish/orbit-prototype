/* global React, StatusBar, TopBar, BottomNav, VoxelFace, Chip, IconCircle, LabelDivider */

const { useState } = React;

/* ═══════════════════════════════════════════════════════════
   MOCK DATA
   ═══════════════════════════════════════════════════════════ */
const TASKS = [
  {
    id: "t1", host: "mira", hostName: "Mira", hostLvl: 5,
    slot: "COFFEE QUEST", slotIcon: "local_cafe",
    title: "Find me a cortado better than Metal Hands",
    cn: "求一杯比 Metal Hands 更好的 cortado",
    location: "Sanlitun", distance: 40,
    seats: 2, filled: 1,
    starts: "In 20 min", reward: "+80 XP",
    tags: ["☕ coffee", "walk"],
    overlap: 94,
  },
  {
    id: "t2", host: "kenji", hostName: "Kenji", hostLvl: 7,
    slot: "JAM SESSION", slotIcon: "music_note",
    title: "Post-rock jam — bring a pedal, leave with feedback",
    cn: "后摇即兴 · 带着效果器来",
    location: "Dongzhimen", distance: 180,
    seats: 4, filled: 2,
    starts: "Sat 8pm", reward: "+140 XP",
    tags: ["🎸 music", "group"],
    overlap: 72,
  },
  {
    id: "t3", host: "zoe", hostName: "Zoe", hostLvl: 9,
    slot: "SCOUTING RUN", slotIcon: "bolt",
    title: "15-min founder pitch walk — working on agents, AR, or dev tools?",
    cn: "15分钟路演散步 · AI Agent / AR / 开发者工具",
    location: "Guomao", distance: 1200,
    seats: 3, filled: 0,
    starts: "Tomorrow 2pm", reward: "+200 XP",
    tags: ["💼 VC", "pitch"],
    overlap: 61,
  },
  {
    id: "t4", host: "kenji", hostName: "Kenji", hostLvl: 7,
    slot: "NOODLE RAID", slotIcon: "ramen_dining",
    title: "Zhang's Noodles before the queue — 12pm sharp",
    cn: "张记面馆速战 · 12点准时",
    location: "Sanlitun", distance: 320,
    seats: 2, filled: 0,
    starts: "Today 12pm", reward: "+60 XP",
    tags: ["🍜 food"],
    overlap: 68,
  },
];

const THREADS = [
  {
    id: "m1", who: "mira", name: "Mira", cn: "米拉",
    last: "Haha okay cortado quest is ON. Meet at the window seat?",
    time: "2m",
    unread: 2,
    kind: "chat",
  },
  {
    id: "m2", kind: "system", title: "TEAM FORMED · 组队成功",
    systemIcon: "check_circle",
    last: "Kenji's Noodle Raid is full. 12pm at Zhang's. You + 1 other.",
    time: "18m",
    unread: 1,
    related: "t4",
  },
  {
    id: "m3", who: "zoe", name: "Zoe", cn: "卓伊",
    last: "Saw your agents rant — want to slot into tomorrow's walk?",
    time: "1h",
    unread: 0,
    kind: "chat",
  },
  {
    id: "m4", kind: "system", title: "SLOT REQUEST · 申请加入",
    systemIcon: "person_add",
    last: "Nadia wants to join your Coffee Crawl. Accept?",
    time: "3h",
    unread: 1,
    related: "t1",
    action: true,
  },
  {
    id: "m5", kind: "system", title: "TEAM DISBANDED · 组队未成",
    systemIcon: "cancel",
    last: "Jam session didn't hit minimum. Kenji rescheduled to next Sat.",
    time: "Yesterday",
    unread: 0,
    related: "t2",
  },
];

window.ORBIT_TASKS = TASKS;
window.ORBIT_THREADS = THREADS;

/* ═══════════════════════════════════════════════════════════
/* ─── FitPips — dot-based match visualization (no numbers) ─── */
function FitPips({ pct, size = 8, label, showLabel = false }) {
  // 5 pips, filled by tier (no percentages shown to user)
  const filled = pct >= 90 ? 5 : pct >= 75 ? 4 : pct >= 60 ? 3 : pct >= 45 ? 2 : 1;
  const color = pct >= 90 ? "#39ff7a" : pct >= 75 ? "#7dfb6e" : pct >= 60 ? "#c8e85b" : pct >= 45 ? "#c0bdb1" : "#8f8b7c";
  // Similarity points — concrete shared-dimensions count (1-5 based on tier)
  const pts = pct >= 90 ? 5 : pct >= 75 ? 4 : pct >= 60 ? 3 : pct >= 45 ? 2 : 1;
  const tierLabel = `${pts} shared · 共鸣`;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <span style={{ display: "inline-flex", gap: 2 }}>
        {[0,1,2,3,4].map(i => (
          <span key={i} style={{
            width: size, height: size,
            background: i < filled ? color : "rgba(0,0,0,0.12)",
            border: "1.5px solid var(--ink)",
            boxShadow: i < filled && pct >= 90 ? `0 0 6px ${color}` : "none",
          }} />
        ))}
      </span>
      {showLabel && <span className="t-label" style={{ fontSize: 9, opacity: 0.7 }}>{label || tierLabel}</span>}
    </span>
  );
}
window.FitPips = FitPips;

/* ═══════════════════════════════════════════════════════════
   DISCOVER — task board / 发布任务
   ═══════════════════════════════════════════════════════════ */
function ScreenDiscover({ onNav, onOpenTask, onCompose }) {
  const s = window.useOrbitStore();
  const [filter, setFilter] = useState("all");
  const filters = [
    { id: "all", label: "All", cn: "全部", icon: "apps" },
    { id: "near", label: "<500m", cn: "附近", icon: "my_location" },
    { id: "today", label: "Today", cn: "今天", icon: "today" },
    { id: "coffee", label: "Coffee", cn: "咖啡", icon: "local_cafe" },
    { id: "food", label: "Food", cn: "吃", icon: "restaurant" },
  ];
  // Apply filter
  const userTasks = (s.userTasks || []).map(u => ({
    id: u.id,
    slot: u.slot,
    slotIcon: u.icon,
    title: u.title,
    cn: u.cn ? `${u.where} · ${u.when}` : u.where,
    distance: 0,
    starts: u.when,
    host: "you",
    hostName: "YOU",
    hostLvl: 5,
    location: u.where,
    overlap: 100,
    filled: 0,
    seats: u.seats,
    tags: [u.where],
    userPosted: true,
  }));
  const allTasks = [...userTasks, ...TASKS];
  const tasks = allTasks.filter(t => {
    if (filter === "all") return true;
    if (filter === "near") return t.distance <= 500;
    if (filter === "today") return /today|in \d+ min|in \d+ hr|next|tonight/i.test(t.starts);
    if (filter === "coffee") return /coffee/i.test(t.slot) || t.tags.some(x => /coffee|☕/i.test(x));
    if (filter === "food") return /food|noodle|ramen/i.test(t.slot) || t.tags.some(x => /food|noodle|🍜|🥟|🍱/i.test(x));
    return true;
  });
  const filterCopy = {
    all: { head: "ALL QUESTS · 全部任务", sub: "Every open slot within Orbit range." },
    near: { head: "WITHIN 500M · 步行可达", sub: "Walk to any of these in under 6 minutes." },
    today: { head: "TODAY ONLY · 今日档", sub: "Starting before midnight." },
    coffee: { head: "COFFEE QUESTS · 咖啡任务", sub: "Cafés, cortados, and quiet tables." },
    food: { head: "FOOD RAIDS · 觅食队", sub: "Noodles, late dinners, queue-skipping." },
  }[filter];
  return (
    <>
      <StatusBar />
      <div className="scroll-y" style={{ padding: 14 }}>
        {/* Inline header — absorbs title + filter + compose into one block */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 12 }}>
          <div>
            <div className="t-label" style={{ opacity: 0.55, marginBottom: 2 }}>发现任务</div>
            <div className="t-h1" style={{ fontSize: 28 }}>Discover</div>
          </div>
        </div>

        {/* AI Agent — identifies shared points & recommends matches */}
        <DiscoverAIAgent />


        {/* Header — your active slot */}
        <div className="block block-shadow" style={{ background: "var(--primary-fill)", padding: 12, marginBottom: 14 }}>
          <div className="t-label" style={{ marginBottom: 6 }}>YOUR SLOT · 你的档期</div>
          <div className="t-h3" style={{ marginBottom: 4 }}>Open next 2 hrs · Sanlitun</div>
          <div className="t-body-sm" style={{ opacity: 0.75, marginBottom: 10 }}>Villagers can see you're free and invite you in.</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="chip fill" style={{ cursor: "pointer" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>edit</span> EDIT SLOT
            </button>
            <button className="chip" style={{ cursor: "pointer" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>visibility_off</span> GO DARK
            </button>
          </div>
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12, overflowX: "auto", paddingBottom: 4 }}>
          {filters.map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)} className="chip"
              style={{ cursor: "pointer", whiteSpace: "nowrap", background: filter === f.id ? "var(--ink)" : "var(--surface)", color: filter === f.id ? "var(--surface)" : "var(--ink)", gap: 4 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>{f.icon}</span>
              {f.label} · {f.cn}
            </button>
          ))}
        </div>

        <div style={{ marginBottom: 10 }}>
          <div className="t-label" style={{ marginBottom: 2 }}>{filterCopy.head}</div>
          <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.65 }}>{filterCopy.sub} · {tasks.length} open</div>
        </div>

        {/* Task cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {tasks.length === 0 ? (
            <div className="block-flat" style={{ padding: 20, textAlign: "center", background: "var(--surface-2)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 32, opacity: 0.4 }}>search_off</span>
              <div className="t-h3" style={{ marginTop: 6 }}>No quests here yet</div>
              <div className="t-body-sm" style={{ opacity: 0.65, fontSize: 11, marginTop: 4 }}>Try a different filter — or post your own.</div>
              <button onClick={onCompose} className="btn primary" style={{ marginTop: 10, display: "inline-flex" }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add</span> Post a quest
              </button>
            </div>
          ) : tasks.map(t => <TaskCard key={t.id} task={t} onOpen={() => onOpenTask(t)} />)}
        </div>

        <div style={{ height: 20 }} />

        {/* Post your own CTA */}
        <button onClick={onCompose} className="btn primary full">
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
          Post a quest · 发布任务
        </button>
      </div>
      <BottomNav active="discover" onNav={onNav} msgBadge={4} discoverBadge={3} />
    </>
  );
}

function TaskCard({ task, onOpen }) {
  const seatsLeft = task.seats - task.filled;
  const s = window.useOrbitStore();
  const myStatus = s.slotRequests[task.id]?.status;
  return (
    <div onClick={onOpen} className="block block-shadow" style={{ padding: 12, background: task.userPosted ? "var(--primary-fill)" : "var(--surface)", cursor: "pointer", position: "relative" }}>
      {task.userPosted && (
        <div style={{ position: "absolute", top: -10, left: 10, zIndex: 2 }}>
          <span className="chip" style={{ fontSize: 9, padding: "3px 7px", background: "var(--primary)", color: "#fff", borderColor: "var(--ink)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 11 }}>campaign</span>
            YOUR QUEST · 你的任务
          </span>
        </div>
      )}
      {myStatus && (
        <div style={{ position: "absolute", top: -10, right: 10, zIndex: 2 }}>
          <span className="chip" style={{ fontSize: 9, padding: "3px 7px", background: myStatus === "accepted" ? "var(--primary)" : "var(--accent)", color: myStatus === "accepted" ? "#fff" : "var(--ink)", borderColor: "var(--ink)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 11 }}>
              {myStatus === "accepted" ? "check_circle" : "hourglass_top"}
            </span>
            {myStatus === "accepted" ? "YOU'RE IN" : "AWAITING"}
          </span>
        </div>
      )}
      <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
        <div className="avatar" style={{ width: 48, height: 48 }}>
          <VoxelFace who={task.host} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
            <span className="t-label">{task.hostName}</span>
            <span className="t-label" style={{ opacity: 0.55 }}>LVL {task.hostLvl}</span>
            <span style={{ flex: 1 }} />
            <FitPips pct={task.overlap} size={8} showLabel={true} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{task.slotIcon}</span>
            <span className="t-label" style={{ color: "var(--primary)" }}>{task.slot}</span>
          </div>
        </div>
      </div>

      <div className="t-h3" style={{ fontSize: 15, marginBottom: 3, textWrap: "pretty" }}>{task.title}</div>
      <div className="t-body-sm" style={{ opacity: 0.65, fontSize: 11, marginBottom: 10 }}>{task.cn}</div>

      {/* meta row */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span className="t-label" style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 12 }}>location_on</span>{task.location} · {task.distance}m
        </span>
        <span className="t-label" style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 12 }}>schedule</span>{task.starts}
        </span>
        <span style={{ flex: 1 }} />
        <span className="chip" style={{ background: seatsLeft > 0 ? "var(--accent)" : "var(--surface-3)" }}>
          {task.filled + (myStatus ? 1 : 0)}/{task.seats} · {seatsLeft > 0 ? `${seatsLeft} open` : "full"}
        </span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TASK DETAIL + COMPOSE
   ═══════════════════════════════════════════════════════════ */
function ScreenTaskDetail({ task, onBack, onAccept, onMessage }) {
  if (!task) return null;
  const seatsLeft = task.seats - task.filled;
  const s = window.useOrbitStore();
  const req = s.slotRequests[task.id];
  const myStatus = req?.status; // undefined | "requested" | "accepted"
  return (
    <>
      <StatusBar />
      <TopBar title="QUEST" cn="任务详情"
        left={<button className="icon-btn" onClick={onBack}><span className="material-symbols-outlined">arrow_back</span></button>}
        right={<button className="icon-btn"><span className="material-symbols-outlined">share</span></button>} />
      <div className="scroll-y" style={{ padding: 14 }}>
        {/* Slot badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <div className="chip fill"><span className="material-symbols-outlined" style={{ fontSize: 12 }}>{task.slotIcon}</span>{task.slot}</div>
        </div>

        <div className="t-h1" style={{ fontSize: 24, marginBottom: 4, textWrap: "balance" }}>{task.title}</div>
        <div className="t-body-sm" style={{ opacity: 0.65, marginBottom: 14 }}>{task.cn}</div>

        {/* Host block */}
        <div className="block block-shadow" style={{ padding: 12, marginBottom: 12, background: "var(--surface)" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div className="avatar" style={{ width: 64, height: 64 }}><VoxelFace who={task.host} size={64} /></div>
            <div style={{ flex: 1 }}>
              <div className="t-h3">{task.hostName} · 米拉</div>
              <div className="t-body-sm" style={{ opacity: 0.65 }}>LVL {task.hostLvl} · editor · coffee nerd</div>
              <div className="t-body-sm" style={{ opacity: 0.7, fontSize: 11, marginTop: 3, display: "flex", alignItems: "center", gap: 6 }}>
                <FitPips pct={task.overlap} size={7} />
                <span>· 7 shared places</span>
              </div>
            </div>
          </div>
        </div>

        {/* Meta grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          <StatBlock label="WHERE" value={task.location} />
          <StatBlock label="WHEN" value={task.starts} />
          <StatBlock label="SEATS" value={`${task.filled + (myStatus ? 1 : 0)}/${task.seats}`} accent={seatsLeft > 0} />
          <StatBlock label="REWARD" value={task.reward} />
        </div>

        {/* Villagers already in */}
        <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--surface-2)" }}>
          <div className="t-label" style={{ marginBottom: 8 }}>WHO'S IN · 已加入</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <div style={{ textAlign: "center" }}>
              <div className="avatar" style={{ width: 44, height: 44, margin: "0 auto 4px" }}><VoxelFace who={task.host} /></div>
              <div className="t-label" style={{ fontSize: 9 }}>HOST</div>
            </div>
            {Array.from({ length: task.filled }).map((_, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div className="avatar" style={{ width: 44, height: 44, margin: "0 auto 4px" }}><VoxelFace who="kenji" /></div>
                <div className="t-label" style={{ fontSize: 9, opacity: 0.6 }}>JOINED</div>
              </div>
            ))}
            {/* Your own slot when requested */}
            {myStatus && (
              <div style={{ textAlign: "center" }}>
                <div style={{ position: "relative", width: 44, height: 44, margin: "0 auto 4px" }}>
                  <div className="avatar" style={{ width: 44, height: 44, filter: myStatus === "requested" ? "brightness(0.85) saturate(0.6)" : "none", border: "3px dashed var(--ink)" }}>
                    <VoxelFace who="you" />
                  </div>
                  {myStatus === "requested" && (
                    <div style={{ position: "absolute", top: -6, right: -6, background: "var(--accent)", border: "2px solid var(--ink)", width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 10 }}>hourglass_empty</span>
                    </div>
                  )}
                </div>
                <div className="t-label" style={{ fontSize: 9, color: myStatus === "requested" ? "var(--warning, #c58500)" : "var(--primary)" }}>
                  {myStatus === "requested" ? "WAITING" : "YOU"}
                </div>
              </div>
            )}
            {Array.from({ length: Math.max(0, seatsLeft - (myStatus ? 1 : 0)) }).map((_, i) => (
              <div key={`e${i}`} style={{ textAlign: "center" }}>
                <div style={{ width: 44, height: 44, background: "var(--surface-3)", border: "3px dashed var(--ink)", margin: "0 auto 4px" }} />
                <div className="t-label" style={{ fontSize: 9, opacity: 0.5 }}>OPEN</div>
              </div>
            ))}
          </div>
        </div>

        {/* Brief from host */}
        <div className="block-flat" style={{ padding: 12, marginBottom: 12, background: "var(--secondary-fill)" }}>
          <div className="t-label" style={{ marginBottom: 6 }}>FROM THE HOST · 来自发起人</div>
          <div style={{ fontSize: 14, lineHeight: 1.5, textWrap: "pretty" }}>
            "Free for the next hour. I've hit every cortado within 2km and I'm losing faith. Bring me somewhere I haven't tried — bonus if they know what a gibraltar is."
          </div>
        </div>

        {/* Slot status + CTAs */}
        {myStatus === "requested" && (
          <div className="block" style={{ padding: 12, marginBottom: 10, background: "var(--accent)", border: "4px solid var(--ink)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>hourglass_top</span>
              <div className="t-label">REQUEST SENT · 申请已提交</div>
            </div>
            <div className="t-body-sm" style={{ fontSize: 12, lineHeight: 1.5, marginBottom: 10 }}>
              Waiting for {task.hostName} to confirm. You can withdraw until they accept.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={onMessage} className="btn ghost" style={{ flex: 1 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chat</span> Nudge
              </button>
              <button onClick={() => window.orbitStore.cancelSlot(task.id)} className="btn" style={{ flex: 1, background: "var(--surface)" }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>undo</span> Withdraw · 撤回
              </button>
            </div>
            <div onClick={() => window.orbitStore.acceptSlot(task.id)} style={{ textAlign: "center", marginTop: 8, fontSize: 10, opacity: 0.6, fontFamily: "var(--font-display)", letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer", textDecoration: "underline" }}>
              [demo] simulate host accept
            </div>
          </div>
        )}

        {myStatus === "accepted" && (
          <div className="block" style={{ padding: 12, marginBottom: 10, background: "var(--primary-fill)", border: "4px solid var(--ink)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>check_circle</span>
              <div className="t-label">SLOT CONFIRMED · 已确认</div>
            </div>
            <div className="t-body-sm" style={{ fontSize: 12, lineHeight: 1.5 }}>
              {task.hostName} accepted you in. See you {task.starts.toLowerCase()} at {task.location}.
            </div>
          </div>
        )}

        {!myStatus && (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={onMessage} className="btn ghost" style={{ flex: 1 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chat</span> Ask
            </button>
            <button onClick={() => { window.orbitStore.requestSlot(task.id); }} className="btn primary" style={{ flex: 1.4 }}>
              Take a slot · 占位
            </button>
          </div>
        )}
        {!myStatus && (
          <div className="t-body-sm" style={{ textAlign: "center", fontSize: 10, opacity: 0.55, marginTop: 10 }}>
            {task.hostName} has to accept before the slot is locked.
          </div>
        )}
      </div>
    </>
  );
}

function ScreenCompose({ onBack, onPost }) {
  const [slot, setSlot] = useState("COFFEE QUEST");
  const [ask, setAsk] = useState("");
  const [where, setWhere] = useState("Sanlitun");
  const [when, setWhen] = useState("Next 2 hrs");
  const [seats, setSeats] = useState(2);
  const [visible, setVisible] = useState("3+ shared");
  const [aiIdea, setAiIdea] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const slots = [
    { id: "COFFEE QUEST", icon: "local_cafe", cn: "咖啡" },
    { id: "FOOD RAID", icon: "restaurant", cn: "觅食" },
    { id: "JAM SESSION", icon: "music_note", cn: "即兴" },
    { id: "SCOUTING RUN", icon: "bolt", cn: "路演" },
    { id: "READ + TALK", icon: "menu_book", cn: "共读" },
    { id: "CITY WALK", icon: "directions_walk", cn: "漫步" },
  ];
  const whereOptions = ["Sanlitun", "Gulou", "Wudaoying", "798 Art District", "Wangjing", "Chaoyang Park"];
  const whenOptions = ["Next 1 hr", "Next 2 hrs", "Tonight", "Tomorrow AM", "This weekend"];
  const visOptions = ["Everyone", "3+ shared", "4+ shared", "Previously met"];

  const askAI = async () => {
    if (!aiIdea.trim()) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const prompt = `The user wants to organize a hangout. Their vague idea: "${aiIdea}"
Return a JSON object with these keys:
- slot: one of ${slots.map(s => `"${s.id}"`).join(", ")}
- ask: a punchy one-line invite (max 60 chars, English with 中文 hint)
- where: a Beijing neighborhood (short, like "Gulou")
- when: short time frame like "Next 2 hrs"
- seats: number 1-6
- reason: one sentence on why this framing works (max 80 chars)
Return ONLY valid JSON, no markdown.`;
      const raw = await window.claude.complete(prompt);
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setAiResult(parsed);
    } catch (e) {
      setAiResult({ error: "Couldn't parse. Try rephrasing." });
    }
    setAiLoading(false);
  };

  const applyAI = () => {
    if (!aiResult || aiResult.error) return;
    if (aiResult.slot && slots.find(s => s.id === aiResult.slot)) setSlot(aiResult.slot);
    if (aiResult.ask) setAsk(aiResult.ask);
    if (aiResult.where) setWhere(aiResult.where);
    if (aiResult.when) setWhen(aiResult.when);
    if (typeof aiResult.seats === "number") setSeats(Math.max(1, Math.min(6, aiResult.seats)));
    setAiResult(null);
    setAiIdea("");
  };

  const doPost = () => {
    const slotMeta = slots.find(s => s.id === slot);
    window.orbitStore.addUserTask({
      title: ask || "Untitled quest",
      cn: slotMeta?.cn || "",
      slot, icon: slotMeta?.icon || "bolt",
      where, when, seats, visible,
    });
    onPost && onPost();
  };

  return (
    <>
      <StatusBar />
      <TopBar title="POST A QUEST" cn="发布任务"
        left={<button className="icon-btn" onClick={onBack}><span className="material-symbols-outlined">close</span></button>}
        right={<button className="icon-btn" onClick={doPost}><span className="material-symbols-outlined">send</span></button>} />
      <div className="scroll-y" style={{ padding: 14 }}>

        {/* AI helper */}
        <div className="block block-shadow" style={{ padding: 12, marginBottom: 14, background: "var(--accent-fill)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>auto_awesome</span>
            <div className="t-label" style={{ fontSize: 10 }}>NOT SURE? · AI ASSIST · 没想法？</div>
          </div>
          <input
            value={aiIdea}
            onChange={(e) => setAiIdea(e.target.value)}
            placeholder='"I want company but not noisy"'
            style={{ width: "100%", padding: "8px 10px", background: "var(--surface)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 12, outline: "none", boxSizing: "border-box", marginBottom: 6 }}
          />
          <button onClick={askAI} disabled={aiLoading || !aiIdea.trim()} className="btn" style={{ width: "100%", fontSize: 11, padding: "7px 10px", opacity: (aiLoading || !aiIdea.trim()) ? 0.5 : 1 }}>
            {aiLoading ? "Thinking…" : "✨ Shape it into a quest"}
          </button>
          {aiResult && !aiResult.error && (
            <div className="block-inset" style={{ padding: 10, marginTop: 8, background: "var(--surface)" }}>
              <div className="t-label" style={{ fontSize: 9, opacity: 0.6, marginBottom: 4 }}>SUGGESTION</div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{aiResult.ask}</div>
              <div className="t-body-sm" style={{ fontSize: 10, opacity: 0.7, marginBottom: 6 }}>
                {aiResult.slot} · {aiResult.where} · {aiResult.when} · {aiResult.seats} seats
              </div>
              {aiResult.reason && <div className="t-body-sm" style={{ fontSize: 10, opacity: 0.6, fontStyle: "italic", marginBottom: 8 }}>" {aiResult.reason} "</div>}
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={applyAI} className="chip" style={{ background: "var(--primary)", color: "#fff", cursor: "pointer", flex: 1 }}>✓ Use this</button>
                <button onClick={() => setAiResult(null)} className="chip" style={{ cursor: "pointer" }}>Skip</button>
              </div>
            </div>
          )}
          {aiResult?.error && <div className="t-body-sm" style={{ fontSize: 10, marginTop: 6, color: "var(--danger)" }}>{aiResult.error}</div>}
        </div>

        <div className="t-label" style={{ marginBottom: 8 }}>1 · SLOT TYPE · 任务类型</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 14 }}>
          {slots.map(s => (
            <button key={s.id} onClick={() => setSlot(s.id)} className={slot === s.id ? "block block-shadow" : "block-flat"}
              style={{ padding: "10px 4px", cursor: "pointer", background: slot === s.id ? "var(--primary-fill)" : "var(--surface)", textAlign: "center" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 22 }}>{s.icon}</span>
              <div className="t-label" style={{ fontSize: 8, marginTop: 3 }}>{s.id}</div>
              <div className="t-body-sm" style={{ fontSize: 9, opacity: 0.65 }}>{s.cn}</div>
            </button>
          ))}
        </div>

        <div className="t-label" style={{ marginBottom: 6 }}>2 · THE ASK · 你想做什么</div>
        <textarea
          value={ask}
          onChange={(e) => setAsk(e.target.value)}
          placeholder="Find me a cortado better than Metal Hands · 求一杯更好的"
          rows={2}
          className="block-inset"
          style={{ width: "100%", padding: 10, marginBottom: 12, background: "var(--surface)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 13, resize: "none", outline: "none", boxSizing: "border-box" }}
        />

        <div className="t-label" style={{ marginBottom: 8 }}>3 · LOGISTICS · 细节</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
          <PickerField label="WHERE · 地点" value={where} options={whereOptions} onChange={setWhere} />
          <PickerField label="WHEN · 时间" value={when} options={whenOptions} onChange={setWhen} />
          <div className="block-flat" style={{ padding: 10 }}>
            <div className="t-label" style={{ fontSize: 9, opacity: 0.6 }}>SEATS · 座位</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
              <button onClick={() => setSeats(Math.max(1, seats - 1))} style={{ width: 22, height: 22, border: "2px solid var(--ink)", background: "var(--surface)", cursor: "pointer", fontWeight: 700 }}>−</button>
              <div className="t-h3" style={{ fontSize: 16, minWidth: 16, textAlign: "center" }}>{seats}</div>
              <button onClick={() => setSeats(Math.min(6, seats + 1))} style={{ width: 22, height: 22, border: "2px solid var(--ink)", background: "var(--surface)", cursor: "pointer", fontWeight: 700 }}>+</button>
            </div>
          </div>
          <PickerField label="VISIBLE TO · 可见" value={visible} options={visOptions} onChange={setVisible} />
        </div>

        <button onClick={doPost} className="btn primary full" disabled={!ask.trim()} style={{ opacity: ask.trim() ? 1 : 0.4 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>rocket_launch</span>
          Drop the quest · 发布
        </button>
        <div className="t-body-sm" style={{ textAlign: "center", fontSize: 10, opacity: 0.55, marginTop: 10 }}>
          Posts expire in 2 hours unless you extend.
        </div>
      </div>
    </>
  );
}

function PickerField({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="block-flat" style={{ padding: 10, position: "relative" }}>
      <div className="t-label" style={{ fontSize: 9, opacity: 0.6 }}>{label}</div>
      <button onClick={() => setOpen(v => !v)} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left", width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="t-h3" style={{ fontSize: 13 }}>{value}</span>
        <span className="material-symbols-outlined" style={{ fontSize: 14, opacity: 0.5 }}>{open ? "expand_less" : "expand_more"}</span>
      </button>
      {open && (
        <div style={{ position: "absolute", top: "100%", left: -3, right: -3, marginTop: 4, background: "var(--surface)", border: "3px solid var(--ink)", zIndex: 10, boxShadow: "3px 3px 0 var(--ink)" }}>
          {options.map(opt => (
            <button key={opt} onClick={() => { onChange(opt); setOpen(false); }} style={{ display: "block", width: "100%", padding: "8px 10px", textAlign: "left", background: opt === value ? "var(--primary-fill)" : "var(--surface)", border: "none", borderBottom: "2px solid var(--ink)", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 12 }}>{opt}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MESSAGES — list + thread
   ═══════════════════════════════════════════════════════════ */
function ScreenMessages({ onNav, onOpenThread }) {
  const s = window.useOrbitStore();
  const [query, setQuery] = useState("");
  const [seg, setSeg] = useState("all"); // all | chats | system
  const [showSearch, setShowSearch] = useState(false);
  const threads = THREADS.map(t => ({
    ...t,
    unread: s.threadsRead[t.id] ? 0 : t.unread,
    status: s.requestStatus[t.id], // for accept/reject state
  }));
  const segmented = threads.filter(t => seg === "all" ? true : seg === "chats" ? t.kind !== "system" : t.kind === "system");
  const filtered = segmented.filter(t => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return [t.name, t.title, t.last, t.cn].filter(Boolean).some(x => x.toLowerCase().includes(q));
  });
  return (
    <>
      <StatusBar />
      <div className="scroll-y">
        {/* Inline header */}
        <div style={{ padding: "8px 14px 10px", display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div className="t-label" style={{ opacity: 0.55, marginBottom: 2 }}>消息</div>
            <div className="t-h1" style={{ fontSize: 28 }}>Messages</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => setShowSearch(v => !v)} className="icon-btn" style={{ width: 36, height: 36, border: "3px solid var(--ink)", background: showSearch ? "var(--primary-fill)" : "var(--surface)", cursor: "pointer" }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>search</span></button>
          </div>
        </div>

        {/* Search bar */}
        {showSearch && (
          <div style={{ padding: "0 14px 10px" }}>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name · place · keyword · 搜索"
              className="block-inset"
              style={{ width: "100%", padding: "10px 12px", background: "var(--surface)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 13, outline: "none", boxSizing: "border-box" }}
            />
          </div>
        )}

        {/* Segmented */}
        <div style={{ padding: "0 14px 10px", display: "flex", gap: 6 }}>
          {[
            { id: "all", label: "All · 全部" },
            { id: "chats", label: "Chats · 对话" },
            { id: "system", label: "System · 系统" },
          ].map(x => (
            <button key={x.id} onClick={() => setSeg(x.id)} className="chip" style={{ cursor: "pointer", background: seg === x.id ? "var(--ink)" : "var(--surface)", color: seg === x.id ? "var(--surface)" : "var(--ink)" }}>{x.label}</button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: 30, textAlign: "center", opacity: 0.6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 32, opacity: 0.4 }}>search_off</span>
            <div className="t-h3" style={{ marginTop: 6, fontSize: 14 }}>Nothing matches · 无匹配</div>
          </div>
        ) : (
          filtered.map(t => <ThreadRow key={t.id} thread={t} onOpen={() => { window.orbitStore.markThreadRead(t.id); onOpenThread(t); }} onAccept={() => window.orbitStore.setRequestStatus(t.id, "accepted")} onReject={() => window.orbitStore.setRequestStatus(t.id, "rejected")} />)
        )}
      </div>
      <BottomNav active="messages" onNav={onNav} msgBadge={threads.reduce((n, t) => n + (t.unread || 0), 0)} discoverBadge={3} />
    </>
  );
}

function ThreadRow({ thread, onOpen, onAccept, onReject }) {
  const isSystem = thread.kind === "system";
  const status = thread.status;
  return (
    <div role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }} style={{
      display: "flex", gap: 12, padding: "12px 14px", alignItems: "flex-start",
      width: "100%", background: thread.unread ? "var(--surface)" : "transparent",
      borderBottom: "3px solid var(--ink)",
      cursor: "pointer", textAlign: "left", boxSizing: "border-box",
    }}>
      {isSystem ? (
        <div style={{ width: 44, height: 44, background: thread.action ? "var(--accent)" : "var(--primary-fill)", border: "3px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 22 }}>{thread.systemIcon}</span>
        </div>
      ) : (
        <div className="avatar" style={{ width: 44, height: 44 }}><VoxelFace who={thread.who} /></div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 3 }}>
          <span className="t-h3" style={{ fontSize: 14 }}>{isSystem ? thread.title : thread.name}</span>
          {!isSystem && <span className="t-label" style={{ fontSize: 9, opacity: 0.55 }}>{thread.cn}</span>}
          <span style={{ flex: 1 }} />
          <span className="t-label" style={{ fontSize: 9, opacity: 0.55 }}>{thread.time}</span>
        </div>
        <div className="t-body-sm" style={{ fontSize: 12, opacity: thread.unread ? 0.9 : 0.6, lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
          {thread.last}
        </div>
        {thread.action && !status && (
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <button onClick={(e) => { e.stopPropagation(); onAccept && onAccept(); }} className="chip" style={{ background: "var(--primary)", color: "#fff", cursor: "pointer" }}>✓ Accept · 接受</button>
            <button onClick={(e) => { e.stopPropagation(); onReject && onReject(); }} className="chip" style={{ cursor: "pointer" }}>✕ Decline · 拒绝</button>
          </div>
        )}
        {thread.action && status === "accepted" && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 8, padding: "4px 8px", background: "var(--primary)", color: "#fff", border: "2px solid var(--ink)", fontSize: 10, fontFamily: "var(--font-display)", fontWeight: 700 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 12 }}>check</span>ACCEPTED · 已接受
          </div>
        )}
        {thread.action && status === "rejected" && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 8, padding: "4px 8px", background: "var(--surface-3)", border: "2px solid var(--ink)", fontSize: 10, fontFamily: "var(--font-display)", fontWeight: 700, opacity: 0.6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 12 }}>close</span>DECLINED · 已拒绝
          </div>
        )}
      </div>
      {thread.unread > 0 && !thread.action && (
        <div style={{ width: 22, height: 22, background: "var(--danger)", color: "#fff", border: "2px solid var(--ink)", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{thread.unread}</div>
      )}
    </div>
  );
}

function ScreenThread({ thread, onBack }) {
  if (!thread) return null;
  const isSystem = thread.kind === "system";
  // Seed per-thread message array so every thread has a fresh convo
  const seed = React.useMemo(() => {
    if (isSystem) return [];
    const seeds = {
      mira: [
        { side: "them", text: "Hey! Is this the cortado quest person? 👀" },
        { side: "me",   text: "Yeah haha — I'm 3 min from Metal Hands rn" },
        { side: "them", text: "Perfect. Window seat, blue sweater. Bring your ranking list." },
        { side: "me",   text: "Deal. My current top 3: Metal Hands, Lobster, Soloist." },
        { side: "them", text: thread.last },
      ],
      kenji: [
        { side: "them", text: "Heard you play guitar?" },
        { side: "me",   text: "A bit — mostly post-rock textures." },
        { side: "them", text: thread.last },
      ],
      zoe: [
        { side: "them", text: thread.last },
      ],
    };
    return seeds[thread.who] || [{ side: "them", text: thread.last }];
  }, [thread]);
  const [msgs, setMsgs] = useState(seed);
  const [draft, setDraft] = useState("");
  const scrollRef = React.useRef(null);
  const send = () => {
    const t = draft.trim();
    if (!t) return;
    const newMsgs = [...msgs, { side: "me", text: t }];
    setMsgs(newMsgs);
    setDraft("");
    // simulate reply
    setTimeout(() => {
      const replies = [
        "haha okay 😂",
        "nice — see you soon",
        "bet. bring snacks.",
        "omw · 马上到",
        "sounds good to me",
      ];
      setMsgs(m => [...m, { side: "them", text: replies[Math.floor(Math.random() * replies.length)] }]);
    }, 900);
  };
  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [msgs]);
  return (
    <>
      <StatusBar />
      <TopBar title={isSystem ? "SYSTEM" : (thread.name || "CHAT").toUpperCase()} cn={isSystem ? "系统通知" : thread.cn}
        left={<button className="icon-btn" onClick={onBack}><span className="material-symbols-outlined">arrow_back</span></button>} />
      <div ref={scrollRef} className="scroll-y" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        {isSystem ? (
          <SystemThreadBody thread={thread} />
        ) : (
          <>
            <div style={{ textAlign: "center", margin: "6px 0 10px" }}>
              <span className="chip" style={{ background: "var(--primary-fill)" }}>MATCHED VIA {(thread.matchedVia || "COFFEE QUEST")} · 通过任务配对</span>
            </div>
            {msgs.map((m, i) => <Bubble key={i} side={m.side} who={thread.who}>{m.text}</Bubble>)}
          </>
        )}
      </div>
      {!isSystem && (
        <div style={{ borderTop: "4px solid var(--ink)", padding: 10, display: "flex", gap: 8, background: "var(--surface-3)" }}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") send(); }}
            placeholder="Type a message · 输入消息…"
            className="block-inset"
            style={{ flex: 1, padding: "10px 12px", background: "var(--surface)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 13, outline: "none" }}
          />
          <button onClick={send} className="btn primary" style={{ padding: "10px 14px", opacity: draft.trim() ? 1 : 0.5 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>send</span>
          </button>
        </div>
      )}
    </>
  );
}

function ChatThreadBody() { return null; /* inlined above */ }

function Bubble({ side, who, children }) {
  const me = side === "me";
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexDirection: me ? "row-reverse" : "row" }}>
      {!me && who && <div className="avatar" style={{ width: 32, height: 32 }}><VoxelFace who={who} /></div>}
      <div className="block-flat" style={{
        maxWidth: "75%", padding: "8px 12px",
        background: me ? "var(--primary-fill)" : "var(--surface-2)",
        border: "3px solid var(--ink)",
      }}>
        <div style={{ fontSize: 14, lineHeight: 1.4 }}>{children}</div>
      </div>
    </div>
  );
}

function SystemThreadBody({ thread }) {
  const formed = thread.id === "m2";
  const request = thread.id === "m4";
  const disbanded = thread.id === "m5";
  const [rescheduling, setRescheduling] = React.useState(false);
  const [newTime, setNewTime] = React.useState("Tomorrow · 3:00 PM");
  const [newPlace, setNewPlace] = React.useState("Blue Bottle · 三里屯");
  const [newNote, setNewNote] = React.useState("Same crew, new time. Still down?");
  const [rescheduled, setRescheduled] = React.useState(false);
  return (
    <>
      <div className="block block-shadow" style={{ padding: 14, background: formed ? "var(--primary-fill)" : request ? "var(--accent)" : "var(--surface-2)" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
          <div style={{ width: 44, height: 44, background: "var(--surface)", border: "3px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="material-symbols-outlined">{thread.systemIcon}</span>
          </div>
          <div>
            <div className="t-label">{thread.title}</div>
            <div className="t-body-sm" style={{ opacity: 0.7 }}>{thread.time} ago</div>
          </div>
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.5, marginBottom: 10 }}>{thread.last}</div>

        {formed && (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <div className="avatar" style={{ width: 48, height: 48 }}><VoxelFace who="kenji" /></div>
              <div className="avatar" style={{ width: 48, height: 48 }}><VoxelFace who="you" /></div>
              <div className="avatar" style={{ width: 48, height: 48 }}><VoxelFace who="zoe" /></div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="btn primary" style={{ flex: 1, padding: "10px 12px", fontSize: 11 }}>Open group chat</button>
              <button className="btn" style={{ flex: 1, padding: "10px 12px", fontSize: 11 }}>Directions · 导航</button>
            </div>
          </>
        )}
        {request && (
          <>
            <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderTop: "3px solid var(--ink)" }}>
              <div className="avatar" style={{ width: 44, height: 44 }}><VoxelFace who="zoe" /></div>
              <div style={{ flex: 1 }}>
                <div className="t-h3" style={{ fontSize: 14 }}>Nadia · LVL 3</div>
                <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.7, display: "flex", alignItems: "center", gap: 5 }}><FitPips pct={82} size={6} /><span>· 5 shared places</span></div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="btn primary" style={{ flex: 1, padding: "10px 12px", fontSize: 11 }}>Accept · 接受</button>
              <button className="btn" style={{ flex: 1, padding: "10px 12px", fontSize: 11 }}>Decline · 拒绝</button>
            </div>
          </>
        )}
        {disbanded && !rescheduling && !rescheduled && (
          <button onClick={() => setRescheduling(true)} className="btn primary" style={{ padding: "10px 12px", fontSize: 11, width: "100%" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit_calendar</span>
            Reschedule quest · 重发任务
          </button>
        )}
        {disbanded && rescheduled && (
          <div className="block-flat" style={{ padding: 10, background: "var(--primary-fill)", display: "flex", alignItems: "center", gap: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>check_circle</span>
            <div style={{ flex: 1 }}>
              <div className="t-label" style={{ fontSize: 9 }}>RE-POSTED · 已重发</div>
              <div className="t-body-sm" style={{ fontSize: 11 }}>{newTime} · {newPlace}</div>
            </div>
          </div>
        )}
        {disbanded && rescheduling && (
          <div className="block-flat" style={{ padding: 12, background: "var(--surface)", border: "3px solid var(--ink)" }}>
            <div className="t-label" style={{ marginBottom: 8 }}>ADJUST DETAILS · 修改细节</div>

            <div style={{ marginBottom: 8 }}>
              <div className="t-label" style={{ fontSize: 9, opacity: 0.6, marginBottom: 4 }}>WHEN · 时间</div>
              <input value={newTime} onChange={(e) => setNewTime(e.target.value)} style={{ width: "100%", padding: "8px 10px", border: "3px solid var(--ink)", background: "var(--surface-2)", fontFamily: "var(--font-body)", fontSize: 12, boxSizing: "border-box" }} />
              <div style={{ display: "flex", gap: 4, marginTop: 4, flexWrap: "wrap" }}>
                {["In 1 hour", "Tonight · 8 PM", "Tomorrow · 3 PM", "Sat · 11 AM"].map(t => (
                  <button key={t} onClick={() => setNewTime(t)} className="chip" style={{ fontSize: 9, padding: "3px 6px", cursor: "pointer", background: newTime === t ? "var(--ink)" : "var(--surface)", color: newTime === t ? "var(--surface)" : "var(--ink)" }}>{t}</button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 8 }}>
              <div className="t-label" style={{ fontSize: 9, opacity: 0.6, marginBottom: 4 }}>WHERE · 地点</div>
              <input value={newPlace} onChange={(e) => setNewPlace(e.target.value)} style={{ width: "100%", padding: "8px 10px", border: "3px solid var(--ink)", background: "var(--surface-2)", fontFamily: "var(--font-body)", fontSize: 12, boxSizing: "border-box" }} />
            </div>

            <div style={{ marginBottom: 10 }}>
              <div className="t-label" style={{ fontSize: 9, opacity: 0.6, marginBottom: 4 }}>NOTE · 备注</div>
              <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} rows={2} style={{ width: "100%", padding: "8px 10px", border: "3px solid var(--ink)", background: "var(--surface-2)", fontFamily: "var(--font-body)", fontSize: 12, boxSizing: "border-box", resize: "none" }} />
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => setRescheduling(false)} className="btn" style={{ flex: 1, fontSize: 11, padding: "8px 10px" }}>Cancel</button>
              <button onClick={() => { setRescheduled(true); setRescheduling(false); }} className="btn primary" style={{ flex: 1.3, fontSize: 11, padding: "8px 10px" }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>send</span>
                Re-post · 发布
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

window.ORBIT_DISCOVER = { ScreenDiscover, ScreenTaskDetail, ScreenCompose, ScreenMessages, ScreenThread };
Object.assign(window, { ScreenDiscover, ScreenTaskDetail, ScreenCompose, ScreenMessages, ScreenThread });

/* ─── Discover AI Agent — surfaces shared points + recommends villagers ─── */
function DiscoverAIAgent() {
  const [prompt, setPrompt] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState(null);
  const [expanded, setExpanded] = React.useState(true);

  // pre-computed baseline recs (always shown)
  const baseline = [
    { who: "mira", name: "Mira", shared: ["☕ Blue Bottle regular", "📖 Ted Chiang fan", "✍️ Writes longform"], reason: "3 overlaps with your Interest Blocks" },
    { who: "kenji", name: "Kenji", shared: ["🎸 Post-rock", "📷 Film photo"], reason: "Both tagged Mogwai · shoots 35mm" },
    { who: "zoe", name: "Zoe", shared: ["🍜 Noodle hunter", "☕ Specialty coffee"], reason: "Visited Zhang's Noodles 4× this month" },
  ];

  const ask = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const text = await window.claude.complete({
        messages: [{
          role: "user",
          content: `You are Orbit's match agent. User's interests: specialty coffee, Ted Chiang, writing, noodles, film photography, post-rock. User asks: "${prompt}". Pick ONE villager from: Mira (editor, coffee, Ted Chiang, books), Kenji (drummer, post-rock, film photo), Zoe (VC, coffee, noodles), Nadia (chef, noodles). Respond with JSON only: {"who":"mira|kenji|zoe|nadia","name":"","shared":["emoji + short tag","..."],"reason":"one short sentence why"}`
        }]
      });
      const match = text.match(/\{[\s\S]*\}/);
      if (match) setResult(JSON.parse(match[0]));
      else setResult({ error: true });
    } catch (e) { setResult({ error: true }); }
    setLoading(false);
  };

  return (
    <div className="block block-shadow" style={{ padding: 12, marginBottom: 14, background: "var(--accent-fill)" }}>
      <div onClick={() => setExpanded(v => !v)} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", marginBottom: expanded ? 10 : 0 }}>
        <div style={{ width: 28, height: 28, background: "var(--ink)", border: "2px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--accent)" }}>auto_awesome</span>
        </div>
        <div style={{ flex: 1 }}>
          <div className="t-label" style={{ fontSize: 9, opacity: 0.7 }}>ORBIT AI · 发现代理</div>
          <div className="t-h3" style={{ fontSize: 13 }}>People you'll want to meet</div>
        </div>
        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{expanded ? "expand_less" : "expand_more"}</span>
      </div>

      {expanded && (
        <>
          <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.75, marginBottom: 8, lineHeight: 1.5 }}>
            Based on your Interest Blocks + Waypoints, these villagers share the most with you right now:
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
            {baseline.map((m, i) => <AIMatchRow key={i} m={m} />)}
          </div>

          {/* Ask box */}
          <div className="block-inset" style={{ padding: 10, background: "var(--surface)" }}>
            <div className="t-label" style={{ fontSize: 9, opacity: 0.6, marginBottom: 6 }}>ASK · 问一问</div>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") ask(); }}
              placeholder={`"Who'd I vibe with at a bookshop?"`}
              style={{ width: "100%", padding: "8px 10px", background: "var(--surface-2)", border: "3px solid var(--ink)", fontFamily: "var(--font-body)", fontSize: 12, outline: "none", boxSizing: "border-box", marginBottom: 6 }}
            />
            <button onClick={ask} disabled={loading || !prompt.trim()} className="btn" style={{ width: "100%", fontSize: 11, padding: "7px 10px", opacity: (loading || !prompt.trim()) ? 0.5 : 1 }}>
              {loading ? "Thinking…" : "✨ Find my match"}
            </button>
            {result && !result.error && (
              <div style={{ marginTop: 8 }}>
                <div className="t-label" style={{ fontSize: 9, opacity: 0.6, marginBottom: 4 }}>SUGGESTION</div>
                <AIMatchRow m={result} />
              </div>
            )}
            {result && result.error && (
              <div className="t-body-sm" style={{ fontSize: 11, opacity: 0.6, marginTop: 6 }}>Try again — agent hiccup.</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function AIMatchRow({ m }) {
  return (
    <div className="block-flat" style={{ padding: 8, background: "var(--surface)", display: "flex", gap: 8, alignItems: "flex-start" }}>
      <div className="avatar" style={{ width: 36, height: 36, flexShrink: 0 }}><VoxelFace who={m.who} /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 3 }}>
          <span className="t-h3" style={{ fontSize: 13 }}>{m.name}</span>
          <span className="t-label" style={{ fontSize: 8, opacity: 0.55 }}>{m.reason}</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {(m.shared || []).map((s, i) => (
            <span key={i} className="chip" style={{ fontSize: 9, padding: "2px 6px", background: "var(--primary-fill)" }}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { DiscoverAIAgent, AIMatchRow });
