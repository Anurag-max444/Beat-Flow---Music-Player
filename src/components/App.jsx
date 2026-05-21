import { useState, useRef, useCallback, useEffect } from "react";
import "../styles/theme.css";
import { SONGS, MOODS, shuffleArray } from "../data/songs.js";

import Player      from "./Player.jsx";
import AlbumArt    from "./AlbumArt.jsx";
import Library     from "./Library.jsx";
import Queue       from "./Queue.jsx";
import Equalizer   from "./Equalizer.jsx";
import MoodTheme   from "./MoodTheme.jsx";
import MP3Cutter   from "./MP3Cutter.jsx";
import ShareSong   from "./ShareSong.jsx";

// ── Tab Icons ─────────────────────────────────
const Icons = {
  Home: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  Music: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13"/>
      <circle cx="6" cy="18" r="3"/>
      <circle cx="18" cy="16" r="3"/>
    </svg>
  ),
  List: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6"  x2="21" y2="6"/>
      <line x1="8" y1="12" x2="21" y2="12"/>
      <line x1="8" y1="18" x2="21" y2="18"/>
      <line x1="3" y1="6"  x2="3.01" y2="6"/>
      <line x1="3" y1="12" x2="3.01" y2="12"/>
      <line x1="3" y1="18" x2="3.01" y2="18"/>
    </svg>
  ),
  Sliders: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4"  y1="21" x2="4"  y2="14"/>
      <line x1="4"  y1="10" x2="4"  y2="3"/>
      <line x1="12" y1="21" x2="12" y2="12"/>
      <line x1="12" y1="8"  x2="12" y2="3"/>
      <line x1="20" y1="21" x2="20" y2="16"/>
      <line x1="20" y1="12" x2="20" y2="3"/>
      <line x1="1"  y1="14" x2="7"  y2="14"/>
      <line x1="9"  y1="8"  x2="15" y2="8"/>
      <line x1="17" y1="16" x2="23" y2="16"/>
    </svg>
  ),
  Scissors: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="6" r="3"/>
      <circle cx="6" cy="18" r="3"/>
      <line x1="20" y1="4"     x2="8.12"  y2="15.88"/>
      <line x1="14.47" y1="14.48" x2="20" y2="20"/>
      <line x1="8.12"  y1="8.12"  x2="12" y2="12"/>
    </svg>
  ),
};

const TABS = [
  { id: "home",    label: "Home",    Icon: Icons.Home },
  { id: "library", label: "Library", Icon: Icons.Music },
  { id: "queue",   label: "Queue",   Icon: Icons.List },
  { id: "eq",      label: "EQ",      Icon: Icons.Sliders },
  { id: "tools",   label: "Tools",   Icon: Icons.Scissors },
];

// ── Toast hook ────────────────────────────────
function useToast() {
  const [toast, setToast] = useState({ show: false, msg: "" });
  const timer = useRef(null);
  const show = useCallback((msg) => {
    clearTimeout(timer.current);
    setToast({ show: true, msg });
    timer.current = setTimeout(() => setToast({ show: false, msg: "" }), 2500);
  }, []);
  return { toast, showToast: show };
}

// ── Mini Player ───────────────────────────────
function MiniPlayer({ song, isPlaying, progress, onToggle, onOpen }) {
  if (!song) return null;
  const accent = song.color || "#6C63FF";
  return (
    <div
      className="mini-player glass"
      onClick={onOpen}
      style={{ cursor: "pointer" }}
    >
      {/* Album thumb */}
      <div style={{
        width: 44, height: 44, borderRadius: 10, flexShrink: 0,
        background: `linear-gradient(135deg, ${accent}88, ${accent}33)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 22,
        boxShadow: `0 0 10px ${accent}44`,
      }}>
        {song.emoji}
      </div>

      {/* Info + progress */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          color: "var(--text-primary)",
        }}>
          {song.title}
        </div>
        <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 1 }}>
          {song.artist}
        </div>
        {/* Progress bar */}
        <div style={{
          marginTop: 5, height: 2, borderRadius: 2,
          background: "var(--border)", overflow: "hidden",
        }}>
          <div style={{
            height: "100%", width: `${progress}%`,
            background: accent, borderRadius: 2,
            transition: "width 0.5s linear",
          }} />
        </div>
      </div>

      {/* Play/Pause */}
      <button
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        style={{
          background: accent, border: "none",
          borderRadius: "50%", width: 40, height: 40,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", flexShrink: 0, color: "#000",
          boxShadow: `0 0 12px ${accent}66`,
          transition: "transform 0.15s",
        }}
        onMouseDown={e => e.currentTarget.style.transform = "scale(0.9)"}
        onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
      >
        {isPlaying ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1"/>
            <rect x="14" y="4" width="4" height="16" rx="1"/>
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
        )}
      </button>
    </div>
  );
}

// ── Home Tab ──────────────────────────────────
function HomeTab({ songs, currentSong, isPlaying, onPlay, currentMood, onMoodChange }) {
  const activeMood = MOODS.find(m => m.id === currentMood) || MOODS[0];
  const accent = activeMood.color;

  const recentSongs = [...songs].slice(0, 4);
  const moodSongs   = currentMood === "all"
    ? songs
    : songs.filter(s => s.mood === currentMood);

  return (
    <div style={{ padding: "0 0 16px" }}>

      {/* Mood chips */}
      <div style={{
        display: "flex", gap: 8, padding: "4px 16px 16px",
        overflowX: "auto", scrollbarWidth: "none",
      }}>
        {MOODS.map(m => (
          <button
            key={m.id}
            onClick={() => onMoodChange(m.id)}
            style={{
              flexShrink: 0, padding: "7px 14px",
              borderRadius: "var(--radius-full)",
              border: `1px solid ${currentMood === m.id ? m.color : "var(--border)"}`,
              background: currentMood === m.id ? m.bg : "transparent",
              color: currentMood === m.id ? m.color : "var(--text-secondary)",
              fontSize: 12, fontWeight: 600, cursor: "pointer",
              fontFamily: "var(--font-body)", transition: "all 0.2s",
            }}
          >
            {m.emoji} {m.label}
          </button>
        ))}
      </div>

      {/* Recently Added */}
      <div style={{ padding: "0 16px", marginBottom: 20 }}>
        <div style={{
          fontSize: 13, fontWeight: 700, color: "var(--text-muted)",
          letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 12,
        }}>
          🕐 Recently Added
        </div>
        <div style={{ display: "flex", gap: 12, overflowX: "auto", scrollbarWidth: "none", paddingBottom: 4 }}>
          {recentSongs.map(song => (
            <div
              key={song.id}
              onClick={() => onPlay(song)}
              style={{
                flexShrink: 0, width: 120, cursor: "pointer",
                animation: "fadeIn 0.3s ease",
              }}
            >
              <div style={{
                width: 120, height: 120, borderRadius: "var(--radius-lg)",
                background: `linear-gradient(135deg, ${song.color}99, ${song.color}33)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 46, marginBottom: 8,
                border: currentSong?.id === song.id
                  ? `2px solid ${song.color}` : "2px solid transparent",
                boxShadow: currentSong?.id === song.id
                  ? `0 0 16px ${song.color}55` : "var(--shadow-sm)",
                transition: "all 0.2s",
              }}>
                {song.emoji}
              </div>
              <div style={{
                fontSize: 13, fontWeight: 700,
                color: currentSong?.id === song.id ? song.color : "var(--text-primary)",
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>
                {song.title}
              </div>
              <div style={{
                fontSize: 11, color: "var(--text-muted)", marginTop: 2,
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>
                {song.artist}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mood songs list */}
      <div style={{ padding: "0 16px" }}>
        <div style={{
          fontSize: 13, fontWeight: 700, color: "var(--text-muted)",
          letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 12,
        }}>
          {activeMood.emoji} {activeMood.label} Vibes
        </div>
        {moodSongs.map((song, i) => (
          <div
            key={song.id}
            onClick={() => onPlay(song)}
            style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 0",
              borderBottom: "1px solid var(--border)",
              cursor: "pointer",
              animation: `fadeIn 0.2s ease ${i * 0.04}s both`,
            }}
          >
            <div style={{
              width: 42, height: 42, borderRadius: 10, flexShrink: 0,
              background: `linear-gradient(135deg, ${song.color}88, ${song.color}33)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20,
              border: currentSong?.id === song.id
                ? `1.5px solid ${song.color}` : "1.5px solid transparent",
            }}>
              {song.emoji}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 14, fontWeight: currentSong?.id === song.id ? 700 : 500,
                color: currentSong?.id === song.id ? song.color : "var(--text-primary)",
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>
                {song.title}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 1 }}>
                {song.artist}
              </div>
            </div>
            {isPlaying && currentSong?.id === song.id && (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 14 }}>
                {[10, 14, 8, 12].map((h, j) => (
                  <div key={j} style={{
                    width: 3, height: h, borderRadius: 2,
                    background: song.color,
                    animation: `wave 0.${5+j}s ease-in-out infinite alternate`,
                    animationDelay: `${j * 0.1}s`,
                  }} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes wave { from { transform: scaleY(0.4); } to { transform: scaleY(1); } }
        div[style*="overflow-x"]::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}

// ── Tools Tab (MP3 Cutter + Share) ────────────
function ToolsTab({ currentSong, songs, currentMood }) {
  const [tool, setTool] = useState("cutter");
  const accent = (MOODS.find(m => m.id === currentMood) || MOODS[0]).color;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Tool switcher */}
      <div style={{
        display: "flex", gap: 8, padding: "12px 16px",
        borderBottom: "1px solid var(--border)", flexShrink: 0,
      }}>
        {[
          { id: "cutter", label: "✂️ MP3 Cutter" },
          { id: "share",  label: "🔗 Share Song" },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            style={{
              flex: 1, padding: "9px",
              borderRadius: "var(--radius-md)",
              border: `1px solid ${tool === t.id ? accent + "66" : "var(--border)"}`,
              background: tool === t.id ? `${accent}18` : "transparent",
              color: tool === t.id ? accent : "var(--text-secondary)",
              fontSize: 13, fontWeight: tool === t.id ? 700 : 400,
              cursor: "pointer", fontFamily: "var(--font-body)",
              transition: "all 0.2s",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tool content */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        {tool === "cutter"
          ? <MP3Cutter currentMood={currentMood} />
          : <ShareSong currentSong={currentSong} songs={songs} currentMood={currentMood} />
        }
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────
export default function App() {
  const [songs, setSongs]             = useState(SONGS);
  const [queue, setQueue]             = useState([...SONGS]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying]     = useState(false);
  const [progress, setProgress]       = useState(0);
  const [volume, setVolume]           = useState(80);
  const [isShuffle, setIsShuffle]     = useState(false);
  const [repeatMode, setRepeatMode]   = useState("none");
  const [currentMood, setCurrentMood] = useState("all");
  const [activeTab, setActiveTab]     = useState("home");
  const [showPlayer, setShowPlayer]   = useState(false);

  const audioRef   = useRef(null);
  const progressTimer = useRef(null);
  const { toast, showToast } = useToast();

  const currentSong = queue[currentIndex] || null;
  const activeMood  = MOODS.find(m => m.id === currentMood) || MOODS[0];

  // ── Audio playback (demo: simulate progress) ──
  useEffect(() => {
    clearInterval(progressTimer.current);
    if (isPlaying && currentSong) {
      const dur = currentSong.duration || 180;
      progressTimer.current = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            clearInterval(progressTimer.current);
            handleNext();
            return 0;
          }
          return p + (100 / dur / 10);
        });
      }, 100);
    }
    return () => clearInterval(progressTimer.current);
  }, [isPlaying, currentIndex]);

  // ── Controls ──
  const handleNext = useCallback(() => {
    setCurrentIndex(i => {
      if (repeatMode === "one") { setProgress(0); return i; }
      const next = i + 1;
      return next >= queue.length ? 0 : next;
    });
    setProgress(0);
    setIsPlaying(true);
  }, [queue.length, repeatMode]);

  const handlePrev = useCallback(() => {
    if (progress > 10) { setProgress(0); return; }
    setCurrentIndex(i => (i - 1 < 0 ? queue.length - 1 : i - 1));
    setProgress(0);
    setIsPlaying(true);
  }, [queue.length, progress]);

  const handlePlay = useCallback((song) => {
    const idx = queue.findIndex(s => s.id === song.id);
    if (idx !== -1) {
      setCurrentIndex(idx);
      setProgress(0);
      setIsPlaying(true);
    } else {
      setQueue(q => [song, ...q]);
      setCurrentIndex(0);
      setProgress(0);
      setIsPlaying(true);
    }
    showToast(`▶ ${song.title}`);
  }, [queue]);

  const handlePlayAt = useCallback((idx) => {
    setCurrentIndex(idx);
    setProgress(0);
    setIsPlaying(true);
  }, []);

  const handleToggle = useCallback(() => setIsPlaying(v => !v), []);

  const handleSeek = useCallback((pct) => {
    setProgress(pct);
  }, []);

  const handleShuffle = useCallback(() => {
    setIsShuffle(v => {
      const next = !v;
      setQueue(next ? shuffleArray(songs) : [...songs]);
      showToast(next ? "🔀 Shuffle ON" : "Shuffle OFF");
      return next;
    });
  }, [songs]);

  const handleRepeat = useCallback(() => {
    setRepeatMode(m => {
      const next = m === "none" ? "all" : m === "all" ? "one" : "none";
      showToast(next === "none" ? "Repeat OFF" : next === "all" ? "🔁 Repeat All" : "🔂 Repeat One");
      return next;
    });
  }, []);

  const handleMoodChange = useCallback((mood) => {
    setCurrentMood(mood);
    showToast(`${MOODS.find(m => m.id === mood)?.emoji} ${MOODS.find(m => m.id === mood)?.label} mood`);
  }, []);

  const handleUpload = useCallback((file) => {
    const url = URL.createObjectURL(file);
    const newSong = {
      id: Date.now(),
      title: file.name.replace(/\.[^/.]+$/, ""),
      artist: "Unknown Artist",
      album: "My Music",
      duration: 0,
      mood: "all",
      color: "#6C63FF",
      emoji: "🎵",
      cover: null,
      file: url,
      isLocal: true,
    };
    setSongs(s => [newSong, ...s]);
    setQueue(q => [newSong, ...q]);
    showToast(`✅ "${newSong.title}" added!`);
  }, []);

  const handleAddToQueue = useCallback((song) => {
    setQueue(q => q.find(s => s.id === song.id) ? q : [...q, song]);
    showToast(`➕ "${song.title}" added to queue`);
  }, []);

  const handleRemoveFromQueue = useCallback((songId) => {
    setQueue(q => {
      const idx = q.findIndex(s => s.id === songId);
      if (idx === currentIndex) { setIsPlaying(false); setProgress(0); }
      if (idx < currentIndex)   setCurrentIndex(i => i - 1);
      return q.filter(s => s.id !== songId);
    });
  }, [currentIndex]);

  const handleDeleteSong = useCallback((songId) => {
    setSongs(s => s.filter(s => s.id !== songId));
    setQueue(q => q.filter(s => s.id !== songId));
    showToast("🗑 Song removed");
  }, []);

  const handleReorder = useCallback((newQueue) => {
    const currentSongId = queue[currentIndex]?.id;
    setQueue(newQueue);
    const newIdx = newQueue.findIndex(s => s.id === currentSongId);
    if (newIdx !== -1) setCurrentIndex(newIdx);
  }, [queue, currentIndex]);

  const handleClearQueue = useCallback(() => {
    setQueue([]);
    setCurrentIndex(0);
    setIsPlaying(false);
    setProgress(0);
    showToast("🗑 Queue cleared");
  }, []);

  return (
    <div className="app-shell" data-mood={currentMood}>

      {/* BG orbs */}
      <div className="bg-orb bg-orb-1" style={{ background: activeMood.color }} />
      <div className="bg-orb bg-orb-2" style={{ background: activeMood.color }} />

      {/* ── Header ── */}
      <header style={{
        padding: "48px 20px 10px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0, position: "relative", zIndex: 10,
      }}>
        <div>
          <h1 style={{
            fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 800,
            letterSpacing: "-1px", color: activeMood.color,
            textShadow: `0 0 24px ${activeMood.color}66`,
          }}>
            BeatFlow
          </h1>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 1 }}>
            {songs.length} songs · {activeMood.emoji} {activeMood.label}
          </p>
        </div>

        <div style={{
          padding: "6px 14px", borderRadius: "var(--radius-full)",
          background: activeMood.bg,
          border: `1px solid ${activeMood.color}44`,
          fontSize: 13, fontWeight: 700,
          color: activeMood.color,
        }}>
          {activeMood.emoji} {activeMood.label}
        </div>
      </header>

      {/* ── Tab Content ── */}
      <main className="page">
        {activeTab === "home" && (
          <HomeTab
            songs={songs}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlay={handlePlay}
            currentMood={currentMood}
            onMoodChange={handleMoodChange}
          />
        )}
        {activeTab === "library" && (
          <Library
            songs={songs}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlay={handlePlay}
            onUpload={handleUpload}
            onAddToQueue={handleAddToQueue}
            onDeleteSong={handleDeleteSong}
            currentMood={currentMood}
            onMoodChange={handleMoodChange}
          />
        )}
        {activeTab === "queue" && (
          <Queue
            queue={queue}
            currentIndex={currentIndex}
            currentSong={currentSong}
            isPlaying={isPlaying}
            isShuffle={isShuffle}
            onPlayAt={handlePlayAt}
            onRemove={handleRemoveFromQueue}
            onReorder={handleReorder}
            onShuffle={handleShuffle}
            onClear={handleClearQueue}
            currentMood={currentMood}
          />
        )}
        {activeTab === "eq" && (
          <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <div style={{
              display: "flex", borderBottom: "1px solid var(--border)",
              flexShrink: 0,
            }}>
              {["eq", "mood"].map((t, i) => {
                const labels = ["🎛 Equalizer", "🎨 Mood"];
                const isActive = (t === "eq" && activeTab === "eq") || (t === "mood" && activeTab === "mood");
                return (
                  <button
                    key={t}
                    onClick={() => {}}
                    style={{
                      flex: 1, padding: "12px",
                      border: "none", background: "transparent",
                      color: "var(--text-secondary)", fontSize: 13, fontWeight: 600,
                      cursor: "pointer", fontFamily: "var(--font-body)",
                    }}
                  >
                    {labels[i]}
                  </button>
                );
              })}
            </div>
            <Equalizer
              isPlaying={isPlaying}
              currentMood={currentMood}
              audioRef={audioRef}
            />
          </div>
        )}
        {activeTab === "mood" && (
          <MoodTheme
            currentMood={currentMood}
            onMoodChange={handleMoodChange}
            songs={songs}
          />
        )}
        {activeTab === "tools" && (
          <ToolsTab
            currentSong={currentSong}
            songs={songs}
            currentMood={currentMood}
          />
        )}
      </main>

      {/* ── Mini Player ── */}
      <MiniPlayer
        song={currentSong}
        isPlaying={isPlaying}
        progress={progress}
        onToggle={handleToggle}
        onOpen={() => setShowPlayer(true)}
      />

      {/* ── Tab Bar ── */}
      <nav className="tab-bar">
        {[
          { id: "home",    label: "Home",    Icon: Icons.Home },
          { id: "library", label: "Library", Icon: Icons.Music },
          { id: "queue",   label: "Queue",   Icon: Icons.List },
          { id: "mood",    label: "Mood",    Icon: Icons.Sliders },
          { id: "tools",   label: "Tools",   Icon: Icons.Scissors },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`tab-item ${activeTab === id ? "active" : ""}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* ── Full Screen Player ── */}
      {showPlayer && (
        <Player
          song={currentSong}
          isPlaying={isPlaying}
          progress={progress}
          volume={volume}
          isShuffle={isShuffle}
          repeatMode={repeatMode}
          onToggle={handleToggle}
          onNext={handleNext}
          onPrev={handlePrev}
          onSeek={handleSeek}
          onVolumeChange={setVolume}
          onShuffle={handleShuffle}
          onRepeat={handleRepeat}
          onClose={() => setShowPlayer(false)}
          audioRef={audioRef}
        />
      )}

      {/* ── Toast ── */}
      <div className={`toast ${toast.show ? "show" : ""}`}>
        {toast.msg}
      </div>
    </div>
  );
}
