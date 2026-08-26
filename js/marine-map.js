/**
 * Ghost Net Detection System - Interactive Marine Bathymetric Map
 * Powered by Leaflet with dark subsea styling, towfish survey tracklines,
 * swath corridor geometry, and synchronized threat markers.
 */

window.MarineMap = (function () {
  let map = null;
  let markersLayer = null;
  let tracklineLayer = null;
  let swathCorridorLayer = null;
  let currentMission = null;
  let onMarkerClickCallback = null;

  function init(containerId, onMarkerClick) {
    onMarkerClickCallback = onMarkerClick;

    if (map) {
      map.remove();
    }

    // Default center Gotland Basin Baltic Sea
    map = L.map(containerId, {
      center: [57.3245, 19.8214],
      zoom: 15,
      zoomControl: true,
      attributionControl: false
    });

    // Dark Matter Nautical Basemap Tiles
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
      subdomains: "abcd"
    }).addTo(map);

    // Bathymetry / Depth Contours simulated overlay layer
    markersLayer = L.layerGroup().addTo(map);
    tracklineLayer = L.layerGroup().addTo(map);
    swathCorridorLayer = L.layerGroup().addTo(map);
  }

  function loadMission(mission) {
    currentMission = mission;
    if (!map || !mission) return;

    markersLayer.clearLayers();
    tracklineLayer.clearLayers();
    swathCorridorLayer.clearLayers();

    const center = [mission.centerCoords.lat, mission.centerCoords.lon];
    map.setView(center, 15);

    // 1. Draw Towfish Survey Trackline (3.5 km survey line)
    const lat = center[0];
    const lon = center[1];
    const trackPoints = [
      [lat - 0.006, lon - 0.008],
      [lat - 0.003, lon - 0.004],
      [lat, lon],
      [lat + 0.003, lon + 0.004],
      [lat + 0.006, lon + 0.008]
    ];

    const polyline = L.polyline(trackPoints, {
      color: "#00f2fe",
      weight: 3,
      opacity: 0.85,
      dashArray: "6, 6"
    }).addTo(tracklineLayer);

    // Towfish Ping points
    trackPoints.forEach((pt, i) => {
      L.circleMarker(pt, {
        radius: 4,
        color: "#00f2fe",
        fillColor: "#03080e",
        fillOpacity: 1,
        weight: 2
      }).bindTooltip(`Ping Set #${1000 + i * 200}<br>Depth: ${mission.waterDepth}m`, {
        className: "custom-leaflet-tooltip"
      }).addTo(tracklineLayer);
    });

    // 2. Draw Sonar Swath Corridor (150m coverage corridor polygon)
    const corridorOffset = 0.0018; // approx 150m ground range in degrees
    const swathPolygon = [
      [lat - 0.006 - corridorOffset, lon - 0.008 + corridorOffset],
      [lat + 0.006 - corridorOffset, lon + 0.008 + corridorOffset],
      [lat + 0.006 + corridorOffset, lon + 0.008 - corridorOffset],
      [lat - 0.006 + corridorOffset, lon - 0.008 - corridorOffset]
    ];

    L.polygon(swathPolygon, {
      color: "rgba(0, 242, 254, 0.4)",
      fillColor: "rgba(0, 242, 254, 0.08)",
      fillOpacity: 0.3,
      weight: 1.5
    }).bindTooltip(`Sonar Swath Width: ${mission.swathWidth}m (455 kHz)`, {
      className: "custom-leaflet-tooltip"
    }).addTo(swathCorridorLayer);

    // 3. Plot Geotagged Detections
    (mission.detections || []).forEach((det) => {
      let iconColor = "#ef4444"; // Ghost Net = Red
      let pulseClass = "pulse-red";
      if (det.class === "pipe") {
        iconColor = "#eab308";
        pulseClass = "pulse-yellow";
      } else if (det.class === "shipwreck") {
        iconColor = "#a855f7";
        pulseClass = "pulse-purple";
      } else if (det.class === "marine_debris") {
        iconColor = "#10b981";
        pulseClass = "pulse-green";
      }

      const customIcon = L.divIcon({
        className: "custom-sonar-marker",
        html: `
          <div class="marker-wrapper ${pulseClass}">
            <div class="marker-core" style="background-color: ${iconColor};"></div>
            <div class="marker-ring" style="border-color: ${iconColor};"></div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker([det.lat, det.lon], { icon: customIcon }).addTo(markersLayer);

      // Popup Content Card
      const popupHtml = `
        <div class="map-popup-card">
          <div class="popup-header" style="border-bottom: 2px solid ${iconColor};">
            <span class="popup-title">${det.className}</span>
            <span class="popup-confidence" style="background-color: ${iconColor};">${Math.round(det.confidence * 100)}% Match</span>
          </div>
          <div class="popup-body">
            <div class="popup-row">
              <span class="popup-label">Target ID:</span>
              <span class="popup-val">${det.id}</span>
            </div>
            <div class="popup-row">
              <span class="popup-label">Est. Size:</span>
              <span class="popup-val">${det.size_estimate_m} m (${det.height_estimate_m}m relief)</span>
            </div>
            <div class="popup-row">
              <span class="popup-label">Coordinates:</span>
              <span class="popup-val">${det.lat.toFixed(5)}°N, ${det.lon.toFixed(5)}°E</span>
            </div>
            <div class="popup-row">
              <span class="popup-label">Slant Range:</span>
              <span class="popup-val">${det.range_m}m (${det.channel})</span>
            </div>
            <div class="popup-row">
              <span class="popup-label">Priority:</span>
              <span class="popup-val font-bold text-red">${det.recovery_priority}</span>
            </div>
            <p class="popup-notes">${det.notes}</p>
            <button class="popup-action-btn" onclick="window.dispatchRecovery('${det.id}')">
              ⚡ Dispatch Recovery ROV
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        className: "custom-marine-popup",
        maxWidth: 280
      });

      marker.on("click", () => {
        if (onMarkerClickCallback) {
          onMarkerClickCallback(det);
        }
      });
    });
  }

  function focusDetection(det) {
    if (!map || !det) return;
    map.flyTo([det.lat, det.lon], 17, { duration: 1.2 });
  }

  return {
    init,
    loadMission,
    focusDetection
  };
})();
