import { useState } from "react";
import { MOODS } from "../data/songs";

// ─────────────────────────────────────────────
//  BeatFlow — MoodTheme Component
//  Features:
//  - Mood cards with gradient preview
//  - Live theme switching
//  - Songs count per mood
//  - Animated selection
//  - Mood description
//  - Auto-play mood playlist toggle
// ─────────────────────────────────────────────

// ── Mood Metadata ─────────────────────────────
const MOOD_META = {
  all: {
    desc: "All your music in one place",
    vibe: "Everything",
    gradient: ["#1a1a2e", "#2d1b4e"],
    icon: "🎵",
    tags: ["All Songs", "Full Library"],
  },
  chill: {
    desc: "Relax karo, mood cool karo",
    vibe: "Relaxed & Calm",
    gradient: ["#1a1a2e", "#2d1b69"],
    icon: "🌙",
    tags: ["Lo-Fi", "Ambient", "Sleep"],
  },
  happy: {
    desc: "Good vibes only!",
    vibe: "Upbeat & Joyful",
    gradient: ["#2d1b00", "#4a2e00"],
    icon: "☀️",
    tags: ["Pop", "Dance", "Feel Good"],
  },
  focus: {
    desc: "Deep work ke liye perfect",
    vibe: "Focused & Clear",
    gradient: ["#001a1a", "#003330"],
    icon: "🧠",
    tags: ["Study", "Work", "Productivity"],
  },
  energetic: {
    desc: "Gym, run, hustle mode on!",
    vibe: "High Energy",
    gradient: ["#2d0000", "#4a0a0a"],
    icon: "🔥",
    tags: ["Workout", "Hype", "Motivation"],
  },
  sad: {
    desc: "Feelings ko feel karo",
    vibe: "Emotional & Deep",
    gradient: ["#001520", "#00263a"],
    icon: "🌧️",
    tags: ["Emotional", "Slow", "Healing"],
  },
};

// ── Mini Bars Preview ─────────────────────────
function MiniBars({ color, active }) {
  const heights = [6, 10, 7, 12, 8, 14, 9, 11];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 16 }}>
      {heights.map((h, i) => (
        <div
          key={i}
          style={{
            width: 3,
            height: active ? h : 3,
            borderRadius: 2,
            background: color,
            opacity: active ? 0.8 : 0.3,
            animation: active ? `miniWave 0.${5 + i % 4}s ease-in-out infinite alternate` : "none",
            animationDelay: `${i * 0.06}s`,
            transition: "height 0.4s ease",
          }}
        />
      ))}
      <style>{`
        @keyframes miniWave {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}

// ── Mood Card ─────────────────────────────────
function MoodCard({ mood, isActive, songCount, onSelect }) {
  const meta = MOOD_META[mood.id] || MOOD_META.all;
  const [pressed, setPressed] = useState(false);

  return (
    <div
      onClick={() => onSelect(mood.id)}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      style={{
        borderRadius: "var(--radius-xl)",
        padding: "20px",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        border: `2px solid ${isActive ? mood.color + "88" : "var(--border)"}`,
        background: isActive
          ? `linear-gradient(135deg, ${meta.gradient[0]}, ${meta.gradient[1]})`
          : "var(--bg-card)",
        transform: pressed ? "scale(0.97)" : isActive ? "scale(1.01)" : "scale(1)",
        transition: "all 0.2s ease",
        boxShadow: isActive
          ? `0 8px 32px ${mood.color}33, inset 0 1px 0 ${mood.color}22`
          : "var(--shadow-sm)",
        animation: "fadeIn 0.3s ease",
      }}
    >
      {/* Background glow */}
      {isActive && (
        <div style={{
          position: "absolute",
          top: -20, right: -20,
          width: 120, height: 120,
          borderRadius: "50%",
          background: mood.color,
          opacity: 0.08,
          filter: "blur(30px)",
          pointerEvents: "none",
        }} />
      )}

      {/* Top row */}
      <div style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: 12,
      }}>
        {/* Icon + name */}
        <div>
          <div style={{ fontSize: 32, marginBottom: 6, lineHeight: 1 }}>
            {meta.icon}
          </div>
          <div style={{
            fontFamily: "var(--font-display)",
            fontSize: 17, fontWeight: 800,
            color: isActive ? mood.color : "var(--text-primary)",
            transition: "color 0.2s",
          }}>
            {mood.label}
          </div>
          <div style={{
            fontSize: 11, color: "var(--text-muted)", marginTop: 2,
          }}>
            {meta.vibe}
          </div>
        </div>

        {/* Active indicator / song count */}
        <div style={{
          display: "flex", flexDirection: "column",
          alignItems: "flex-end", gap: 6,
        }}>
          {isActive && (
            <div style={{
              background: mood.color,
              color: "#000",
              fontSize: 10, fontWeight: 800,
              padding: "3px 8px",
              borderRadius: "var(--radius-full)",
              letterSpacing: 0.5,
            }}>
              ACTIVE
            </div>
          )}
          <div style={{
            fontSize: 12,
            color: isActive ? mood.color : "var(--text-muted)",
            fontWeight: 600,
          }}>
            {songCount} songs
          </div>
        </div>
      </div>

      {/* Description */}
      <div style={{
        fontSize: 13,
        color: isActive ? "var(--text-secondary)" : "var(--text-muted)",
        marginBottom: 14,
        lineHeight: 1.4,
      }}>
        {meta.desc}
      </div>

      {/* Tags */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
        {meta.tags.map((tag) => (
          <span
            key={tag}
            style={{
              padding: "3px 9px",
              borderRadius: "var(--radius-full)",
              background: isActive ? `${mood.color}22` : "var(--bg-card)",
              border: `1px solid ${isActive ? mood.color + "44" : "var(--border)"}`,
              fontSize: 10, fontWeight: 600,
              color: isActive ? mood.color : "var(--text-muted)",
              transition: "all 0.2s",
            }}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Mini visualizer */}
      <MiniBars color={mood.color} active={isActive} />

      {/* Bottom gradient bar */}
      <div style={{
        position: "absolute",
        bottom: 0, left: 0, right: 0,
        height: 3,
        background: isActive
          ? `linear-gradient(to right, transparent, ${mood.color}, transparent)`
          : "transparent",
        transition: "all 0.3s ease",
      }} />
    </div>
  );
}

// ── Active Mood Banner ────────────────────────
function ActiveMoodBanner({ mood, accent }) {
  const meta = MOOD_META[mood.id] || MOOD_META.all;

  return (
    <div style={{
      margin: "0 16px 16px",
      padding: "14px 16px",
      borderRadius: "var(--radius-lg)",
      background: `linear-gradient(135deg, ${accent}18, ${accent}08)`,
      border: `1px solid ${accent}33`,
      display: "flex", alignItems: "center", gap: 12,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", right: -10, top: -10,
        width: 80, height: 80, borderRadius: "50%",
        background: accent, opacity: 0.06,
        filter: "blur(20px)", pointerEvents: "none",
      }} />

      <div style={{ fontSize: 28 }}>{meta.icon}</div>
      <div>
        <div style={{
          fontSize: 11, fontWeight: 700, letterSpacing: 1.5,
          textTransform: "uppercase", color: accent, marginBottom: 3,
        }}>
          Current Mood
        </div>
        <div style={{
          fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 800,
          color: "var(--text-primary)",
        }}>
          {mood.label} — {meta.vibe}
        </div>
      </div>

      {/* Live dots */}
      <div style={{
        marginLeft: "auto", display: "flex", gap: 3, alignItems: "center",
      }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            width: 5, height: 5, borderRadius: "50%",
            background: accent,
            animation: `dot ${0.6 + i * 0.2}s ease-in-out infinite alternate`,
            animationDelay: `${i * 0.15}s`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes dot {
          from { transform: scale(0.5); opacity: 0.4; }
          to   { transform: scale(1.2); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ── Main MoodTheme Component ──────────────────
export default function MoodTheme({
  currentMood,
  onMoodChange,
  songs,
}) {
  const activeMood = MOODS.find((m) => m.id === currentMood) || MOODS[0];
  const accent = activeMood.color;

  const getSongCount = (moodId) => {
    if (moodId === "all") return songs.length;
    return songs.filter((s) => s.mood === moodId).length;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>

      {/* ── Header ── */}
      <div style={{ padding: "16px 16px 12px", flexShrink: 0 }}>
        <h2 style={{
          fontFamily: "var(--font-display)", fontSize: 22,
          fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4,
        }}>
          Mood & Theme
        </h2>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Apna mood chunno — app theme badal jaayegi
        </p>
      </div>

      {/* ── Active Mood Banner ── */}
      <ActiveMoodBanner mood={activeMood} accent={accent} />

      {/* ── Mood Cards Grid ── */}
      <div style={{
        flex: 1, overflowY: "auto",
        padding: "0 16px 24px",
        display: "flex", flexDirection: "column", gap: 12,
      }}>
        {MOODS.map((mood) => (
          <MoodCard
            key={mood.id}
            mood={mood}
            isActive={currentMood === mood.id}
            songCount={getSongCount(mood.id)}
            onSelect={onMoodChange}
          />
        ))}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
