/**
 * SonarCanvas Component - Dual-Channel Side-Scan Sonar Waterfall & A-Scan Profile
 */
window.SonarCanvas = function SonarCanvas({
  mission,
  viewMode,
  palette,
  isStreaming,
  selectedDetectionId,
  onSelectDetection,
  resetZoomTrigger
}) {
  const canvasRef = React.useRef(null);
  const ascanRef = React.useRef(null);

  React.useEffect(() => {
    if (canvasRef.current) {
      WaterfallCanvas.init(canvasRef.current, (det) => {
        if (onSelectDetection) onSelectDetection(det);
      });
    }
  }, []);

  React.useEffect(() => {
    if (mission) {
      WaterfallCanvas.loadMission(mission);
    }
  }, [mission]);

  React.useEffect(() => {
    WaterfallCanvas.setViewMode(viewMode);
  }, [viewMode]);

  React.useEffect(() => {
    WaterfallCanvas.setPalette(palette);
  }, [palette]);

  React.useEffect(() => {
    WaterfallCanvas.setSelectedDetection(selectedDetectionId);
  }, [selectedDetectionId]);

  React.useEffect(() => {
    WaterfallCanvas.toggleLiveStream(isStreaming);
  }, [isStreaming]);

  React.useEffect(() => {
    WaterfallCanvas.resetView();
  }, [resetZoomTrigger]);

  return (
    <div className="sonar-frame">
      <div className="sonar-frame-header">
        <div>
          <span className="text-cyan font-bold">{mission.title}</span>
          <span className="text-muted"> | Platform: </span>
          <span>{mission.vessel}</span>
        </div>
        <div className="text-muted text-xs">
          Scroll: Zoom | Drag: Pan | Click: Select Target
        </div>
      </div>

      <div className="sonar-canvas-wrapper">
        <canvas
          id="sonar-waterfall-canvas"
          ref={canvasRef}
          width="800"
          height="550"
        />
      </div>

      <div className="sonar-frame-footer">
        <div className="ascan-box">
          <span className="ascan-title">
            A-Scan Acoustic Backscatter Profile (Cross-Track Intensity at Cursor)
          </span>
          <canvas
            id="ascan-canvas"
            ref={ascanRef}
            width="600"
            height="48"
          />
        </div>
        <div
          style={{
            textAlign: "right",
            minWidth: "140px",
            fontSize: "11px",
            fontFamily: "var(--font-mono)"
          }}
        >
          <div className="text-muted">Resolution: 0.08m/px</div>
          <div className="text-cyan">Dual Beam: {mission.frequencyKhz} kHz</div>
        </div>
      </div>
    </div>
  );
};
