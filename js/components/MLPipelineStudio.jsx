/**
 * MLPipelineStudio Component - U-Net Architecture, Dynamic Formula Sliders, Edge Benchmarks
 */
window.MLPipelineStudio = function MLPipelineStudio() {
  const [weights, setWeights] = React.useState({
    softmax: 40,
    shadow: 25,
    edge: 20,
    aspect: 15
  });

  const totalWeight = weights.softmax + weights.shadow + weights.edge + weights.aspect;
  const isWeightValid = totalWeight === 100;

  // Calculate simulated composite confidence using current slider weights
  const sampleSoftmax = 0.95;
  const sampleShadow = 0.90;
  const sampleEdge = 0.88;
  const sampleAspect = 0.92;

  const simulatedScore = Math.round(
    ((sampleSoftmax * (weights.softmax / 100) +
      sampleShadow * (weights.shadow / 100) +
      sampleEdge * (weights.edge / 100) +
      sampleAspect * (weights.aspect / 100)) /
      (totalWeight / 100 || 1)) *
      100
  );

  return (
    <div className="ml-lab-container">
      {/* Architecture Diagram */}
      <div className="ml-architecture-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "18px", color: "#ffffff" }}>
              🧠 U-Net Segmentation & Edge ONNX Pipeline Architecture (§3.P3 - P5)
            </h2>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              Lightweight MobileNetV2 / ResNet18 Encoder for real-time edge deployment on subsea Autonomous Underwater Vehicles (AUVs).
            </div>
          </div>
          <span className="badge-status-green">ONNX Model Exported & Verified</span>
        </div>

        <div className="unet-flow-diagram">
          <div className="unet-node">
            <div className="unet-node-title">Input Sonar Swath</div>
            <div className="unet-node-dim">512 × 512 × 1 (Float32)</div>
          </div>
          <div className="unet-arrow">➔</div>
          <div className="unet-node">
            <div className="unet-node-title">Encoder (MobileNetV2)</div>
            <div className="unet-node-dim">Depthwise Separable Conv</div>
          </div>
          <div className="unet-arrow">➔</div>
          <div className="unet-node" style={{ borderColor: "var(--accent-purple)" }}>
            <div className="unet-node-title" style={{ color: "var(--accent-purple)" }}>Latent Bottleneck</div>
            <div className="unet-node-dim">32 × 32 × 512 Features</div>
          </div>
          <div className="unet-arrow">➔</div>
          <div className="unet-node">
            <div className="unet-node-title">Decoder + Skip Conn.</div>
            <div className="unet-node-dim">Transposed Conv 2D</div>
          </div>
          <div className="unet-arrow">➔</div>
          <div className="unet-node" style={{ borderColor: "var(--accent-emerald)" }}>
            <div className="unet-node-title" style={{ color: "var(--accent-emerald)" }}>Multi-Class Softmax</div>
            <div className="unet-node-dim">Target + Shadow Masks</div>
          </div>
        </div>

        {/* Dynamic Formula Interactive Playground */}
        <div className="formula-playground">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <strong>🎛️ Composite Confidence Scoring Playground (§3.P4)</strong>
            <span className="font-bold text-cyan" style={{ fontSize: "14px" }}>
              {simulatedScore}% Composite Score
            </span>
          </div>
          <div className="formula-display">
            Confidence = (w₁ · Softmax) + (w₂ · ShadowRatio) + (w₃ · EdgeSobel) + (w₄ · AspectValidity)
          </div>

          <div className="slider-group">
            <div className="slider-item">
              <div className="slider-labels">
                <span>w1: U-Net Softmax</span>
                <span>{weights.softmax}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="70"
                value={weights.softmax}
                onChange={(e) => setWeights({ ...weights, softmax: parseInt(e.target.value) })}
              />
            </div>
            <div className="slider-item">
              <div className="slider-labels">
                <span>w2: Shadow Ratio</span>
                <span>{weights.shadow}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                value={weights.shadow}
                onChange={(e) => setWeights({ ...weights, shadow: parseInt(e.target.value) })}
              />
            </div>
            <div className="slider-item">
              <div className="slider-labels">
                <span>w3: Edge Sharpness</span>
                <span>{weights.edge}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="40"
                value={weights.edge}
                onChange={(e) => setWeights({ ...weights, edge: parseInt(e.target.value) })}
              />
            </div>
            <div className="slider-item">
              <div className="slider-labels">
                <span>w4: Aspect Validity</span>
                <span>{weights.aspect}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                value={weights.aspect}
                onChange={(e) => setWeights({ ...weights, aspect: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <div
            style={{ marginTop: "8px", fontSize: "11px" }}
            className={isWeightValid ? "text-emerald" : "text-amber"}
          >
            Total Weight Sum: {totalWeight}% {isWeightValid ? "(Balanced)" : "(Normalizing...)"}
          </div>
        </div>
      </div>

      {/* Benchmark Tables */}
      <div className="ml-benchmark-grid">
        <div className="ml-card">
          <div className="ml-card-title">🚀 Edge ONNX Model Benchmark (MobileNetV2 U-Net)</div>
          <table className="benchmark-table">
            <thead>
              <tr>
                <th>Runtime Platform</th>
                <th>Inference Latency</th>
                <th>Memory</th>
                <th>Throughput</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Intel i7 CPU (ONNX Runtime)</strong></td>
                <td className="text-cyan">18.4 ms</td>
                <td>14.2 MB</td>
                <td>54.3 FPS</td>
                <td><span className="badge-status-green">Optimal</span></td>
              </tr>
              <tr>
                <td><strong>NVIDIA Jetson Nano (Edge FP16)</strong></td>
                <td className="text-cyan">12.1 ms</td>
                <td>16.8 MB</td>
                <td>82.6 FPS</td>
                <td><span className="badge-status-green">Edge Ready</span></td>
              </tr>
              <tr>
                <td><strong>Raspberry Pi 4 (TFLite Int8)</strong></td>
                <td className="text-amber">44.8 ms</td>
                <td>9.4 MB</td>
                <td>22.3 FPS</td>
                <td><span className="badge-status-yellow">Compatible</span></td>
              </tr>
              <tr>
                <td><strong>WebAssembly SIMD (Browser)</strong></td>
                <td className="text-cyan">21.5 ms</td>
                <td>18.0 MB</td>
                <td>46.5 FPS</td>
                <td><span className="badge-status-green">Active</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="ml-card">
          <div className="ml-card-title">📊 Validation Evaluation Metrics (mIoU & Precision)</div>
          <div className="eval-metrics-row">
            <div className="eval-metric-stat">
              <span className="stat-num text-cyan">87.4%</span>
              <span className="stat-lbl">Mean IoU (Debris)</span>
            </div>
            <div className="eval-metric-stat">
              <span className="stat-num text-emerald">92.1%</span>
              <span className="stat-lbl">Precision @ 0.5 IoU</span>
            </div>
            <div className="eval-metric-stat">
              <span className="stat-num text-amber">89.6%</span>
              <span className="stat-lbl">Recall @ 0.5 IoU</span>
            </div>
            <div className="eval-metric-stat">
              <span className="stat-num text-purple">0.908</span>
              <span className="stat-lbl">F1-Score Composite</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
