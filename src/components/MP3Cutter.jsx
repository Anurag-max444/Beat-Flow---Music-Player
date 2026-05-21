import { useState, useRef, useEffect, useCallback } from "react";
import { formatTime, MOODS } from "../data/songs";

// ─────────────────────────────────────────────
//  BeatFlow — MP3 Cutter Component
//  Features:
//  - Upload audio file
//  - Visual waveform display
//  - Drag start/end trim handles
//  - Preview trimmed section
//  - Export trimmed audio (Web Audio API)
//  - Fade in / Fade out toggle
//  - File name & format display
// ─────────────────────────────────────────────

// ── Icons ─────────────────────────────────────
const UploadIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);
const ScissorsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
    <line x1="20" y1="4" x2="8.12" y2="15.88"/>
    <line x1="14.47" y1="14.48" x2="20" y2="20"/>
    <line x1="8.12" y1="8.12" x2="12" y2="12"/>
  </svg>
);
const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const PauseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16" rx="1"/>
    <rect x="14" y="4" width="4" height="16" rx="1"/>
  </svg>
);
const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

// ── Waveform Display ──────────────────────────
function Waveform({ bars, startPct, endPct, onStartChange, onEndChange, playPct, accent }) {
  const waveRef = useRef(null);
  const dragging = useRef(null); // "start" | "end" | null

  const getPct = useCallback((clientX) => {
    const rect = waveRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    return Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
  }, []);

  const handlePointerDown = (e, handle) => {
    e.stopPropagation();
    dragging.current = handle;
    waveRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging.current) return;
    const pct = getPct(e.clientX);
    if (dragging.current === "start") onStartChange(Math.min(pct, endPct - 2));
    if (dragging.current === "end")   onEndChange(Math.max(pct, startPct + 2));
  };

  const handlePointerUp = () => { dragging.current = null; };

  return (
    <div
      ref={waveRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        position: "relative",
        height: 80,
        borderRadius: "var(--radius-md)",
        background: "var(--bg-input)",
        border: "1px solid var(--border)",
        overflow: "hidden",
        cursor: "default",
        userSelect: "none",
      }}
    >
      {/* Waveform bars */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", alignItems: "center",
        gap: 1, padding: "0 2px",
      }}>
        {bars.map((h, i) => {
          const pct = (i / bars.length) * 100;
          const inRange = pct >= startPct && pct <= endPct;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${h}%`,
                minHeight: 3,
                borderRadius: 2,
                background: inRange ? accent : "var(--border)",
                opacity: inRange ? 0.9 : 0.35,
                transition: "background 0.15s, opacity 0.15s",
              }}
            />
          );
        })}
      </div>

      {/* Selected region overlay */}
      <div style={{
        position: "absolute",
        top: 0, bottom: 0,
        left: `${startPct}%`,
        width: `${endPct - startPct}%`,
        background: `${accent}18`,
        borderTop: `2px solid ${accent}`,
        borderBottom: `2px solid ${accent}`,
        pointerEvents: "none",
        transition: "left 0.05s, width 0.05s",
      }} />

      {/* Playhead */}
      {playPct > 0 && (
        <div style={{
          position: "absolute",
          top: 0, bottom: 0,
          left: `${playPct}%`,
          width: 2,
          background: "#fff",
          opacity: 0.8,
          pointerEvents: "none",
          boxShadow: "0 0 4px rgba(255,255,255,0.5)",
        }} />
      )}

      {/* Start handle */}
      <div
        onPointerDown={(e) => handlePointerDown(e, "start")}
        style={{
          position: "absolute",
          top: 0, bottom: 0,
          left: `${startPct}%`,
          width: 20,
          transform: "translateX(-50%)",
          cursor: "ew-resize",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 10,
        }}
      >
        <div style={{
          width: 14, height: "100%",
          background: accent,
          borderRadius: "4px 0 0 4px",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 0 8px ${accent}88`,
        }}>
          <div style={{ width: 2, height: 20, background: "rgba(0,0,0,0.5)", borderRadius: 1 }} />
        </div>
      </div>

      {/* End handle */}
      <div
        onPointerDown={(e) => handlePointerDown(e, "end")}
        style={{
          position: "absolute",
          top: 0, bottom: 0,
          left: `${endPct}%`,
          width: 20,
          transform: "translateX(-50%)",
          cursor: "ew-resize",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 10,
        }}
      >
        <div style={{
          width: 14, height: "100%",
          background: accent,
          borderRadius: "0 4px 4px 0",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 0 8px ${accent}88`,
        }}>
          <div style={{ width: 2, height: 20, background: "rgba(0,0,0,0.5)", borderRadius: 1 }} />
        </div>
      </div>
    </div>
  );
}

// ── Time Input ────────────────────────────────
function TimeInput({ label, value, max, onChange, accent }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, marginBottom: 4 }}>
        {label}
      </div>
      <input
        type="number"
        min={0} max={max} step={0.1}
        value={Number(value.toFixed(1))}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          width: "100%",
          background: "var(--bg-input)",
          border: `1px solid ${accent}44`,
          borderRadius: "var(--radius-sm)",
          padding: "8px 10px",
          color: "var(--text-primary)",
          fontSize: 14, fontWeight: 700,
          fontFamily: "var(--font-body)",
          outline: "none",
          textAlign: "center",
        }}
      />
    </div>
  );
}

// ── Main MP3 Cutter ───────────────────────────
export default function MP3Cutter({ currentMood }) {
  const [file, setFile] = useState(null);
  const [duration, setDuration] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playPct, setPlayPct] = useState(0);
  const [waveformBars, setWaveformBars] = useState([]);
  const [fadeIn, setFadeIn] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [toast, setToast] = useState("");

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const fileInputRef = useRef(null);
  const animRef = useRef(null);

  const accent = (MOODS.find((m) => m.id === currentMood) || MOODS[0]).color;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  // ── Generate fake waveform from file ──
  const generateWaveform = useCallback(async (arrayBuffer) => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      const data = decoded.getChannelData(0);
      const barCount = 60;
      const blockSize = Math.floor(data.length / barCount);
      const bars = [];
      for (let i = 0; i < barCount; i++) {
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(data[i * blockSize + j]);
        }
        bars.push(Math.min(100, Math.max(8, (sum / blockSize) * 400)));
      }
      setWaveformBars(bars);
      ctx.close();
    } catch {
      // Fallback: generate random-looking waveform
      const bars = Array.from({ length: 60 }, (_, i) =>
        20 + Math.sin(i * 0.4) * 25 + Math.random() * 30
      );
      setWaveformBars(bars);
    }
  }, []);

  // ── File upload handler ──
  const handleFile = useCallback(async (f) => {
    if (!f || !f.type.startsWith("audio/")) {
      showToast("⚠️ Sirf audio files supported hain");
      return;
    }
    setFile(f);
    setExportDone(false);
    setIsPlaying(false);
    setPlayPct(0);

    const url = URL.createObjectURL(f);
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.addEventListener("loadedmetadata", () => {
      const dur = audio.duration;
      setDuration(dur);
      setStartTime(0);
      setEndTime(dur);
    });

    // Generate waveform
    const reader = new FileReader();
    reader.onload = (e) => generateWaveform(e.target.result);
    reader.readAsArrayBuffer(f);
  }, [generateWaveform]);

  // ── Playback ──
  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      cancelAnimationFrame(animRef.current);
      setIsPlaying(false);
    } else {
      audio.currentTime = startTime;
      audio.play();
      setIsPlaying(true);

      const tick = () => {
        if (!audioRef.current) return;
        const cur = audioRef.current.currentTime;
        if (cur >= endTime) {
          audioRef.current.pause();
          setIsPlaying(false);
          setPlayPct(0);
          return;
        }
        const pct = ((cur - startTime) / (endTime - startTime)) * (endPctFromTime(endTime, duration) - startPctFromTime(startTime, duration)) + startPctFromTime(startTime, duration);
        setPlayPct(pct);
        animRef.current = requestAnimationFrame(tick);
      };
      animRef.current = requestAnimationFrame(tick);
    }
  }, [isPlaying, startTime, endTime, duration]);

  const startPctFromTime = (t, dur) => dur ? (t / dur) * 100 : 0;
  const endPctFromTime   = (t, dur) => dur ? (t / dur) * 100 : 100;

  const startPct = startPctFromTime(startTime, duration);
  const endPct   = endPctFromTime(endTime, duration);

  const handleStartPct = (pct) => setStartTime((pct / 100) * duration);
  const handleEndPct   = (pct) => setEndTime((pct / 100) * duration);

  // ── Export trimmed audio ──
  const handleExport = useCallback(async () => {
    if (!file) return;
    setExporting(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const decoded = await ctx.decodeAudioData(arrayBuffer);

      const sampleRate = decoded.sampleRate;
      const startSample = Math.floor(startTime * sampleRate);
      const endSample   = Math.floor(endTime   * sampleRate);
      const length      = endSample - startSample;

      const offlineCtx = new OfflineAudioContext(
        decoded.numberOfChannels,
        length,
        sampleRate
      );

      const buffer = offlineCtx.createBuffer(
        decoded.numberOfChannels,
        length,
        sampleRate
      );

      for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
        const srcData  = decoded.getChannelData(ch);
        const destData = buffer.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          let sample = srcData[startSample + i] || 0;

          // Fade in (first 0.5s)
          if (fadeIn) {
            const fadeSamples = Math.min(sampleRate * 0.5, length * 0.1);
            if (i < fadeSamples) sample *= i / fadeSamples;
          }
          // Fade out (last 0.5s)
          if (fadeOut) {
            const fadeSamples = Math.min(sampleRate * 0.5, length * 0.1);
            if (i > length - fadeSamples) sample *= (length - i) / fadeSamples;
          }

          destData[i] = sample;
        }
      }

      const source = offlineCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(offlineCtx.destination);
      source.start();

      const rendered = await offlineCtx.startRendering();

      // Convert to WAV and download
      const wavBlob = audioBufferToWav(rendered);
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement("a");
      a.href = url;
      const baseName = file.name.replace(/\.[^/.]+$/, "");
      a.download = `${baseName}_trimmed.wav`;
      a.click();
      URL.revokeObjectURL(url);
      ctx.close();

      setExportDone(true);
      showToast("✅ Song cut & downloaded!");
    } catch (err) {
      showToast("❌ Export failed. Try again.");
      console.error(err);
    } finally {
      setExporting(false);
    }
  }, [file, startTime, endTime, fadeIn, fadeOut]);

  // ── WAV encoder ──
  function audioBufferToWav(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate  = buffer.sampleRate;
    const format      = 1; // PCM
    const bitDepth    = 16;
    const bytesPerSample = bitDepth / 8;
    const blockAlign  = numChannels * bytesPerSample;
    const numFrames   = buffer.length;
    const dataSize    = numFrames * blockAlign;
    const arrayBuffer = new ArrayBuffer(44 + dataSize);
    const view        = new DataView(arrayBuffer);

    const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    writeStr(36, "data");
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < numFrames; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const s = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([arrayBuffer], { type: "audio/wav" });
  }

  // Cleanup
  useEffect(() => () => {
    cancelAnimationFrame(animRef.current);
    audioRef.current?.pause();
  }, []);

  const trimDuration = endTime - startTime;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>

      {/* ── Header ── */}
      <div style={{ padding: "16px 16px 12px", flexShrink: 0 }}>
        <h2 style={{
          fontFamily: "var(--font-display)", fontSize: 22,
          fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4,
        }}>
          MP3 Cutter
        </h2>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Song ka part cut karo aur download karo
        </p>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 24px", display: "flex", flexDirection: "column", gap: 14 }}>

        {/* ── Upload Area ── */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
          style={{
            padding: file ? "14px" : "28px 20px",
            borderRadius: "var(--radius-lg)",
            border: `2px dashed ${file ? accent + "55" : "var(--border)"}`,
            background: file ? `${accent}08` : "var(--bg-card)",
            cursor: "pointer",
            transition: "all 0.2s",
            display: "flex", alignItems: "center",
            gap: 14,
          }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: "var(--radius-md)",
            background: `${accent}22`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: accent, flexShrink: 0,
          }}>
            <UploadIcon />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            {file ? (
              <>
                <div style={{ fontWeight: 700, fontSize: 14, color: accent,
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {file.name}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                  {formatTime(duration)} · {(file.size / 1024 / 1024).toFixed(1)} MB · Tap to change
                </div>
              </>
            ) : (
              <>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Audio file upload karo</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                  MP3, WAV, OGG · Drag & drop ya tap karo
                </div>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file" accept="audio/*"
            style={{ display: "none" }}
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>

        {/* ── Waveform & Controls ── */}
        {file && waveformBars.length > 0 && (
          <>
            {/* Waveform */}
            <Waveform
              bars={waveformBars}
              startPct={startPct}
              endPct={endPct}
              onStartChange={handleStartPct}
              onEndChange={handleEndPct}
              playPct={playPct}
              accent={accent}
            />

            {/* Time inputs */}
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <TimeInput
                label="Start (sec)"
                value={startTime}
                max={endTime - 0.1}
                onChange={(v) => setStartTime(Math.max(0, Math.min(v, endTime - 0.1)))}
                accent={accent}
              />
              <div style={{
                padding: "8px 4px",
                color: "var(--text-muted)", fontSize: 20,
                alignSelf: "flex-end", marginBottom: 2,
              }}>→</div>
              <TimeInput
                label="End (sec)"
                value={endTime}
                max={duration}
                onChange={(v) => setEndTime(Math.min(duration, Math.max(v, startTime + 0.1)))}
                accent={accent}
              />
            </div>

            {/* Trim info */}
            <div style={{
              display: "flex", justifyContent: "space-between",
              padding: "10px 14px",
              background: `${accent}12`,
              border: `1px solid ${accent}33`,
              borderRadius: "var(--radius-md)",
              fontSize: 13,
            }}>
              <span style={{ color: "var(--text-secondary)" }}>
                ✂️ Trim duration
              </span>
              <span style={{ fontWeight: 800, color: accent }}>
                {formatTime(trimDuration)}
              </span>
            </div>

            {/* Fade options */}
            <div style={{ display: "flex", gap: 10 }}>
              {[
                { label: "🎵 Fade In",  val: fadeIn,  set: setFadeIn },
                { label: "🎵 Fade Out", val: fadeOut, set: setFadeOut },
              ].map(({ label, val, set }) => (
                <button
                  key={label}
                  onClick={() => set((v) => !v)}
                  style={{
                    flex: 1, padding: "10px",
                    borderRadius: "var(--radius-md)",
                    border: `1px solid ${val ? accent + "66" : "var(--border)"}`,
                    background: val ? `${accent}18` : "var(--bg-card)",
                    color: val ? accent : "var(--text-secondary)",
                    fontSize: 13, fontWeight: val ? 700 : 400,
                    cursor: "pointer", fontFamily: "var(--font-body)",
                    transition: "all 0.2s",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Preview + Export buttons */}
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={togglePlay}
                style={{
                  flex: 1, padding: "13px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${accent}55`,
                  background: `${accent}18`,
                  color: accent, fontSize: 14, fontWeight: 700,
                  cursor: "pointer", fontFamily: "var(--font-body)",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  transition: "all 0.2s",
                }}
              >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
                {isPlaying ? "Pause" : "Preview"}
              </button>

              <button
                onClick={handleExport}
                disabled={exporting}
                style={{
                  flex: 1, padding: "13px",
                  borderRadius: "var(--radius-full)",
                  border: "none",
                  background: exportDone ? "#4ECDC4" : accent,
                  color: "#000", fontSize: 14, fontWeight: 700,
                  cursor: exporting ? "wait" : "pointer",
                  fontFamily: "var(--font-body)",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  opacity: exporting ? 0.7 : 1,
                  transition: "all 0.3s",
                  boxShadow: `0 4px 16px ${accent}44`,
                }}
              >
                <DownloadIcon />
                {exporting ? "Cutting..." : exportDone ? "Done! ✅" : "Cut & Save"}
              </button>
            </div>
          </>
        )}

        {/* ── Empty state ── */}
        {!file && (
          <div style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            padding: "32px 24px", gap: 10, opacity: 0.5,
          }}>
            <div style={{ fontSize: 48 }}><ScissorsIcon /></div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 15, textAlign: "center" }}>
              Koi bhi audio file upload karo aur apna favorite part cut karo!
            </div>
          </div>
        )}
      </div>

      {/* ── Toast ── */}
      {toast && (
        <div style={{
          position: "absolute", bottom: 80, left: "50%",
          transform: "translateX(-50%)",
          background: accent, color: "#000",
          padding: "8px 18px", borderRadius: "var(--radius-full)",
          fontSize: 13, fontWeight: 700, whiteSpace: "nowrap",
          boxShadow: `0 4px 20px ${accent}55`,
          animation: "fadeIn 0.2s ease", zIndex: 50,
        }}>
          {toast}
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px) translateX(-50%); } to { opacity: 1; transform: translateY(0) translateX(-50%); } }
        input[type="number"]::-webkit-inner-spin-button { opacity: 0.5; }
      `}</style>
    </div>
  );
}
