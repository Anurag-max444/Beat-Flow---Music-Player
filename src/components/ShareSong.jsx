import { useState, useRef } from "react";
import { MOODS } from "../data/songs";
import { formatTime } from "../data/songs";

// ─────────────────────────────────────────────
//  BeatFlow — ShareSong Component
//  Features:
//  - Share song card (visual card generator)
//  - Copy song info to clipboard
//  - Native share API (mobile)
//  - Share as image (canvas)
//  - Platform buttons (WhatsApp, Telegram, Twitter)
//  - QR code placeholder
// ─────────────────────────────────────────────

// ── Icons ─────────────────────────────────────
const CopyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
  </svg>
);
const ShareIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
);
const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

// ── Platform config ───────────────────────────
const PLATFORMS = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    color: "#25D366",
    emoji: "💬",
    getUrl: (text) => `https://wa.me/?text=${encodeURIComponent(text)}`,
  },
  {
    id: "telegram",
    label: "Telegram",
    color: "#2CA5E0",
    emoji: "✈️",
    getUrl: (text) => `https://t.me/share/url?url=${encodeURIComponent("https://beatflow.app")}&text=${encodeURIComponent(text)}`,
  },
  {
    id: "twitter",
    label: "Twitter",
    color: "#1DA1F2",
    emoji: "🐦",
    getUrl: (text) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
  },
];

// ── Song Card Preview ─────────────────────────
function SongCardPreview({ song, accent, cardRef }) {
  if (!song) return null;
  return (
    <div
      ref={cardRef}
      style={{
        borderRadius: "var(--radius-xl)",
        padding: "24px",
        background: `linear-gradient(135deg, ${accent}33, ${accent}0a, #0d0d1a)`,
        border: `1px solid ${accent}44`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* BG orbs */}
      <div style={{
        position: "absolute", top: -30, right: -30,
        width: 150, height: 150, borderRadius: "50%",
        background: accent, opacity: 0.08, filter: "blur(40px)",
        pointerEvents: "none",
      }} />

      {/* Top row */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
        {/* Album art */}
        <div style={{
          width: 70, height: 70, borderRadius: 14,
          background: `linear-gradient(135deg, ${accent}88, ${accent}33)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 32, flexShrink: 0,
          boxShadow: `0 8px 24px ${accent}44`,
          border: `2px solid ${accent}44`,
        }}>
          {song.emoji}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: "var(--font-display)", fontSize: 20,
            fontWeight: 800, letterSpacing: "-0.5px",
            color: "var(--text-primary)",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>
            {song.title}
          </div>
          <div style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 3 }}>
            {song.artist}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
            {song.album} · {formatTime(song.duration)}
          </div>
        </div>
      </div>

      {/* Fake waveform */}
      <div style={{
        display: "flex", alignItems: "flex-end",
        gap: 3, height: 32, marginBottom: 16,
      }}>
        {Array.from({ length: 40 }).map((_, i) => {
          const h = 20 + Math.sin(i * 0.5) * 10 + (i % 3) * 4;
          return (
            <div key={i} style={{
              flex: 1, borderRadius: 2,
              height: Math.max(4, Math.min(32, h)),
              background: `linear-gradient(to top, ${accent}, ${accent}66)`,
              opacity: 0.6 + (i % 3) * 0.1,
            }} />
          );
        })}
      </div>

      {/* Mood tag + BeatFlow branding */}
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{
          padding: "4px 12px",
          borderRadius: "var(--radius-full)",
          background: `${accent}22`,
          border: `1px solid ${accent}44`,
          fontSize: 11, fontWeight: 700,
          color: accent, letterSpacing: 0.5,
        }}>
          {song.emoji} {song.mood?.toUpperCase() || "MUSIC"}
        </div>

        <div style={{
          fontSize: 12, fontWeight: 800,
          color: accent, letterSpacing: 0.5,
          fontFamily: "var(--font-display)",
          opacity: 0.7,
        }}>
          🎵 BeatFlow
        </div>
      </div>
    </div>
  );
}

// ── Share Button ──────────────────────────────
function ShareButton({ platform, shareText }) {
  const handleClick = () => {
    window.open(platform.getUrl(shareText), "_blank", "noopener,noreferrer");
  };

  return (
    <button
      onClick={handleClick}
      style={{
        flex: 1,
        padding: "12px 8px",
        borderRadius: "var(--radius-md)",
        border: `1px solid ${platform.color}44`,
        background: `${platform.color}15`,
        color: platform.color,
        fontSize: 12, fontWeight: 700,
        cursor: "pointer",
        fontFamily: "var(--font-body)",
        display: "flex", flexDirection: "column",
        alignItems: "center", gap: 5,
        transition: "all 0.2s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = `${platform.color}28`;
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = `${platform.color}15`;
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <span style={{ fontSize: 22 }}>{platform.emoji}</span>
      <span>{platform.label}</span>
    </button>
  );
}

// ── Main ShareSong Component ──────────────────
export default function ShareSong({ currentSong, songs, currentMood }) {
  const [selectedSong, setSelectedSong] = useState(currentSong || songs?.[0] || null);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const cardRef = useRef(null);

  const accent = (MOODS.find((m) => m.id === currentMood) || MOODS[0]).color;
  const song = selectedSong;

  const shareText = song
    ? `🎵 "${song.title}" by ${song.artist}\n${song.emoji} Mood: ${song.mood}\n⏱ ${formatTime(song.duration)}\n\nSunn raha hoon BeatFlow pe! 🔥`
    : "BeatFlow - Best music player! 🎵";

  // ── Copy to clipboard ──
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const el = document.createElement("textarea");
      el.value = shareText;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // ── Native share ──
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `BeatFlow — ${song?.title || "Music"}`,
          text: shareText,
          url: "https://beatflow.app",
        });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      } catch { /* user cancelled */ }
    } else {
      handleCopy();
    }
  };

  // ── Download card as image ──
  const handleDownloadCard = async () => {
    if (!cardRef.current) return;
    try {
      const { default: html2canvas } = await import("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.esm.min.js");
      const canvas = await html2canvas(cardRef.current, { backgroundColor: null, scale: 2 });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `beatflow_${song?.title || "song"}_card.png`;
      a.click();
    } catch {
      // html2canvas unavailable — notify user
      alert("Card download ke liye browser support chahiye.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>

      {/* ── Header ── */}
      <div style={{ padding: "16px 16px 12px", flexShrink: 0 }}>
        <h2 style={{
          fontFamily: "var(--font-display)", fontSize: 22,
          fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4,
        }}>
          Share Song
        </h2>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Apna favorite song dosto ke saath share karo
        </p>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 24px", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── Song Picker ── */}
        <div>
          <div style={{
            fontSize: 11, color: "var(--text-muted)", fontWeight: 700,
            letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8,
          }}>
            Song Chunno
          </div>
          <button
            onClick={() => setShowPicker((v) => !v)}
            style={{
              width: "100%", padding: "12px 14px",
              borderRadius: "var(--radius-md)",
              border: `1px solid ${showPicker ? accent + "66" : "var(--border)"}`,
              background: showPicker ? `${accent}10` : "var(--bg-card)",
              display: "flex", alignItems: "center", gap: 12,
              cursor: "pointer", textAlign: "left",
              transition: "all 0.2s",
            }}
          >
            <span style={{ fontSize: 24 }}>{song?.emoji || "🎵"}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontWeight: 700, fontSize: 14,
                color: "var(--text-primary)",
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>
                {song?.title || "Song chuno..."}
              </div>
              {song && (
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 1 }}>
                  {song.artist}
                </div>
              )}
            </div>
            <span style={{ color: "var(--text-muted)", fontSize: 18 }}>
              {showPicker ? "▲" : "▼"}
            </span>
          </button>

          {/* Song list dropdown */}
          {showPicker && (
            <div style={{
              marginTop: 6,
              background: "var(--bg-base)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
              maxHeight: 220, overflowY: "auto",
              boxShadow: "var(--shadow-lg)",
              animation: "fadeIn 0.15s ease",
            }}>
              {(songs || []).map((s) => (
                <button
                  key={s.id}
                  onClick={() => { setSelectedSong(s); setShowPicker(false); }}
                  style={{
                    width: "100%", padding: "10px 14px",
                    display: "flex", alignItems: "center", gap: 10,
                    background: selectedSong?.id === s.id ? `${accent}18` : "transparent",
                    border: "none", cursor: "pointer", textAlign: "left",
                    borderBottom: "1px solid var(--border)",
                    transition: "background 0.15s",
                  }}
                >
                  <span style={{ fontSize: 18 }}>{s.emoji}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 600,
                      color: selectedSong?.id === s.id ? accent : "var(--text-primary)",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>
                      {s.title}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.artist}</div>
                  </div>
                  {selectedSong?.id === s.id && <CheckIcon />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Card Preview ── */}
        {song && (
          <>
            <div>
              <div style={{
                fontSize: 11, color: "var(--text-muted)", fontWeight: 700,
                letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8,
              }}>
                Share Card
              </div>
              <SongCardPreview song={song} accent={accent} cardRef={cardRef} />
            </div>

            {/* ── Share text preview ── */}
            <div style={{
              padding: "12px 14px",
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
            }}>
              <div style={{
                fontSize: 11, color: "var(--text-muted)", fontWeight: 700,
                letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8,
              }}>
                Share Text
              </div>
              <pre style={{
                fontSize: 13, color: "var(--text-secondary)",
                fontFamily: "var(--font-body)", lineHeight: 1.6,
                whiteSpace: "pre-wrap", wordBreak: "break-word",
                margin: 0,
              }}>
                {shareText}
              </pre>
            </div>

            {/* ── Action Buttons ── */}
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={handleCopy}
                style={{
                  flex: 1, padding: "12px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${copied ? "#4ECDC4" : "var(--border)"}`,
                  background: copied ? "#4ECDC422" : "var(--bg-card)",
                  color: copied ? "#4ECDC4" : "var(--text-primary)",
                  fontSize: 13, fontWeight: 700,
                  cursor: "pointer", fontFamily: "var(--font-body)",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                  transition: "all 0.25s",
                }}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copied ? "Copied!" : "Copy Text"}
              </button>

              <button
                onClick={handleNativeShare}
                style={{
                  flex: 1, padding: "12px",
                  borderRadius: "var(--radius-full)",
                  border: "none",
                  background: accent,
                  color: "#000", fontSize: 13, fontWeight: 700,
                  cursor: "pointer", fontFamily: "var(--font-body)",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                  boxShadow: `0 4px 16px ${accent}44`,
                  transition: "all 0.2s",
                }}
              >
                <ShareIcon />
                {shared ? "Shared! ✅" : "Share"}
              </button>
            </div>

            {/* Download card */}
            <button
              onClick={handleDownloadCard}
              style={{
                width: "100%", padding: "11px",
                borderRadius: "var(--radius-full)",
                border: "1px solid var(--border)",
                background: "var(--bg-card)",
                color: "var(--text-secondary)",
                fontSize: 13, fontWeight: 600,
                cursor: "pointer", fontFamily: "var(--font-body)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                transition: "all 0.2s",
              }}
            >
              <DownloadIcon /> Download Card as Image
            </button>

            {/* ── Platform Buttons ── */}
            <div>
              <div style={{
                fontSize: 11, color: "var(--text-muted)", fontWeight: 700,
                letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8,
              }}>
                Platform pe Share Karo
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                {PLATFORMS.map((p) => (
                  <ShareButton key={p.id} platform={p} shareText={shareText} />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Empty state */}
        {!song && (
          <div style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            padding: "40px 24px", gap: 10, opacity: 0.5,
          }}>
            <div style={{ fontSize: 48 }}>🔗</div>
            <div style={{
              fontFamily: "var(--font-display)", fontSize: 15,
              textAlign: "center",
            }}>
              Upar se koi song chuno share karne ke liye!
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
