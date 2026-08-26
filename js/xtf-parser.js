/**
 * Ghost Net Detection System - XTF Sonar & Navigation Header Parser
 * Handles eXtended Triton Format (XTF) telemetry headers, slant-to-ground range projection,
 * and tow cable catenary layback correction.
 */

window.XTFParser = (function () {
  /**
   * Calculate Towfish Geographic Position with Layback Correction
   * Accounts for vessel GPS antenna offset, cable payout length, and towfish depth
   */
  function computeTowfishCoordinates(vesselLat, vesselLon, headingDeg, cablePayoutM, towDepthM) {
    // Horizontal setback distance from vessel
    const horizontalLaybackM = Math.sqrt(Math.max(0, cablePayoutM * cablePayoutM - towDepthM * towDepthM));

    // Convert heading to radians and compute reverse bearing
    const headingRad = ((headingDeg + 180) % 360) * (Math.PI / 180);

    // Coordinate offsets (1 deg lat approx 111,320m; 1 deg lon approx 111,320m * cos(lat))
    const dLat = (horizontalLaybackM * Math.cos(headingRad)) / 111320;
    const dLon = (horizontalLaybackM * Math.sin(headingRad)) / (111320 * Math.cos(vesselLat * (Math.PI / 180)));

    return {
      towfishLat: vesselLat + dLat,
      towfishLon: vesselLon + dLon,
      laybackM: Math.round(horizontalLaybackM * 10) / 10
    };
  }

  /**
   * Convert Target Sonar Pixel [x, y] to Real-World [Lat, Lon]
   * Across-Track Slant Range -> Ground Range -> Bearing Perpendicular to Tow Path
   */
  function pixelToGeographic(pixelX, pixelY, imageW, imageH, mission) {
    const halfW = imageW / 2;
    const isPort = pixelX < halfW;

    // Slant range in meters (0 at center nadir to swathWidth/2 at edge)
    const maxRangeM = mission.swathWidth / 2;
    const slantRangeM = (Math.abs(pixelX - halfW) / halfW) * maxRangeM;

    // Slant-to-ground correction using towfish altitude
    const groundRangeM = Math.sqrt(Math.max(0, slantRangeM * slantRangeM - mission.altitude * mission.altitude));

    // Along-track offset relative to center of image
    const alongM = ((pixelY - imageH / 2) / imageH) * 100; // 100m along-track window

    // Center coordinates
    const centerLat = mission.centerCoords.lat;
    const centerLon = mission.centerCoords.lon;

    // Across-track direction is +/- 90 degrees from survey heading
    const acrossBearing = isPort ? -90 : 90;
    const acrossRad = acrossBearing * (Math.PI / 180);

    const dLat = (alongM + groundRangeM * Math.cos(acrossRad)) / 111320;
    const dLon = (groundRangeM * Math.sin(acrossRad)) / (111320 * Math.cos(centerLat * (Math.PI / 180)));

    return {
      lat: centerLat + dLat,
      lon: centerLon + dLon,
      groundRangeM: Math.round(groundRangeM * 10) / 10,
      channel: isPort ? "Port" : "Starboard"
    };
  }

  /**
   * Parse uploaded CSV Sonar Log into standard dataset
   */
  function parseCSVLog(csvText) {
    const lines = csvText.trim().split(/\r?\n/);
    if (lines.length < 2) throw new Error("CSV contains insufficient data lines");

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const records = [];

    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(",").map((c) => c.trim());
      if (row.length < headers.length) continue;

      const record = {};
      headers.forEach((h, idx) => {
        const val = row[idx];
        record[h] = isNaN(Number(val)) ? val : Number(val);
      });
      records.push(record);
    }

    return records;
  }

  /**
   * Generate Simulated XTF Binary Stream Preview Records
   */
  function generateMockXTFPackets(count = 20) {
    const packets = [];
    let curPing = 2048;
    let baseTime = Date.now() - 3600000;

    for (let i = 0; i < count; i++) {
      packets.push({
        pingNumber: curPing + i,
        timestamp: new Date(baseTime + i * 850).toISOString(),
        packetType: "XTF_HEADER_PING_CHAN",
        slantRangeM: 75.0,
        soundVelocity: 1500.0, // m/s subsea acoustic speed
        portSampleCount: 1024,
        stbdSampleCount: 1024,
        towDepthM: 38.2 + Math.sin(i * 0.2) * 0.4,
        altitudeM: 10.5 + Math.cos(i * 0.2) * 0.3,
        headingDeg: 42.5,
        pitchDeg: 0.8,
        rollDeg: -0.4,
        frequencyKhz: 455
      });
    }
    return packets;
  }

  return {
    computeTowfishCoordinates,
    pixelToGeographic,
    parseCSVLog,
    generateMockXTFPackets
  };
})();
