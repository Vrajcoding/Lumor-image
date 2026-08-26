/**
 * Ghost Net Detection System - Mission Datasets & Sonar Procedural Generator
 * Grounded in real Side-Scan Sonar (SSS) acoustic physics
 */

window.SONAR_DATASETS = [
  {
    id: "baltic_042",
    title: "Baltic Sea - Gotland Deep Survey",
    date: "2026-08-26T08:30:00Z",
    locationName: "Gotland Basin, Baltic Sea",
    centerCoords: { lat: 57.3245, lon: 19.8214 },
    waterDepth: 48.5,
    altitude: 10.2,
    swathWidth: 150, // 75m port + 75m stbd
    frequencyKhz: 455,
    towSpeedKnots: 3.2,
    vessel: "R/V Ocean Sentinel (Towfish TF-450)",
    status: "CRITICAL HAZARD",
    summary: "Large abandoned synthetic bottom trawl net snagged on rocky seafloor with extensive acoustic shadow.",
    detections: [
      {
        id: "det_gn_001",
        class: "ghost_net",
        className: "Ghost Fishing Net (Trawl)",
        confidence: 0.94,
        confidenceBreakdown: {
          softmax: 0.96,
          shadowRatio: 0.92,
          edgeSharpness: 0.93,
          aspectValidity: 0.95
        },
        bbox: { x: 180, y: 160, w: 110, h: 70 },
        shadowBbox: { x: 290, y: 165, w: 140, h: 65 },
        lat: 57.3251,
        lon: 19.8228,
        size_estimate_m: 14.8,
        height_estimate_m: 2.8,
        channel: "Starboard",
        range_m: 42.6,
        recovery_priority: "CRITICAL",
        status: "Pending Dispatch",
        notes: "Heavy nylon mesh entangled with subsea boulder, verified high acoustic backscatter followed by 18m acoustic shadow."
      },
      {
        id: "det_pipe_002",
        class: "pipe",
        className: "Sunken Steel Pipeline / Cable",
        confidence: 0.88,
        confidenceBreakdown: {
          softmax: 0.89,
          shadowRatio: 0.86,
          edgeSharpness: 0.91,
          aspectValidity: 0.87
        },
        bbox: { x: 420, y: 380, w: 180, h: 35 },
        shadowBbox: { x: 600, y: 385, w: 70, h: 30 },
        lat: 57.3238,
        lon: 19.8202,
        size_estimate_m: 22.4,
        height_estimate_m: 1.1,
        channel: "Starboard",
        range_m: 58.1,
        recovery_priority: "MEDIUM",
        status: "Logged",
        notes: "Linear cylindrical target extending across track with continuous specular return."
      },
      {
        id: "det_deb_003",
        class: "marine_debris",
        className: "Discarded Trawl Door & Cable Bundle",
        confidence: 0.81,
        confidenceBreakdown: {
          softmax: 0.83,
          shadowRatio: 0.79,
          edgeSharpness: 0.82,
          aspectValidity: 0.80
        },
        bbox: { x: 70, y: 440, w: 65, h: 55 },
        shadowBbox: { x: 135, y: 445, w: 80, h: 50 },
        lat: 57.3241,
        lon: 19.8189,
        size_estimate_m: 5.6,
        height_estimate_m: 1.9,
        channel: "Port",
        range_m: 31.4,
        recovery_priority: "HIGH",
        status: "Pending Dispatch",
        notes: "Dense metallic/synthetic mass causing localized acoustic distortion."
      }
    ],
    // Sonar canvas generation parameters
    textureParams: {
      seabedRoughness: 0.35,
      rippleFreq: 0.08,
      speckleIntensity: 0.28,
      contrast: 1.15,
      waterColumnWidth: 60, // nadir zone in center
      dropouts: [85, 230, 410]
    }
  },
  {
    id: "arabian_019",
    title: "Arabian Sea - Karwar Coastal Reef",
    date: "2026-08-25T14:15:00Z",
    locationName: "Karwar Shelf, West Coast of India",
    centerCoords: { lat: 14.8123, lon: 74.1258 },
    waterDepth: 32.0,
    altitude: 8.5,
    swathWidth: 120,
    frequencyKhz: 900,
    towSpeedKnots: 2.8,
    vessel: "M/V Sagar Kanya (Towfish TF-900 High-Res)",
    status: "ACTIVE DANGER",
    summary: "Monofilament gillnet draped across coral reef structure posing imminent wildlife entanglement hazard.",
    detections: [
      {
        id: "det_gn_101",
        class: "ghost_net",
        className: "Monofilament Gillnet Cluster",
        confidence: 0.96,
        confidenceBreakdown: {
          softmax: 0.98,
          shadowRatio: 0.95,
          edgeSharpness: 0.94,
          aspectValidity: 0.97
        },
        bbox: { x: 140, y: 220, w: 130, h: 85 },
        shadowBbox: { x: 270, y: 225, w: 160, h: 80 },
        lat: 14.8131,
        lon: 74.1269,
        size_estimate_m: 18.2,
        height_estimate_m: 3.4,
        channel: "Port",
        range_m: 28.5,
        recovery_priority: "CRITICAL",
        status: "Recovery Dispatched",
        notes: "Fine acoustic web signature with distinct float-line acoustic points and huge shadow."
      },
      {
        id: "det_deb_102",
        class: "marine_debris",
        className: "Submerged Fish Aggregation Device (FAD)",
        confidence: 0.79,
        confidenceBreakdown: {
          softmax: 0.81,
          shadowRatio: 0.77,
          edgeSharpness: 0.78,
          aspectValidity: 0.81
        },
        bbox: { x: 460, y: 120, w: 80, h: 60 },
        shadowBbox: { x: 540, y: 125, w: 90, h: 55 },
        lat: 14.8118,
        lon: 74.1245,
        size_estimate_m: 7.1,
        height_estimate_m: 2.1,
        channel: "Starboard",
        range_m: 44.0,
        recovery_priority: "HIGH",
        status: "Logged",
        notes: "Tied synthetic ropes and buoyancy buoys submerged 4m above bottom."
      }
    ],
    textureParams: {
      seabedRoughness: 0.5,
      rippleFreq: 0.12,
      speckleIntensity: 0.32,
      contrast: 1.25,
      waterColumnWidth: 50,
      dropouts: [150, 320]
    }
  },
  {
    id: "northsea_108",
    title: "North Sea - Dogger Bank Wreck Survey",
    date: "2026-08-24T11:00:00Z",
    locationName: "Dogger Bank, North Sea",
    centerCoords: { lat: 54.7210, lon: 2.8450 },
    waterDepth: 28.4,
    altitude: 9.0,
    swathWidth: 150,
    frequencyKhz: 455,
    towSpeedKnots: 3.5,
    vessel: "Survey Vessel Poseidon (Edge ONNX Live)",
    status: "INVESTIGATING",
    summary: "Historical wooden trawler wreckage shrouded in discarded purse seine netting.",
    detections: [
      {
        id: "det_wrk_201",
        class: "shipwreck",
        className: "Sunken Fishing Vessel Hull",
        confidence: 0.98,
        confidenceBreakdown: {
          softmax: 0.99,
          shadowRatio: 0.97,
          edgeSharpness: 0.98,
          aspectValidity: 0.98
        },
        bbox: { x: 380, y: 180, w: 210, h: 95 },
        shadowBbox: { x: 590, y: 185, w: 180, h: 90 },
        lat: 54.7219,
        lon: 2.8468,
        size_estimate_m: 31.5,
        height_estimate_m: 4.8,
        channel: "Starboard",
        range_m: 52.0,
        recovery_priority: "HIGH",
        status: "Pending Dispatch",
        notes: "Intact keel and rib structures with strong metallic echo response."
      },
      {
        id: "det_gn_202",
        class: "ghost_net",
        className: "Purse Seine Snagged on Superstructure",
        confidence: 0.91,
        confidenceBreakdown: {
          softmax: 0.93,
          shadowRatio: 0.90,
          edgeSharpness: 0.89,
          aspectValidity: 0.92
        },
        bbox: { x: 340, y: 280, w: 115, h: 75 },
        shadowBbox: { x: 455, y: 285, w: 120, h: 70 },
        lat: 54.7214,
        lon: 2.8455,
        size_estimate_m: 16.0,
        height_estimate_m: 2.5,
        channel: "Starboard",
        range_m: 41.2,
        recovery_priority: "CRITICAL",
        status: "Pending Dispatch",
        notes: "Trailing web netting billowed by underwater current along port beam of wreck."
      }
    ],
    textureParams: {
      seabedRoughness: 0.25,
      rippleFreq: 0.05,
      speckleIntensity: 0.22,
      contrast: 1.1,
      waterColumnWidth: 55,
      dropouts: [90, 275, 450]
    }
  },
  {
    id: "indianocean_073",
    title: "Lakshadweep Atoll Sanctuary",
    date: "2026-08-23T16:45:00Z",
    locationName: "Kavaratti Marine Protected Zone",
    centerCoords: { lat: 10.5667, lon: 72.6369 },
    waterDepth: 22.0,
    altitude: 6.8,
    swathWidth: 100,
    frequencyKhz: 900,
    towSpeedKnots: 2.4,
    vessel: "EcoSonar Drone Autonomous Hydrofoil",
    status: "RECOVERED",
    summary: "Dense pile of illegal gillnets cleared during Operation Ocean Shield.",
    detections: [
      {
        id: "det_gn_301",
        class: "ghost_net",
        className: "Discarded Longline & Net Mass",
        confidence: 0.92,
        confidenceBreakdown: {
          softmax: 0.94,
          shadowRatio: 0.91,
          edgeSharpness: 0.90,
          aspectValidity: 0.93
        },
        bbox: { x: 120, y: 260, w: 90, h: 70 },
        shadowBbox: { x: 210, y: 265, w: 110, h: 65 },
        lat: 10.5672,
        lon: 72.6375,
        size_estimate_m: 11.4,
        height_estimate_m: 2.0,
        channel: "Port",
        range_m: 24.1,
        recovery_priority: "CRITICAL",
        status: "Cleared",
        notes: "Target successfully tagged and lifted by recovery ROV on 2026-08-24."
      }
    ],
    textureParams: {
      seabedRoughness: 0.42,
      rippleFreq: 0.15,
      speckleIntensity: 0.29,
      contrast: 1.2,
      waterColumnWidth: 45,
      dropouts: [110]
    }
  },
  {
    id: "clean_baseline_000",
    title: "Baseline Sonar Swath - Sand Waves Calibration",
    date: "2026-08-22T09:00:00Z",
    locationName: "North Sea Sand Wave Test Field",
    centerCoords: { lat: 53.4500, lon: 4.2100 },
    waterDepth: 26.0,
    altitude: 8.0,
    swathWidth: 150,
    frequencyKhz: 455,
    towSpeedKnots: 3.6,
    vessel: "R/V GeoPioneer (Baseline Run)",
    status: "CLEAR / NO TARGETS",
    summary: "Natural undisturbed seafloor with periodic sand ripples and clear acoustic water column.",
    detections: [],
    textureParams: {
      seabedRoughness: 0.2,
      rippleFreq: 0.04,
      speckleIntensity: 0.2,
      contrast: 1.0,
      waterColumnWidth: 50,
      dropouts: []
    }
  }
];

/**
 * Procedurally render authentic Side-Scan Sonar Imagery
 * Dual-channel waterfall: Port (Left) | Nadir Water Column (Center) | Starboard (Right)
 */
window.generateSonarCanvas = function(mission, width = 800, height = 550) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const p = mission.textureParams || {
    seabedRoughness: 0.35,
    rippleFreq: 0.08,
    speckleIntensity: 0.28,
    contrast: 1.15,
    waterColumnWidth: 60,
    dropouts: []
  };

  const halfW = width / 2;
  const nadirHalf = (p.waterColumnWidth || 60) / 2;
  const portSeabedStart = halfW - nadirHalf;
  const stbdSeabedStart = halfW + nadirHalf;

  // 1. Fill base dark acoustic background
  ctx.fillStyle = "#03080e";
  ctx.fillRect(0, 0, width, height);

  // 2. Generate raw pixel buffer for acoustic backscatter
  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  // Simple pseudo-random hash generator for deterministic acoustic noise
  function noise(x, y, seed = 42) {
    const n = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453;
    return n - Math.floor(n);
  }

  for (let y = 0; y < height; y++) {
    // Check if this line is an acoustic dropout stripe (vessel pitch/roll anomaly)
    const isDropout = (p.dropouts || []).some(d => Math.abs(y - d) < 2);

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      if (isDropout) {
        // High acoustic blanking/dropout line
        data[idx] = 12;
        data[idx + 1] = 14;
        data[idx + 2] = 18;
        data[idx + 3] = 255;
        continue;
      }

      // Check if inside Nadir Water Column (the acoustic travel time before bottom return)
      if (x >= portSeabedStart && x <= stbdSeabedStart) {
        // Water column has low reverberation + minor acoustic noise/particulates
        const distFromCenter = Math.abs(x - halfW);
        const waterNoise = noise(x, y, 7) * 22;
        const val = Math.floor(waterNoise);
        data[idx] = val;
        data[idx + 1] = Math.floor(val * 1.1);
        data[idx + 2] = Math.floor(val * 1.3);
        data[idx + 3] = 255;
        continue;
      }

      // Calculate across-track distance from nadir
      let rangeDist = 0;
      let isPort = x < portSeabedStart;
      if (isPort) {
        rangeDist = (portSeabedStart - x) / portSeabedStart; // 0 (near bottom return) to 1 (far range)
      } else {
        rangeDist = (x - stbdSeabedStart) / (width - stbdSeabedStart);
      }

      // First Bottom Return (Specular Echo)
      let bottomReturnBoost = 0;
      const distToSeabedStart = isPort ? Math.abs(x - portSeabedStart) : Math.abs(x - stbdSeabedStart);
      if (distToSeabedStart < 12) {
        bottomReturnBoost = (1 - distToSeabedStart / 12) * 110;
      }

      // Seafloor sand ripple texture (slant acoustic waves)
      const ripple = Math.sin((y * 0.4 + (x - halfW) * 0.15) * p.rippleFreq) * 28 * p.seabedRoughness;
      const ripple2 = Math.cos((y * 0.1 - (x - halfW) * 0.05) * (p.rippleFreq * 1.8)) * 14;

      // Acoustic TVG (Time Variable Gain) and range attenuation decay
      const tvgDecay = 1.0 - (rangeDist * 0.35);

      // Rayleigh speckle noise
      const rNoise = (noise(x, y, 101) + noise(x * 0.5, y * 0.5, 202) * 0.5) / 1.5;
      const speckle = rNoise * 65 * p.speckleIntensity;

      // Ambient seabed backscatter level (approx 75-125 intensity)
      let intensity = (80 + ripple + ripple2 + speckle + bottomReturnBoost) * tvgDecay * p.contrast;
      intensity = Math.max(10, Math.min(245, intensity));

      data[idx] = Math.floor(intensity);
      data[idx + 1] = Math.floor(intensity * 0.95);
      data[idx + 2] = Math.floor(intensity * 0.85);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // 3. Render Synthetic Acoustic Debris Targets & Shadows into Canvas
  (mission.detections || []).forEach(det => {
    const b = det.bbox;
    const s = det.shadowBbox;

    // A. Render Acoustic Shadow (Dark absorption zone cast by object height)
    if (s) {
      const shadowGrad = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y);
      shadowGrad.addColorStop(0, "rgba(2, 4, 8, 0.98)");
      shadowGrad.addColorStop(0.7, "rgba(5, 8, 12, 0.95)");
      shadowGrad.addColorStop(1, "rgba(10, 15, 20, 0.4)");

      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      // Irregular shadow edge
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.w, s.y + s.h * 0.2);
      ctx.lineTo(s.x + s.w * 0.9, s.y + s.h);
      ctx.lineTo(s.x, s.y + s.h);
      ctx.closePath();
      ctx.fill();
    }

    // B. Render Specular Target Reflection (Bright acoustic direct return)
    const targetGrad = ctx.createRadialGradient(
      b.x + b.w * 0.4, b.y + b.h * 0.4, 4,
      b.x + b.w * 0.5, b.y + b.h * 0.5, Math.max(b.w, b.h)
    );

    if (det.class === "ghost_net") {
      // Netting pattern: high contrast tangled specular nodes with web-like filaments
      targetGrad.addColorStop(0, "rgba(255, 250, 230, 0.98)");
      targetGrad.addColorStop(0.3, "rgba(245, 220, 170, 0.92)");
      targetGrad.addColorStop(0.7, "rgba(200, 160, 90, 0.75)");
      targetGrad.addColorStop(1, "rgba(140, 100, 50, 0.1)");

      ctx.fillStyle = targetGrad;
      ctx.fillRect(b.x, b.y, b.w, b.h);

      // Add intricate net filament lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(b.x + (i * b.w) / 7, b.y);
        ctx.quadraticCurveTo(b.x + b.w * 0.5, b.y + b.h * 0.5, b.x + ((7 - i) * b.w) / 7, b.y + b.h);
        ctx.stroke();
      }
    } else if (det.class === "pipe") {
      // Cylindrical continuous line
      targetGrad.addColorStop(0, "rgba(255, 255, 255, 0.99)");
      targetGrad.addColorStop(0.5, "rgba(230, 230, 240, 0.85)");
      targetGrad.addColorStop(1, "rgba(120, 130, 150, 0.2)");
      ctx.fillStyle = targetGrad;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    } else {
      // Generic metallic / wreckage target
      targetGrad.addColorStop(0, "rgba(255, 245, 200, 0.98)");
      targetGrad.addColorStop(0.5, "rgba(210, 180, 120, 0.85)");
      targetGrad.addColorStop(1, "rgba(130, 100, 50, 0.15)");
      ctx.fillStyle = targetGrad;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
  });

  return canvas;
};
