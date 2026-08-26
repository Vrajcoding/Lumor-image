/**
 * SonarProcessingLab Component - Signal Preprocessing Details, Formulas & Physics
 */
window.SonarProcessingLab = function SonarProcessingLab() {
  return (
    <div className="ml-architecture-card">
      <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "18px", marginBottom: "8px" }}>
        🧪 Multi-Stage Acoustic Signal Preprocessing Pipeline (§3.P2)
      </h2>
      <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginBottom: "20px" }}>
        Raw side-scan sonar imagery suffers from Rayleigh speckle noise, water column backscatter, and range-dependent TVG attenuation.
        Our pipeline applies an adaptive local Lee despeckle filter followed by a 2D Constant False Alarm Rate (CFAR) anomaly detector before feeding into the U-Net segmentation model.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
        <div className="metric-box" style={{ padding: "16px" }}>
          <h4 style={{ color: "var(--accent-cyan)", marginBottom: "6px" }}>1. Lee Despeckling Filter</h4>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "8px" }}>
            Estimates local mean μ and variance σ² in a 5×5 window to preserve hard edges of net float lines while attenuating multiplicative noise.
          </p>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", background: "rgba(0,0,0,0.4)", padding: "8px", borderRadius: "4px", color: "var(--accent-emerald)" }}>
            W = 1 - (σ²_noise / σ²_local)<br />
            Out = Mean + W · (Pixel - Mean)
          </div>
        </div>

        <div className="metric-box" style={{ padding: "16px" }}>
          <h4 style={{ color: "var(--accent-cyan)", marginBottom: "6px" }}>2. 2D-CFAR Anomaly Filter</h4>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "8px" }}>
            Sliding window with Cell Under Test (CUT), Guard Cells (r=2), and Training Reference Cells (r=6) calculates dynamic threshold to flag high-reflectance anomalies.
          </p>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", background: "rgba(0,0,0,0.4)", padding: "8px", borderRadius: "4px", color: "var(--accent-cyan)" }}>
            Threshold = Pfa · Mean(NoiseCells)<br />
            Trigger if CUT &gt; Threshold
          </div>
        </div>

        <div className="metric-box" style={{ padding: "16px" }}>
          <h4 style={{ color: "var(--accent-cyan)", marginBottom: "6px" }}>3. Acoustic Shadow Height Triangulation</h4>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "8px" }}>
            Uses the acoustic triangle formed by towfish altitude (H_alt), target slant range (R), and shadow length (L_shadow) to estimate relief height.
          </p>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", background: "rgba(0,0,0,0.4)", padding: "8px", borderRadius: "4px", color: "var(--accent-amber)" }}>
            H_target = (H_alt · L_shadow) / (R + L_shadow)
          </div>
        </div>
      </div>
    </div>
  );
};
