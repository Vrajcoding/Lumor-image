/**
 * DataContractStudio Component - Day-1 JSON Contract Viewer & XTF Packet Decoder Table
 */
window.DataContractStudio = function DataContractStudio({ mission, onCopyJSON }) {
  const [copied, setCopied] = React.useState(false);
  const [packets] = React.useState(() => XTFParser.generateMockXTFPackets(10));

  const jsonContent = React.useMemo(() => {
    if (!mission) return "{}";
    return JSON.stringify(ReportExport.generateContractJSON(mission), null, 2);
  }, [mission]);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonContent);
    setCopied(true);
    if (onCopyJSON) onCopyJSON();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
      {/* Left: JSON Contract */}
      <div className="ml-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <div className="ml-card-title" style={{ marginBottom: 0 }}>
            📜 Day-1 JSON Data Contract (§2 Schema)
          </div>
          <button className="btn btn-outline btn-xs" onClick={handleCopy}>
            {copied ? "✓ Copied!" : "📋 Copy JSON"}
          </button>
        </div>
        <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "12px" }}>
          Strict API seam between ML Inference → Backend FastAPI → Frontend React/Dashboard.
        </p>
        <pre className="code-box">{jsonContent}</pre>
      </div>

      {/* Right: XTF Stream */}
      <div className="ml-card">
        <div className="ml-card-title">
          📡 XTF Binary Packet & Ping Stream Decoder (§3.P2)
        </div>
        <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "12px" }}>
          Decodes standard eXtended Triton Format (XTF) bathymetric ping packets, speed over ground, sound velocity (1500 m/s), and tow cable layback.
        </p>

        <div style={{ overflowX: "auto", maxHeight: "380px" }}>
          <table>
            <thead>
              <tr>
                <th>Ping #</th>
                <th>UTC Time</th>
                <th>Packet Type</th>
                <th>Slant Range</th>
                <th>Tow Depth</th>
                <th>Altitude</th>
                <th>Heading</th>
                <th>V_sound</th>
              </tr>
            </thead>
            <tbody>
              {packets.map((p) => (
                <tr key={p.pingNumber}>
                  <td><code>#{p.pingNumber}</code></td>
                  <td>{p.timestamp.split("T")[1].slice(0, 12)}</td>
                  <td><span className="badge-blue">{p.packetType}</span></td>
                  <td>{p.slantRangeM}m</td>
                  <td>{p.towDepthM.toFixed(1)}m</td>
                  <td>{p.altitudeM.toFixed(1)}m</td>
                  <td>{p.headingDeg}°</td>
                  <td>{p.soundVelocity} m/s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
