/**
 * RecoveryQueue Component - ROV Task Force Prioritized Dispatch List
 */
window.RecoveryQueue = function RecoveryQueue({
  missions,
  onDispatchTarget,
  onSelectAndShow,
  onExportCSV,
  onPrintBrief
}) {
  const allDetections = React.useMemo(() => {
    const list = [];
    missions.forEach((m) => {
      (m.detections || []).forEach((d) => {
        list.push({ ...d, missionId: m.id, missionTitle: m.title });
      });
    });
    return list;
  }, [missions]);

  return (
    <div className="ml-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "18px", color: "#ffffff" }}>
            📋 Subsea Debris Recovery Mission Queue
          </h2>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            Prioritized recovery list for Remotely Operated Vehicles (ROVs) and marine conservation recovery teams.
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-primary btn-xs" onClick={onExportCSV}>
            📊 Export Recovery CSV
          </button>
          <button className="btn btn-secondary btn-xs" onClick={onPrintBrief}>
            🖨️ Print Dispatch Brief
          </button>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Target ID</th>
              <th>Classification</th>
              <th>Confidence</th>
              <th>GPS Geotag</th>
              <th>Est. Size</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Operations</th>
            </tr>
          </thead>
          <tbody>
            {allDetections.map((d) => {
              let statusBadge = <span className="badge-status-yellow">{d.status}</span>;
              if (d.status === "Recovery Dispatched") {
                statusBadge = <span className="badge-status-blue">ROV Dispatched</span>;
              } else if (d.status === "Cleared") {
                statusBadge = <span className="badge-status-green">✓ Cleared</span>;
              }

              let priorityBadge = <span className="badge-red">{d.recovery_priority}</span>;
              if (d.recovery_priority === "HIGH") priorityBadge = <span className="badge-yellow">HIGH</span>;
              if (d.recovery_priority === "MEDIUM") priorityBadge = <span className="badge-blue">MEDIUM</span>;

              return (
                <tr key={d.id}>
                  <td><strong>{d.id}</strong></td>
                  <td>{d.className}</td>
                  <td>{Math.round(d.confidence * 100)}%</td>
                  <td><code>{d.lat.toFixed(4)}°N, {d.lon.toFixed(4)}°E</code></td>
                  <td>{d.size_estimate_m}m</td>
                  <td>{priorityBadge}</td>
                  <td>{statusBadge}</td>
                  <td>
                    <button
                      className="btn-xs btn-primary"
                      style={{ marginRight: "6px" }}
                      onClick={() => onDispatchTarget(d.id)}
                    >
                      Action
                    </button>
                    <button
                      className="btn-xs btn-secondary"
                      onClick={() => onSelectAndShow(d.missionId, d.id)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
