import { useState, useRef } from "react";
import { MiniAlbumThumb } from "./AlbumArt";
import { formatTime, MOODS } from "../data/songs";

// ─────────────────────────────────────────────
//  BeatFlow — Queue Component
//  Features:
//  - Current song highlight
//  - Reorder by drag (touch friendly)
//  - Remove from queue
//  - Clear entire queue
//  - Shuffle button
//  - Up next indicator
//  - Queue stats (total time)
// ─────────────────────────────────────────────

// ── Icons ─────────────────────────────────────
const ShuffleIcon = ({ active, color }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke={active ? color : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ filter: active ? `drop-shadow(0 0 4px ${color})` : "none" }}>
    <polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/>
    <polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4h6v2"/>
  </svg>
);
const DragIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="8" y1="6" x2="16" y2="6"/>
    <line x1="8" y1="12" x2="16" y2="12"/>
    <line x1="8" y1="18" x2="16" y2="18"/>
  </svg>
);
const PlayingIcon = ({ color }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const MusicIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
  </svg>
);

// ── Total duration calculator ─────────────────
function getTotalDuration(songs) {
  const total = songs.reduce((acc, s) => acc + (s.duration || 0), 0);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} min`;
}

// ── Now Playing Card ─────────────────────────
function NowPlayingCard({ song, isPlaying, accent }) {
  if (!song) return null;
  return (
    <div style={{
      margin: "0 16px 16px",
      padding: "14px",
      borderRadius: "var(--radius-lg)",
      background: `linear-gradient(135deg, ${accent}22, ${accent}0a)`,
      border: `1px solid ${accent}44`,
      display: "flex", alignItems: "center", gap: 12,
      position: "relative", overflow: "hidden",
    }}>
      {/* Glow background */}
      <div style={{
        position: "absolute", inset: 0,
        background: `radial-gradient(circle at 80% 50%, ${accent}18, transparent 70%)`,
        pointerEvents: "none",
      }} />

      <MiniAlbumThumb song={song} size={52} isPlaying={isPlaying} />

      <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
        <div style={{ fontSize: 10, color: accent, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 4 }}>
          Now Playing
        </div>
        <div style={{
          fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 15,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          color: "var(--text-primary)",
        }}>
          {song.title}
        </div>
        <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
          {song.artist}
        </div>
      </div>

      {/* Sound wave indicator */}
      {isPlaying && (
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 20, flexShrink: 0 }}>
          {[12, 18, 10, 16, 8].map((h, i) => (
            <div key={i} style={{
              width: 3, height: h, borderRadius: 2,
              background: accent,
              animation: `wave${i} 0.${5 + i}s ease-in-out infinite alternate`,
            }} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Queue Item ────────────────────────────────
function QueueItem({
  song, index, isCurrent, isPlaying, accent,
  onPlay, onRemove,
  onDragStart, onDragOver, onDrop, onDragEnd,
}) {
  const [removing, setRemoving] = useState(false);

  const handleRemove = () => {
    setRemoving(true);
    setTimeout(() => onRemove(song.id), 250);
  };

  return (
    <div
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => { e.preventDefault(); onDragOver(index); }}
      onDrop={() => onDrop(index)}
      onDragEnd={onDragEnd}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 16px",
        background: isCurrent ? `${accent}12` : "transparent",
        borderLeft: isCurrent ? `3px solid ${accent}` : "3px solid transparent",
        cursor: "grab",
        transition: "all 0.25s ease",
        opacity: removing ? 0 : 1,
        transform: removing ? "translateX(30px)" : "translateX(0)",
        animation: `fadeIn 0.2s ease ${index * 0.02}s both`,
      }}
      onClick={onPlay}
    >
      {/* Index / Now Playing indicator */}
      <div style={{
        width: 20, textAlign: "center", flexShrink: 0,
        color: isCurrent ? accent : "var(--text-muted)",
        fontSize: 12,
      }}>
        {isCurrent && isPlaying
          ? <PlayingIcon color={accent} />
          : <span style={{ fontVariantNumeric: "tabular-nums" }}>{index + 1}</span>
        }
      </div>

      {/* Thumb */}
      <MiniAlbumThumb song={song} size={42} isPlaying={isCurrent && isPlaying} />

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: isCurrent ? 700 : 500,
          fontSize: 13,
          color: isCurrent ? accent : "var(--text-primary)",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {song.title}
        </div>
        <div style={{
          fontSize: 11, color: "var(--text-secondary)", marginTop: 1,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {song.artist}
        </div>
      </div>

      {/* Duration */}
      <span style={{ fontSize: 11, color: "var(--text-muted)", flexShrink: 0 }}>
        {formatTime(song.duration)}
      </span>

      {/* Remove button */}
      <button
        onClick={(e) => { e.stopPropagation(); handleRemove(); }}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: "var(--text-muted)", padding: "4px 6px",
          borderRadius: "var(--radius-sm)",
          display: "flex", alignItems: "center",
          transition: "color 0.15s",
          flexShrink: 0,
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = "#FF6B6B"}
        onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-muted)"}
      >
        <TrashIcon />
      </button>

      {/* Drag handle */}
      <div style={{
        color: "var(--text-muted)", cursor: "grab",
        padding: "4px 2px", flexShrink: 0,
      }}>
        <DragIcon />
      </div>
    </div>
  );
}

// ── Confirm Clear Dialog ──────────────────────
function ConfirmClear({ onConfirm, onCancel, accent }) {
  return (
    <>
      <div onClick={onCancel} style={{
        position: "fixed", inset: 0, zIndex: 300,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
      }} />
      <div style={{
        position: "fixed", bottom: 0,
        left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: "var(--mobile-max)",
        zIndex: 301,
        background: "var(--bg-base)",
        border: "1px solid var(--border)",
        borderRadius: "20px 20px 0 0",
        padding: "20px 20px 36px",
        animation: "slideUp 0.3s ease",
      }}>
        <div style={{
          width: 36, height: 4, borderRadius: 2,
          background: "var(--border)", margin: "0 auto 20px",
        }} />
        <div style={{
          fontFamily: "var(--font-display)", fontSize: 18,
          fontWeight: 800, marginBottom: 8, textAlign: "center",
        }}>
          Clear Queue?
        </div>
        <div style={{
          fontSize: 13, color: "var(--text-secondary)",
          textAlign: "center", marginBottom: 24,
        }}>
          All songs will be removed from the queue.
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: "13px",
            borderRadius: "var(--radius-full)",
            background: "var(--bg-card)", border: "1px solid var(--border)",
            color: "var(--text-primary)", fontSize: 14, fontWeight: 600,
            cursor: "pointer", fontFamily: "var(--font-body)",
          }}>
            Cancel
          </button>
          <button onClick={onConfirm} style={{
            flex: 1, padding: "13px",
            borderRadius: "var(--radius-full)",
            background: "#FF6B6B", border: "none",
            color: "#fff", fontSize: 14, fontWeight: 700,
            cursor: "pointer", fontFamily: "var(--font-body)",
          }}>
            Clear All
          </button>
        </div>
      </div>
      <style>{`
        @keyframes slideUp {
          from { transform: translateX(-50%) translateY(100%); }
          to   { transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </>
  );
}

// ── Main Queue Component ──────────────────────
export default function Queue({
  queue,
  currentIndex,
  currentSong,
  isPlaying,
  isShuffle,
  onPlayAt,
  onRemove,
  onReorder,
  onShuffle,
  onClear,
  currentMood,
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const dragFrom = useRef(null);
  const dragOver = useRef(null);

  const accent = (MOODS.find((m) => m.id === currentMood) || MOODS[0]).color;

  // ── Drag handlers ──
  const handleDragStart = (index) => { dragFrom.current = index; };
  const handleDragOver  = (index) => { dragOver.current = index; };
  const handleDrop      = () => {
    if (dragFrom.current === null || dragOver.current === null) return;
    if (dragFrom.current === dragOver.current) return;
    const updated = [...queue];
    const [moved] = updated.splice(dragFrom.current, 1);
    updated.splice(dragOver.current, 0, moved);
    onReorder(updated);
    dragFrom.current = null;
    dragOver.current = null;
  };
  const handleDragEnd = () => {
    dragFrom.current = null;
    dragOver.current = null;
  };

  const upNext = queue.slice(currentIndex + 1, currentIndex + 4);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>

      {/* ── Header ── */}
      <div style={{ padding: "16px 16px 12px", flexShrink: 0 }}>
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between", marginBottom: 12,
        }}>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: 22,
            fontWeight: 800, letterSpacing: "-0.5px",
          }}>
            Queue
          </h2>

          {/* Stats */}
          <div style={{
            display: "flex", gap: 10, alignItems: "center",
            color: "var(--text-muted)", fontSize: 12,
          }}>
            <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <MusicIcon />{queue.length}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <ClockIcon />{getTotalDuration(queue)}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onShuffle}
            style={{
              flex: 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              padding: "10px",
              borderRadius: "var(--radius-md)",
              background: isShuffle ? `${accent}22` : "var(--bg-card)",
              border: `1px solid ${isShuffle ? accent + "55" : "var(--border)"}`,
              color: isShuffle ? accent : "var(--text-secondary)",
              fontSize: 13, fontWeight: 600,
              cursor: "pointer", fontFamily: "var(--font-body)",
              transition: "all 0.2s",
            }}
          >
            <ShuffleIcon active={isShuffle} color={accent} />
            Shuffle {isShuffle ? "On" : "Off"}
          </button>

          <button
            onClick={() => setShowConfirm(true)}
            disabled={queue.length === 0}
            style={{
              flex: 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              padding: "10px",
              borderRadius: "var(--radius-md)",
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              color: queue.length === 0 ? "var(--text-muted)" : "#FF6B6B",
              fontSize: 13, fontWeight: 600,
              cursor: queue.length === 0 ? "not-allowed" : "pointer",
              fontFamily: "var(--font-body)",
              opacity: queue.length === 0 ? 0.5 : 1,
              transition: "all 0.2s",
            }}
          >
            <TrashIcon />
            Clear All
          </button>
        </div>
      </div>

      {/* ── Now Playing ── */}
      <NowPlayingCard song={currentSong} isPlaying={isPlaying} accent={accent} />

      {/* ── Up Next label ── */}
      {upNext.length > 0 && (
        <div style={{
          padding: "0 16px 8px",
          fontSize: 11, fontWeight: 700, letterSpacing: 1.5,
          color: "var(--text-muted)", textTransform: "uppercase",
          flexShrink: 0,
        }}>
          Up Next
        </div>
      )}

      {/* ── Queue List ── */}
      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 16 }}>
        {queue.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            padding: "48px 24px", gap: 10, opacity: 0.5,
          }}>
            <div style={{ fontSize: 40 }}>📭</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 16 }}>
              Queue is empty
            </div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
              Add songs from the Library tab
            </div>
          </div>
        ) : (
          queue.map((song, i) => (
            <QueueItem
              key={`${song.id}-${i}`}
              song={song}
              index={i}
              isCurrent={i === currentIndex}
              isPlaying={isPlaying}
              accent={accent}
              onPlay={() => onPlayAt(i)}
              onRemove={onRemove}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={handleDragEnd}
            />
          ))
        )}
      </div>

      {/* ── Confirm Clear ── */}
      {showConfirm && (
        <ConfirmClear
          accent={accent}
          onConfirm={() => { onClear(); setShowConfirm(false); }}
          onCancel={() => setShowConfirm(false)}
        />
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>
    </div>
  );
}
