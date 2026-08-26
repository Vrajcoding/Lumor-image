/**
 * Ghost Net Detection System - Dual-Channel Waterfall Sonar Canvas
 * Handles rendering, real-time ping animation, split-screen compare,
 * measurement reticle, across-track A-Scan backscatter profiling, and target picking.
 */

window.WaterfallCanvas = (function () {
  let canvas, ctx;
  let currentMission = null;
  let baseCanvas = null;
  let filteredCanvas = null;
  let cfarCanvas = null;
  let unetCanvas = null;

  let currentViewMode = "composite"; // 'raw', 'lee', 'cfar', 'unet', 'composite', 'split'
  let currentPalette = "amber";
  let splitPosition = 0.5; // for split-screen mode
  let isSplitDragging = false;

  let zoom = 1.0;
  let panX = 0;
  let panY = 0;
  let isPanning = false;
  let startPan = { x: 0, y: 0 };

  let isWaterfallStreaming = false;
  let waterfallOffset = 0;
  let streamTimer = null;

  let selectedDetectionId = null;
  let hoverCoord = null;
  let onSelectCallback = null;

  function init(canvasElement, onSelect) {
    canvas = canvasElement;
    ctx = canvas.getContext("2d");
    onSelectCallback = onSelect;

    setupEvents();
  }

  function loadMission(mission) {
    currentMission = mission;
    selectedDetectionId = null;
    waterfallOffset = 0;

    // Generate base sonar canvas
    baseCanvas = SonarEngine.applyColorMap(
      window.generateSonarCanvas(mission, 800, 550),
      currentPalette
    );

    // Precompute filter caches
    filteredCanvas = SonarEngine.applyLeeFilter(baseCanvas, 5, 0.15);
    cfarCanvas = SonarEngine.applyCFARFilter(baseCanvas, 2, 6, 1.35);
    unetCanvas = SonarEngine.generateUNetMaskCanvas(mission, 800, 550);

    render();
  }

  function setViewMode(mode) {
    currentViewMode = mode;
    render();
  }

  function setPalette(palette) {
    currentPalette = palette;
    if (currentMission) {
      baseCanvas = SonarEngine.applyColorMap(
        window.generateSonarCanvas(currentMission, 800, 550),
        currentPalette
      );
      filteredCanvas = SonarEngine.applyLeeFilter(baseCanvas, 5, 0.15);
      cfarCanvas = SonarEngine.applyCFARFilter(baseCanvas, 2, 6, 1.35);
      render();
    }
  }

  function setSelectedDetection(detId) {
    selectedDetectionId = detId;
    render();
  }

  function toggleLiveStream(enable) {
    isWaterfallStreaming = enable;
    if (streamTimer) clearInterval(streamTimer);

    if (enable) {
      streamTimer = setInterval(() => {
        waterfallOffset = (waterfallOffset + 1.5) % 550;
        render();
      }, 50);
    }
  }

  function resetView() {
    zoom = 1.0;
    panX = 0;
    panY = 0;
    render();
  }

  function setupEvents() {
    // Mouse move for reticle, split handle, and hover
    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const rawX = e.clientX - rect.left;
      const rawY = e.clientY - rect.top;

      // Transform to canvas coordinate space
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      const normX = rawX / rect.width;

      if (currentViewMode === "split" && isSplitDragging) {
        splitPosition = Math.max(0.05, Math.min(0.95, normX));
        render();
        return;
      }

      const canvasX = (rawX * scaleX - panX) / zoom;
      const canvasY = (rawY * scaleY - panY) / zoom;

      hoverCoord = { x: canvasX, y: canvasY, rawX, rawY };

      // Update Cursor style
      if (currentViewMode === "split" && Math.abs(normX - splitPosition) < 0.03) {
        canvas.style.cursor = "ew-resize";
      } else if (isPanning) {
        canvas.style.cursor = "grabbing";
      } else {
        canvas.style.cursor = "crosshair";
      }

      render();
      updateAcousticProfileGraph(canvasX, canvasY);
    });

    canvas.addEventListener("mousedown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width;

      if (currentViewMode === "split" && Math.abs(normX - splitPosition) < 0.04) {
        isSplitDragging = true;
        return;
      }

      if (e.button === 0) { // Left click
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clickX = ((e.clientX - rect.left) * scaleX - panX) / zoom;
        const clickY = ((e.clientY - rect.top) * scaleY - panY) / zoom;

        // Check if clicked inside a detection box
        if (currentMission && currentMission.detections) {
          const clickedDet = currentMission.detections.find((d) => {
            const b = d.bbox;
            const s = d.shadowBbox || { x: -99, y: -99, w: 0, h: 0 };
            return (
              (clickX >= b.x && clickX <= b.x + b.w && clickY >= b.y && clickY <= b.y + b.h) ||
              (clickX >= s.x && clickX <= s.x + s.w && clickY >= s.y && clickY <= s.y + s.h)
            );
          });

          if (clickedDet) {
            selectedDetectionId = clickedDet.id;
            if (onSelectCallback) onSelectCallback(clickedDet);
            render();
            return;
          }
        }
      }

      // Middle click or right drag for pan
      if (e.button === 1 || e.shiftKey || e.button === 0) {
        isPanning = true;
        startPan = { x: e.clientX - panX, y: e.clientY - panY };
      }
    });

    window.addEventListener("mouseup", () => {
      isSplitDragging = false;
      isPanning = false;
    });

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.15 : 0.88;
      const newZoom = Math.max(0.7, Math.min(4.0, zoom * zoomFactor));

      const rect = canvas.getBoundingClientRect();
      const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
      const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);

      panX = mouseX - (mouseX - panX) * (newZoom / zoom);
      panY = mouseY - (mouseY - panY) * (newZoom / zoom);
      zoom = newZoom;

      render();
    });

    canvas.addEventListener("mouseleave", () => {
      hoverCoord = null;
      render();
    });
  }

  function render() {
    if (!ctx || !baseCanvas) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Apply Pan and Zoom
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);

    // Draw Active Layer
    let activeLayer = baseCanvas;
    if (currentViewMode === "lee") activeLayer = filteredCanvas;
    if (currentViewMode === "cfar") activeLayer = cfarCanvas;
    if (currentViewMode === "unet") activeLayer = unetCanvas;

    if (currentViewMode === "split") {
      // Split Screen: Left = Raw, Right = Composite Overlay
      const splitX = w * splitPosition;

      // Draw Raw Layer on Left Clip
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, h);
      ctx.clip();
      drawWaterfallStream(ctx, baseCanvas, w, h);
      ctx.restore();

      // Draw Composite Layer on Right Clip
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, w - splitX, h);
      ctx.clip();
      drawWaterfallStream(ctx, filteredCanvas, w, h);
      drawDetections(ctx);
      ctx.restore();

      // Draw Split Divider Line
      ctx.strokeStyle = "#00f2fe";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, h);
      ctx.stroke();

      // Draw Handle Knob
      ctx.fillStyle = "#00f2fe";
      ctx.beginPath();
      ctx.arc(splitX, h / 2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#03080e";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("↔", splitX, h / 2);
    } else {
      drawWaterfallStream(ctx, activeLayer, w, h);

      if (currentViewMode === "composite") {
        drawDetections(ctx);
      }
    }

    // Draw Dual Channel Header Marks & Nadir Zone Marker
    drawAcousticAxes(ctx, w, h);

    ctx.restore();

    // Draw Crosshair & Telemetry HUD Overlay (Screen Space)
    if (hoverCoord) {
      drawReticleOverlay(ctx, w, h);
    }
  }

  function drawWaterfallStream(context, imgCanvas, w, h) {
    if (!isWaterfallStreaming || waterfallOffset === 0) {
      context.drawImage(imgCanvas, 0, 0, w, h);
    } else {
      // Simulate live ping scrolling waterfall
      const off = waterfallOffset;
      context.drawImage(imgCanvas, 0, 0, w, h - off, 0, off, w, h - off);
      context.drawImage(imgCanvas, 0, h - off, w, off, 0, 0, w, off);
    }
  }

  function drawAcousticAxes(context, w, h) {
    context.strokeStyle = "rgba(0, 242, 254, 0.4)";
    context.lineWidth = 1;
    context.setLineDash([4, 4]);

    const halfW = w / 2;
    const nadirW = (currentMission && currentMission.textureParams) ? currentMission.textureParams.waterColumnWidth : 50;

    // Nadir Center Line
    context.beginPath();
    context.moveTo(halfW, 0);
    context.lineTo(halfW, h);
    context.stroke();

    // Port & Starboard First Return Boundaries
    context.strokeStyle = "rgba(0, 242, 254, 0.25)";
    context.beginPath();
    context.moveTo(halfW - nadirW / 2, 0);
    context.lineTo(halfW - nadirW / 2, h);
    context.moveTo(halfW + nadirW / 2, 0);
    context.lineTo(halfW + nadirW / 2, h);
    context.stroke();
    context.setLineDash([]);

    // Channel Labels
    context.fillStyle = "rgba(0, 242, 254, 0.85)";
    context.font = "bold 11px 'JetBrains Mono', monospace";
    context.textAlign = "left";
    context.fillText("◀ PORT CHANNEL (75m)", 15, 20);
    context.textAlign = "right";
    context.fillText("STARBOARD CHANNEL (75m) ▶", w - 15, 20);
    context.textAlign = "center";
    context.fillStyle = "rgba(255, 184, 0, 0.85)";
    context.fillText("NADIR / WATER COLUMN", halfW, 20);
  }

  function drawDetections(context) {
    if (!currentMission || !currentMission.detections) return;

    currentMission.detections.forEach((det) => {
      const b = det.bbox;
      const s = det.shadowBbox;
      const isSelected = det.id === selectedDetectionId;

      // Color mapping by threat
      let mainColor = "#ef4444"; // Red for Ghost Net
      let badgeBg = "rgba(239, 68, 68, 0.85)";
      if (det.class === "pipe") {
        mainColor = "#eab308";
        badgeBg = "rgba(234, 179, 8, 0.85)";
      } else if (det.class === "shipwreck") {
        mainColor = "#a855f7";
        badgeBg = "rgba(168, 85, 247, 0.85)";
      } else if (det.class === "marine_debris") {
        mainColor = "#10b981";
        badgeBg = "rgba(16, 185, 129, 0.85)";
      }

      // 1. Draw Acoustic Shadow Box
      if (s) {
        context.strokeStyle = "rgba(59, 130, 246, 0.75)";
        context.lineWidth = isSelected ? 2 : 1;
        context.setLineDash([3, 3]);
        context.strokeRect(s.x, s.y, s.w, s.h);
        context.setLineDash([]);

        // Link line from target specular return to shadow
        context.strokeStyle = "rgba(59, 130, 246, 0.4)";
        context.beginPath();
        context.moveTo(b.x + b.w, b.y + b.h / 2);
        context.lineTo(s.x, s.y + s.h / 2);
        context.stroke();
      }

      // 2. Draw Target Bounding Box
      context.strokeStyle = mainColor;
      context.lineWidth = isSelected ? 3 : 2;
      context.strokeRect(b.x, b.y, b.w, b.h);

      // Target Corner Highlights
      const cornerLen = 8;
      context.lineWidth = 3.5;
      // Top-Left
      context.beginPath();
      context.moveTo(b.x, b.y + cornerLen);
      context.lineTo(b.x, b.y);
      context.lineTo(b.x + cornerLen, b.y);
      context.stroke();
      // Top-Right
      context.beginPath();
      context.moveTo(b.x + b.w - cornerLen, b.y);
      context.lineTo(b.x + b.w, b.y);
      context.lineTo(b.x + b.w, b.y + cornerLen);
      context.stroke();
      // Bottom-Left
      context.beginPath();
      context.moveTo(b.x, b.y + b.h - cornerLen);
      context.lineTo(b.x, b.y + b.h);
      context.lineTo(b.x + cornerLen, b.y + b.h);
      context.stroke();
      // Bottom-Right
      context.beginPath();
      context.moveTo(b.x + b.w - cornerLen, b.y + b.h);
      context.lineTo(b.x + b.w, b.y + b.h);
      context.lineTo(b.x + b.w, b.y + b.h - cornerLen);
      context.stroke();

      // 3. Draw Detection Badge Label
      context.fillStyle = badgeBg;
      const labelText = `${det.className} (${Math.round(det.confidence * 100)}%)`;
      context.font = "bold 11px 'Inter', sans-serif";
      const txtWidth = context.measureText(labelText).width;

      const badgeY = Math.max(15, b.y - 18);
      context.fillRect(b.x, badgeY, txtWidth + 12, 16);

      context.fillStyle = "#ffffff";
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.fillText(labelText, b.x + 6, badgeY + 8);

      // Size pill
      context.fillStyle = "rgba(10, 15, 25, 0.85)";
      context.strokeStyle = mainColor;
      context.lineWidth = 1;
      const sizeText = `L: ${det.size_estimate_m}m | H: ${det.height_estimate_m}m`;
      const sizeW = context.measureText(sizeText).width;
      context.fillRect(b.x, b.y + b.h + 3, sizeW + 10, 15);
      context.strokeRect(b.x, b.y + b.h + 3, sizeW + 10, 15);
      context.fillStyle = "#00f2fe";
      context.fillText(sizeText, b.x + 5, b.y + b.h + 10);
    });
  }

  function drawReticleOverlay(context, w, h) {
    if (!hoverCoord) return;

    const { rawX, rawY, x, y } = hoverCoord;

    // Center pixel coords to Slant Range calculation
    const halfW = 800 / 2;
    const acrossM = Math.round((Math.abs(x - halfW) / halfW) * 75 * 10) / 10;
    const channel = x < halfW ? "PORT" : "STARBOARD";
    const pingNumber = 1042 + Math.floor(y * 1.5);

    // Crosshair lines
    context.strokeStyle = "rgba(0, 242, 254, 0.35)";
    context.lineWidth = 1;
    context.setLineDash([2, 2]);

    context.beginPath();
    context.moveTo(0, rawY);
    context.lineTo(w, rawY);
    context.moveTo(rawX, 0);
    context.lineTo(rawX, h);
    context.stroke();
    context.setLineDash([]);

    // Telemetry Box at Cursor
    const boxW = 165;
    const boxH = 52;
    let boxX = rawX + 12;
    let boxY = rawY + 12;
    if (boxX + boxW > w) boxX = rawX - boxW - 12;
    if (boxY + boxH > h) boxY = rawY - boxH - 12;

    context.fillStyle = "rgba(3, 8, 14, 0.92)";
    context.strokeStyle = "#00f2fe";
    context.lineWidth = 1;
    context.fillRect(boxX, boxY, boxW, boxH);
    context.strokeRect(boxX, boxY, boxW, boxH);

    context.fillStyle = "#ffffff";
    context.font = "10px 'JetBrains Mono', monospace";
    context.textAlign = "left";
    context.fillText(`PING: #${pingNumber}`, boxX + 8, boxY + 14);
    context.fillStyle = "#00f2fe";
    context.fillText(`RANGE: ${acrossM}m (${channel})`, boxX + 8, boxY + 28);
    context.fillStyle = "#a0aec0";
    context.fillText(`PIXEL: [${Math.round(x)}, ${Math.round(y)}]`, boxX + 8, boxY + 42);
  }

  function updateAcousticProfileGraph(x, y) {
    const profileCanvas = document.getElementById("ascan-canvas");
    if (!profileCanvas || !baseCanvas) return;

    const pCtx = profileCanvas.getContext("2d");
    const pW = profileCanvas.width;
    const pH = profileCanvas.height;

    pCtx.fillStyle = "#040b14";
    pCtx.fillRect(0, 0, pW, pH);

    // Draw baseline grid
    pCtx.strokeStyle = "rgba(0, 242, 254, 0.15)";
    pCtx.lineWidth = 1;
    pCtx.beginPath();
    pCtx.moveTo(0, pH / 2);
    pCtx.lineTo(pW, pH / 2);
    pCtx.stroke();

    // Extract horizontal scanline at y
    const clampedY = Math.max(0, Math.min(549, Math.floor(y)));
    const imgData = baseCanvas.getContext("2d").getImageData(0, clampedY, 800, 1).data;

    pCtx.strokeStyle = "#00f2fe";
    pCtx.lineWidth = 1.5;
    pCtx.beginPath();

    for (let i = 0; i < 800; i++) {
      const px = (i / 800) * pW;
      const lum = (imgData[i * 4] + imgData[i * 4 + 1] + imgData[i * 4 + 2]) / 3;
      const py = pH - (lum / 255) * (pH - 10) - 5;
      if (i === 0) pCtx.moveTo(px, py);
      else pCtx.lineTo(px, py);
    }
    pCtx.stroke();

    // Draw current cursor position on A-Scan
    const curX = (x / 800) * pW;
    pCtx.strokeStyle = "#ff4b72";
    pCtx.lineWidth = 1.5;
    pCtx.beginPath();
    pCtx.moveTo(curX, 0);
    pCtx.lineTo(curX, pH);
    pCtx.stroke();
  }

  return {
    init,
    loadMission,
    setViewMode,
    setPalette,
    setSelectedDetection,
    toggleLiveStream,
    resetView,
    render
  };
})();
