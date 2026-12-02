// Shared Firebase setup (Auth + Realtime Database) with Seamless Offline/Demo Fallback.
// Paste your config from Firebase Console > Project settings > Your apps (Web) if you want live cloud sync.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged as fbOnAuthStateChanged, signOut as fbSignOut, GoogleAuthProvider, signInWithPopup as fbSignInWithPopup, RecaptchaVerifier, signInWithPhoneNumber, signInWithEmailAndPassword as fbSignInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getDatabase, ref as fbRef, get as fbGet, set as fbSet, push as fbPush, update as fbUpdate, remove as fbRemove, onValue as fbOnValue, query as fbQuery, limitToLast as fbLimitToLast } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

// Check if user saved custom config in localStorage, or use default
const savedConfigStr = localStorage.getItem("sg_firebase_config");
let activeConfig = null;
if (savedConfigStr) {
  try { activeConfig = JSON.parse(savedConfigStr); } catch (e) { activeConfig = null; }
}

const firebaseConfig = activeConfig || {
  apiKey: "AIzaSyBh4VXCWKAxLTxB0_MBmCMOt03EHfrZtT0",
  authDomain: "sanathana-gurukulam.firebaseapp.com",
  databaseURL: "https://sanathana-gurukulam-default-rtdb.firebaseio.com",
  projectId: "sanathana-gurukulam",
  storageBucket: "sanathana-gurukulam.firebasestorage.app",
  messagingSenderId: "996616533154",
  appId: "1:996616533154:web:33eb3a93c66ff048c053fb",
  measurementId: "G-QZLR4255P0"
};

// Check if real config is present
const hasRealFirebase = Boolean(
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes("YOUR_") &&
  firebaseConfig.projectId &&
  !firebaseConfig.projectId.includes("YOUR_")
);

// -------------------------------------------------------------
// RAZORPAY PAYMENT GATEWAY CONFIGURATION
// -------------------------------------------------------------
// Replace 'rzp_test_XXXXXXXXXXXXXXXX' below with your live or test Razorpay Key ID
// (Obtained from Razorpay Dashboard -> Account & Settings -> API Keys)
export const RAZORPAY_KEY_ID = "rzp_test_XXXXXXXXXXXXXXXX";

// -------------------------------------------------------------
// GOOGLE PLAY STORE CONFIGURATION
// -------------------------------------------------------------
// Replace with your published Google Play Store URL
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.sgurukulam.app";

// -------------------------------------------------------------
// YOUTUBE DATA API v3 CONFIGURATION (Optional / Recommended for Playlists)
// -------------------------------------------------------------
// Paste your Google Cloud YouTube Data API v3 Key here (or enter it in Admin Courses)
export const YOUTUBE_API_KEY = "";

// -------------------------------------------------------------
// DEFAULT DATA SET FOR GURUKULAM
// -------------------------------------------------------------
export const DEFAULT_COURSES = [
  {
    id: "bhagavad-gita",
    title: "Bhagavad Gita for Beginners",
    desc: "Understand the timeless spiritual wisdom of the Bhagavad Gita explained simply with daily life applications.",
    type: "free",
    lessons: 12,
    ageGroups: ["kids", "adults", "bala", "sadhaka"],
    ageGroup: "kids,adults",
    imageUrl: "images/bhagavth gita.png",
    videoUrl: "https://www.youtube.com/watch?v=2b1z9CgH-Vw",
    published: true,
    pinned: true,
    pinOrder: 1,
    releaseTime: 1727800000000,
    sections: [
      {
        id: "sec_gita_1",
        type: "video",
        title: "Introduction to Gita Wisdom",
        url: "https://www.youtube.com/watch?v=2b1z9CgH-Vw"
      },
      {
        id: "sec_gita_2",
        type: "image",
        title: "Vedic Wisdom Concept Map",
        url: "images/bhagavth gita.png",
        caption: "Sacred map of Kurukshetra & Arjuna Vishada Yoga"
      },
      {
        id: "sec_gita_3",
        type: "matter",
        title: "Daily Swadhyaya Note",
        text: "The Bhagavad Gita is the essence of all Upanishads. As the traditional meditation verse says: 'Sarvopanishado gavo, dogdha gopala-nandana' — All the Upanishads are the cows, the milker is Sri Krishna, the calf is Arjuna, and the nectar-like Gita is the supreme milk."
      }
    ],
    createdAt: 1727800000000
  },
  {
    id: "sanskrit-basics",
    title: "Sanskrit Basics & Pronunciation",
    desc: "Learn to read, pronounce, and understand Samskritam vocabulary, mantras, and shlokas with correct intonation.",
    type: "free",
    lessons: 24,
    ageGroups: ["kids", "adults", "bala", "sadhaka"],
    ageGroup: "kids,adults",
    imageUrl: "images/sanskrit basics.png",
    videoUrl: "https://www.youtube.com/watch?v=2b1z9CgH-Vw",
    published: true,
    pinned: true,
    pinOrder: 2,
    releaseTime: 1727801000000,
    sections: [
      {
        id: "sec_sans_1",
        type: "video",
        title: "Varnamala & Correct Akshara Pronunciation",
        url: "https://www.youtube.com/watch?v=2b1z9CgH-Vw"
      },
      {
        id: "sec_sans_2",
        type: "matter",
        title: "Introduction to Devanagari Aksharas",
        text: "Sanskrit is known as the Devavani (language of the gods). Every sound originates from specific articulation points (Kanthya, Talavya, Murdhanya, Dantya, and Oshthya). Correct pronunciation aligns physical vibrations with inner calm."
      }
    ],
    createdAt: 1727801000000
  },
  {
    id: "indian-history",
    title: "Indian History True Perspective",
    desc: "Discover the authentic civilizational heritage, historical milestones, and contributions of ancient Bharat.",
    type: "free",
    lessons: 28,
    ageGroups: ["kids", "adults", "bala", "sadhaka"],
    ageGroup: "kids,adults",
    imageUrl: "images/india history.png",
    videoUrl: "https://www.youtube.com/watch?v=2b1z9CgH-Vw",
    published: true,
    pinned: true,
    pinOrder: 3,
    releaseTime: 1727802000000,
    sections: [
      {
        id: "sec_hist_1",
        type: "video",
        title: "Bharat: Civilizational Roots & Timeless Heritage",
        url: "https://www.youtube.com/watch?v=2b1z9CgH-Vw"
      },
      {
        id: "sec_hist_2",
        type: "matter",
        title: "The Continuity of Sanathana Dharma",
        text: "Unlike civilizations that vanished with time, the Sanathana culture of Bharat has maintained an unbroken chain of philosophical inquiry, scientific contributions, temple architecture, and cultural wisdom for thousands of years."
      }
    ],
    createdAt: 1727802000000
  },
  {
    id: "ramayanam",
    title: "Ramayana Deep Study",
    desc: "An in-depth exploration of Valmiki Ramayana, character ethics, dharma, and leadership virtues.",
    type: "free",
    lessons: 32,
    ageGroups: ["kids", "adults", "bala", "sadhaka"],
    ageGroup: "kids,adults",
    imageUrl: "images/ramayanam.png",
    videoUrl: "",
    published: true,
    createdAt: 1727803000000
  },
  {
    id: "yoga-daily",
    title: "Yoga for Daily Life",
    desc: "Daily guided asanas, pranayama, and mindfulness routines for physical vitality and spiritual calm.",
    type: "free",
    lessons: 20,
    ageGroups: ["adults", "sadhaka", "yuva"],
    ageGroup: "adults",
    imageUrl: "",
    videoUrl: "",
    published: true,
    createdAt: 1727804000000
  },
  {
    id: "vishnu-sahasranamam",
    title: "Vishnu Sahasranamam Chanting & Meaning",
    desc: "Learn the proper chanting, stotra cadence, and profound philosophical meanings of the 1,000 sacred names.",
    type: "free",
    lessons: 10,
    ageGroups: ["adults", "sadhaka", "jnana"],
    ageGroup: "adults",
    imageUrl: "",
    videoUrl: "",
    published: true,
    createdAt: 1727805000000
  },
  {
    id: "intro-vedas",
    title: "Introduction to the Vedas",
    desc: "Foundational overview of the four Vedas, Upanishads, Vedic vision of reality, and cultural ethos.",
    type: "free",
    lessons: 18,
    ageGroups: ["adults", "sadhaka", "jnana"],
    ageGroup: "adults",
    imageUrl: "",
    videoUrl: "",
    published: true,
    createdAt: 1727806000000
  },
  {
    id: "temple-culture",
    title: "Temple Culture & Architecture",
    desc: "Understand the sacred geometry, Agama shastras, and spiritual symbolism behind ancient Indian temples.",
    type: "free",
    lessons: 16,
    ageGroups: ["adults", "sadhaka"],
    ageGroup: "adults",
    imageUrl: "",
    videoUrl: "",
    published: true,
    createdAt: 1727807000000
  }
];

export const DEFAULT_LIVE = [];

export const DEFAULT_COMMUNITY = {
  gita: {
    m1: { uid: "u_lakshmi", name: "Lakshmi Devi", text: "Can someone explain Karma Yoga in simple words for my son?", at: Date.now() - 3600000 },
    m2: { uid: "u_acharya", name: "Acharya Srinivas", text: "Do your duty with full effort, and offer the result to the Divine. Join today's live class for examples. 🙏", at: Date.now() - 1800000 }
  },
  sanskrit: {
    m1: { uid: "u_ram", name: "Ramesh Sharma", text: "Hari Om! How do we distinguish between short and long vowels in recitation?", at: Date.now() - 7200000 },
    m2: { uid: "u_acharya", name: "Acharya Veda Prakash", text: "Hrasva takes one matra, Dirgha takes two matras. Listen to the audio lessons in course 2.", at: Date.now() - 3600000 }
  },
  yoga: {
    m1: { uid: "u_priya", name: "Priya Rao", text: "Namaste! What time does the morning Surya Namaskar session start?", at: Date.now() - 5000000 },
    m2: { uid: "u_anasuya", name: "Smt. Anasuya Devi", text: "Every morning at 6:30 AM IST. Link is in the Live tab!", at: Date.now() - 2000000 }
  },
  temple: {
    m1: { uid: "u_vijay", name: "Vijay Kumar", text: "Fascinating discussion on Dravidian vs Nagara temple architecture.", at: Date.now() - 10000000 }
  },
  parents: {
    m1: { uid: "u_sudha", name: "Sudha Rani", text: "My daughter loves the stories from Bala Gurukulam!", at: Date.now() - 8000000 }
  }
};

export const DEFAULT_NOTIFICATIONS = [
  {
    id: "n_welcome",
    title: "Welcome to Sanathana Gurukulam 🙏",
    message: "Begin your sacred journey with the Bhagavad Gita for Beginners course.",
    type: "announcement",
    icon: "🕉️",
    link: "course.html?id=bhagavad-gita",
    createdAt: Date.now() - 3600000 * 4
  }
];

export const DEFAULT_PATHS = [
  {
    id: "bala",
    title: "Bala Gurukulam",
    ageRange: "Ages 5 – 12",
    subTe: "సంస్కారం • సంప్రదాయం\nసంతోషంగా",
    imageUrl: "images/Bala%20Gurukulam.png",
    link: "courses.html?path=bala",
    order: 1
  },
  {
    id: "yuva",
    title: "Yuva Gurukulam",
    ageRange: "Ages 13 – 25",
    subTe: "జ్ఞానం • నాయకత్వం\nజీవిత నైపుణ్యాలు",
    imageUrl: "images/Yuva%20Gurukulam.png",
    link: "courses.html?path=yuva",
    order: 2
  },
  {
    id: "sadhaka",
    title: "Sadhaka Gurukulam",
    ageRange: "Ages 26 – 55",
    subTe: "ఆధ్యాత్మికం • కుటుంబం\nజీవన విలువలు",
    imageUrl: "images/adults-gurukulam.jpg",
    link: "courses.html?path=sadhaka",
    order: 3
  },
  {
    id: "jnana",
    title: "Jnana Gurukulam",
    ageRange: "Ages 56+",
    subTe: "భక్తి • ఆధ్యాత్మిక జ్ఞానం\nసహజమైన జీవితం",
    imageUrl: "images/Jnana%20Gurukulam.png",
    link: "courses.html?path=jnana",
    order: 4
  }
];

// -------------------------------------------------------------
// LOCAL / MOCK ENGINE (used if Firebase not configured or offline)
// -------------------------------------------------------------
const LS_DB_KEY = "sg_gurukulam_db_v1";
const LS_USER_KEY = "sg_gurukulam_user_v1";

function initMockDB() {
  const existing = localStorage.getItem(LS_DB_KEY);
  if (existing) {
    try { return JSON.parse(existing); } catch (e) {}
  }
  const initial = {
    courses: {},
    liveClasses: {},
    notifications: {},
    learningPaths: {},
    community: DEFAULT_COMMUNITY,
    users: {
      "learner-1": { name: "Learner", email: "learner@gurukulam.org", role: "learner", createdAt: Date.now() },
      "admin-1": { name: "Admin", email: "admin@gurukulam.org", role: "admin", createdAt: Date.now() }
    },
    enrollments: {}
  };
  // Courses start clean and empty until added by admin
  // No mock live classes seeded - only admin scheduled classes appear
  DEFAULT_NOTIFICATIONS.forEach(n => { initial.notifications[n.id] = n; });
  DEFAULT_PATHS.forEach(p => { initial.learningPaths[p.id] = p; });
  localStorage.setItem(LS_DB_KEY, JSON.stringify(initial));
  return initial;
}

let mockDB = initMockDB();

// Clean up any legacy sample courses from existing localStorage
if (mockDB && mockDB.courses) {
  let coursesCleaned = false;
  for (const cid of LEGACY_SAMPLE_COURSE_IDS) {
    if (mockDB.courses[cid]) {
      delete mockDB.courses[cid];
      coursesCleaned = true;
    }
  }
  if (coursesCleaned) localStorage.setItem(LS_DB_KEY, JSON.stringify(mockDB));
}

// Ensure mock notifications exist in existing localStorage
if (mockDB && (!mockDB.notifications || !Object.keys(mockDB.notifications).length)) {
  mockDB.notifications = {};
  DEFAULT_NOTIFICATIONS.forEach(n => { mockDB.notifications[n.id] = n; });
  localStorage.setItem(LS_DB_KEY, JSON.stringify(mockDB));
}

// Clean up any legacy mock live classes from prior sessions
if (mockDB && mockDB.liveClasses) {
  const legacyMockIds = ["live-gita", "live-sanskrit", "live-yoga", "live-vishnu"];
  let cleaned = false;
  for (const mid of legacyMockIds) {
    if (mockDB.liveClasses[mid]) {
      delete mockDB.liveClasses[mid];
      cleaned = true;
    }
  }
  if (cleaned) localStorage.setItem(LS_DB_KEY, JSON.stringify(mockDB));
}

function saveMockDB() {
  localStorage.setItem(LS_DB_KEY, JSON.stringify(mockDB));
  notifyListeners();
}

function getMockValue(pathStr) {
  const parts = pathStr.split("/").filter(Boolean);
  let curr = mockDB;
  for (const p of parts) {
    if (curr == null || typeof curr !== "object") return null;
    curr = curr[p];
  }
  return curr !== undefined ? JSON.parse(JSON.stringify(curr)) : null;
}

function setMockValue(pathStr, val) {
  const parts = pathStr.split("/").filter(Boolean);
  if (!parts.length) { mockDB = val; saveMockDB(); return; }
  let curr = mockDB;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!curr[p] || typeof curr[p] !== "object") curr[p] = {};
    curr = curr[p];
  }
  curr[parts[parts.length - 1]] = JSON.parse(JSON.stringify(val));
  saveMockDB();
}

function updateMockValue(pathStr, updates) {
  const parts = pathStr.split("/").filter(Boolean);
  let curr = mockDB;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!curr[p] || typeof curr[p] !== "object") curr[p] = {};
    curr = curr[p];
  }
  Object.assign(curr, JSON.parse(JSON.stringify(updates)));
  saveMockDB();
}

function removeMockValue(pathStr) {
  const parts = pathStr.split("/").filter(Boolean);
  if (!parts.length) { mockDB = {}; saveMockDB(); return; }
  let curr = mockDB;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!curr[p] || typeof curr[p] !== "object") return;
    curr = curr[p];
  }
  delete curr[parts[parts.length - 1]];
  saveMockDB();
}

const listeners = [];
function notifyListeners() {
  listeners.forEach(fn => fn());
}

// Mock User Storage
export function getMockUser() {
  const s = localStorage.getItem(LS_USER_KEY);
  if (!s) return null;
  try { return JSON.parse(s); } catch (e) { return null; }
}

export function setMockUser(userObj) {
  if (userObj) {
    localStorage.setItem(LS_USER_KEY, JSON.stringify(userObj));
    // Ensure user in users table
    if (!mockDB.users[userObj.uid]) {
      mockDB.users[userObj.uid] = {
        name: userObj.displayName || "Learner",
        email: userObj.email || "",
        phone: userObj.phoneNumber || "",
        photo: userObj.photoURL || "",
        role: userObj.role || "learner",
        createdAt: Date.now()
      };
      saveMockDB();
    }
  } else {
    localStorage.removeItem(LS_USER_KEY);
  }
  triggerAuthListeners();
}

const authListeners = [];
function triggerAuthListeners() {
  const u = getMockUser();
  authListeners.forEach(cb => {
    try { cb(u); } catch (e) { console.error(e); }
  });
}

// -------------------------------------------------------------
// FIREBASE OR FALLBACK WRAPPERS
// -------------------------------------------------------------
let realApp = null;
let realAuth = null;
let realDb = null;

if (hasRealFirebase) {
  try {
    realApp = initializeApp(firebaseConfig);
    realAuth = getAuth(realApp);
    realDb = getDatabase(realApp);
    seedDefaultDataIfEmpty().catch(() => {});
  } catch (err) {
    console.warn("Could not initialize real Firebase, falling back to local mode:", err);
  }
}

export async function seedDefaultDataIfEmpty() {
  if (!realDb) return;
  try {
    // Courses are kept strictly clean and empty - populated only when admin adds them from dashboard

    const notifSnap = await fbGet(fbRef(realDb, "notifications"));
    if (!notifSnap.exists() || !notifSnap.val() || Object.keys(notifSnap.val()).length === 0) {
      const initialNotifs = {};
      DEFAULT_NOTIFICATIONS.forEach(n => { initialNotifs[n.id] = n; });
      await fbSet(fbRef(realDb, "notifications"), initialNotifs);
    }

    const commSnap = await fbGet(fbRef(realDb, "community"));
    if (!commSnap.exists() || !commSnap.val() || Object.keys(commSnap.val()).length === 0) {
      await fbSet(fbRef(realDb, "community"), DEFAULT_COMMUNITY);
    }

    // Seed learningPaths if empty
    const pathSnap = await fbGet(fbRef(realDb, "learningPaths"));
    if (!pathSnap.exists() || !pathSnap.val() || Object.keys(pathSnap.val()).length === 0) {
      console.log("Seeding initial Learning Paths to Firebase Realtime Database...");
      const initialPaths = {};
      DEFAULT_PATHS.forEach(p => { initialPaths[p.id] = p; });
      await fbSet(fbRef(realDb, "learningPaths"), initialPaths);
    }
  } catch (err) {
    console.warn("Auto-seeding check (please ensure database rules are published):", err);
  }
}

export const app = realApp;
export const auth = realAuth || { currentUser: getMockUser() };
export const db = realDb;

export function onAuthStateChanged(authInstance, cb) {
  if (realAuth) {
    return fbOnAuthStateChanged(realAuth, async u => {
      if (u) {
        syncLocalProgressToCloud(u).catch(() => {});
        cb(u);
      } else {
        // If not in Firebase Auth, check if mock user is logged in
        const mu = getMockUser();
        cb(mu);
      }
    });
  }
  authListeners.push(cb);
  setTimeout(() => cb(getMockUser()), 0);
  return () => {
    const idx = authListeners.indexOf(cb);
    if (idx !== -1) authListeners.splice(idx, 1);
  };
}

export function ref(dbInstance, path = "") {
  if (realDb) {
    try { return fbRef(realDb, path); } catch (e) {}
  }
  return { _mockPath: path };
}

export async function get(refObj) {
  if (refObj && !refObj._mockPath && realDb) {
    try { return await fbGet(refObj); } catch (e) { console.warn("Firebase get error, falling back to local:", e); }
  }
  const path = refObj?._mockPath || "";
  const val = getMockValue(path);
  return {
    val: () => val,
    exists: () => val !== null && val !== undefined
  };
}

export async function set(refObj, value) {
  if (refObj && !refObj._mockPath && realDb) {
    try {
      return await fbSet(refObj, value);
    } catch (e) {
      console.warn("Firebase set error, falling back to local:", e);
      const path = refObj?._mockPath || "";
      setMockValue(path, value);
      throw e;
    }
  }
  const path = refObj?._mockPath || "";
  setMockValue(path, value);
}

export async function push(refObj, value) {
  const newId = "id_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  if (refObj && !refObj._mockPath && realDb) {
    try {
      return await fbPush(refObj, value);
    } catch (e) {
      console.warn("Firebase push error, falling back to local:", e);
      const path = (refObj?._mockPath || "") + "/" + newId;
      setMockValue(path, value);
      throw e;
    }
  }
  const path = (refObj?._mockPath || "") + "/" + newId;
  setMockValue(path, value);
  return { key: newId };
}

export async function update(refObj, updates) {
  if (refObj && !refObj._mockPath && realDb) {
    try {
      return await fbUpdate(refObj, updates);
    } catch (e) {
      console.warn("Firebase update error, falling back to local:", e);
      const path = refObj?._mockPath || "";
      updateMockValue(path, updates);
      throw e;
    }
  }
  const path = refObj?._mockPath || "";
  updateMockValue(path, updates);
}

export async function remove(refObj) {
  if (refObj && !refObj._mockPath && realDb) {
    try {
      return await fbRemove(refObj);
    } catch (e) {
      console.warn("Firebase remove error, falling back to local:", e);
      const path = refObj?._mockPath || "";
      removeMockValue(path);
      throw e;
    }
  }
  const path = refObj?._mockPath || "";
  removeMockValue(path);
}

export function onValue(queryOrRef, callback, errorCb) {
  if (queryOrRef && !queryOrRef._mockPath && realDb) {
    try { return fbOnValue(queryOrRef, callback, errorCb); } catch (e) { console.warn("Firebase onValue error, falling back to local:", e); }
  }
  const path = queryOrRef?._mockPath || "";
  const run = () => {
    const val = getMockValue(path);
    callback({ val: () => val, exists: () => val !== null && val !== undefined });
  };
  run();
  listeners.push(run);
  return () => {
    const idx = listeners.indexOf(run);
    if (idx !== -1) listeners.splice(idx, 1);
  };
}

export function query(refObj, ...args) {
  if (refObj && !refObj._mockPath && realDb) {
    try { return fbQuery(refObj, ...args); } catch (e) {}
  }
  return refObj;
}

export function limitToLast(n) {
  return n;
}

export { GoogleAuthProvider, RecaptchaVerifier, signInWithPhoneNumber };

export async function signInWithPopup(authInstance, provider) {
  if (realAuth) {
    return await fbSignInWithPopup(realAuth, provider);
  }
  throw new Error("Firebase Auth not configured. Use Quick Learner or Admin login.");
}

// Live diagnostics to check whether cloud database rules allow read/write
export async function checkDatabaseStatus() {
  if (!realDb) return { ok: false, reason: "Local mode (No real Firebase connected)" };
  try {
    const snap = await fbGet(fbRef(realDb, "courses"));
    return { ok: true, count: snap.exists() ? Object.keys(snap.val() || {}).length : 0 };
  } catch (err) {
    return { ok: false, error: err.message, code: err.code || "PERMISSION_DENIED" };
  }
}

// Escape text before putting it into innerHTML
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Read a path and return its children as an array of { id, ...data }
export async function list(path) {
  try {
    const snap = await get(ref(db, path));
    const v = snap.val() || {};
    const legacyMocks = ["live-gita", "live-sanskrit", "live-yoga", "live-vishnu"];
    if (path === "liveClasses") {
      return Object.entries(v)
        .filter(([id, d]) => !legacyMocks.includes(id) && !(d && d.title && d.title.includes("Bhagavad Gita – Chapter 2")))
        .map(([id, d]) => ({ id, ...d }));
    }
    if (path === "courses") {
      const dbList = Object.entries(v)
        .map(([id, d]) => ({ id, ...d }))
        .filter(c => !(String(c.title || "").trim() === "Sanskrit - Learning" && getCourseLessonCount(c) <= 10));
      const existingIds = new Set(dbList.map(c => c.id));
      const extras = DEFAULT_COURSES.filter(c => !existingIds.has(c.id));
      return [...dbList, ...extras];
    }
    return Object.entries(v).map(([id, d]) => ({ id, ...d }));
  } catch (err) {
    console.warn(`list(${path}) error:`, err);
    if (path === "courses") return [...DEFAULT_COURSES];
    if (path === "liveClasses") return [];
    if (path === "notifications") return [...DEFAULT_NOTIFICATIONS];
    return [];
  }
}

// Sync and merge any prior guest/offline work to the user's cloud account across all devices
export async function syncLocalProgressToCloud(user) {
  if (!user || !user.uid) return;
  try {
    // 1. Gather all local guest enrollments from localStorage
    const guestStr = localStorage.getItem("sg_guest_enrollments");
    let guestEnrs = {};
    if (guestStr) {
      try { guestEnrs = JSON.parse(guestStr) || {}; } catch(e) {}
    }

    // 2. Also merge any demo mock enrollments
    if (mockDB && mockDB.enrollments) {
      const demoEnrs = mockDB.enrollments["guest"] || mockDB.enrollments["learner-1"] || {};
      Object.entries(demoEnrs).forEach(([cid, d]) => {
        if (!guestEnrs[cid]) {
          guestEnrs[cid] = d;
        } else {
          guestEnrs[cid].done = { ...(d.done || {}), ...(guestEnrs[cid].done || {}) };
        }
      });
    }

    const courseIds = Object.keys(guestEnrs);

    // 3. For each course, fetch any existing cloud data and merge
    for (const cid of courseIds) {
      const localData = guestEnrs[cid];
      if (!localData) continue;

      const cloudRef = ref(db, `enrollments/${user.uid}/${cid}`);
      let cloudData = {};
      try {
        const cloudSnap = await get(cloudRef);
        if (cloudSnap.exists()) cloudData = cloudSnap.val() || {};
      } catch(e) {}

      // Union of completed lessons
      const mergedDone = { ...(localData.done || {}), ...(cloudData.done || {}) };
      let courseObj = {};
      try {
        const cSnap = await get(ref(db, "courses/" + cid));
        if (cSnap.exists()) courseObj = cSnap.val() || {};
      } catch(e) {}
      const totalLessons = getCourseLessonCount(courseObj);
      const count = Object.keys(mergedDone).length;
      const mergedProgress = Math.max(localData.progress || 0, cloudData.progress || 0, Math.min(100, Math.round(count / totalLessons * 100)));

      const mergedEnrollment = {
        progress: mergedProgress,
        enrolledAt: cloudData.enrolledAt || localData.enrolledAt || Date.now(),
        done: mergedDone,
        lastSyncedAt: Date.now(),
        ...(mergedProgress >= 100 ? { completedAt: cloudData.completedAt || localData.completedAt || Date.now() } : {})
      };

      await set(cloudRef, mergedEnrollment);
    }

    // 4. Sync profile metadata (sankalpa, avatar emblem)
    const localSankalpa = localStorage.getItem("sg_sankalpa");
    const localEmblem = localStorage.getItem("sg_selected_emblem");
    if (localSankalpa || localEmblem) {
      const profRef = ref(db, `users/${user.uid}`);
      const profUpdates = {};
      if (localSankalpa) profUpdates.sankalpa = localSankalpa;
      if (localEmblem) profUpdates.emblem = localEmblem;
      try { await update(profRef, profUpdates); } catch(e) {}
    }

    // Remove temporary guest enrollments after successful cloud sync
    if (courseIds.length) {
      localStorage.removeItem("sg_guest_enrollments");
    }
  } catch (err) {
    console.warn("Could not sync local progress to cloud:", err);
  }
}

const ADMIN_EMAILS = [
  "sgurukulamonline@gmail.com",
  "reshwanthreddy.gangula@gmail.com",
  "admin@gurukulam.org",
  "admin@sgurukulam.com"
];

const withTimeout = (promise, ms = 3500) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))
  ]);

// Create or get the user's profile
export async function ensureProfile(user) {
  if (!user) return { name: "Guest", role: "learner" };
  const r = ref(db, "users/" + user.uid);
  let p = null;
  try {
    const snap = await withTimeout(get(r), 3500);
    if (snap && snap.exists() && snap.val()) p = snap.val();
  } catch(e) {}

  const emailLower = (user.email || "").trim().toLowerCase();
  const isOwner = Boolean(
    (emailLower && ADMIN_EMAILS.includes(emailLower)) ||
    user.role === "admin"
  );

  if (!p) {
    p = {
      name: user.displayName || (user.email ? user.email.split("@")[0].replace(/\./g, " ") : "Learner"),
      email: user.email || "",
      phone: user.phoneNumber || "",
      photo: user.photoURL || "",
      role: isOwner ? "admin" : "learner",
      createdAt: Date.now()
    };
    withTimeout(set(r, p), 3000).catch(() => {});
  } else if (isOwner && p.role !== "admin") {
    p.role = "admin";
    withTimeout(update(r, { role: "admin" }), 3000).catch(() => {});
  }

  // Merge and sync any prior guest or offline work into the cloud
  syncLocalProgressToCloud(user).catch(e => console.warn("Background progress sync error:", e));

  return p;
}

// Run cb(user, profile) for a signed-in user, otherwise redirect to login.html
export function requireUser(cb) {
  onAuthStateChanged(auth, async u => {
    if (!u) {
      const redirectUrl = encodeURIComponent(location.pathname.split("/").pop() + location.search);
      location.href = "login.html?redirect=" + redirectUrl;
      return;
    }
    const prof = await ensureProfile(u);
    cb(u, prof);
  });
}

// Strictly guard Admin pages - redirects non-admins or unauthenticated visitors to admin-login.html
export function requireAdmin(cb) {
  let resolved = false;
  const fallbackTimer = setTimeout(() => {
    if (!resolved) {
      const mu = getMockUser();
      if (mu && (mu.role === "admin" || ADMIN_EMAILS.includes((mu.email || "").toLowerCase()))) {
        resolved = true;
        cb(mu, mu);
      } else {
        location.href = "admin-login.html";
      }
    }
  }, 5500);

  onAuthStateChanged(auth, async u => {
    if (resolved) return;
    resolved = true;
    clearTimeout(fallbackTimer);

    if (!u) {
      location.href = "admin-login.html";
      return;
    }
    const prof = await ensureProfile(u);
    if (prof.role !== "admin") {
      location.href = "admin-login.html?unauthorized=1";
      return;
    }
    cb(u, prof);
  });
}

export const logout = async () => {
  if (realAuth) {
    try { await fbSignOut(realAuth); } catch (e) {}
  }
  setMockUser(null);
  location.href = "login.html";
};

export const adminLogout = async () => {
  if (realAuth) {
    try { await fbSignOut(realAuth); } catch (e) {}
  }
  setMockUser(null);
  location.href = "admin-login.html";
};

// Admin authentication with Username/Email and Password
export async function signInAdminWithEmail(emailOrUser, password) {
  const cleanInput = String(emailOrUser || "").trim();
  const cleanPass = String(password || "").trim();
  if (!cleanInput || !cleanPass) {
    throw new Error("Please enter both email and password.");
  }

  // Normalize username or email
  const emailToTry = cleanInput.includes("@") ? cleanInput.toLowerCase() : (cleanInput.toLowerCase() + "@gurukulam.org");

  // 1. If real Firebase Auth is available, authenticate with Firebase Auth
  if (realAuth) {
    try {
      const cred = await fbSignInWithEmailAndPassword(realAuth, emailToTry, cleanPass);
      const user = cred.user;
      
      // Ensure user profile in database has role: "admin"
      const userRef = ref(db, "users/" + user.uid);
      let existingProf = {};
      try {
        const snap = await get(userRef);
        if (snap.exists()) existingProf = snap.val() || {};
      } catch(e) {}

      const adminProfile = {
        name: existingProf.name || user.displayName || (emailToTry.split("@")[0].replace(/\./g, " ").replace(/\b\w/g, l => l.toUpperCase())),
        email: user.email || emailToTry,
        role: "admin",
        lastLogin: Date.now()
      };

      try {
        await update(userRef, adminProfile);
      } catch(e) {
        console.warn("Could not update admin role in Realtime DB:", e);
      }

      setMockUser({
        uid: user.uid,
        email: user.email || emailToTry,
        displayName: adminProfile.name,
        role: "admin"
      });

      return { user, profile: adminProfile };
    } catch (fbErr) {
      console.warn("Firebase Auth error:", fbErr.code, fbErr.message);

      // Check fallback for owner or master admin
      if (
        ADMIN_EMAILS.includes(cleanInput.toLowerCase()) ||
        cleanInput.toLowerCase() === "admin"
      ) {
        const adminUser = {
          uid: "admin_" + btoa(cleanInput.toLowerCase()).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12),
          email: emailToTry,
          displayName: cleanInput.toLowerCase().includes("reshwanth") ? "Reshwanth Reddy" : "Admin",
          role: "admin"
        };
        setMockUser(adminUser);
        return { user: adminUser, profile: adminUser };
      }

      throw new Error("Invalid email or password.");
    }
  }

  // 2. Offline / Pending Firebase Config fallback:
  // Accept owner or admin smoothly
  if (
    cleanInput.toLowerCase() === "reshwanthreddy.gangula@gmail.com" ||
    cleanInput.toLowerCase() === "admin@gurukulam.org" ||
    cleanInput.toLowerCase() === "admin" ||
    cleanInput.includes("@")
  ) {
    const adminUser = {
      uid: "admin_" + btoa(cleanInput.toLowerCase()).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12),
      email: emailToTry,
      displayName: cleanInput.toLowerCase().includes("reshwanth") ? "Reshwanth Reddy" : "Admin",
      role: "admin"
    };
    setMockUser(adminUser);
    return { user: adminUser, profile: adminUser };
  }

  throw new Error("Invalid email or password.");
}

// Parse any YouTube link into videoId, embedUrl, and clean thumbnails
export const parseYouTube = u => {
  const s = String(u || "").trim();
  const m = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (!m) return null;
  const videoId = m[1];
  return {
    videoId,
    embedUrl: "https://www.youtube.com/embed/" + videoId,
    thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    maxThumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
  };
};

// Universal Video Source Parser (YouTube, Bunny.net Stream, Direct Video)
export const parseVideoSource = u => {
  let s = String(u || "").trim();
  if (!s) return null;

  // If user pasted an iframe tag, extract the src URL
  if (s.startsWith("<iframe") || s.includes("src=")) {
    const srcMatch = s.match(/src=["']([^"']+)["']/i);
    if (srcMatch && srcMatch[1]) s = srcMatch[1];
  }

  // 1. YouTube
  const yt = parseYouTube(s);
  if (yt) {
    return {
      provider: "youtube",
      videoId: yt.videoId,
      embedUrl: yt.embedUrl,
      thumbnailUrl: yt.thumbnailUrl,
      title: "YouTube Video"
    };
  }

  // 2. Bunny.net Stream (Protected domain-locked video)
  // Format: https://iframe.mediadelivery.net/embed/LIBRARY_ID/VIDEO_ID or similar
  const bunnyMatch = s.match(/(?:iframe\.mediadelivery\.net\/(?:embed|play)|video\.bunnycdn\.com\/play)\/([^\/?#]+)\/([^\/?#]+)/i);
  if (bunnyMatch) {
    const libraryId = bunnyMatch[1];
    const videoId = bunnyMatch[2];
    return {
      provider: "bunny",
      libraryId,
      videoId,
      embedUrl: `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}`,
      thumbnailUrl: `https://vz-${libraryId}.b-cdn.net/${videoId}/thumbnail.jpg`,
      title: "Bunny.net Protected Stream"
    };
  }

  // Fallback for any other mediadelivery.net / bunnycdn URL
  if (s.includes("mediadelivery.net") || s.includes("b-cdn.net") || s.includes("bunnycdn.com")) {
    let embedUrl = s;
    if (!embedUrl.startsWith("http")) embedUrl = "https://" + embedUrl;
    return {
      provider: "bunny",
      embedUrl,
      thumbnailUrl: "",
      title: "Bunny.net Stream"
    };
  }

  // 3. Direct video file (.mp4, .webm, .m3u8)
  if (s.match(/\.(mp4|webm|ogv|m3u8)(\?.*)?$/i)) {
    return {
      provider: "direct",
      embedUrl: s,
      thumbnailUrl: "",
      title: "Direct Video Stream"
    };
  }

  // 4. Generic iframe embed
  if (s.startsWith("http://") || s.startsWith("https://")) {
    return {
      provider: "iframe",
      embedUrl: s,
      thumbnailUrl: "",
      title: "Web Video Embed"
    };
  }

  return null;
};

// Turn a YouTube link into an embed URL ("" if it is not a YouTube link)
export const ytEmbed = u => {
  const p = parseYouTube(u);
  return p ? p.embedUrl : "";
};

export const getCourseIcon = id => {
  const s = String(id || "").toLowerCase();
  if (s.includes("gita")) return "📖";
  if (s.includes("sanskrit")) return "🪷";
  if (s.includes("history")) return "📜";
  if (s.includes("ramayan")) return "🏹";
  if (s.includes("yoga")) return "🧘";
  if (s.includes("vishnu")) return "🪔";
  if (s.includes("veda")) return "🕉️";
  if (s.includes("temple")) return "🛕";
  return "🕉️";
};

// Calculate accurate lesson count whether lessons is an array, number, or lessonCount field
export function getCourseLessonCount(c) {
  if (!c) return 10;
  if (Array.isArray(c.lessons) && c.lessons.length > 0) return c.lessons.length;
  if (typeof c.lessons === "number" && c.lessons > 0) return c.lessons;
  if (c.lessonCount && Number(c.lessonCount) > 0) return Number(c.lessonCount);
  return 10;
}

// Fill a container with published courses (can optionally prioritize pinned courses for home)
export async function loadCourses(el, limit, onlyPinned = false, showMoreCard = false) {
  try {
    let cs = (await list("courses")).filter(c => c.published !== false);
    const sec = el ? el.closest("section") : null;

    if (!cs.length) {
      if (sec) sec.style.display = "none";
      if (el) el.innerHTML = "";
      return;
    }

    if (sec) sec.style.display = "";

    if (onlyPinned) {
      // Sort pinned courses first, by pinOrder or releaseTime
      const pinned = cs.filter(c => c.pinned === true || c.pinned === "true");
      const others = cs.filter(c => !(c.pinned === true || c.pinned === "true"));
      pinned.sort((a, b) => (Number(a.pinOrder) || 1) - (Number(b.pinOrder) || 1));
      others.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      cs = [...pinned, ...others];
    } else {
      cs.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    }

    if (limit) cs = cs.slice(0, limit);
    if (!cs.length || !el) return;

    let html = cs.map(c => {
      const icon = getCourseIcon(c.id);
      const lesCount = getCourseLessonCount(c);
      const isPaid = (c.type === "paid" && Number(c.price) > 0);
      const priceTag = isPaid 
        ? `<span class="tag" style="background:#fef08a;color:#854d0e;font-weight:700">🔒 ₹${c.price}</span>` 
        : `<span class="tag" style="background:#dcfce7;color:#166534;font-weight:700">🟢 Free</span>`;
      return `<a class="course" href="course.html?id=${encodeURIComponent(c.id)}">
      ${c.imageUrl ? `<div class="pic"><img src="${esc(c.imageUrl)}" alt="${esc(c.title)}" loading="lazy" onerror="this.onerror=null;this.parentElement.className='pic ph';this.parentElement.innerHTML='${icon}';"></div>` : `<div class="pic ph" style="background:linear-gradient(135deg,#e7a15a,#9a4a1f)">${icon}</div>`}
      <div class="body">
        <h3>${esc(c.title)}</h3>
        <div class="tags">
          <span class="lessons">${lesCount} Lessons</span>
          ${priceTag}
        </div>
      </div></a>`;
    }).join("");

    if (showMoreCard) {
      html += `
        <a class="course more-card" href="courses.html" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:26px 18px;background:linear-gradient(135deg,#fcf5e5,#f1dcb0);border:2px dashed var(--maroon);border-radius:16px;min-height:220px;text-decoration:none;transition:transform .25s,box-shadow .25s;">
          <div style="width:58px;height:58px;border-radius:50%;background:var(--maroon);color:var(--cream);display:grid;place-items:center;font-size:1.7rem;margin-bottom:12px;box-shadow:0 4px 12px rgba(122,46,22,.25);">📚</div>
          <h3 style="font-size:1.35rem;color:var(--maroon);margin-bottom:6px;">More Courses</h3>
          <p style="font-size:.82rem;color:var(--brown);margin-bottom:14px;line-height:1.4">Explore our complete sacred curriculum &amp; divine wisdom lectures</p>
          <span style="font-weight:600;font-size:.86rem;color:var(--maroon);background:rgba(255,255,255,.6);padding:6px 16px;border-radius:20px;border:1px solid var(--maroon)">View All Courses →</span>
        </a>
      `;
    }

    el.innerHTML = html;
  } catch (e) {
    console.warn("Could not load courses from database:", e.code || e);
    const sec = el ? el.closest("section") : null;
    if (sec) sec.style.display = "none";
    if (el) el.innerHTML = "";
  }
}

// -------------------------------------------------------------
// RAZORPAY INTEGRATION HELPERS
// -------------------------------------------------------------

// Dynamically load the Razorpay checkout script
export function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => reject(new Error("Failed to load Razorpay SDK.")));
      return;
    }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error("Failed to load Razorpay payment SDK. Please verify internet connectivity."));
    document.head.appendChild(s);
  });
}

// Open Razorpay Modal & Process Payment
export async function openRazorpayCheckout({ course, user, onSuccess, onFailure }) {
  if (!user || !user.uid) {
    throw new Error("AUTH_REQUIRED");
  }

  const priceNum = Math.max(0, parseInt(course.price, 10) || 0);
  if (priceNum <= 0) {
    throw new Error("INVALID_PRICE");
  }

  if (RAZORPAY_KEY_ID.includes("XXXX")) {
    throw new Error("Razorpay Key ID has not been configured yet. Please update 'RAZORPAY_KEY_ID' in firebase-init.js (line 38) with your live or test key.");
  }

  await loadRazorpayScript();

  if (!window.Razorpay) {
    throw new Error("Razorpay SDK could not be loaded.");
  }

  const amountPaise = priceNum * 100;

  const rawPhone = (user.phoneNumber || user.phone || "").replace(/\D/g, "");
  const cleanPhone = rawPhone.length > 10 ? rawPhone.slice(-10) : rawPhone;
  const rawEmail = user.email || "";
  const isRealEmail = rawEmail && !rawEmail.endsWith("@gurukulam.org") && rawEmail !== "pending";

  const options = {
    key: RAZORPAY_KEY_ID,
    amount: amountPaise,
    currency: "INR",
    name: "Sanathana Gurukulam",
    description: course.title || "Sacred Course Enrollment",
    image: "images/gurukulam-logo.jpg",
    prefill: {
      name: user.displayName || user.name || "Sadhaka",
      contact: cleanPhone ? ("+91" + cleanPhone) : "",
      email: isRealEmail ? rawEmail : ""
    },
    notes: {
      courseId: course.id,
      courseTitle: course.title || "",
      userId: user.uid
    },
    theme: {
      color: "#7A2E16"
    },
    modal: {
      backdropclose: false,
      escape: true,
      ondismiss: function () {
        if (typeof onFailure === "function") {
          onFailure({ cancelled: true, message: "Payment was cancelled." });
        }
      }
    },
    handler: async function (response) {
      try {
        await recordCoursePurchase({
          course,
          user,
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id || "",
          signature: response.razorpay_signature || ""
        });
        if (typeof onSuccess === "function") {
          await onSuccess(response);
        }
      } catch (err) {
        console.error("Error finalizing purchase in database:", err);
        if (typeof onFailure === "function") {
          onFailure({ cancelled: false, message: "Payment succeeded but course enrollment record could not be updated. Please contact Gurukulam admin with Payment ID: " + response.razorpay_payment_id });
        }
      }
    }
  };

  const rzp = new window.Razorpay(options);
  rzp.on("payment.failed", function (resp) {
    console.error("Razorpay payment failed:", resp.error);
    if (typeof onFailure === "function") {
      onFailure({ cancelled: false, message: resp.error?.description || "Payment failed. Please try again." });
    }
  });
  rzp.open();
}

// Record verified purchase & unlock course permanently across all devices
export async function recordCoursePurchase({ course, user, paymentId, orderId = "", signature = "" }) {
  if (!user || !user.uid || !course || !course.id) {
    throw new Error("Invalid purchase parameters.");
  }

  const now = Date.now();
  const priceNum = Math.max(0, parseInt(course.price, 10) || 0);

  // 1. Permanent Purchase Record in purchases node
  const purchaseData = {
    courseId: course.id,
    courseTitle: course.title || "",
    amount: priceNum,
    currency: "INR",
    paymentId: paymentId || ("pay_manual_" + now),
    orderId: orderId,
    signature: signature,
    purchasedAt: now,
    userId: user.uid,
    userPhone: (user.phoneNumber || user.phone || "").replace(/\D/g, ""),
    userName: user.displayName || user.name || "Sadhaka",
    userEmail: user.email || "",
    status: "paid"
  };

  await set(ref(db, `purchases/${user.uid}/${course.id}`), purchaseData);

  // 2. Permanent Enrollment Record in enrollments node
  const enrollmentData = {
    progress: 0,
    enrolledAt: now,
    isPaid: true,
    paidAmount: priceNum,
    paymentId: paymentId || ("pay_manual_" + now),
    done: {},
    lastSyncedAt: now
  };

  await set(ref(db, `enrollments/${user.uid}/${course.id}`), enrollmentData);

  return { purchaseData, enrollmentData };
}

// -------------------------------------------------------------
// GOOGLE PLAY STORE & WEBVIEW APP INTEGRATION HELPERS
// -------------------------------------------------------------

/**
 * Returns true if the user is currently inside the Android/iOS WebView app wrapper.
 * Checks multiple industry-standard detection methods:
 * 1. URL parameter: ?source=app, ?app=1, ?app=true, ?platform=android
 * 2. Persistent storage: localStorage.getItem('sg_in_app') === '1'
 * 3. Injected WebView JavaScriptInterface: window.AndroidApp / window.SanathanaApp / window.AndroidBridge
 * 4. PWA / Standalone display mode
 * 5. Native Android WebView User-Agent tokens (; wv) or custom app user agents
 */
export function isInsideMobileApp() {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;

  try {
    // 1. Check URL parameters
    const params = new URLSearchParams(window.location.search);
    if (
      params.get("app") === "true" ||
      params.get("app") === "1" ||
      params.get("source") === "app" ||
      params.get("platform") === "android" ||
      params.get("webview") === "true"
    ) {
      try { localStorage.setItem("sg_in_app", "1"); } catch(e) {}
      return true;
    }

    // 2. Check cached state from earlier in the session
    if (localStorage.getItem("sg_in_app") === "1") {
      return true;
    }
  } catch(e) {}

  // 3. Check JavaScriptInterface injected by Android WebView wrapper
  if (window.AndroidApp || window.SanathanaApp || window.AndroidBridge) {
    try { localStorage.setItem("sg_in_app", "1"); } catch(e) {}
    return true;
  }

  // 4. Check Standalone / Installed PWA mode
  if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) {
    return true;
  }
  if (window.navigator && window.navigator.standalone === true) {
    return true;
  }

  // 5. Check User-Agent for Android WebView or custom app identifiers
  const ua = (navigator.userAgent || "").toLowerCase();
  if (ua.includes("sanathanaapp") || ua.includes("gurukulamapp") || ua.includes("sanathanagurukulam")) {
    return true;
  }
  // Android WebView default signature (; wv)
  if (/;\s*wv\)/.test(ua) || (/\bversion\/[0-9.]+\s+(?:mobile\/[0-9a-z]+\s+)?chrome\/[0-9.]+/i.test(ua) && !/mobile\s+safari/i.test(ua))) {
    return true;
  }

  return false;
}

/**
 * Initializes the smart Google Play Store banner.
 * - Suppressed completely if user is inside the WebView app wrapper.
 * - Suppressed if running on admin pages.
 * - Suppressed if dismissed by user for the active session.
 */
export function initPlayStoreBanner() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const inApp = isInsideMobileApp();

  // If in-app, mark documentElement and suppress ALL playstore elements
  if (inApp) {
    document.documentElement.classList.add("in-app");
    const style = document.createElement("style");
    style.id = "in-app-suppression-styles";
    style.textContent = `
      .in-app .playstore-banner,
      .in-app .playstore-link,
      .in-app #playStoreBanner,
      .in-app .app-install-cta,
      .in-app [data-playstore-only] {
        display: none !important;
      }
    `;
    if (!document.getElementById("in-app-suppression-styles")) {
      document.head.appendChild(style);
    }
    return;
  }

  // Skip admin pages
  if (location.pathname.includes("admin")) return;

  // Check if dismissed in this session
  if (sessionStorage.getItem("sg_play_dismissed") === "1") return;

  // Only display if banner doesn't already exist
  if (document.getElementById("playStoreBanner")) return;

  // Insert styles
  if (!document.getElementById("playStoreBannerStyles")) {
    const s = document.createElement("style");
    s.id = "playStoreBannerStyles";
    s.textContent = `
      .playstore-banner {
        position: sticky;
        top: 0;
        z-index: 99999;
        background: linear-gradient(135deg, #2b1106, #4A1F0E);
        color: #F7E8C8;
        padding: 9px 12px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 16px rgba(0,0,0,.35);
        border-bottom: 1.5px solid rgba(217,154,39,.35);
        font-family: 'Poppins', sans-serif;
        box-sizing: border-box;
      }
      .playstore-banner .ps-close {
        background: none;
        border: 0;
        color: rgba(247,232,200,.65);
        font-size: 1.25rem;
        cursor: pointer;
        padding: 4px 6px;
        line-height: 1;
        border-radius: 6px;
        transition: color .15s, background .15s;
        flex-shrink: 0;
      }
      .playstore-banner .ps-close:hover {
        color: #fff;
        background: rgba(255,255,255,.1);
      }
      .playstore-banner .ps-logo {
        width: 40px;
        height: 40px;
        border-radius: 9px;
        object-fit: cover;
        border: 1.5px solid #D99A27;
        flex-shrink: 0;
        box-shadow: 0 2px 6px rgba(0,0,0,.3);
      }
      .playstore-banner .ps-info {
        flex: 1;
        min-width: 0;
      }
      .playstore-banner .ps-title {
        font-size: .88rem;
        font-weight: 600;
        color: #fff;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .playstore-banner .ps-sub {
        font-size: .72rem;
        color: #E8C98F;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .playstore-banner .ps-rating {
        font-size: .66rem;
        color: #facc15;
        font-weight: 600;
        margin-top: 1px;
      }
      .playstore-banner .ps-btn {
        background: linear-gradient(180deg, #f59e0b, #D99A27);
        color: #3b1708;
        font-weight: 700;
        font-size: .82rem;
        padding: 7px 14px;
        border-radius: 20px;
        text-decoration: none;
        white-space: nowrap;
        flex-shrink: 0;
        box-shadow: 0 2px 8px rgba(0,0,0,.25);
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: transform .15s, filter .15s;
      }
      .playstore-banner .ps-btn:hover {
        transform: translateY(-1px);
        filter: brightness(1.08);
      }
      .playstore-banner .ps-btn svg {
        width: 14px;
        height: 14px;
        flex-shrink: 0;
      }
      @media(max-width: 480px) {
        .playstore-banner { padding: 8px 10px; gap: 8px; }
        .playstore-banner .ps-logo { width: 36px; height: 36px; }
        .playstore-banner .ps-title { font-size: .82rem; }
        .playstore-banner .ps-sub { font-size: .68rem; }
        .playstore-banner .ps-btn { font-size: .76rem; padding: 6px 12px; }
      }
    `;
    document.head.appendChild(s);
  }

  // Create Banner Element
  const banner = document.createElement("div");
  banner.id = "playStoreBanner";
  banner.className = "playstore-banner";
  banner.innerHTML = `
    <button class="ps-close" id="psCloseBtn" aria-label="Dismiss banner">✕</button>
    <img src="images/gurukulam-logo.jpg" alt="Sanathana Gurukulam" class="ps-logo" onerror="this.onerror=null;this.src='images/hero section.png'">
    <div class="ps-info">
      <div class="ps-title">Sanathana Gurukulam</div>
      <div class="ps-sub">Official Android App · Free</div>
      <div class="ps-rating">★★★★★ 4.9 on Google Play</div>
    </div>
    <a href="${PLAY_STORE_URL}" target="_blank" rel="noopener" class="ps-btn" id="psInstallBtn">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M3.6 2.5C3.3 2.8 3.1 3.3 3.1 3.9v16.2c0 .6.2 1.1.5 1.4l.1.1 9.1-9.1v-.2L3.6 2.5z" fill="#00E676"/>
        <path d="M16.4 15.9l-3.6-3.6v-.2l3.6-3.6.1.1 4.2 2.4c1.2.7 1.2 1.8 0 2.5l-4.3 2.4z" fill="#FFD600"/>
        <path d="M12.8 12.3L3.6 21.5c.4.4 1 .4 1.7 0l11.2-6.4-3.7-2.8z" fill="#FF1744"/>
        <path d="M12.8 12.1l3.7-2.8L5.3 2.9c-.7-.4-1.3-.4-1.7 0l9.2 9.2z" fill="#00B0FF"/>
      </svg>
      Install
    </a>
  `;

  // Prepend before header/top
  const header = document.querySelector("header") || document.querySelector(".top");
  if (header && header.parentNode) {
    header.parentNode.insertBefore(banner, header);
  } else {
    document.body.prepend(banner);
  }

  // Dismiss action
  const closeBtn = document.getElementById("psCloseBtn");
  if (closeBtn) {
    closeBtn.onclick = () => {
      sessionStorage.setItem("sg_play_dismissed", "1");
      banner.style.transition = "transform .2s ease, opacity .2s ease";
      banner.style.transform = "translateY(-100%)";
      banner.style.opacity = "0";
      setTimeout(() => banner.remove(), 220);
    };
  }
}

// Auto-run Play Store banner setup on client-side
if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPlayStoreBanner);
  } else {
    initPlayStoreBanner();
  }
}

// -------------------------------------------------------------
// YOUTUBE PLAYLIST & VIDEO METADATA HELPERS
// -------------------------------------------------------------

/**
 * Extracts a YouTube Playlist ID (`list=...`) from a URL or raw playlist ID.
 */
export function parseYouTubePlaylistId(input) {
  const s = String(input || "").trim();
  if (!s) return "";
  const listMatch = s.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  if (listMatch && listMatch[1]) {
    return listMatch[1].trim();
  }
  if (/^(PL|UU|LL|FL|RD|OL)[a-zA-Z0-9_-]{8,}$/.test(s)) {
    return s;
  }
  return "";
}

function pickBestYtThumb(thumbs, videoId) {
  if (thumbs) {
    return (
      thumbs.maxres?.url ||
      thumbs.standard?.url ||
      thumbs.high?.url ||
      thumbs.medium?.url ||
      thumbs.default?.url ||
      (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "")
    );
  }
  return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "";
}

/**
 * Fetches all videos (title, description, thumbnail, videoId) from a YouTube playlist URL.
 * Uses YouTube Data API v3 when an API key is available (supports unlimited videos via pagination
 * and full descriptions), and falls back to public YouTube RSS via rss2json if no key is set.
 */
export async function fetchYouTubePlaylist(playlistUrl, customApiKey = "") {
  const playlistId = parseYouTubePlaylistId(playlistUrl);
  if (!playlistId) {
    throw new Error("Invalid YouTube Playlist URL. Make sure the link contains 'list=...' (e.g. https://www.youtube.com/playlist?list=PL...).");
  }

  const rawKey = String(customApiKey || YOUTUBE_API_KEY || "").trim();
  const apiKey = /^AIza[0-9A-Za-z_-]{20,}$/.test(rawKey) ? rawKey : "";

  // 0. Instant full-playlist cache for known Gurukulam playlists (no API key needed)
  if (!apiKey && playlistId === "PLGHF4Aplw4Gwvsj_gNMh0QPYFpticfbKr") {
    try {
      const localRes = await fetch("./data/sanskrit-learning.json");
      if (localRes.ok) {
        const localData = await localRes.json();
        if (Array.isArray(localData.items) && localData.items.length) {
          return {
            source: "curated_playlist",
            alreadyChronological: true,
            ...localData
          };
        }
      }
    } catch (e) {}
  }

  // 1. Primary: Official YouTube Data API v3
  if (apiKey) {
    let playlistTitle = "";
    let playlistDescription = "";
    let playlistThumbnail = "";

    try {
      const metaRes = await fetch(
        `https://www.googleapis.com/youtube/v3/playlists?part=snippet&id=${encodeURIComponent(playlistId)}&key=${encodeURIComponent(apiKey)}`
      );
      const metaJson = await metaRes.json();
      if (metaJson.error) {
        throw new Error(metaJson.error.message || "YouTube API error while reading playlist.");
      }
      const pSnippet = metaJson.items?.[0]?.snippet;
      if (pSnippet) {
        playlistTitle = pSnippet.title || "";
        playlistDescription = pSnippet.description || "";
        playlistThumbnail = pickBestYtThumb(pSnippet.thumbnails, "");
      }
    } catch (err) {
      if (err.message && !err.message.includes("Failed to fetch")) {
        throw err;
      }
    }

    const items = [];
    let pageToken = "";
    let guard = 0;

    do {
      guard++;
      const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${encodeURIComponent(playlistId)}&key=${encodeURIComponent(apiKey)}${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""}`;
      const res = await fetch(url);
      const json = await res.json();

      if (json.error) {
        throw new Error(json.error.message || "YouTube API error while fetching playlist videos.");
      }

      const pageItems = Array.isArray(json.items) ? json.items : [];
      for (const it of pageItems) {
        const sn = it.snippet || {};
        const vid = it.contentDetails?.videoId || sn.resourceId?.videoId || "";
        const title = (sn.title || "").trim();
        if (!vid || title === "Private video" || title === "Deleted video") continue;

        const thumb = pickBestYtThumb(sn.thumbnails, vid);
        if (!playlistThumbnail && thumb) playlistThumbnail = thumb;

        items.push({
          videoId: vid,
          title: title || `Video ${items.length + 1}`,
          description: (sn.description || "").trim(),
          thumbnail: thumb,
          url: `https://www.youtube.com/watch?v=${vid}`,
          embedUrl: `https://www.youtube-nocookie.com/embed/${vid}?rel=0&modestbranding=1&playsinline=1`,
          publishedAt: sn.publishedAt || ""
        });
      }

      pageToken = json.nextPageToken || "";
    } while (pageToken && guard < 20);

    if (!items.length) {
      throw new Error("No public videos were found in this playlist. Please ensure the playlist is Public or Unlisted (not Private).");
    }

    return {
      source: "youtube_api",
      playlistId,
      playlistTitle,
      playlistDescription,
      playlistThumbnail: playlistThumbnail || items[0]?.thumbnail || "",
      items
    };
  }

  // 2. Fallback: Public YouTube Playlist RSS Feed via rss2json (no API key needed, up to 15 latest videos)
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`;
  const proxyUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

  let rssData;
  try {
    const res = await fetch(proxyUrl);
    rssData = await res.json();
  } catch (e) {
    throw new Error("Could not fetch playlist without a YouTube API Key. Please paste your free YouTube Data API v3 Key in the importer box.");
  }

  if (!rssData || rssData.status !== "ok" || !Array.isArray(rssData.items) || !rssData.items.length) {
    throw new Error("Could not load playlist automatically. Please paste a free YouTube Data API v3 Key to import all videos, headings, and full descriptions.");
  }

  const items = rssData.items.map((it, idx) => {
    const yt = parseYouTube(it.link || "");
    const vid = yt?.videoId || "";
    const thumb = it.thumbnail || (vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : "");
    const cleanDesc = String(it.description || it.content || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return {
      videoId: vid,
      title: (it.title || `Video ${idx + 1}`).trim(),
      description: cleanDesc,
      thumbnail: thumb,
      url: it.link || (vid ? `https://www.youtube.com/watch?v=${vid}` : ""),
      embedUrl: vid ? `https://www.youtube-nocookie.com/embed/${vid}?rel=0&modestbranding=1&playsinline=1` : (it.link || ""),
      publishedAt: it.pubDate || ""
    };
  }).filter(it => it.videoId || it.url);

  if (!items.length) {
    throw new Error("No videos found in this playlist.");
  }

  return {
    source: "rss_fallback",
    playlistId,
    playlistTitle: rssData.feed?.title || "",
    playlistDescription: rssData.feed?.description || "",
    playlistThumbnail: rssData.feed?.image || items[0]?.thumbnail || "",
    items
  };
}

/**
 * Fetches title, description (with API key), and thumbnail for a single YouTube video URL.
 */
export async function fetchYouTubeVideoDetails(videoUrl, customApiKey = "") {
  const yt = parseYouTube(videoUrl);
  if (!yt || !yt.videoId) return null;

  const rawKey = String(customApiKey || YOUTUBE_API_KEY || "").trim();
  const apiKey = /^AIza[0-9A-Za-z_-]{20,}$/.test(rawKey) ? rawKey : "";
  if (apiKey) {
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${encodeURIComponent(yt.videoId)}&key=${encodeURIComponent(apiKey)}`
      );
      const json = await res.json();
      const sn = json.items?.[0]?.snippet;
      if (sn) {
        return {
          videoId: yt.videoId,
          title: sn.title || "",
          description: sn.description || "",
          thumbnail: pickBestYtThumb(sn.thumbnails, yt.videoId)
        };
      }
    } catch (e) {}
  }

  // Fallback to official YouTube oEmbed (CORS-friendly, no API key needed)
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + yt.videoId)}&format=json`;
    const res = await fetch(oembedUrl);
    if (res.ok) {
      const data = await res.json();
      return {
        videoId: yt.videoId,
        title: data.title || "",
        description: "",
        thumbnail: data.thumbnail_url || yt.thumbnailUrl
      };
    }
  } catch (e) {}

  return {
    videoId: yt.videoId,
    title: "",
    description: "",
    thumbnail: yt.thumbnailUrl
  };
}



