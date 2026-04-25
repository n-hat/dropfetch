import { useState } from "react";
import "./App.css";

const FORMATS = [
  { id: "mp3", label: "MP3", sub: "320kbps · universal", flag: "-x --audio-format mp3" },
  { id: "wav", label: "WAV", sub: "lossless · large files", flag: "-x --audio-format wav" },
  { id: "flac", label: "FLAC", sub: "lossless · compressed", flag: "-x --audio-format flac" },
  { id: "aiff", label: "AIFF", sub: "lossless · Apple/Rekordbox", flag: "-x --audio-format aiff" },
];

function buildCommand(urls, format, dir) {
  if (!urls.length) return null;
  const fmt = FORMATS.find((f) => f.id === format);
  const dirFlag = dir.trim() ? ` -P "${dir.trim()}"` : "";
  if (urls.length === 1) {
    return `yt-dlp ${fmt.flag}${dirFlag} -o "%(title)s.%(ext)s" "${urls[0]}"`;
  }
  const urlArgs = urls.map((u) => `  "${u}"`).join(" \\\n");
  return `yt-dlp ${fmt.flag}${dirFlag} -o "%(title)s.%(ext)s" \\\n${urlArgs}`;
}

export default function App() {
  const [input, setInput] = useState("");
  const [queue, setQueue] = useState([]);
  const [format, setFormat] = useState("mp3");
  const [dir, setDir] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  function addUrl() {
    const url = input.trim();
    if (!url) return;
    if (!url.includes("youtube") && !url.includes("youtu.be")) {
      setError("Paste a YouTube URL");
      return;
    }
    if (queue.includes(url)) {
      setError("Already in queue");
      return;
    }
    setQueue([...queue, url]);
    setInput("");
    setError("");
  }

  function removeUrl(i) {
    setQueue(queue.filter((_, idx) => idx !== i));
  }

  function copyCommand() {
    const cmd = buildCommand(queue, format);
    if (!cmd) return;
    navigator.clipboard.writeText(cmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const command = buildCommand(queue, format, dir);

  return (
    <div className="app">
      <div className="noise" />

      <header>
        <div className="logo-row">
          <div className="disc">
            <div className="disc-inner" />
          </div>
          <div>
            <h1>DROP FETCH</h1>
            <p className="tagline">yt-dlp command builder for DJs</p>
          </div>
        </div>
      </header>

      <main>
        {/* URL input */}
        <section className="card">
          <label className="section-label">YouTube URL</label>
          <div className="input-row">
            <input
              className="url-input"
              value={input}
              onChange={(e) => { setInput(e.target.value); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && addUrl()}
              placeholder="https://youtube.com/watch?v=..."
            />
            <button className="add-btn" onClick={addUrl}>+</button>
          </div>
          {error && <p className="error">{error}</p>}
        </section>

        {/* Format */}
        <section className="card">
          <label className="section-label">Format</label>
          <div className="format-grid">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                className={`format-btn ${format === f.id ? "active" : ""}`}
                onClick={() => setFormat(f.id)}
              >
                <span className="fmt-label">{f.label}</span>
                <span className="fmt-sub">{f.sub}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Output directory */}
        <section className="card">
          <label className="section-label">Output directory</label>
          <input
            className="url-input"
            value={dir}
            onChange={(e) => setDir(e.target.value)}
            placeholder="~/Music/DJ (leave blank for current folder)"
          />
        </section>

        {/* Queue */}
        {queue.length > 0 && (
          <section className="card">
            <div className="queue-header">
              <label className="section-label" style={{ margin: 0 }}>
                Queue ({queue.length})
              </label>
              <button className="clear-btn" onClick={() => setQueue([])}>
                Clear all
              </button>
            </div>
            <ul className="queue-list">
              {queue.map((url, i) => (
                <li key={url} className="queue-item">
                  <span className="queue-dot" />
                  <span className="queue-url">{url.replace("https://www.youtube.com/watch?v=", "yt/").replace("https://youtu.be/", "yt/")}</span>
                  <button className="remove-btn" onClick={() => removeUrl(i)}>×</button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Command */}
        <section className="card cmd-card">
          <div className="cmd-header">
            <label className="section-label" style={{ margin: 0 }}>Terminal command</label>
            <button
              className={`copy-btn ${copied ? "copied" : ""} ${!command ? "disabled" : ""}`}
              onClick={copyCommand}
              disabled={!command}
            >
              {copied ? "✓ Copied!" : "Copy"}
            </button>
          </div>
          <pre className="cmd-block">
            {command || "# Add a URL above to generate your command"}
          </pre>
        </section>

        {/* How to use */}
        <section className="card how-card">
          <label className="section-label">How to use</label>
          <ol className="steps">
            <li><span className="step-num">1</span> Paste a YouTube URL and hit <kbd>Enter</kbd></li>
            <li><span className="step-num">2</span> Pick your format</li>
            <li><span className="step-num">3</span> Copy the command and paste it in Terminal</li>
          </ol>
          <p className="prereq">Requires <code>yt-dlp</code> and <code>ffmpeg</code> — install with <code>brew install yt-dlp ffmpeg</code> on Mac</p>
        </section>
      </main>
    </div>
  );
}
