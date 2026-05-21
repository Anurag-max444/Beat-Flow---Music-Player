import { useState, useRef, useCallback } from "react";
import { MiniAlbumThumb } from "./AlbumArt";
import { formatTime, MOODS } from "../data/songs";

// ─────────────────────────────────────────────
//  BeatFlow — Library Component
//  Features:
//  - Song list with search
//  - Filter by mood/genre
//  - MP3 upload from device
//  - Sort (A-Z, Duration, Recently Added)
//  - Long press for song options
//  - Add to queue, delete local songs
// ─────────────────────────────────────────────

// ── Icons ────────────────────────────────────
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const UploadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);
const SortIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
    <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
);
const MoreIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

// ── Sort Options ─────────────────────────────
const SORT_OPTIONS = [
  { id: "default", label: "Default" },
  { id: "az",      label: "A → Z" },
  { id: "za",      label: "Z → A" },
  { id: "duration",label: "Duration" },
  { id: "recent",  label: "Recent" },
];

// ── Song Options Bottom Sheet ─────────────────
function SongOptionsSheet({ song, onClose, onAddToQueue, onDelete, accent }) {
  if (!song) return null;
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 300,
          background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)",
          animation: "fadeIn 0.2s ease",
        }}
      />
      {/* Sheet */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%",
        transform: "translateX(-50%)",
        width: "100%", maxWidth: "var(--mobile-max)",
        zIndex: 301,
        background: "var(--bg-base)",
        borderTop: "1px solid var(--border)",
        borderRadius: "20px 20px 0 0",
        padding: "0 0 32px",
        animation: "slideUp 0.3s ease",
      }}>
        {/* Handle */}
        <div style={{
          width: 36, height: 4, borderRadius: 2,
          background: "var(--border)", margin: "12px auto 16px",
        }} />

        {/* Song info */}
        <div style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "0 20px 16px",
          borderBottom: "1px solid var(--border)",
        }}>
          <MiniAlbumThumb song={song} size={48} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{song.title}</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{song.artist}</div>
          </div>
        </div>

        {/* Actions */}
        {[
          { label: "Add to Queue", icon: <PlusIcon />, action: () => { onAddToQueue(song); onClose(); } },
          { label: "Delete Song", icon: <TrashIcon />, action: () => { onDelete(song.id); onClose(); }, danger: true },
        ].map(({ label, icon, action, danger }) => (
          <button
            key={label}
            onClick={action}
            style={{
              width: "100%", padding: "16px 24px",
              display: "flex", alignItems: "center", gap: 14,
              background: "none", border: "none", cursor: "pointer",
              color: danger ? "#FF6B6B" : "var(--text-primary)",
              fontSize: 15, fontFamily: "var(--font-body)",
              transition: "background 0.15s",
            }}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      <style>{`
        @keyframes slideUp { from { transform: translateX(-50%) translateY(100%); } to { transform: translateX(-50%) translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </>
  );
}

// ── Upload Drop Zone ─────────────────────────
function UploadZone({ onUpload, accent }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    Array.from(files).forEach((f) => {
      if (f.type.startsWith("audio/")) onUpload(f);
    });
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
      style={{
        margin: "0 16px 16px",
        padding: "20px",
        borderRadius: "var(--radius-lg)",
        border: `2px dashed ${dragging ? accent : "var(--border)"}`,
        background: dragging ? `${accent}10` : "var(--bg-card)",
        display: "flex", alignItems: "center", gap: 14,
        cursor: "pointer",
        transition: "all 0.2s",
      }}
    >
      <div style={{
        width: 44, height: 44, borderRadius: "var(--radius-md)",
        background: `${accent}22`,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: accent, flexShrink: 0,
      }}>
        <UploadIcon />
      </div>
      <div>
        <div style={{ fontWeight: 600, fontSize: 14 }}>Upload Music</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
          MP3, WAV, OGG supported
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        multiple
        style={{ display: "none" }}
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}

// ── Song Row ─────────────────────────────────
function SongRow({ song, isActive, isPlaying, onPlay, onOptions, index }) {
  const accent = song.color || "#6C63FF";

  return (
    <div
      className={`song-row ${isActive ? "active" : ""}`}
      onClick={onPlay}
      style={{ animation: `fadeIn 0.2s ease ${index * 0.03}s both` }}
    >
      {/* Thumb */}
      <MiniAlbumThumb song={song} size={46} isPlaying={isActive && isPlaying} />

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: isActive ? 700 : 500,
          fontSize: 14,
          color: isActive ? accent : "var(--text-primary)",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          transition: "color 0.2s",
        }}>
          {song.title}
        </div>
        <div style={{
          fontSize: 12, color: "var(--text-secondary)", marginTop: 2,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {song.artist} · {song.album}
        </div>
      </div>

      {/* Duration */}
      <span style={{ fontSize: 12, color: "var(--text-muted)", flexShrink: 0 }}>
        {formatTime(song.duration)}
      </span>

      {/* More button */}
      <button
        onClick={(e) => { e.stopPropagation(); onOptions(song); }}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: "var(--text-muted)", padding: "4px 6px",
          borderRadius: "var(--radius-sm)",
          display: "flex", alignItems: "center",
          transition: "color 0.15s",
        }}
      >
        <MoreIcon />
      </button>
    </div>
  );
}

// ── Main Library Component ───────────────────
export default function Library({
  songs,
  currentSong,
  isPlaying,
  onPlay,
  onUpload,
  onAddToQueue,
  onDeleteSong,
  currentMood,
  onMoodChange,
}) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [showSort, setShowSort] = useState(false);
  const [optionSong, setOptionSong] = useState(null);

  const accent = (MOODS.find((m) => m.id === currentMood) || MOODS[0]).color;

  // ── Filter & Sort ──
  const filtered = useCallback(() => {
    let list = [...songs];

    // Mood filter
    if (currentMood !== "all") list = list.filter((s) => s.mood === currentMood);

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.album.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortBy === "az")       list.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "za")       list.sort((a, b) => b.title.localeCompare(a.title));
    if (sortBy === "duration") list.sort((a, b) => b.duration - a.duration);
    if (sortBy === "recent")   list.sort((a, b) => b.id - a.id);

    return list;
  }, [songs, search, currentMood, sortBy])();

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>

      {/* ── Header ── */}
      <div style={{ padding: "16px 16px 0", flexShrink: 0 }}>
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between", marginBottom: 14,
        }}>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: 22,
            fontWeight: 800, letterSpacing: "-0.5px",
          }}>
            Library
          </h2>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {filtered.length} songs
          </span>
        </div>

        {/* Search bar */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          background: "var(--bg-input)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-full)",
          padding: "10px 14px",
          marginBottom: 14,
        }}>
          <span style={{ color: "var(--text-muted)", flexShrink: 0 }}><SearchIcon /></span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search songs, artists..."
            style={{
              flex: 1, background: "none", border: "none",
              color: "var(--text-primary)", fontSize: 14,
              fontFamily: "var(--font-body)", outline: "none",
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{
                background: "var(--bg-card)", border: "none",
                borderRadius: "50%", width: 18, height: 18,
                cursor: "pointer", color: "var(--text-muted)",
                fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >✕</button>
          )}
        </div>

        {/* Mood filter chips */}
        <div style={{
          display: "flex", gap: 8, overflowX: "auto",
          paddingBottom: 12, scrollbarWidth: "none",
        }}>
          {MOODS.map((m) => (
            <button
              key={m.id}
              onClick={() => onMoodChange(m.id)}
              style={{
                flexShrink: 0,
                padding: "6px 14px",
                borderRadius: "var(--radius-full)",
                border: `1px solid ${currentMood === m.id ? m.color : "var(--border)"}`,
                background: currentMood === m.id ? m.bg : "transparent",
                color: currentMood === m.id ? m.color : "var(--text-secondary)",
                fontSize: 12, fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
                fontFamily: "var(--font-body)",
                display: "flex", alignItems: "center", gap: 4,
              }}
            >
              {currentMood === m.id && <CheckIcon />}
              {m.emoji} {m.label}
            </button>
          ))}
        </div>

        {/* Sort button */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8, position: "relative" }}>
          <button
            onClick={() => setShowSort((v) => !v)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              background: showSort ? `${accent}18` : "var(--bg-card)",
              border: `1px solid ${showSort ? accent + "55" : "var(--border)"}`,
              borderRadius: "var(--radius-full)",
              padding: "6px 12px",
              color: showSort ? accent : "var(--text-secondary)",
              fontSize: 12, fontWeight: 500,
              cursor: "pointer", fontFamily: "var(--font-body)",
              transition: "all 0.2s",
            }}
          >
            <SortIcon />
            {SORT_OPTIONS.find((s) => s.id === sortBy)?.label}
          </button>

          {/* Sort dropdown */}
          {showSort && (
            <div style={{
              position: "absolute", top: "calc(100% + 6px)", right: 0,
              background: "var(--bg-base)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden", zIndex: 50,
              boxShadow: "var(--shadow-lg)",
              animation: "fadeIn 0.15s ease",
              minWidth: 140,
            }}>
              {SORT_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { setSortBy(s.id); setShowSort(false); }}
                  style={{
                    width: "100%", padding: "10px 14px",
                    display: "flex", alignItems: "center",
                    justifyContent: "space-between",
                    background: sortBy === s.id ? `${accent}18` : "none",
                    border: "none", cursor: "pointer",
                    color: sortBy === s.id ? accent : "var(--text-primary)",
                    fontSize: 13, fontFamily: "var(--font-body)",
                    transition: "background 0.15s",
                  }}
                >
                  {s.label}
                  {sortBy === s.id && <CheckIcon />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Upload Zone ── */}
      <UploadZone onUpload={onUpload} accent={accent} />

      {/* ── Song List ── */}
      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 16 }}>
        {filtered.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            padding: "48px 24px", gap: 10, opacity: 0.5,
          }}>
            <div style={{ fontSize: 40 }}>🎵</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 16 }}>
              No songs found
            </div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
              Try a different search or upload some music
            </div>
          </div>
        ) : (
          filtered.map((song, i) => (
            <SongRow
              key={song.id}
              song={song}
              index={i}
              isActive={currentSong?.id === song.id}
              isPlaying={isPlaying}
              onPlay={() => onPlay(song)}
              onOptions={setOptionSong}
            />
          ))
        )}
      </div>

      {/* ── Song Options Sheet ── */}
      {optionSong && (
        <SongOptionsSheet
          song={optionSong}
          accent={accent}
          onClose={() => setOptionSong(null)}
          onAddToQueue={onAddToQueue}
          onDelete={onDeleteSong}
        />
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        input::placeholder { color: var(--text-muted); }
        div[style*="overflow-x"]::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}
