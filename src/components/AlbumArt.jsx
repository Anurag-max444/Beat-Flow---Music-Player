import { useEffect, useRef, useState } from "react";

// ─────────────────────────────────────────────
//  BeatFlow — AlbumArt Component
//  Features:
//  - Rotating disc animation (playing mein ghoomta hai)
//  - Glow effect based on song color
//  - Cover image support (user upload)
//  - Emoji fallback when no cover
//  - Sound wave bars (playing indicator)
//  - Tap to toggle play/pause
// ─────────────────────────────────────────────

// ── Sound Wave Bars ──────────────────────────
function SoundWaveBars({ isPlaying, color }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "flex-end",
      gap: 3,
      height: 20,
    }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          style={{
            width: 3,
            borderRadius: 2,
            background: color,
            height: isPlaying ? `${[14, 20, 10, 18, 12][i - 1]}px` : "4px",
            animation: isPlaying ? `wave 0.${6 + i}s ease-in-out infinite alternate` : "none",
            animationDelay: `${i * 0.1}s`,
            transition: "height 0.3s ease",
            boxShadow: isPlaying ? `0 0 6px ${color}88` : "none",
          }}
        />
      ))}
      <style>{`
        @keyframes wave {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}

// ── Vinyl Record Rings ───────────────────────
function VinylRings({ color }) {
  return (
    <>
      {[85, 70, 55].map((size, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: `${size}%`,
            height: `${size}%`,
            borderRadius: "50%",
            border: `1px solid ${color}${["22", "18", "14"][i]}`,
            top: "50%", left: "50%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
}

// ── Main AlbumArt Component ──────────────────
export default function AlbumArt({
  song,
  isPlaying,
  onToggle,
  size = 260,
}) {
  const [imgError, setImgError] = useState(false);
  const [rotation, setRotation] = useState(0);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);
  const rotRef = useRef(0);

  // ── Smooth rotation animation ──
  useEffect(() => {
    if (isPlaying) {
      const animate = (timestamp) => {
        if (lastTimeRef.current !== null) {
          const delta = timestamp - lastTimeRef.current;
          rotRef.current = (rotRef.current + delta * 0.018) % 360;
          setRotation(rotRef.current);
        }
        lastTimeRef.current = timestamp;
        rafRef.current = requestAnimationFrame(animate);
      };
      rafRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying]);

  // Reset image error when song changes
  useEffect(() => setImgError(false), [song?.id]);

  if (!song) return null;

  const hasCover = song.cover && !imgError;
  const accent = song.color || "#6C63FF";

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 20,
      userSelect: "none",
    }}>

      {/* ── Outer Glow Ring ── */}
      <div style={{
        position: "relative",
        width: size + 32,
        height: size + 32,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>

        {/* Glow shadow */}
        <div style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}44 0%, transparent 70%)`,
          filter: "blur(20px)",
          transform: "translateY(12px)",
          opacity: isPlaying ? 1 : 0.4,
          transition: "opacity 0.5s ease",
        }} />

        {/* Spinning disc */}
        <div
          onClick={onToggle}
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            position: "relative",
            cursor: "pointer",
            transform: `rotate(${rotation}deg)`,
            willChange: "transform",
            boxShadow: isPlaying
              ? `0 0 0 3px ${accent}55, 0 0 40px ${accent}44, 0 8px 32px rgba(0,0,0,0.6)`
              : `0 0 0 2px ${accent}33, 0 8px 32px rgba(0,0,0,0.5)`,
            transition: "box-shadow 0.4s ease",
            overflow: "hidden",
            background: hasCover ? "#000" : `radial-gradient(circle at 30% 30%, ${accent}cc, ${accent}44, #111)`,
          }}
        >
          {/* Cover image */}
          {hasCover && (
            <img
              src={song.cover}
              alt={song.title}
              onError={() => setImgError(true)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "50%",
              }}
            />
          )}

          {/* Emoji fallback */}
          {!hasCover && (
            <div style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: size * 0.3,
            }}>
              {song.emoji || "🎵"}
            </div>
          )}

          {/* Vinyl rings overlay */}
          <VinylRings color={accent} />

          {/* Center hole */}
          <div style={{
            position: "absolute",
            width: size * 0.12,
            height: size * 0.12,
            borderRadius: "50%",
            background: "#0d0d1a",
            border: `2px solid ${accent}44`,
            top: "50%", left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 2,
          }} />

          {/* Play/Pause overlay on hover */}
          <div style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0,
            transition: "opacity 0.2s ease",
            zIndex: 3,
          }}
            className="album-art-overlay"
          >
            {isPlaying ? (
              <svg width={size * 0.2} height={size * 0.2} viewBox="0 0 24 24" fill="white">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            ) : (
              <svg width={size * 0.2} height={size * 0.2} viewBox="0 0 24 24" fill="white">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* ── Sound Wave Bars ── */}
      <SoundWaveBars isPlaying={isPlaying} color={accent} />

      {/* CSS for hover overlay */}
      <style>{`
        div:hover > .album-art-overlay { opacity: 1 !important; }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Mini Album Thumb (Library / Queue mein use)
// ─────────────────────────────────────────────
export function MiniAlbumThumb({ song, size = 46, isPlaying = false }) {
  const [imgError, setImgError] = useState(false);
  const accent = song?.color || "#6C63FF";
  const hasCover = song?.cover && !imgError;

  return (
    <div style={{
      width: size,
      height: size,
      borderRadius: 10,
      overflow: "hidden",
      flexShrink: 0,
      position: "relative",
      background: hasCover ? "#000" : `linear-gradient(135deg, ${accent}88, ${accent}33)`,
      boxShadow: isPlaying ? `0 0 12px ${accent}66` : "none",
      transition: "box-shadow 0.3s ease",
      border: isPlaying ? `1.5px solid ${accent}88` : "1.5px solid transparent",
    }}>
      {hasCover ? (
        <img
          src={song.cover}
          alt={song.title}
          onError={() => setImgError(true)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <div style={{
          width: "100%", height: "100%",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: size * 0.45,
        }}>
          {song?.emoji || "🎵"}
        </div>
      )}

      {/* Playing indicator dot */}
      {isPlaying && (
        <div style={{
          position: "absolute",
          bottom: 3, right: 3,
          width: 7, height: 7,
          borderRadius: "50%",
          background: accent,
          boxShadow: `0 0 6px ${accent}`,
          animation: "pulse-glow 1.5s ease-in-out infinite",
        }} />
      )}
    </div>
  );
}
