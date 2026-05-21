# 🎵 BeatFlow — Music Player

A beautiful mobile-first React music player app.

## 🚀 Setup (VS Code me kaise chalayein)

```bash
# 1. ZIP extract karo
# 2. Terminal open karo folder me

# 3. Dependencies install karo
npm install

# 4. Dev server chalao
npm run dev

# 5. Browser me khulega:
# http://localhost:3000
```

## ✨ Features

| Feature | Details |
|---------|---------|
| 🎵 Player | Play/Pause, Next/Prev, Seek, Volume |
| 🔀 Queue | Shuffle, Repeat, Drag reorder |
| 📚 Library | Search, Filter by mood, MP3 upload |
| 🎛 Equalizer | 6-band EQ, 8 presets, Speed control |
| 🎨 Mood Themes | 6 moods with live theme switching |
| ✂️ MP3 Cutter | Waveform trim, Fade in/out, WAV export |
| 🔗 Share | WhatsApp, Telegram, Twitter share |

## 📁 Project Structure

```
beatflow/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── data/
    │   └── songs.js
    ├── styles/
    │   └── theme.css
    └── components/
        ├── App.jsx
        ├── Player.jsx
        ├── AlbumArt.jsx
        ├── Library.jsx
        ├── Queue.jsx
        ├── Equalizer.jsx
        ├── MoodTheme.jsx
        ├── MP3Cutter.jsx
        └── ShareSong.jsx
```

## 🛠 Tech Stack
- **React 18** — UI framework
- **Vite** — Build tool
- **Web Audio API** — MP3 cutting & export
- **CSS Variables** — Dynamic theming
- Pure CSS animations — No heavy libraries

---
Made with ❤️ — BeatFlow
