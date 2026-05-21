import { useEffect, useRef, useState, useCallback } from "react";
import AlbumArt from "./AlbumArt";
import { formatTime } from "../data/songs";

// ─────────────────────────────────────────────
//  BeatFlow — Full Screen Player
//  Features:
//  - Play / Pause / Next / Prev
//  - Progress bar (seekable)
//  - Volume control
//  - Shuffle & Repeat (none/all/one)
//  - Real HTML5 Audio playback
//  - Song info display
//  - Swipe down to minimize
// ─────────────────────────────────────────────

// ── Control Icons ────────────────────────────
const Prev = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);
const Next = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);
const Play = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const Pause = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>
  </svg>
);
const ShuffleIcon = ({ active, color }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke={active ? color : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ filter: active ? `drop-shadow(0 0 5px ${color})` : "none" }}>
    <polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/>
    <polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>
  </svg>
);
const RepeatIcon = ({ mode, color }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke={mode !== "none" ? color : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ filter: mode !== "none" ? `drop-shadow(0 0 5px ${color})` : "none" }}>
    <polyline points="17 1 21 5 17 9"/>
    <path d="M3 11V9a4 4 0 014-4h14"/><polyline points="7 23 3 19 7 15"/>
    <path d="M21 13v2a4 4 0 01-4 4H3"/>
    {mode === "one" && <text x="10" y="14" fontSize="7" fill={color} stroke="none" fontWeight="bold">1</text>}
  </svg>
);
const HeartIcon = ({ liked, color }) => (
  <svg width="20" height="20" viewBox="0 0 24 24"
    fill={liked ? color : "none"} stroke={liked ? color : "currentColor"} strokeWidth="2"
    style={{ filter: liked ? `drop-shadow(0 0 5px ${color})` : "none", transition: "all 0.2s" }}>
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
);
const VolumeIcon = ({ muted }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {muted ? (
      <>
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>
      </>
    ) : (
      <>
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>
      </>
    )}
  </svg>
);
const ChevronDown = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

// ── Progress Bar ─────────────────────────────
function ProgressBar({ progress, duration, onSeek, color }) {
  const barRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [hoverVal, setHoverVal] = useState(null);

  const getVal = useCallback((clientX) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  }, []);

  const handlePointerDown = (e) => {
    setDragging(true);
    barRef.current?.setPointerCapture(e.pointerId);
    onSeek(getVal(e.clientX) * 100);
  };
  const handlePointerMove = (e) => {
    if (dragging) onSeek(getVal(e.clientX) * 100);
    setHoverVal(getVal(e.clientX) * 100);
  };
  const handlePointerUp = () => setDragging(false);
  const handlePointerLeave = () => setHoverVal(null);

  const filled = progress || 0;
  const elapsed = (filled / 100) * (duration || 0);

  return (
    <div style={{ width: "100%", userSelect: "none" }}>
      {/* Time labels */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        fontSize: 12, color: "var(--text-secondary)", marginBottom: 8,
        fontVariantNumeric: "tabular-nums",
      }}>
        <span>{formatTime(elapsed)}</span>
        <span>{formatTime(duration)}</span>
      </div>

      {/* Bar */}
      <div
        ref={barRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        style={{
          height: dragging ? 6 : 4,
          borderRadius: 99,
          background: "var(--border)",
          cursor: "pointer",
          position: "relative",
          transition: "height 0.15s ease",
        }}
      >
        {/* Filled track */}
        <div style={{
          position: "absolute",
          left: 0, top: 0, bottom: 0,
          width: `${filled}%`,
          background: color,
          borderRadius: 99,
          boxShadow: `0 0 8px ${color}88`,
          transition: dragging ? "none" : "width 0.4s linear",
        }} />

        {/* Thumb dot */}
        <div style={{
          position: "absolute",
          top: "50%",
          left: `${filled}%`,
          transform: "translate(-50%, -50%)",
          width: dragging ? 16 : 12,
          height: dragging ? 16 : 12,
          borderRadius: "50%",
          background: color,
          boxShadow: `0 0 10px ${color}`,
          transition: "width 0.15s, height 0.15s",
          pointerEvents: "none",
        }} />
      </div>
    </div>
  );
}

// ── Volume Slider ────────────────────────────
function VolumeSlider({ volume, onVolumeChange, color }) {
  const [muted, setMuted] = useState(false);
  const prevVol = useRef(volume);

  const toggleMute = () => {
    if (muted) {
      onVolumeChange(prevVol.current);
    } else {
      prevVol.current = volume;
      onVolumeChange(0);
    }
    setMuted((v) => !v);
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "12px 20px",
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-md)",
    }}>
      <button
        onClick={toggleMute}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: muted ? "var(--text-muted)" : "var(--text-secondary)",
          padding: 4, flexShrink: 0,
        }}
      >
        <VolumeIcon muted={muted || volume === 0} />
      </button>

      <input
        type="range"
        min={0} max={100}
        value={volume}
        onChange={(e) => {
          onVolumeChange(Number(e.target.value));
          if (muted && Number(e.target.value) > 0) setMuted(false);
        }}
        style={{
          flex: 1,
          accentColor: color,
        }}
      />

      <span style={{ fontSize: 12, color: "var(--text-muted)", minWidth: 28, textAlign: "right" }}>
        {volume}%
      </span>
    </div>
  );
}

// ── Main Player Component ────────────────────
export default function Player({
  song,
  isPlaying,
  progress,
  volume,
  isShuffle,
  repeatMode,
  onToggle,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onShuffle,
  onRepeat,
  onClose,
  audioRef,
}) {
  const [liked, setLiked] = useState(false);
  const [showVolume, setShowVolume] = useState(false);
  const swipeStartY = useRef(null);

  const accent = song?.color || "#6C63FF";

  // Like reset on song change
  useEffect(() => setLiked(false), [song?.id]);

  // ── Swipe down to close ──
  const handleTouchStart = (e) => {
    swipeStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e) => {
    if (!swipeStartY.current) return;
    const delta = e.changedTouches[0].clientY - swipeStartY.current;
    if (delta > 60) onClose?.();
    swipeStartY.current = null;
  };

  if (!song) return null;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
        background: `linear-gradient(160deg, ${accent}22 0%, var(--bg-base) 40%)`,
        backdropFilter: "blur(30px)",
        animation: "slideUp 0.35s ease forwards",
        maxWidth: "var(--mobile-max)",
        margin: "0 auto",
        overflow: "hidden",
      }}
    >
      {/* ── Background gradient blobs ── */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", width: 320, height: 320, borderRadius: "50%",
          background: accent, opacity: 0.08, filter: "blur(80px)",
          top: -80, right: -80,
        }} />
        <div style={{
          position: "absolute", width: 240, height: 240, borderRadius: "50%",
          background: accent, opacity: 0.05, filter: "blur(60px)",
          bottom: 100, left: -60,
        }} />
      </div>

      {/* ── Header ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "52px 20px 12px",
        position: "relative", zIndex: 1, flexShrink: 0,
      }}>
        <button
          onClick={onClose}
          style={{
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: "var(--radius-full)", width: 38, height: 38,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: "var(--text-primary)",
          }}
        >
          <ChevronDown />
        </button>

        <div style={{ textAlign: "center" }}>
          <div style={{
            fontSize: 11, fontWeight: 600, letterSpacing: 2,
            color: "var(--text-muted)", textTransform: "uppercase",
          }}>
            Now Playing
          </div>
        </div>

        <button
          onClick={() => setShowVolume((v) => !v)}
          style={{
            background: showVolume ? `${accent}22` : "var(--bg-card)",
            border: `1px solid ${showVolume ? accent + "66" : "var(--border)"}`,
            borderRadius: "var(--radius-full)", width: 38, height: 38,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
            color: showVolume ? accent : "var(--text-secondary)",
            transition: "all 0.2s",
          }}
        >
          <VolumeIcon muted={volume === 0} />
        </button>
      </div>

      {/* ── Swipe indicator ── */}
      <div style={{
        width: 36, height: 4, borderRadius: 2,
        background: "var(--border)",
        margin: "-8px auto 8px",
        flexShrink: 0, position: "relative", zIndex: 1,
      }} />

      {/* ── Scrollable content ── */}
      <div style={{
        flex: 1, overflow: "hidden", display: "flex",
        flexDirection: "column", padding: "0 24px",
        position: "relative", zIndex: 1,
        gap: 0,
      }}>

        {/* Volume panel */}
        {showVolume && (
          <div style={{ marginBottom: 12, animation: "fadeIn 0.2s ease" }}>
            <VolumeSlider
              volume={volume}
              onVolumeChange={onVolumeChange}
              color={accent}
            />
          </div>
        )}

        {/* ── Album Art ── */}
        <div style={{
          display: "flex", justifyContent: "center",
          flex: showVolume ? "0 0 auto" : 1,
          alignItems: "center",
          paddingTop: showVolume ? 8 : 12,
        }}>
          <AlbumArt
            song={song}
            isPlaying={isPlaying}
            onToggle={onToggle}
            size={showVolume ? 200 : 240}
          />
        </div>

        {/* ── Song Info ── */}
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between",
          marginTop: 24, flexShrink: 0,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{
              fontFamily: "var(--font-display)",
              fontSize: 24, fontWeight: 800,
              letterSpacing: "-0.5px",
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              color: "var(--text-primary)",
            }}>
              {song.title}
            </h2>
            <div style={{
              fontSize: 14, color: "var(--text-secondary)", marginTop: 3,
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>
              {song.artist} · {song.album}
            </div>
          </div>

          {/* Like button */}
          <button
            onClick={() => setLiked((v) => !v)}
            style={{
              background: liked ? `${accent}22` : "transparent",
              border: "none", cursor: "pointer",
              padding: 10, borderRadius: "var(--radius-full)",
              transition: "all 0.2s", flexShrink: 0,
              transform: liked ? "scale(1.15)" : "scale(1)",
            }}
          >
            <HeartIcon liked={liked} color={accent} />
          </button>
        </div>

        {/* ── Progress Bar ── */}
        <div style={{ marginTop: 20, flexShrink: 0 }}>
          <ProgressBar
            progress={progress}
            duration={song.duration}
            onSeek={onSeek}
            color={accent}
          />
        </div>

        {/* ── Main Controls ── */}
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between",
          marginTop: 28, flexShrink: 0,
          padding: "0 8px",
        }}>
          {/* Shuffle */}
          <button
            onClick={onShuffle}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: isShuffle ? accent : "var(--text-muted)",
              padding: 10, borderRadius: "var(--radius-full)",
              transition: "all 0.2s",
              background: isShuffle ? `${accent}18` : "transparent",
            }}
          >
            <ShuffleIcon active={isShuffle} color={accent} />
          </button>

          {/* Prev */}
          <button
            onClick={onPrev}
            style={{
              background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-full)", width: 52, height: 52,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "var(--text-primary)",
              transition: "all 0.15s",
            }}
            onMouseDown={e => e.currentTarget.style.transform = "scale(0.92)"}
            onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
          >
            <Prev />
          </button>

          {/* Play/Pause — main button */}
          <button
            onClick={onToggle}
            style={{
              background: accent,
              border: "none",
              borderRadius: "50%",
              width: 70, height: 70,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer",
              color: "#000",
              boxShadow: `0 0 0 8px ${accent}22, 0 0 32px ${accent}55`,
              transition: "all 0.15s",
              animation: isPlaying ? "pulse-glow 2s ease-in-out infinite" : "none",
            }}
            onMouseDown={e => e.currentTarget.style.transform = "scale(0.92)"}
            onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
          >
            {isPlaying ? <Pause /> : <Play />}
          </button>

          {/* Next */}
          <button
            onClick={onNext}
            style={{
              background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-full)", width: 52, height: 52,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "var(--text-primary)",
              transition: "all 0.15s",
            }}
            onMouseDown={e => e.currentTarget.style.transform = "scale(0.92)"}
            onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
          >
            <Next />
          </button>

          {/* Repeat */}
          <button
            onClick={onRepeat}
            style={{
              background: repeatMode !== "none" ? `${accent}18` : "transparent",
              border: "none", cursor: "pointer",
              color: repeatMode !== "none" ? accent : "var(--text-muted)",
              padding: 10, borderRadius: "var(--radius-full)",
              transition: "all 0.2s", position: "relative",
            }}
          >
            <RepeatIcon mode={repeatMode} color={accent} />
            {repeatMode === "one" && (
              <span style={{
                position: "absolute", top: 4, right: 4,
                width: 8, height: 8, borderRadius: "50%",
                background: accent,
                fontSize: 6, color: "#000",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800,
              }}>1</span>
            )}
          </button>
        </div>

        {/* ── Bottom spacing ── */}
        <div style={{ height: 28, flexShrink: 0 }} />
      </div>

      {/* Hidden Audio Element */}
      {song?.file && (
        <audio
          ref={audioRef}
          src={song.file}
          style={{ display: "none" }}
        />
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(100%); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 0 8px ${accent}22, 0 0 32px ${accent}44; }
          50%       { box-shadow: 0 0 0 12px ${accent}18, 0 0 48px ${accent}66; }
        }
      `}</style>
    </div>
  );
}
