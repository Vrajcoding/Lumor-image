/**
 * TargetInspector Component - Target Detail Card, 4-Part Confidence Breakdown, Actions
 */
window.TargetInspector = function TargetInspector({
  detection,
  onDispatchRecovery,
  onLocateOnMap
}) {
  if (!detection) {
    return (
      <aside className="target-inspector-wrapper">
        <div className="empty-state-box">
          <div className="empty-icon">🛰️</div>
          <h4>No Target Selected</h4>
          <p>
            Click on any acoustic detection bounding box or map marker to inspect sonar geometry and confidence breakdown.
          </p>
        </div>
      </aside>
    );
  }

  let badgeClass = "badge-red";
  if (detection.class === "pipe") badgeClass = "badge-yellow";
  if (detection.class === "shipwreck") badgeClass = "badge-purple";
  if (detection.class === "marine_debris") badgeClass = "badge-green";

  const b = detection.confidenceBreakdown || {
    softmax: 0.92,
    shadowRatio: 0.88,
    edgeSharpness: 0.89,
    aspectValidity: 0.94
  };

  return (
    <aside className="target-inspector-wrapper">
      <div className="inspector-card">
        <div className="inspector-header">
          <div>
            <h3 className="inspector-title">{detection.className}</h3>
            <span className="inspector-sub">
              Target ID: <code>{detection.id}</code>
            </span>
          </div>
          <div className={`confidence-circle ${badgeClass}`}>
            {Math.round(detection.confidence * 100)}%
            <span className="conf-lbl">Confidence</span>
          </div>
        </div>

        <div className="metric-grid-2x2">
          <div className="metric-box">
            <span className="lbl">Estimated Size</span>
            <span className="val text-cyan">{detection.size_estimate_m} meters</span>
          </div>
          <div className="metric-box">
            <span className="lbl">Seafloor Relief</span>
            <span className="val text-emerald">{detection.height_estimate_m} m relief</span>
          </div>
          <div className="metric-box">
            <span className="lbl">Across-Track Range</span>
            <span className="val">{detection.range_m}m ({detection.channel})</span>
          </div>
          <div className="metric-box">
            <span className="lbl">Recovery Priority</span>
            <span
              className={`val font-bold ${
                detection.recovery_priority === "CRITICAL" ? "text-red" : "text-amber"
              }`}
            >
              {detection.recovery_priority}
            </span>
          </div>
        </div>

        {/* 4-Part Confidence Breakdown */}
        <div className="confidence-breakdown-section">
          <div className="breakdown-header">
            <span>Confidence Scoring Breakdown</span>
            <span className="text-gray text-xs">Composite Formula §3.P4</span>
          </div>

          <div className="conf-bar-item">
            <div className="conf-bar-labels">
              <span>U-Net Softmax Output (w1: 40%)</span>
              <span>{Math.round(b.softmax * 100)}%</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${b.softmax * 100}%` }}
              />
            </div>
          </div>

          <div className="conf-bar-item">
            <div className="conf-bar-labels">
              <span>Shadow-to-Object Ratio (w2: 25%)</span>
              <span>{Math.round(b.shadowRatio * 100)}%</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill fill-blue"
                style={{ width: `${b.shadowRatio * 100}%` }}
              />
            </div>
          </div>

          <div className="conf-bar-item">
            <div className="conf-bar-labels">
              <span>Sobel Edge Gradient (w3: 20%)</span>
              <span>{Math.round(b.edgeSharpness * 100)}%</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill fill-emerald"
                style={{ width: `${b.edgeSharpness * 100}%` }}
              />
            </div>
          </div>

          <div className="conf-bar-item">
            <div className="conf-bar-labels">
              <span>Aspect Ratio Validity (w4: 15%)</span>
              <span>{Math.round(b.aspectValidity * 100)}%</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill fill-purple"
                style={{ width: `${b.aspectValidity * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="inspector-notes">
          <strong>Acoustic Signature Notes:</strong>
          <p>{detection.notes}</p>
        </div>

        <div className="inspector-actions">
          <button
            className="btn btn-primary"
            onClick={() => onDispatchRecovery(detection.id)}
          >
            ⚡ Dispatch Recovery ROV ({detection.status})
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => onLocateOnMap(detection.id)}
          >
            🗺️ Locate on Marine Map
          </button>
        </div>
      </div>
    </aside>
  );
};
