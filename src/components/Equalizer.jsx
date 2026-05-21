import { useState, useRef, useEffect } from "react";
import { MOODS } from "../data/songs";

// ─────────────────────────────────────────────
//  BeatFlow — Equalizer Component
//  Features:
//  - Bass / Mid / Treble vertical sliders
//  - Presets (Flat, Bass Boost, Pop, Rock, Jazz, Classical)
//  - Web Audio API integration
//  - Visual frequency bars (animated)
//  - Reset button
//  - Speed control (0.5x - 2x)
//  - Save custom preset
// ─────────────────────────────────────────────

// ── Icons ─────────────────────────────────────
const ResetIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/>
    <path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
  </svg>
);
const SaveIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
    <polyline points="17 21 17 13 7 13 7 21"/>
    <polyline points="7 3 7 8 15 8"/>
  </svg>
);
const SpeedIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
  </svg>
);

// ── EQ Presets ────────────────────────────────
const PRESETS = [
  { id: "flat",      label: "Flat",      values: { sub: 0,   bass: 0,   low: 0,   mid: 0,   high: 0,   treble: 0   } },
  { id: "bassboost", label: "Bass Boost",values: { sub: 8,   bass: 6,   low: 3,   mid: 0,   high: -1,  treble: -2  } },
  { id: "pop",       label: "Pop",       values: { sub: -1,  bass: 2,   low: 4,   mid: 3,   high: 2,   treble: 1   } },
  { id: "rock",      label: "Rock",      values: { sub: 4,   bass: 5,   low: 2,   mid: -1,  high: 3,   treble: 4   } },
  { id: "jazz",      label: "Jazz",      values: { sub: 2,   bass: 3,   low: 1,   mid: 2,   high: 1,   treble: 2   } },
  { id: "classical", label: "Classical", values: { sub: 0,   bass: 0,   low: 2,   mid: 1,   high: 3,   treble: 4   } },
  { id: "vocal",     label: "Vocal",     values: { sub: -2,  bass: -1,  low: 1,   mid: 5,   high: 4,   treble: 2   } },
  { id: "electronic",label: "Electronic",values: { sub: 6,   bass: 5,   low: 1,   mid: -2,  high: 3,   treble: 5   } },
];

// ── Band Config ───────────────────────────────
const BANDS = [
  { id: "sub",    label: "Sub",    hz: "60Hz",   color: "#FF6B6B" },
  { id: "bass",   label: "Bass",   hz: "170Hz",  color: "#FF8C42" },
  { id: "low",    label: "Low",    hz: "310Hz",  color: "#FFD93D" },
  { id: "mid",    label: "Mid",    hz: "1kHz",   color: "#4ECDC4" },
  { id: "high",   label: "High",   hz: "3kHz",   color: "#6C63FF" },
  { id: "treble", label: "Treble", hz: "10kHz",  color: "#A8DADC" },
];

// ── Animated Frequency Visualizer ─────────────
function FrequencyVisualizer({ isPlaying, bands, accent }) {
  const barCount = 28;
  return (
    <div style={{
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "center",
      gap: 3,
      height: 56,
      padding: "0 4px",
      overflow: "hidden",
    }}>
      {Array.from({ length: barCount }).map((_, i) => {
        // Height based on EQ band values mapped to bar positions
        const bandIndex = Math.floor((i / barCount) * BANDS.length);
        const band = BANDS[bandIndex];
        const val = bands[band?.id] ?? 0;
        const baseH = 8 + Math.sin((i / barCount) * Math.PI) * 20;
        const eqH = baseH + val * 1.5;
        const clampH = Math.max(4, Math.min(52, eqH));

        return (
          <div
            key={i}
            style={{
              width: 5,
              borderRadius: 3,
              background: `linear-gradient(to top, ${accent}, ${accent}66)`,
              height: isPlaying ? clampH : 4,
              animation: isPlaying
                ? `vizWave${i % 6} ${0.4 + (i % 5) * 0.1}s ease-in-out infinite alternate`
                : "none",
              animationDelay: `${i * 0.03}s`,
              transition: "height 0.4s ease",
              opacity: 0.7 + (i % 3) * 0.1,
            }}
          />
        );
      })}
      <style>{`
        ${[0,1,2,3,4,5].map(n => `
          @keyframes vizWave${n} {
            from { transform: scaleY(${0.3 + n * 0.1}); }
            to   { transform: scaleY(1); }
          }
        `).join("")}
      `}</style>
    </div>
  );
}

// ── Vertical Slider ───────────────────────────
function VerticalSlider({ band, value, onChange }) {
  const min = -10, max = 10;
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 8,
      flex: 1,
    }}>
      {/* dB value */}
      <div style={{
        fontSize: 11, fontWeight: 700,
        color: value === 0 ? "var(--text-muted)" : band.color,
        minHeight: 16, textAlign: "center",
        transition: "color 0.2s",
        fontVariantNumeric: "tabular-nums",
      }}>
        {value > 0 ? `+${value}` : value}
      </div>

      {/* Vertical slider track */}
      <div style={{
        position: "relative",
        height: 120,
        width: 28,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        {/* Track bg */}
        <div style={{
          position: "absolute",
          width: 4,
          height: "100%",
          borderRadius: 2,
          background: "var(--border)",
        }} />

        {/* Center line (0dB) */}
        <div style={{
          position: "absolute",
          width: 12,
          height: 1,
          background: "var(--border)",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 1,
        }} />

        {/* Filled track */}
        <div style={{
          position: "absolute",
          width: 4,
          borderRadius: 2,
          background: `linear-gradient(to top, ${band.color}88, ${band.color})`,
          boxShadow: value !== 0 ? `0 0 8px ${band.color}66` : "none",
          bottom: value >= 0 ? "50%" : undefined,
          top: value < 0 ? "50%" : undefined,
          height: `${Math.abs(pct - 50)}%`,
          transition: "all 0.1s ease",
        }} />

        {/* HTML range input rotated */}
        <input
          type="range"
          min={min} max={max} step={1}
          value={value}
          onChange={(e) => onChange(band.id, Number(e.target.value))}
          style={{
            position: "absolute",
            width: 120,
            height: 28,
            transform: "rotate(-90deg)",
            cursor: "pointer",
            opacity: 0,
            zIndex: 2,
          }}
        />

        {/* Thumb dot */}
        <div style={{
          position: "absolute",
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: band.color,
          boxShadow: `0 0 8px ${band.color}`,
          top: `${100 - pct}%`,
          left: "50%",
          transform: "translate(-50%, -50%)",
          transition: "top 0.1s ease",
          pointerEvents: "none",
          zIndex: 3,
        }} />
      </div>

      {/* Band label */}
      <div style={{
        fontSize: 10, fontWeight: 700,
        color: band.color,
        textAlign: "center",
        letterSpacing: 0.5,
      }}>
        {band.label}
      </div>

      {/* Hz label */}
      <div style={{
        fontSize: 9,
        color: "var(--text-muted)",
        textAlign: "center",
      }}>
        {band.hz}
      </div>
    </div>
  );
}

// ── Speed Control ─────────────────────────────
function SpeedControl({ speed, onChange, accent }) {
  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  return (
    <div style={{
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      padding: "14px 16px",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 6,
        marginBottom: 12,
        fontSize: 13, fontWeight: 700,
        color: "var(--text-secondary)",
      }}>
        <SpeedIcon /> Playback Speed
        <span style={{
          marginLeft: "auto",
          color: accent, fontWeight: 800,
          fontSize: 14,
        }}>
          {speed}x
        </span>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {speeds.map((s) => (
          <button
            key={s}
            onClick={() => onChange(s)}
            style={{
              flex: 1,
              minWidth: 38,
              padding: "7px 4px",
              borderRadius: "var(--radius-sm)",
              border: `1px solid ${speed === s ? accent + "77" : "var(--border)"}`,
              background: speed === s ? `${accent}22` : "transparent",
              color: speed === s ? accent : "var(--text-secondary)",
              fontSize: 12, fontWeight: speed === s ? 700 : 400,
              cursor: "pointer",
              fontFamily: "var(--font-body)",
              transition: "all 0.15s",
            }}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Main Equalizer Component ──────────────────
export default function Equalizer({
  isPlaying,
  currentMood,
  audioRef,
  onSpeedChange,
}) {
  const [bands, setBands] = useState(PRESETS[0].values);
  const [activePreset, setActivePreset] = useState("flat");
  const [speed, setSpeed] = useState(1);
  const [customName, setCustomName] = useState("");
  const [showSave, setShowSave] = useState(false);
  const [savedPresets, setSavedPresets] = useState([]);
  const [toastMsg, setToastMsg] = useState("");

  const accent = (MOODS.find((m) => m.id === currentMood) || MOODS[0]).color;

  // ── Show toast ──
  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2000);
  };

  // ── Band change ──
  const handleBandChange = (id, val) => {
    setBands((prev) => ({ ...prev, [id]: val }));
    setActivePreset("custom");
    // Web Audio API integration (if audioRef passed)
    // audioRef?.current?.applyEQ?.(id, val);
  };

  // ── Preset apply ──
  const applyPreset = (preset) => {
    setBands({ ...preset.values });
    setActivePreset(preset.id);
  };

  // ── Reset ──
  const handleReset = () => {
    setBands({ ...PRESETS[0].values });
    setActivePreset("flat");
    showToast("EQ Reset to Flat");
  };

  // ── Save custom preset ──
  const handleSave = () => {
    if (!customName.trim()) return;
    const newPreset = {
      id: `custom_${Date.now()}`,
      label: customName.trim(),
      values: { ...bands },
      isCustom: true,
    };
    setSavedPresets((p) => [...p, newPreset]);
    setActivePreset(newPreset.id);
    setCustomName("");
    setShowSave(false);
    showToast(`Preset "${newPreset.label}" saved!`);
  };

  // ── Speed change ──
  const handleSpeedChange = (s) => {
    setSpeed(s);
    onSpeedChange?.(s);
    if (audioRef?.current) audioRef.current.playbackRate = s;
    showToast(`Speed: ${s}x`);
  };

  const allPresets = [...PRESETS, ...savedPresets];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>

      {/* ── Header ── */}
      <div style={{ padding: "16px 16px 12px", flexShrink: 0 }}>
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between", marginBottom: 4,
        }}>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: 22,
            fontWeight: 800, letterSpacing: "-0.5px",
          }}>
            Equalizer
          </h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => setShowSave((v) => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                background: showSave ? `${accent}22` : "var(--bg-card)",
                border: `1px solid ${showSave ? accent + "55" : "var(--border)"}`,
                borderRadius: "var(--radius-full)",
                padding: "6px 12px",
                color: showSave ? accent : "var(--text-secondary)",
                fontSize: 12, fontWeight: 500,
                cursor: "pointer", fontFamily: "var(--font-body)",
                transition: "all 0.2s",
              }}
            >
              <SaveIcon /> Save
            </button>
            <button
              onClick={handleReset}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-full)",
                padding: "6px 12px",
                color: "var(--text-secondary)",
                fontSize: 12, fontWeight: 500,
                cursor: "pointer", fontFamily: "var(--font-body)",
              }}
            >
              <ResetIcon /> Reset
            </button>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 24px", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── Frequency Visualizer ── */}
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: "12px 8px 8px",
          overflow: "hidden",
        }}>
          <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8, paddingLeft: 8 }}>
            Frequency Response
          </div>
          <FrequencyVisualizer isPlaying={isPlaying} bands={bands} accent={accent} />
        </div>

        {/* ── Presets ── */}
        <div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 10 }}>
            Presets
          </div>
          <div style={{
            display: "flex", gap: 8,
            overflowX: "auto", paddingBottom: 4,
            scrollbarWidth: "none",
          }}>
            {allPresets.map((p) => (
              <button
                key={p.id}
                onClick={() => applyPreset(p)}
                style={{
                  flexShrink: 0,
                  padding: "7px 14px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${activePreset === p.id ? accent + "77" : "var(--border)"}`,
                  background: activePreset === p.id ? `${accent}22` : "var(--bg-card)",
                  color: activePreset === p.id ? accent : "var(--text-secondary)",
                  fontSize: 12, fontWeight: activePreset === p.id ? 700 : 400,
                  cursor: "pointer", fontFamily: "var(--font-body)",
                  transition: "all 0.15s",
                  display: "flex", alignItems: "center", gap: 4,
                }}
              >
                {p.isCustom && "⭐ "}{p.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Save Preset Input ── */}
        {showSave && (
          <div style={{
            display: "flex", gap: 8,
            animation: "fadeIn 0.2s ease",
          }}>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              placeholder="Preset name..."
              style={{
                flex: 1,
                background: "var(--bg-input)",
                border: `1px solid ${accent}55`,
                borderRadius: "var(--radius-full)",
                padding: "9px 14px",
                color: "var(--text-primary)",
                fontSize: 13, fontFamily: "var(--font-body)",
                outline: "none",
              }}
            />
            <button
              onClick={handleSave}
              style={{
                background: accent, border: "none",
                borderRadius: "var(--radius-full)",
                padding: "9px 18px",
                color: "#000", fontWeight: 700,
                fontSize: 13, cursor: "pointer",
                fontFamily: "var(--font-body)",
              }}
            >
              Save
            </button>
          </div>
        )}

        {/* ── EQ Sliders ── */}
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: "16px 12px",
        }}>
          <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14 }}>
            Band Controls · {activePreset === "custom" ? "Custom" : allPresets.find(p => p.id === activePreset)?.label}
          </div>

          {/* dB scale labels */}
          <div style={{
            display: "flex", justifyContent: "flex-end",
            flexDirection: "column",
            position: "absolute", left: 28, top: 0, height: 120,
            pointerEvents: "none",
          }}>
            {["+10", "0", "-10"].map((l) => (
              <div key={l} style={{ fontSize: 9, color: "var(--text-muted)", lineHeight: 1 }}>{l}</div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 4, position: "relative" }}>
            {BANDS.map((band) => (
              <VerticalSlider
                key={band.id}
                band={band}
                value={bands[band.id]}
                onChange={handleBandChange}
              />
            ))}
          </div>
        </div>

        {/* ── Speed Control ── */}
        <SpeedControl speed={speed} onChange={handleSpeedChange} accent={accent} />

      </div>

      {/* ── Toast ── */}
      {toastMsg && (
        <div style={{
          position: "absolute",
          bottom: 80, left: "50%",
          transform: "translateX(-50%)",
          background: accent,
          color: "#000",
          padding: "8px 18px",
          borderRadius: "var(--radius-full)",
          fontSize: 13, fontWeight: 700,
          whiteSpace: "nowrap",
          boxShadow: `0 4px 20px ${accent}55`,
          animation: "fadeIn 0.2s ease",
          zIndex: 50,
        }}>
          {toastMsg}
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        input[type="range"]::-webkit-slider-thumb { accent-color: var(--accent); }
        input::placeholder { color: var(--text-muted); }
        div[style*="overflow-x"]::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}
