/**
 * MarineMapView Component - Leaflet Marine Bathymetry Chart & Threat Markers
 */
window.MarineMapView = function MarineMapView({ mission, onSelectDetection }) {
  const mapContainerRef = React.useRef(null);

  React.useEffect(() => {
    if (mapContainerRef.current) {
      MarineMap.init("marine-map-container-react", (det) => {
        if (onSelectDetection) onSelectDetection(det);
      });
    }
  }, []);

  React.useEffect(() => {
    if (mission) {
      setTimeout(() => {
        MarineMap.loadMission(mission);
      }, 50);
    }
  }, [mission]);

  return (
    <div className="map-view-container">
      {/* Left: Leaflet Bathymetric Map */}
      <div className="map-card">
        <div
          id="marine-map-container-react"
          ref={mapContainerRef}
          style={{ width: "100%", height: "100%", minHeight: "550px" }}
        />
      </div>

      {/* Right: Map Legend & Corridor Specs */}
      <aside className="map-sidebar">
        <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "16px", color: "#ffffff" }}>
          🗺️ Survey Track & Threat Map
        </h3>
        <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
          Georeferenced side-scan sonar swath corridor with synchronized GPS coordinates and target pins.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" }}>
          <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
            Threat Classification Legend
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#ef4444", boxShadow: "0 0 6px #ef4444" }}></span>
            <span><strong>Ghost Fishing Net</strong> (High Entanglement Threat)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#eab308", boxShadow: "0 0 6px #eab308" }}></span>
            <span><strong>Sunken Pipeline / Cable</strong> (Navigational Hazard)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#a855f7", boxShadow: "0 0 6px #a855f7" }}></span>
            <span><strong>Shipwreck Structure</strong> (Heritage / Debris)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#10b981", boxShadow: "0 0 6px #10b981" }}></span>
            <span><strong>Marine Debris / FAD</strong> (Plastic / Trawl Gear)</span>
          </div>
        </div>

        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "8px", padding: "12px", marginTop: "12px" }}>
          <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>SURVEY CORRIDOR SPECS</div>
          <div style={{ fontSize: "13px", fontWeight: 600, marginTop: "4px", color: "var(--accent-cyan)" }}>
            Swath: {mission.swathWidth}m (75m Port / 75m Stbd)
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "2px" }}>
            Towfish Speed: {mission.towSpeedKnots} knots | Sound Speed: 1500 m/s
          </div>
        </div>
      </aside>
    </div>
  );
};
