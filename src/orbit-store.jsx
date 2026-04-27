/* global React */
/* Tiny global store — met counts, hi counts, material, slot requests, read threads, proximity popups. */

const { useSyncExternalStore } = React;

const listeners = new Set();
let state = {
  // who-id → { met: 3, hi: 5, lastMetAt: "Apr 12" }
  relations: {
    mira:   { met: 3, hi: 5, lastMetAt: "Last week" },
    kenji:  { met: 2, hi: 3, lastMetAt: "2 days ago" },
    zoe:    { met: 1, hi: 2, lastMetAt: "1 week ago" },
    nadia:  { met: 0, hi: 1, lastMetAt: null },
    rio:    { met: 0, hi: 0, lastMetAt: null },
    lex:    { met: 0, hi: 0, lastMetAt: null },
  },
  material: "stone", // id from crafting palette
  // taskId → { status: "requested" | "accepted" | null, requestedAt: ts }
  slotRequests: {},
  // threadId → true once opened
  threadsRead: {},
  // threadId → "accepted" | "rejected" — for Accept/Reject on system requests
  requestStatus: {},
  // user-composed quests (appear at top of Discover)
  userTasks: [],
  // profile fields user can edit
  profile: { name: "You", cn: "你", age: 27, job: "Writer", bio: "Writing a book about third places. Lives on espresso and walks.", linked: { wechat: "", rednote: "", douyin: "" } },
  // interest chips (emoji + text) shown on profile — editable
  interests: [
    { id: "i1", text: "☕ Specialty coffee", variant: "fill" },
    { id: "i2", text: "📖 Ted Chiang", variant: null },
    { id: "i3", text: "✍️ Writing", variant: "secondary" },
    { id: "i4", text: "🍜 Noodle hunter", variant: null },
    { id: "i5", text: "📷 Film photography", variant: null },
    { id: "i6", text: "🎸 Post-rock", variant: "fill" },
  ],
  // favorite waypoints
  waypoints: [
    { id: "w1", icon: "local_cafe", name: "Metal Hands Coffee", detail: "5★ · 12 visits" },
    { id: "w2", icon: "menu_book", name: "The Bookworm", detail: "Monthly · writing spot" },
    { id: "w3", icon: "restaurant", name: "Zhang's Noodles", detail: "Tang Bao + Chili oil" },
  ],
  // has the current proximity popup been dismissed this session
  proximityDismissed: false,
};

function emit() {
  state = { ...state };
  listeners.forEach(fn => fn());
}

const store = {
  get: () => state,
  subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },

  addHi: (who) => {
    const r = state.relations[who] || { met: 0, hi: 0, lastMetAt: null };
    state.relations[who] = { ...r, hi: r.hi + 1 };
    emit();
  },
  addMet: (who, where) => {
    const r = state.relations[who] || { met: 0, hi: 0, lastMetAt: null };
    state.relations[who] = { ...r, met: r.met + 1, lastMetAt: "Just now" + (where ? ` · ${where}` : "") };
    emit();
  },
  setMaterial: (id) => { state.material = id; emit(); },

  requestSlot: (taskId) => {
    state.slotRequests[taskId] = { status: "requested", at: Date.now() };
    emit();
  },
  cancelSlot: (taskId) => {
    delete state.slotRequests[taskId];
    emit();
  },
  acceptSlot: (taskId) => {
    if (state.slotRequests[taskId]) {
      state.slotRequests[taskId].status = "accepted";
      emit();
    }
  },

  markThreadRead: (id) => { state.threadsRead[id] = true; emit(); },
  setRequestStatus: (threadId, status) => { state.requestStatus[threadId] = status; emit(); },
  addUserTask: (task) => { state.userTasks = [{ ...task, id: "u" + Date.now(), userPosted: true }, ...state.userTasks]; emit(); },
  updateProfile: (patch) => { state.profile = { ...state.profile, ...patch }; emit(); },
  updateLinked: (platform, handle) => { state.profile = { ...state.profile, linked: { ...state.profile.linked, [platform]: handle } }; emit(); },
  addInterest: (text) => { state.interests = [...state.interests, { id: "i" + Date.now(), text, variant: null }]; emit(); },
  updateInterest: (id, text) => { state.interests = state.interests.map(i => i.id === id ? { ...i, text } : i); emit(); },
  removeInterest: (id) => { state.interests = state.interests.filter(i => i.id !== id); emit(); },
  addWaypoint: (wp) => { state.waypoints = [...state.waypoints, { ...wp, id: "w" + Date.now() }]; emit(); },
  updateWaypoint: (id, patch) => { state.waypoints = state.waypoints.map(w => w.id === id ? { ...w, ...patch } : w); emit(); },
  removeWaypoint: (id) => { state.waypoints = state.waypoints.filter(w => w.id !== id); emit(); },
  dismissProximity: () => { state.proximityDismissed = true; emit(); },
  resetProximity: () => { state.proximityDismissed = false; emit(); },
};

function useOrbitStore() {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

window.orbitStore = store;
window.useOrbitStore = useOrbitStore;
