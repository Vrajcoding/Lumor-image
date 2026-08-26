/**
 * Ghost Net Detection System - Report & Export Engine
 * Generates JSON Schema-compliant data exports, CSV survey reports,
 * annotated PNG canvas snapshots, and printable Maritime Recovery Mission Briefs.
 */

window.ReportExport = (function () {
  /**
   * Export JSON Schema strictly compliant with Section 2 of the Project Roadmap
   */
  function generateContractJSON(mission) {
    const exportData = {
      image_id: mission.id,
      timestamp: mission.date || new Date().toISOString(),
      survey_metadata: {
        location: mission.locationName,
        vessel: mission.vessel,
        frequency_khz: mission.frequencyKhz,
        water_depth_m: mission.waterDepth,
        towfish_altitude_m: mission.altitude,
        swath_width_m: mission.swathWidth
      },
      detections: (mission.detections || []).map((d) => ({
        id: d.id,
        class: d.class,
        className: d.className,
        confidence: d.confidence,
        confidence_breakdown: d.confidenceBreakdown,
        bbox: {
          x: d.bbox.x,
          y: d.bbox.y,
          w: d.bbox.w,
          h: d.bbox.h
        },
        shadow_bbox: d.shadowBbox || null,
        mask_url: `masks/${mission.id}_${d.id}_mask.png`,
        lat: d.lat,
        lon: d.lon,
        size_estimate_m: d.size_estimate_m,
        height_estimate_m: d.height_estimate_m,
        channel: d.channel,
        recovery_priority: d.recovery_priority,
        status: d.status,
        notes: d.notes
      }))
    };

    return exportData;
  }

  /**
   * Download JSON file
   */
  function downloadJSON(mission) {
    const data = generateContractJSON(mission);
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8;" });
    saveBlobAs(blob, `ghost_net_report_${mission.id}.json`);
  }

  /**
   * Export CSV format for GIS / Marine Cartography / Maritime Recovery teams
   */
  function downloadCSV(mission) {
    const headers = [
      "Detection_ID",
      "Class",
      "Classification_Name",
      "Confidence_Score",
      "Latitude",
      "Longitude",
      "Size_Estimate_M",
      "Relief_Height_M",
      "Across_Track_Range_M",
      "Channel",
      "Recovery_Priority",
      "Status",
      "Survey_Mission",
      "Timestamp",
      "Notes"
    ];

    const rows = (mission.detections || []).map((d) => [
      `"${d.id}"`,
      `"${d.class}"`,
      `"${d.className}"`,
      d.confidence,
      d.lat.toFixed(6),
      d.lon.toFixed(6),
      d.size_estimate_m,
      d.height_estimate_m,
      d.range_m,
      `"${d.channel}"`,
      `"${d.recovery_priority}"`,
      `"${d.status}"`,
      `"${mission.id}"`,
      `"${mission.date}"`,
      `"${(d.notes || "").replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveBlobAs(blob, `ghost_net_survey_${mission.id}.csv`);
  }

  /**
   * Export High-Resolution Annotated Sonar Image Snapshot (PNG)
   */
  function downloadAnnotatedImage(canvas, mission) {
    if (!canvas) return;

    // Create a snapshot canvas with title and scale header
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height + 60;
    const ctx = exportCanvas.getContext("2d");

    // Header bar
    ctx.fillStyle = "#03080e";
    ctx.fillRect(0, 0, exportCanvas.width, 60);

    ctx.fillStyle = "#00f2fe";
    ctx.font = "bold 14px 'Inter', sans-serif";
    ctx.fillText(`GHOST NET DETECTION PIPELINE | ${mission.title.toUpperCase()}`, 16, 26);

    ctx.fillStyle = "#a0aec0";
    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.fillText(`VESSEL: ${mission.vessel} | FREQ: ${mission.frequencyKhz} kHz | DEPTH: ${mission.waterDepth}m | TARGETS: ${mission.detections.length}`, 16, 46);

    // Draw main sonar canvas
    ctx.drawImage(canvas, 0, 60);

    exportCanvas.toBlob((blob) => {
      saveBlobAs(blob, `sonar_annotated_${mission.id}.png`);
    }, "image/png");
  }

  /**
   * Open Print-ready / PDF Maritime Mission Briefing Window
   */
  function printMissionBrief(mission) {
    const briefWindow = window.open("", "_blank");
    if (!briefWindow) {
      alert("Please allow popups to generate the Maritime Mission Briefing.");
      return;
    }

    const detectionsHtml = (mission.detections || [])
      .map(
        (d, idx) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px; font-weight: bold;">#${idx + 1} (${d.id})</td>
        <td style="padding: 10px; color: ${d.class === "ghost_net" ? "#dc2626" : "#2563eb"}; font-weight: bold;">
          ${d.className}
        </td>
        <td style="padding: 10px;">${Math.round(d.confidence * 100)}%</td>
        <td style="padding: 10px; font-family: monospace;">${d.lat.toFixed(5)}°N, ${d.lon.toFixed(5)}°E</td>
        <td style="padding: 10px;">${d.size_estimate_m}m × ${d.height_estimate_m}m</td>
        <td style="padding: 10px;">
          <span style="display:inline-block; padding: 2px 8px; border-radius: 4px; font-weight: bold; background: ${
            d.recovery_priority === "CRITICAL" ? "#fee2e2; color: #b91c1c;" : "#fef3c7; color: #b45309;"
          }">
            ${d.recovery_priority}
          </span>
        </td>
        <td style="padding: 10px; font-size: 12px; color: #475569;">${d.notes}</td>
      </tr>
    `
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Maritime Recovery Brief - ${mission.id}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #0f172a; padding: 30px; line-height: 1.5; }
          .header { border-bottom: 3px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
          .header h1 { margin: 0 0 6px 0; color: #0369a1; font-size: 22px; }
          .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; background: #f8fafc; padding: 16px; border-radius: 8px; margin-bottom: 24px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
          th { background: #0f172a; color: #ffffff; text-align: left; padding: 10px; }
          .signoff { margin-top: 50px; display: flex; justify-content: space-between; font-size: 13px; }
          .signoff-box { border-top: 1px solid #94a3b8; width: 220px; padding-top: 8px; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🌊 MARITIME DEBRIS RECOVERY MISSION BRIEF</h1>
          <div style="font-size: 13px; color: #64748b;">Side-Scan Sonar Ghost Gear & Obstruction Detection Tasking Sheet</div>
        </div>

        <div class="meta-grid">
          <div><strong>Mission ID:</strong> ${mission.id}</div>
          <div><strong>Survey Area:</strong> ${mission.locationName}</div>
          <div><strong>Vessel / Towfish:</strong> ${mission.vessel}</div>
          <div><strong>Frequency:</strong> ${mission.frequencyKhz} kHz</div>
          <div><strong>Swath Width:</strong> ${mission.swathWidth} m</div>
          <div><strong>Water Depth:</strong> ${mission.waterDepth} m</div>
          <div><strong>Altitude:</strong> ${mission.altitude} m</div>
          <div><strong>Report Date:</strong> ${new Date().toLocaleDateString()}</div>
        </div>

        <h3>Identified Subsea Debris Targets (${mission.detections.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Target ID</th>
              <th>Class</th>
              <th>Confidence</th>
              <th>Geographic GPS</th>
              <th>Size / Relief</th>
              <th>Priority</th>
              <th>Acoustic Notes</th>
            </tr>
          </thead>
          <tbody>
            ${detectionsHtml}
          </tbody>
        </table>

        <div class="signoff">
          <div class="signoff-box">Sonar Operations Lead</div>
          <div class="signoff-box">ROV Recovery Commander</div>
          <div class="signoff-box">Marine Protection Officer</div>
        </div>

        <div style="margin-top: 30px; text-align: center;">
          <button onclick="window.print()" style="padding: 10px 24px; background: #0284c7; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">
            🖨️ Print / Save as PDF
          </button>
        </div>
      </body>
      </html>
    `;

    briefWindow.document.write(html);
    briefWindow.document.close();
  }

  function saveBlobAs(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    generateContractJSON,
    downloadJSON,
    downloadCSV,
    downloadAnnotatedImage,
    printMissionBrief
  };
})();
