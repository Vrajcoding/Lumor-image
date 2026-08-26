/**
 * Ghost Net Detection System - Acoustic Processing & ML Inference Engine
 * Implements Lee Despeckling, 2D-CFAR Anomaly Filtering, Acoustic Shadow Triangle Analysis,
 * U-Net Segmentation simulation, and Composite Confidence Scoring.
 */

window.SonarEngine = (function () {
  // Color Maps for Side-Scan Sonar Rendering
  const PALETTES = {
    amber: (v) => {
      // Classic Sonar Copper/Amber
      const r = Math.min(255, Math.floor(v * 1.15));
      const g = Math.min(255, Math.floor(v * 0.75));
      const b = Math.min(255, Math.floor(v * 0.25));
      return [r, g, b];
    },
    phosphor: (v) => {
      // Cathode Ray Submarine Phosphor Green
      const r = Math.min(255, Math.floor(v * 0.15));
      const g = Math.min(255, Math.floor(v * 1.1));
      const b = Math.min(255, Math.floor(v * 0.45));
      return [r, g, b];
    },
    cyan: (v) => {
      // Deep Oceanic Electric Cyan
      const r = Math.min(255, Math.floor(v * 0.1));
      const g = Math.min(255, Math.floor(v * 0.85));
      const b = Math.min(255, Math.floor(v * 1.15));
      return [r, g, b];
    },
    grayscale: (v) => {
      // Standard Radiometric Grayscale
      return [v, v, v];
    },
    thermal: (v) => {
      // False color thermal gradient (Black -> Blue -> Red -> Yellow -> White)
      const norm = v / 255;
      let r = 0, g = 0, b = 0;
      if (norm < 0.25) {
        b = Math.floor((norm / 0.25) * 255);
      } else if (norm < 0.5) {
        b = 255;
        g = Math.floor(((norm - 0.25) / 0.25) * 255);
      } else if (norm < 0.75) {
        g = 255;
        r = Math.floor(((norm - 0.5) / 0.25) * 255);
        b = Math.floor((1 - (norm - 0.5) / 0.25) * 255);
      } else {
        r = 255;
        g = Math.floor(255 - ((norm - 0.75) / 0.25) * 100);
        b = Math.floor(((norm - 0.75) / 0.25) * 255);
      }
      return [r, g, b];
    }
  };

  /**
   * Apply Color Palette Mapping to a Grayscale/Raw Canvas
   */
  function applyColorMap(sourceCanvas, paletteName = "amber") {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = w;
    outCanvas.height = h;
    const ctx = outCanvas.getContext("2d");

    const srcCtx = sourceCanvas.getContext("2d");
    const imgData = srcCtx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const mapFn = PALETTES[paletteName] || PALETTES.amber;

    for (let i = 0; i < data.length; i += 4) {
      const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      const [r, g, b] = mapFn(lum);
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }

    ctx.putImageData(imgData, 0, 0);
    return outCanvas;
  }

  /**
   * Lee Despeckle Filter for Sonar Multiplicative Noise Reduction
   * W = 1 - (sigma_noise^2 / sigma_local^2)
   * Output = Mean + W * (Pixel - Mean)
   */
  function applyLeeFilter(sourceCanvas, windowSize = 5, noiseVariance = 0.12) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = w;
    outCanvas.height = h;
    const ctx = outCanvas.getContext("2d");

    const srcData = sourceCanvas.getContext("2d").getImageData(0, 0, w, h);
    const src = srcData.data;
    const outData = ctx.createImageData(w, h);
    const dst = outData.data;

    const r = Math.floor(windowSize / 2);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const centerIdx = (y * w + x) * 4;

        // Skip boundary
        if (x < r || x >= w - r || y < r || y >= h - r) {
          dst[centerIdx] = src[centerIdx];
          dst[centerIdx + 1] = src[centerIdx + 1];
          dst[centerIdx + 2] = src[centerIdx + 2];
          dst[centerIdx + 3] = 255;
          continue;
        }

        // Calculate local mean and variance for luminance
        let sum = 0;
        let sumSq = 0;
        let count = 0;

        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const idx = ((y + dy) * w + (x + dx)) * 4;
            const val = src[idx];
            sum += val;
            sumSq += val * val;
            count++;
          }
        }

        const mean = sum / count;
        const variance = Math.max(0, sumSq / count - mean * mean);

        // Lee weighting factor
        let weight = 0;
        if (variance > 0) {
          weight = Math.max(0, Math.min(1, 1 - (noiseVariance * mean * mean) / variance));
        }

        const currentVal = src[centerIdx];
        const filteredVal = Math.max(0, Math.min(255, Math.round(mean + weight * (currentVal - mean))));

        dst[centerIdx] = filteredVal;
        dst[centerIdx + 1] = Math.round(filteredVal * 0.95);
        dst[centerIdx + 2] = Math.round(filteredVal * 0.85);
        dst[centerIdx + 3] = 255;
      }
    }

    ctx.putImageData(outData, 0, 0);
    return outCanvas;
  }

  /**
   * 2D Constant False Alarm Rate (CFAR) Filter
   * Identifies high backscatter acoustic anomalies against background reverberation
   */
  function applyCFARFilter(sourceCanvas, guardRadius = 2, trainRadius = 6, pfaFactor = 1.35) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = w;
    outCanvas.height = h;
    const ctx = outCanvas.getContext("2d");

    const srcData = sourceCanvas.getContext("2d").getImageData(0, 0, w, h);
    const src = srcData.data;
    const outData = ctx.createImageData(w, h);
    const dst = outData.data;

    const rTrain = trainRadius;
    const rGuard = guardRadius;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const centerIdx = (y * w + x) * 4;
        const cutVal = src[centerIdx]; // Cell Under Test

        if (x < rTrain || x >= w - rTrain || y < rTrain || y >= h - rTrain) {
          dst[centerIdx] = 0;
          dst[centerIdx + 1] = 0;
          dst[centerIdx + 2] = 0;
          dst[centerIdx + 3] = 255;
          continue;
        }

        let noiseSum = 0;
        let noiseCount = 0;

        for (let dy = -rTrain; dy <= rTrain; dy++) {
          for (let dx = -rTrain; dx <= rTrain; dx++) {
            // Exclude guard cells and CUT
            if (Math.abs(dx) <= rGuard && Math.abs(dy) <= rGuard) continue;

            const idx = ((y + dy) * w + (x + dx)) * 4;
            noiseSum += src[idx];
            noiseCount++;
          }
        }

        const avgNoise = noiseSum / noiseCount;
        const adaptiveThreshold = avgNoise * pfaFactor;

        if (cutVal > adaptiveThreshold && cutVal > 140) {
          // CFAR detection trigger (Bright Cyan Highlight)
          dst[centerIdx] = 0;
          dst[centerIdx + 1] = 245;
          dst[centerIdx + 2] = 255;
          dst[centerIdx + 3] = 255;
        } else {
          // Darkened background
          dst[centerIdx] = Math.floor(cutVal * 0.15);
          dst[centerIdx + 1] = Math.floor(cutVal * 0.2);
          dst[centerIdx + 2] = Math.floor(cutVal * 0.25);
          dst[centerIdx + 3] = 255;
        }
      }
    }

    ctx.putImageData(outData, 0, 0);
    return outCanvas;
  }

  /**
   * Generate U-Net Pixel-Level Segmentation Mask Canvas
   */
  function generateUNetMaskCanvas(mission, width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // Dark background
    ctx.fillStyle = "rgba(0, 0, 0, 1)";
    ctx.fillRect(0, 0, width, height);

    (mission.detections || []).forEach((det) => {
      const b = det.bbox;
      const s = det.shadowBbox;

      // Draw Shadow Class Mask (Blue / Indigo)
      if (s) {
        ctx.fillStyle = "rgba(59, 130, 246, 0.85)";
        ctx.beginPath();
        ctx.roundRect(s.x, s.y, s.w, s.h, 6);
        ctx.fill();
      }

      // Draw Target Class Mask (Color coded by class)
      let color = "rgba(239, 68, 68, 0.9)"; // Ghost net = red/coral
      if (det.class === "pipe") color = "rgba(234, 179, 8, 0.9)"; // Pipe = amber
      if (det.class === "shipwreck") color = "rgba(168, 85, 247, 0.9)"; // Wreck = purple
      if (det.class === "marine_debris") color = "rgba(16, 185, 129, 0.9)"; // Debris = emerald

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 4);
      ctx.fill();

      // Add segmentation probability contour boundary
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    return canvas;
  }

  /**
   * Calculate Composite Confidence Score
   * Composite = w1*Softmax + w2*ShadowRatio + w3*EdgeSharpness + w4*AspectValidity
   */
  function calculateCompositeConfidence(breakdown, weights = { w1: 0.40, w2: 0.25, w3: 0.20, w4: 0.15 }) {
    const b = breakdown || { softmax: 0.85, shadowRatio: 0.80, edgeSharpness: 0.80, aspectValidity: 0.85 };
    const composite = (
      b.softmax * weights.w1 +
      b.shadowRatio * weights.w2 +
      b.edgeSharpness * weights.w3 +
      b.aspectValidity * weights.w4
    );
    return Math.min(0.99, Math.max(0.10, Math.round(composite * 100) / 100));
  }

  /**
   * Physical Sonar Triangle Calculations:
   * 1. Slant Range to Ground Range: R_ground = sqrt(R_slant^2 - H_alt^2)
   * 2. Target Height from Shadow Length: H_target = (H_alt * L_shadow) / (R_slant + L_shadow)
   */
  function calculateTargetAcousticGeometry(slantRangeM, altitudeM, shadowLengthM) {
    const groundRangeM = Math.sqrt(Math.max(0, slantRangeM * slantRangeM - altitudeM * altitudeM));
    const targetHeightM = (altitudeM * shadowLengthM) / (slantRangeM + shadowLengthM);
    return {
      groundRangeM: Math.round(groundRangeM * 10) / 10,
      targetHeightM: Math.round(targetHeightM * 10) / 10
    };
  }

  return {
    applyColorMap,
    applyLeeFilter,
    applyCFARFilter,
    generateUNetMaskCanvas,
    calculateCompositeConfidence,
    calculateTargetAcousticGeometry,
    PALETTES
  };
})();
