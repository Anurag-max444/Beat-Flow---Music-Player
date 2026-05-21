// ─────────────────────────────────────────────
//  BeatFlow — Song & Mood Data
// ─────────────────────────────────────────────

export const SONGS = [
  {
    id: 1,
    title: "Midnight Drive",
    artist: "LoFi Chill",
    album: "Night Vibes",
    duration: 187,
    mood: "chill",
    color: "#6C63FF",
    emoji: "🌙",
    cover: null, // user apna cover daal sakta hai
    file: null,  // user apna MP3 upload karega
  },
  {
    id: 2,
    title: "Summer Heat",
    artist: "BeatMaker X",
    album: "Summer '24",
    duration: 214,
    mood: "happy",
    color: "#FF6B6B",
    emoji: "☀️",
    cover: null,
    file: null,
  },
  {
    id: 3,
    title: "Deep Focus",
    artist: "Ambient Lab",
    album: "Study Mode",
    duration: 243,
    mood: "focus",
    color: "#4ECDC4",
    emoji: "🧠",
    cover: null,
    file: null,
  },
  {
    id: 4,
    title: "Party Starter",
    artist: "DJ Hype",
    album: "Bangers Vol.2",
    duration: 198,
    mood: "energetic",
    color: "#FFD93D",
    emoji: "🔥",
    cover: null,
    file: null,
  },
  {
    id: 5,
    title: "Rainy Day",
    artist: "Soul Beats",
    album: "Emotions",
    duration: 221,
    mood: "sad",
    color: "#A8DADC",
    emoji: "🌧️",
    cover: null,
    file: null,
  },
  {
    id: 6,
    title: "Hustle Hard",
    artist: "Trap King",
    album: "Grind Time",
    duration: 176,
    mood: "energetic",
    color: "#FF8C42",
    emoji: "💪",
    cover: null,
    file: null,
  },
  {
    id: 7,
    title: "Ocean Waves",
    artist: "Nature Sound",
    album: "Relax Now",
    duration: 305,
    mood: "chill",
    color: "#457B9D",
    emoji: "🌊",
    cover: null,
    file: null,
  },
  {
    id: 8,
    title: "Love Story",
    artist: "R&B Soul",
    album: "Romance",
    duration: 234,
    mood: "happy",
    color: "#E63946",
    emoji: "❤️",
    cover: null,
    file: null,
  },
];

// ─────────────────────────────────────────────
//  Mood List — Themes ke liye use hoga
// ─────────────────────────────────────────────

export const MOODS = [
  {
    id: "all",
    label: "All",
    emoji: "🎵",
    color: "#ffffff",
    bg: "rgba(255,255,255,0.08)",
    gradient: ["#1a1a2e", "#16213e"],
  },
  {
    id: "chill",
    label: "Chill",
    emoji: "🌙",
    color: "#6C63FF",
    bg: "rgba(108,99,255,0.15)",
    gradient: ["#1a1a2e", "#2d1b69"],
  },
  {
    id: "happy",
    label: "Happy",
    emoji: "☀️",
    color: "#FFD93D",
    bg: "rgba(255,217,61,0.15)",
    gradient: ["#2d1b00", "#3d2800"],
  },
  {
    id: "focus",
    label: "Focus",
    emoji: "🧠",
    color: "#4ECDC4",
    bg: "rgba(78,205,196,0.15)",
    gradient: ["#001a1a", "#002d2b"],
  },
  {
    id: "energetic",
    label: "Energy",
    emoji: "🔥",
    color: "#FF6B6B",
    bg: "rgba(255,107,107,0.15)",
    gradient: ["#2d0000", "#3d1000"],
  },
  {
    id: "sad",
    label: "Sad",
    emoji: "🌧️",
    color: "#A8DADC",
    bg: "rgba(168,218,220,0.15)",
    gradient: ["#001520", "#001d2b"],
  },
];

// ─────────────────────────────────────────────
//  Helper Functions
// ─────────────────────────────────────────────

// Seconds ko mm:ss format mein convert karo
export function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Mood ke hisaab se songs filter karo
export function getSongsByMood(mood) {
  if (mood === "all") return SONGS;
  return SONGS.filter((s) => s.mood === mood);
}

// Array ko shuffle karo (Fisher-Yates)
export function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Random color generate karo cover ke liye
export function getRandomColor() {
  const colors = [
    "#6C63FF", "#FF6B6B", "#4ECDC4", "#FFD93D",
    "#A8DADC", "#FF8C42", "#457B9D", "#E63946",
    "#2EC4B6", "#E71D36", "#FF9F1C", "#CBFF8C",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}
