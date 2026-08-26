/**
 * Toolbar Component - Mission Switcher, Sonar View Modes, Palettes, Live Stream, Exports
 */
window.Toolbar = function Toolbar({
  missions,
  selectedMissionId,
  onSelectMission,
  viewMode,
  onChangeViewMode,
  palette,
  onChangePalette,
  isStreaming,
  onToggleStreaming,
  onResetZoom,
  onExportJSON,
  onExportCSV,
  onExportSnapshot,
  onPrintBrief
}) {
  const modes = [
    { id: "raw", label: "Raw Acoustic" },
    { id: "lee", label: "Despeckle (Lee)" },
    { id: "cfar", label: "2D-CFAR Filter" },
    { id: "unet", label: "U-Net Mask" },
    { id: "composite", label: "AI Composite" },
    { id: "split", label: "Split Compare ↔" }
  ];

  return (
    <section className="control-toolbar">
      {/* Mission Dropdown */}
      <div className="toolbar-group">
        <span className="toolbar-lbl">Survey Mission:</span>
        <select
          value={selectedMissionId}
          onChange={(e) => onSelectMission(e.target.value)}
          style={{ minWidth: "280px" }}
        >
          {missions.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title} ({m.detections.length} targets)
            </option>
          ))}
        </select>
      </div>

      {/* Sonar View Modes */}
      <div className="toolbar-group">
        <span className="toolbar-lbl">Sonar View:</span>
        <div className="view-mode-group">
          {modes.map((m) => (
            <button
              key={m.id}
              className={`view-mode-btn ${viewMode === m.id ? "active" : ""}`}
              onClick={() => onChangeViewMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Palette Selector & Live Controls */}
      <div className="toolbar-group">
        <span className="toolbar-lbl">Acoustic Palette:</span>
        <select value={palette} onChange={(e) => onChangePalette(e.target.value)}>
          <option value="amber">Copper / Amber Sonar</option>
          <option value="phosphor">Phosphor Green (HUD)</option>
          <option value="cyan">Deep Oceanic Cyan</option>
          <option value="grayscale">Standard Grayscale</option>
          <option value="thermal">False Color Thermal</option>
        </select>

        <button
          className={`btn btn-secondary btn-xs ${isStreaming ? "streaming-active" : ""}`}
          onClick={onToggleStreaming}
        >
          {isStreaming ? "⏸ Pause Stream" : "▶ Live Waterfall Stream"}
        </button>

        <button className="btn btn-secondary btn-xs" onClick={onResetZoom}>
          🔍 Reset Zoom
        </button>
      </div>

      {/* Export Actions */}
      <div className="toolbar-group">
        <button className="btn btn-primary btn-xs" onClick={onExportJSON}>
          💾 JSON Report
        </button>
        <button className="btn btn-secondary btn-xs" onClick={onExportCSV}>
          📊 CSV Log
        </button>
        <button className="btn btn-secondary btn-xs" onClick={onExportSnapshot}>
          📸 Export Snapshot
        </button>
        <button className="btn btn-outline btn-xs" onClick={onPrintBrief}>
          🖨️ Mission Brief
        </button>
      </div>
    </section>
  );
};
