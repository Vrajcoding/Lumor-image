/**
 * Header Component - Telemetry HUD, Status Bar, Audio & Upload Controls
 */
window.Header = function Header({
  mission,
  telemetry,
  audioMuted,
  onToggleAudio,
  onUploadCustom
}) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-section">
          <div className="brand-logo-icon">🌊</div>
          <div className="brand-text">
            <h1>
              GHOST NET DETECTION SYSTEM
              <span className="brand-badge">REACT v18</span>
            </h1>
            <div className="brand-subtitle">
              Autonomous Side-Scan Sonar (SSS) Debris Identification & Geotagging Pipeline
            </div>
          </div>
        </div>

        {/* Live Towfish Telemetry HUD */}
        <div className="telemetry-ticker-bar">
          <div className="telemetry-item">
            <span className="telemetry-lbl">Status</span>
            <span className="telemetry-val text-emerald">
              <span className="pulse-dot"></span> LIVE SCAN
            </span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-lbl">Tow Depth</span>
            <span className="telemetry-val">{mission.waterDepth.toFixed(1)} m</span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-lbl">Altitude</span>
            <span className="telemetry-val text-cyan">{telemetry.altitude} m</span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-lbl">Frequency</span>
            <span className="telemetry-val">{mission.frequencyKhz} kHz</span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-lbl">Swath Width</span>
            <span className="telemetry-val">{mission.swathWidth} m</span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-lbl">Ping Stream</span>
            <span className="telemetry-val text-cyan">#{telemetry.pingCount}</span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-lbl">Targets</span>
            <span className="telemetry-val text-amber font-bold">
              {mission.detections.length} Targets
            </span>
          </div>
        </div>

        <div className="header-actions">
          <button
            className={`btn btn-secondary btn-xs ${audioMuted ? "btn-muted" : ""}`}
            onClick={onToggleAudio}
          >
            {audioMuted ? "🔇 Audio Off" : "🔊 Audio On"}
          </button>
          <label className="btn btn-outline btn-xs" style={{ cursor: "pointer" }}>
            📁 Upload Sonar
            <input
              type="file"
              accept="image/*,.csv,.xtf"
              style={{ display: "none" }}
              onChange={onUploadCustom}
            />
          </label>
        </div>
      </div>
    </header>
  );
};
