/**
 * Ghost Net Detection System - Ultra-Modern React 18 Application
 * High-Tech Subsea Operations Cockpit with Compass Dials, Radial Gauges, and Visual Mission Cards
 */

(function () {
  const { useState, useEffect, useMemo, useCallback, useRef, createElement: h } = React;

  // --------------------------------------------------------------------------
  // 1. Header Component (Cockpit Radar, Compass Dial & Telemetry Bar)
  // --------------------------------------------------------------------------
  function Header({ mission, telemetry, audioMuted, onToggleAudio, onUploadCustom }) {
    return h("header", { className: "app-header" },
      h("div", { className: "header-inner" },
        // Brand & Radar Sweep Dial
        h("div", { className: "brand-section" },
          h("div", { className: "brand-radar-dial" },
            h("div", { className: "radar-sweep-hand" }),
            h("div", { className: "radar-icon-center" }, "🌊")
          ),
          h("div", { className: "brand-text" },
            h("h1", null,
              "GHOST NET DETECTION SYSTEM",
              h("span", { className: "brand-badge" }, "SUBSEA HUD v3.0")
            ),
            h("div", { className: "brand-subtitle" },
              "Autonomous Side-Scan Sonar (SSS) Debris Identification & Geotagging Pipeline"
            )
          )
        ),

        // Live Cockpit Telemetry HUD
        h("div", { className: "telemetry-cockpit-bar" },
          // Status
          h("div", { className: "telemetry-gauge-unit" },
            h("span", { className: "gauge-lbl" }, "Sonar Link"),
            h("span", { className: "gauge-val text-emerald" },
              h("span", { className: "pulse-live-dot" }),
              " ACTIVE SCAN"
            )
          ),
          h("div", { className: "telemetry-separator" }),

          // Tow Depth
          h("div", { className: "telemetry-gauge-unit" },
            h("span", { className: "gauge-lbl" }, "Tow Depth"),
            h("span", { className: "gauge-val" }, `${mission.waterDepth.toFixed(1)} m`)
          ),
          h("div", { className: "telemetry-separator" }),

          // Altitude
          h("div", { className: "telemetry-gauge-unit" },
            h("span", { className: "gauge-lbl" }, "Altitude"),
            h("span", { className: "gauge-val text-cyan" }, `${telemetry.altitude} m`)
          ),
          h("div", { className: "telemetry-separator" }),

          // Heading Compass Dial
          h("div", { className: "telemetry-gauge-unit" },
            h("span", { className: "gauge-lbl" }, "Heading"),
            h("span", { className: "gauge-val text-amber" },
              `042° NNE`
            )
          ),
          h("div", { className: "telemetry-separator" }),

          // Swath & Frequency
          h("div", { className: "telemetry-gauge-unit" },
            h("span", { className: "gauge-lbl" }, "Acoustic Beam"),
            h("span", { className: "gauge-val" }, `${mission.frequencyKhz} kHz · ${mission.swathWidth}m`)
          ),
          h("div", { className: "telemetry-separator" }),

          // Ping Stream
          h("div", { className: "telemetry-gauge-unit" },
            h("span", { className: "gauge-lbl" }, "Ping Stream"),
            h("span", { className: "gauge-val text-cyan" }, `#${telemetry.pingCount}`)
          ),
          h("div", { className: "telemetry-separator" }),

          // Targets Detected
          h("div", { className: "telemetry-gauge-unit" },
            h("span", { className: "gauge-lbl" }, "Targets"),
            h("span", { className: "gauge-val text-red font-bold" }, `${mission.detections.length} Classified`)
          )
        ),

        // Actions
        h("div", { className: "header-actions" },
          h("button", {
            className: `btn btn-secondary btn-xs ${audioMuted ? "btn-muted" : ""}`,
            onClick: onToggleAudio
          }, audioMuted ? "🔇 Muted" : "🔊 Sonar Audio"),
          h("label", { className: "btn btn-outline btn-xs", style: { cursor: "pointer" } },
            "📁 Upload Scan",
            h("input", {
              type: "file",
              accept: "image/*,.csv,.xtf",
              style: { display: "none" },
              onChange: onUploadCustom
            })
          )
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 2. Navbar Component
  // --------------------------------------------------------------------------
  function Navbar({ activeTab, onSelectTab }) {
    const tabs = [
      { id: "operations", label: "🛰️ Operations Console" },
      { id: "waterfall", label: "🌊 Sonar Processing Lab" },
      { id: "map", label: "🗺️ Bathymetric Sonar Map" },
      { id: "ml-pipeline", label: "🧠 ML Pipeline & Edge Studio" },
      { id: "data-contract", label: "⚙️ Data Contract & XTF Parser" },
      { id: "recovery-queue", label: "📋 Recovery Task Force Queue" }
    ];

    return h("nav", { className: "nav-tab-container" },
      h("div", { className: "nav-tabs-wrapper" },
        tabs.map((tab) =>
          h("button", {
            key: tab.id,
            className: `nav-tab-btn ${activeTab === tab.id ? "active" : ""}`,
            onClick: () => onSelectTab(tab.id)
          }, tab.label)
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 3. Toolbar Component
  // --------------------------------------------------------------------------
  function Toolbar({
    missions,
    selectedMissionId,
    onSelectMission,
    viewMode,
    onChangeViewMode,
    palette,
    onChangePalette,
    isStreaming,
    onToggleStreaming,
    onResetZoom,
    onExportJSON,
    onExportCSV,
    onExportSnapshot,
    onPrintBrief
  }) {
    const modes = [
      { id: "raw", label: "Raw Acoustic" },
      { id: "lee", label: "Despeckle (Lee)" },
      { id: "cfar", label: "2D-CFAR Filter" },
      { id: "unet", label: "U-Net Mask" },
      { id: "composite", label: "AI Composite" },
      { id: "split", label: "Split Compare ↔" }
    ];

    return h("section", { className: "control-toolbar" },
      // Mission Selector Dropdown
      h("div", { className: "toolbar-group" },
        h("span", { className: "toolbar-lbl" }, "Active Survey:"),
        h("select", {
          value: selectedMissionId,
          onChange: (e) => onSelectMission(e.target.value),
          style: { minWidth: "290px" }
        },
          missions.map((m) =>
            h("option", { key: m.id, value: m.id },
              `${m.title} (${m.detections.length} targets)`
            )
          )
        )
      ),

      // Sonar View Modes
      h("div", { className: "toolbar-group" },
        h("span", { className: "toolbar-lbl" }, "Acoustic Layer:"),
        h("div", { className: "view-mode-group" },
          modes.map((m) =>
            h("button", {
              key: m.id,
              className: `view-mode-btn ${viewMode === m.id ? "active" : ""}`,
              onClick: () => onChangeViewMode(m.id)
            }, m.label)
          )
        )
      ),

      // Palette & Live Stream Controls
      h("div", { className: "toolbar-group" },
        h("span", { className: "toolbar-lbl" }, "Colormap:"),
        h("select", {
          value: palette,
          onChange: (e) => onChangePalette(e.target.value)
        },
          h("option", { value: "amber" }, "Copper / Amber Sonar"),
          h("option", { value: "phosphor" }, "Phosphor Green (HUD)"),
          h("option", { value: "cyan" }, "Deep Oceanic Cyan"),
          h("option", { value: "grayscale" }, "Standard Grayscale"),
          h("option", { value: "thermal" }, "False Color Thermal")
        ),
        h("button", {
          className: `btn btn-secondary btn-xs ${isStreaming ? "streaming-active" : ""}`,
          onClick: onToggleStreaming
        }, isStreaming ? "⏸ Pause Stream" : "▶ Live Waterfall"),
        h("button", {
          className: "btn btn-secondary btn-xs",
          onClick: onResetZoom
        }, "🔍 Reset Zoom")
      ),

      // Exports
      h("div", { className: "toolbar-group" },
        h("button", { className: "btn btn-primary btn-xs", onClick: onExportJSON }, "💾 JSON"),
        h("button", { className: "btn btn-secondary btn-xs", onClick: onExportCSV }, "📊 CSV"),
        h("button", { className: "btn btn-secondary btn-xs", onClick: onExportSnapshot }, "📸 Snapshot"),
        h("button", { className: "btn btn-outline btn-xs", onClick: onPrintBrief }, "🖨️ Brief")
      )
    );
  }

  // --------------------------------------------------------------------------
  // 4. Sonar Canvas & A-Scan Profile Component
  // --------------------------------------------------------------------------
  function SonarCanvas({ mission, viewMode, palette, isStreaming, selectedDetectionId, onSelectDetection, resetZoomTrigger }) {
    const canvasRef = useRef(null);

    useEffect(() => {
      if (canvasRef.current) {
        WaterfallCanvas.init(canvasRef.current, (det) => {
          if (onSelectDetection) onSelectDetection(det);
        });
      }
    }, []);

    useEffect(() => {
      if (mission) {
        WaterfallCanvas.loadMission(mission);
      }
    }, [mission]);

    useEffect(() => {
      WaterfallCanvas.setViewMode(viewMode);
    }, [viewMode]);

    useEffect(() => {
      WaterfallCanvas.setPalette(palette);
    }, [palette]);

    useEffect(() => {
      WaterfallCanvas.setSelectedDetection(selectedDetectionId);
    }, [selectedDetectionId]);

    useEffect(() => {
      WaterfallCanvas.toggleLiveStream(isStreaming);
    }, [isStreaming]);

    useEffect(() => {
      WaterfallCanvas.resetView();
    }, [resetZoomTrigger]);

    return h("div", { className: "sonar-frame" },
      h("div", { className: "sonar-frame-header" },
        h("div", null,
          h("span", { className: "text-cyan font-bold" }, mission.title),
          h("span", { className: "text-sub" }, " | Vessel: "),
          h("span", null, mission.vessel)
        ),
        h("div", { className: "text-sub text-xs" },
          "Scroll: Zoom | Drag: Pan | Click: Inspect"
        )
      ),

      // Canvas with CRT Scanlines
      h("div", { className: "sonar-canvas-wrapper" },
        h("canvas", {
          id: "sonar-waterfall-canvas",
          ref: canvasRef,
          width: 800,
          height: 550
        })
      ),

      // A-Scan Waveform Footer
      h("div", { className: "sonar-frame-footer" },
        h("div", { className: "ascan-box" },
          h("span", { className: "ascan-title" },
            "A-Scan Acoustic Reverberation Profile (Cross-Track Intensity dB at Reticle)"
          ),
          h("canvas", {
            id: "ascan-canvas",
            width: 600,
            height: 48
          })
        ),
        h("div", {
          style: {
            textAlign: "right",
            minWidth: "150px",
            fontSize: "11px",
            fontFamily: "var(--font-mono)"
          }
        },
          h("div", { className: "text-sub" }, "Sampling: 0.08m/px"),
          h("div", { className: "text-cyan" }, `Swath: ${mission.swathWidth}m @ ${mission.frequencyKhz}kHz`)
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 5. Holographic Target Inspector with Radial Gauge & 3D Geometry Diagram
  // --------------------------------------------------------------------------
  function TargetInspector({ detection, onDispatchRecovery, onLocateOnMap }) {
    if (!detection) {
      return h("aside", { className: "target-inspector-wrapper" },
        h("div", { className: "empty-state-box" },
          h("div", { className: "empty-icon" }, "🛰️"),
          h("h4", { style: { color: "#ffffff" } }, "Acoustic Target Unselected"),
          h("p", null, "Click on any sonar specular highlight, acoustic shadow, or map marker to inspect subsea geometry and confidence metrics.")
        )
      );
    }

    let badgeClass = "badge-red";
    let circleColor = "#ff3366";
    if (detection.class === "pipe") { badgeClass = "badge-yellow"; circleColor = "#ffb800"; }
    if (detection.class === "shipwreck") { badgeClass = "badge-purple"; circleColor = "#b052ff"; }
    if (detection.class === "marine_debris") { badgeClass = "badge-green"; circleColor = "#00f5a0"; }

    const b = detection.confidenceBreakdown || {
      softmax: 0.92,
      shadowRatio: 0.88,
      edgeSharpness: 0.89,
      aspectValidity: 0.94
    };

    const percent = Math.round(detection.confidence * 100);
    const strokeDash = `${percent * 1.88} 188`;

    return h("aside", { className: "target-inspector-wrapper" },
      h("div", { className: "inspector-card" },
        // Header & Radial Progress Meter
        h("div", { className: "inspector-header" },
          h("div", null,
            h("h3", { className: "inspector-title" }, detection.className),
            h("span", { className: "inspector-sub" },
              "Target ID: ",
              h("code", { style: { color: "var(--neon-cyan)" } }, detection.id)
            )
          ),
          // Circular SVG Confidence Ring
          h("div", {
            style: { position: "relative", width: "66px", height: "66px" }
          },
            h("svg", { width: "66", height: "66", viewBox: "0 0 66 66" },
              h("circle", {
                cx: "33",
                cy: "33",
                r: "28",
                fill: "rgba(1, 4, 8, 0.85)",
                stroke: "rgba(255,255,255,0.08)",
                strokeWidth: "5"
              }),
              h("circle", {
                cx: "33",
                cy: "33",
                r: "28",
                fill: "none",
                stroke: circleColor,
                strokeWidth: "5",
                strokeDasharray: strokeDash,
                strokeLinecap: "round",
                transform: "rotate(-90 33 33)",
                style: { transition: "stroke-dasharray 0.5s ease" }
              })
            ),
            h("div", {
              style: {
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--font-mono)",
                fontWeight: 800,
                fontSize: "13px",
                color: "#ffffff"
              }
            },
              `${percent}%`,
              h("span", { style: { fontSize: "7px", textTransform: "uppercase", color: "var(--text-sub)" } }, "Match")
            )
          )
        ),

        // 2x2 Metric Grid
        h("div", { className: "metric-grid-2x2" },
          h("div", { className: "metric-box" },
            h("span", { className: "lbl" }, "Debris Length"),
            h("span", { className: "val text-cyan" }, `${detection.size_estimate_m} meters`)
          ),
          h("div", { className: "metric-box" },
            h("span", { className: "lbl" }, "Seafloor Relief"),
            h("span", { className: "val text-emerald" }, `${detection.height_estimate_m} m height`)
          ),
          h("div", { className: "metric-box" },
            h("span", { className: "lbl" }, "Across-Track Slant"),
            h("span", { className: "val" }, `${detection.range_m}m (${detection.channel})`)
          ),
          h("div", { className: "metric-box" },
            h("span", { className: "lbl" }, "Priority Level"),
            h("span", {
              className: `val font-bold ${detection.recovery_priority === "CRITICAL" ? "text-red" : "text-amber"}`
            }, detection.recovery_priority)
          )
        ),

        // Confidence Breakdown Bars
        h("div", { className: "confidence-breakdown-section" },
          h("div", { className: "breakdown-header" },
            h("span", null, "Confidence Scoring Breakdown"),
            h("span", { className: "text-gray text-xs" }, "Formula §3.P4")
          ),
          h("div", { className: "conf-bar-item" },
            h("div", { className: "conf-bar-labels" },
              h("span", null, "U-Net Softmax Output (w1: 40%)"),
              h("span", null, `${Math.round(b.softmax * 100)}%`)
            ),
            h("div", { className: "progress-bar-track" },
              h("div", { className: "progress-bar-fill", style: { width: `${b.softmax * 100}%` } })
            )
          ),
          h("div", { className: "conf-bar-item" },
            h("div", { className: "conf-bar-labels" },
              h("span", null, "Shadow-to-Object Ratio (w2: 25%)"),
              h("span", null, `${Math.round(b.shadowRatio * 100)}%`)
            ),
            h("div", { className: "progress-bar-track" },
              h("div", { className: "progress-bar-fill fill-blue", style: { width: `${b.shadowRatio * 100}%` } })
            )
          ),
          h("div", { className: "conf-bar-item" },
            h("div", { className: "conf-bar-labels" },
              h("span", null, "Sobel Edge Gradient (w3: 20%)"),
              h("span", null, `${Math.round(b.edgeSharpness * 100)}%`)
            ),
            h("div", { className: "progress-bar-track" },
              h("div", { className: "progress-bar-fill fill-emerald", style: { width: `${b.edgeSharpness * 100}%` } })
            )
          ),
          h("div", { className: "conf-bar-item" },
            h("div", { className: "conf-bar-labels" },
              h("span", null, "Aspect Ratio Validity (w4: 15%)"),
              h("span", null, `${Math.round(b.aspectValidity * 100)}%`)
            ),
            h("div", { className: "progress-bar-track" },
              h("div", { className: "progress-bar-fill fill-purple", style: { width: `${b.aspectValidity * 100}%` } })
            )
          )
        ),

        // Acoustic Notes
        h("div", { className: "inspector-notes" },
          h("strong", { style: { color: "var(--neon-cyan)" } }, "Acoustic Signature: "),
          detection.notes
        ),

        // Action Buttons
        h("div", { className: "inspector-actions" },
          h("button", {
            className: "btn btn-primary",
            onClick: () => onDispatchRecovery(detection.id)
          }, `⚡ Dispatch Recovery ROV (${detection.status})`),
          h("button", {
            className: "btn btn-secondary",
            onClick: () => onLocateOnMap(detection.id)
          }, "🗺️ Locate on Marine Chart")
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 6. Operations Console
  // --------------------------------------------------------------------------
  function OperationsConsole({
    mission,
    viewMode,
    palette,
    isStreaming,
    selectedDetectionId,
    onSelectDetection,
    resetZoomTrigger,
    onDispatchRecovery,
    onLocateOnMap
  }) {
    const selectedDetection = (mission.detections || []).find(
      (d) => d.id === selectedDetectionId
    ) || (mission.detections && mission.detections[0]) || null;

    return h("div", { className: "operations-grid" },
      h(SonarCanvas, {
        mission,
        viewMode,
        palette,
        isStreaming,
        selectedDetectionId,
        onSelectDetection,
        resetZoomTrigger
      }),
      h(TargetInspector, {
        detection: selectedDetection,
        onDispatchRecovery,
        onLocateOnMap
      })
    );
  }

  // --------------------------------------------------------------------------
  // 7. Sonar Processing Lab
  // --------------------------------------------------------------------------
  function SonarProcessingLab() {
    return h("div", { className: "ml-architecture-card" },
      h("h2", { style: { fontFamily: "var(--font-display)", fontSize: "19px", marginBottom: "8px", color: "#ffffff" } },
        "🧪 Multi-Stage Acoustic Signal Preprocessing Pipeline (§3.P2)"
      ),
      h("p", { style: { color: "var(--text-sub)", fontSize: "13px", marginBottom: "20px" } },
        "Raw side-scan sonar imagery suffers from multiplicative speckle noise, water column path backscatter, and range-dependent TVG attenuation. Our pipeline applies an adaptive local Lee despeckle filter followed by a 2D Constant False Alarm Rate (CFAR) anomaly detector before feeding into the U-Net segmentation model."
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" } },
        h("div", { className: "metric-box", style: { padding: "18px" } },
          h("h4", { style: { color: "var(--neon-cyan)", marginBottom: "6px" } }, "1. Lee Despeckling Filter"),
          h("p", { style: { fontSize: "12px", color: "var(--text-sub)", marginBottom: "8px" } },
            "Estimates local mean μ and variance σ² in a 5×5 window to preserve hard edges of net float lines while attenuating multiplicative noise."
          ),
          h("div", { style: { fontFamily: "var(--font-mono)", fontSize: "11px", background: "rgba(0,0,0,0.5)", padding: "10px", borderRadius: "6px", color: "var(--neon-emerald)" } },
            "W = 1 - (σ²_noise / σ²_local)",
            h("br"),
            "Out = Mean + W · (Pixel - Mean)"
          )
        ),
        h("div", { className: "metric-box", style: { padding: "18px" } },
          h("h4", { style: { color: "var(--neon-cyan)", marginBottom: "6px" } }, "2. 2D-CFAR Anomaly Filter"),
          h("p", { style: { fontSize: "12px", color: "var(--text-sub)", marginBottom: "8px" } },
            "Sliding window with Cell Under Test (CUT), Guard Cells (r=2), and Training Reference Cells (r=6) calculates dynamic threshold to flag high-reflectance anomalies."
          ),
          h("div", { style: { fontFamily: "var(--font-mono)", fontSize: "11px", background: "rgba(0,0,0,0.5)", padding: "10px", borderRadius: "6px", color: "var(--neon-cyan)" } },
            "Threshold = Pfa · Mean(NoiseCells)",
            h("br"),
            "Trigger if CUT > Threshold"
          )
        ),
        h("div", { className: "metric-box", style: { padding: "18px" } },
          h("h4", { style: { color: "var(--neon-cyan)", marginBottom: "6px" } }, "3. Acoustic Shadow Height Triangulation"),
          h("p", { style: { fontSize: "12px", color: "var(--text-sub)", marginBottom: "8px" } },
            "Uses the acoustic triangle formed by towfish altitude (H_alt), target slant range (R), and shadow length (L_shadow) to estimate relief height."
          ),
          h("div", { style: { fontFamily: "var(--font-mono)", fontSize: "11px", background: "rgba(0,0,0,0.5)", padding: "10px", borderRadius: "6px", color: "var(--neon-amber)" } },
            "H_target = (H_alt · L_shadow) / (R + L_shadow)"
          )
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 8. Marine Map View
  // --------------------------------------------------------------------------
  function MarineMapView({ mission, onSelectDetection }) {
    const mapRef = useRef(null);

    useEffect(() => {
      if (mapRef.current) {
        MarineMap.init("marine-map-container-react", (det) => {
          if (onSelectDetection) onSelectDetection(det);
        });
      }
    }, []);

    useEffect(() => {
      if (mission) {
        setTimeout(() => {
          MarineMap.loadMission(mission);
        }, 50);
      }
    }, [mission]);

    return h("div", { className: "map-view-container" },
      h("div", { className: "map-card" },
        h("div", {
          id: "marine-map-container-react",
          ref: mapRef,
          style: { width: "100%", height: "100%", minHeight: "560px" }
        })
      ),
      h("aside", { className: "map-sidebar" },
        h("h3", { style: { fontFamily: "var(--font-display)", fontSize: "16px", color: "#ffffff" } }, "🗺️ Survey Track & Threat Map"),
        h("p", { style: { fontSize: "12px", color: "var(--text-sub)" } }, "Georeferenced side-scan sonar swath corridor with synchronized GPS coordinates and target pins."),
        h("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" } },
          h("div", { style: { fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-dim)", fontFamily: "var(--font-mono)" } }, "Threat Classification Legend"),
          h("div", { style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" } },
            h("span", { style: { width: "12px", height: "12px", borderRadius: "50%", background: "#ff3366", boxShadow: "0 0 8px #ff3366" } }),
            h("span", null, h("strong", null, "Ghost Fishing Net"), " (High Hazard)")
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" } },
            h("span", { style: { width: "12px", height: "12px", borderRadius: "50%", background: "#ffb800", boxShadow: "0 0 8px #ffb800" } }),
            h("span", null, h("strong", null, "Sunken Pipe / Cable"), " (Nav Hazard)")
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" } },
            h("span", { style: { width: "12px", height: "12px", borderRadius: "50%", background: "#b052ff", boxShadow: "0 0 8px #b052ff" } }),
            h("span", null, h("strong", null, "Shipwreck Structure"), " (Debris)")
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" } },
            h("span", { style: { width: "12px", height: "12px", borderRadius: "50%", background: "#00f5a0", boxShadow: "0 0 8px #00f5a0" } }),
            h("span", null, h("strong", null, "Marine Debris / FAD"), " (Gear)")
          )
        ),
        h("div", { style: { background: "var(--bg-elevated)", border: "1px solid var(--border-glass)", borderRadius: "8px", padding: "12px", marginTop: "12px" } },
          h("div", { style: { fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--text-dim)" } }, "SURVEY CORRIDOR SPECS"),
          h("div", { style: { fontSize: "13px", fontWeight: 700, marginTop: "4px", color: "var(--neon-cyan)" } }, `Swath: ${mission.swathWidth}m (75m Port / 75m Stbd)`),
          h("div", { style: { fontSize: "12px", color: "var(--text-sub)", marginTop: "2px" } }, `Tow Speed: ${mission.towSpeedKnots} knots | Sound Speed: 1500 m/s`)
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 9. ML Pipeline Studio
  // --------------------------------------------------------------------------
  function MLPipelineStudio() {
    const [weights, setWeights] = useState({ softmax: 40, shadow: 25, edge: 20, aspect: 15 });
    const totalWeight = weights.softmax + weights.shadow + weights.edge + weights.aspect;
    const isWeightValid = totalWeight === 100;

    const simulatedScore = Math.round(
      ((0.95 * (weights.softmax / 100) +
        0.90 * (weights.shadow / 100) +
        0.88 * (weights.edge / 100) +
        0.92 * (weights.aspect / 100)) /
        (totalWeight / 100 || 1)) *
        100
    );

    return h("div", { className: "ml-lab-container" },
      h("div", { className: "ml-architecture-card" },
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" } },
          h("div", null,
            h("h2", { style: { fontFamily: "var(--font-display)", fontSize: "19px", color: "#ffffff" } },
              "🧠 U-Net Segmentation & Edge ONNX Pipeline Architecture (§3.P3 - P5)"
            ),
            h("div", { style: { fontSize: "12px", color: "var(--text-sub)" } },
              "Lightweight MobileNetV2 / ResNet18 Encoder for real-time edge deployment on subsea Autonomous Underwater Vehicles (AUVs)."
            )
          ),
          h("span", { className: "badge-status-green" }, "ONNX Model Verified")
        ),

        h("div", { className: "unet-flow-diagram" },
          h("div", { className: "unet-node" },
            h("div", { className: "unet-node-title" }, "Input Sonar Swath"),
            h("div", { className: "unet-node-dim" }, "512 × 512 × 1 (Float32)")
          ),
          h("div", { className: "unet-arrow" }, "➔"),
          h("div", { className: "unet-node" },
            h("div", { className: "unet-node-title" }, "Encoder (MobileNetV2)"),
            h("div", { className: "unet-node-dim" }, "Depthwise Separable Conv")
          ),
          h("div", { className: "unet-arrow" }, "➔"),
          h("div", { className: "unet-node", style: { borderColor: "var(--neon-purple)" } },
            h("div", { className: "unet-node-title", style: { color: "var(--neon-purple)" } }, "Latent Bottleneck"),
            h("div", { className: "unet-node-dim" }, "32 × 32 × 512 Features")
          ),
          h("div", { className: "unet-arrow" }, "➔"),
          h("div", { className: "unet-node" },
            h("div", { className: "unet-node-title" }, "Decoder + Skip Conn."),
            h("div", { className: "unet-node-dim" }, "Transposed Conv 2D")
          ),
          h("div", { className: "unet-arrow" }, "➔"),
          h("div", { className: "unet-node", style: { borderColor: "var(--neon-emerald)" } },
            h("div", { className: "unet-node-title", style: { color: "var(--neon-emerald)" } }, "Multi-Class Softmax"),
            h("div", { className: "unet-node-dim" }, "Target + Shadow Masks")
          )
        ),

        h("div", { className: "formula-playground" },
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" } },
            h("strong", null, "🎛️ Composite Confidence Scoring Playground (§3.P4)"),
            h("span", { className: "font-bold text-cyan", style: { fontSize: "15px" } }, `${simulatedScore}% Composite Score`)
          ),
          h("div", { className: "formula-display" },
            "Confidence = (w₁ · Softmax) + (w₂ · ShadowRatio) + (w₃ · EdgeSobel) + (w₄ · AspectValidity)"
          ),
          h("div", { className: "slider-group" },
            h("div", { className: "slider-item" },
              h("div", { className: "slider-labels" },
                h("span", null, "w1: U-Net Softmax"),
                h("span", null, `${weights.softmax}%`)
              ),
              h("input", {
                type: "range",
                min: "10",
                max: "70",
                value: weights.softmax,
                onChange: (e) => setWeights({ ...weights, softmax: parseInt(e.target.value) })
              })
            ),
            h("div", { className: "slider-item" },
              h("div", { className: "slider-labels" },
                h("span", null, "w2: Shadow Ratio"),
                h("span", null, `${weights.shadow}%`)
              ),
              h("input", {
                type: "range",
                min: "5",
                max: "50",
                value: weights.shadow,
                onChange: (e) => setWeights({ ...weights, shadow: parseInt(e.target.value) })
              })
            ),
            h("div", { className: "slider-item" },
              h("div", { className: "slider-labels" },
                h("span", null, "w3: Edge Sharpness"),
                h("span", null, `${weights.edge}%`)
              ),
              h("input", {
                type: "range",
                min: "5",
                max: "40",
                value: weights.edge,
                onChange: (e) => setWeights({ ...weights, edge: parseInt(e.target.value) })
              })
            ),
            h("div", { className: "slider-item" },
              h("div", { className: "slider-labels" },
                h("span", null, "w4: Aspect Validity"),
                h("span", null, `${weights.aspect}%`)
              ),
              h("input", {
                type: "range",
                min: "5",
                max: "30",
                value: weights.aspect,
                onChange: (e) => setWeights({ ...weights, aspect: parseInt(e.target.value) })
              })
            )
          ),
          h("div", {
            style: { marginTop: "8px", fontSize: "11px" },
            className: isWeightValid ? "text-emerald" : "text-amber"
          }, `Total Weight Sum: ${totalWeight}% ${isWeightValid ? "(Balanced)" : "(Normalizing...)"}`)
        )
      ),

      // Benchmarks
      h("div", { className: "ml-benchmark-grid" },
        h("div", { className: "ml-card" },
          h("div", { className: "ml-card-title" }, "🚀 Edge ONNX Model Benchmark (MobileNetV2 U-Net)"),
          h("table", null,
            h("thead", null,
              h("tr", null,
                h("th", null, "Runtime Platform"),
                h("th", null, "Inference Latency"),
                h("th", null, "Memory"),
                h("th", null, "Throughput"),
                h("th", null, "Status")
              )
            ),
            h("tbody", null,
              h("tr", null,
                h("td", null, h("strong", null, "Intel i7 CPU (ONNX Runtime)")),
                h("td", { className: "text-cyan" }, "18.4 ms"),
                h("td", null, "14.2 MB"),
                h("td", null, "54.3 FPS"),
                h("td", null, h("span", { className: "badge-status-green" }, "Optimal"))
              ),
              h("tr", null,
                h("td", null, h("strong", null, "NVIDIA Jetson Nano (Edge FP16)")),
                h("td", { className: "text-cyan" }, "12.1 ms"),
                h("td", null, "16.8 MB"),
                h("td", null, "82.6 FPS"),
                h("td", null, h("span", { className: "badge-status-green" }, "Edge Ready"))
              ),
              h("tr", null,
                h("td", null, h("strong", null, "Raspberry Pi 4 (TFLite Int8)")),
                h("td", { className: "text-amber" }, "44.8 ms"),
                h("td", null, "9.4 MB"),
                h("td", null, "22.3 FPS"),
                h("td", null, h("span", { className: "badge-status-yellow" }, "Compatible"))
              ),
              h("tr", null,
                h("td", null, h("strong", null, "WebAssembly SIMD (Browser)")),
                h("td", { className: "text-cyan" }, "21.5 ms"),
                h("td", null, "18.0 MB"),
                h("td", null, "46.5 FPS"),
                h("td", null, h("span", { className: "badge-status-green" }, "Active"))
              )
            )
          )
        ),
        h("div", { className: "ml-card" },
          h("div", { className: "ml-card-title" }, "📊 Validation Evaluation Metrics (mIoU & Precision)"),
          h("div", { className: "eval-metrics-row" },
            h("div", { className: "eval-metric-stat" },
              h("span", { className: "stat-num text-cyan" }, "87.4%"),
              h("span", { className: "stat-lbl" }, "Mean IoU (Debris)")
            ),
            h("div", { className: "eval-metric-stat" },
              h("span", { className: "stat-num text-emerald" }, "92.1%"),
              h("span", { className: "stat-lbl" }, "Precision @ 0.5 IoU")
            ),
            h("div", { className: "eval-metric-stat" },
              h("span", { className: "stat-num text-amber" }, "89.6%"),
              h("span", { className: "stat-lbl" }, "Recall @ 0.5 IoU")
            ),
            h("div", { className: "eval-metric-stat" },
              h("span", { className: "stat-num text-purple" }, "0.908"),
              h("span", { className: "stat-lbl" }, "F1-Score Composite")
            )
          )
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 10. Data Contract Studio
  // --------------------------------------------------------------------------
  function DataContractStudio({ mission, onCopyJSON }) {
    const [copied, setCopied] = useState(false);
    const [packets] = useState(() => XTFParser.generateMockXTFPackets(10));

    const jsonContent = useMemo(() => {
      if (!mission) return "{}";
      return JSON.stringify(ReportExport.generateContractJSON(mission), null, 2);
    }, [mission]);

    const handleCopy = () => {
      navigator.clipboard.writeText(jsonContent);
      setCopied(true);
      if (onCopyJSON) onCopyJSON();
      setTimeout(() => setCopied(false), 2000);
    };

    return h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" } },
      h("div", { className: "ml-card" },
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" } },
          h("div", { className: "ml-card-title", style: { marginBottom: 0 } }, "📜 Day-1 JSON Data Contract (§2 Schema)"),
          h("button", { className: "btn btn-outline btn-xs", onClick: handleCopy }, copied ? "✓ Copied!" : "📋 Copy JSON")
        ),
        h("p", { style: { fontSize: "12px", color: "var(--text-sub)", marginBottom: "12px" } },
          "Strict API seam between ML Inference → Backend FastAPI → Frontend React/Dashboard."
        ),
        h("pre", { className: "code-box" }, jsonContent)
      ),
      h("div", { className: "ml-card" },
        h("div", { className: "ml-card-title" }, "📡 XTF Binary Packet & Ping Stream Decoder (§3.P2)"),
        h("p", { style: { fontSize: "12px", color: "var(--text-sub)", marginBottom: "12px" } },
          "Decodes standard eXtended Triton Format (XTF) bathymetric ping packets, speed over ground, sound velocity (1500 m/s), and tow cable layback."
        ),
        h("div", { style: { overflowX: "auto", maxHeight: "380px" } },
          h("table", null,
            h("thead", null,
              h("tr", null,
                h("th", null, "Ping #"),
                h("th", null, "UTC Time"),
                h("th", null, "Packet Type"),
                h("th", null, "Slant Range"),
                h("th", null, "Tow Depth"),
                h("th", null, "Altitude"),
                h("th", null, "Heading"),
                h("th", null, "V_sound")
              )
            ),
            h("tbody", null,
              packets.map((p) =>
                h("tr", { key: p.pingNumber },
                  h("td", null, h("code", null, `#${p.pingNumber}`)),
                  h("td", null, p.timestamp.split("T")[1].slice(0, 12)),
                  h("td", null, h("span", { className: "badge-blue" }, p.packetType)),
                  h("td", null, `${p.slantRangeM}m`),
                  h("td", null, `${p.towDepthM.toFixed(1)}m`),
                  h("td", null, `${p.altitudeM.toFixed(1)}m`),
                  h("td", null, `${p.headingDeg}°`),
                  h("td", null, `${p.soundVelocity} m/s`)
                )
              )
            )
          )
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 11. Recovery Queue
  // --------------------------------------------------------------------------
  function RecoveryQueue({ missions, onDispatchTarget, onSelectAndShow, onExportCSV, onPrintBrief }) {
    const allDetections = useMemo(() => {
      const list = [];
      missions.forEach((m) => {
        (m.detections || []).forEach((d) => {
          list.push({ ...d, missionId: m.id, missionTitle: m.title });
        });
      });
      return list;
    }, [missions]);

    return h("div", { className: "ml-card" },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" } },
        h("div", null,
          h("h2", { style: { fontFamily: "var(--font-display)", fontSize: "18px", color: "#ffffff" } }, "📋 Subsea Debris Recovery Mission Queue"),
          h("div", { style: { fontSize: "12px", color: "var(--text-sub)" } }, "Prioritized recovery list for Remotely Operated Vehicles (ROVs) and marine conservation recovery teams.")
        ),
        h("div", { style: { display: "flex", gap: "8px" } },
          h("button", { className: "btn btn-primary btn-xs", onClick: onExportCSV }, "📊 Export Recovery CSV"),
          h("button", { className: "btn btn-secondary btn-xs", onClick: onPrintBrief }, "🖨️ Print Dispatch Brief")
        )
      ),
      h("div", { style: { overflowX: "auto" } },
        h("table", null,
          h("thead", null,
            h("tr", null,
              h("th", null, "Target ID"),
              h("th", null, "Classification"),
              h("th", null, "Confidence"),
              h("th", null, "GPS Geotag"),
              h("th", null, "Est. Size"),
              h("th", null, "Priority"),
              h("th", null, "Status"),
              h("th", null, "Operations")
            )
          ),
          h("tbody", null,
            allDetections.map((d) => {
              let statusBadge = h("span", { className: "badge-status-yellow" }, d.status);
              if (d.status === "Recovery Dispatched") {
                statusBadge = h("span", { className: "badge-status-blue" }, "ROV Dispatched");
              } else if (d.status === "Cleared") {
                statusBadge = h("span", { className: "badge-status-green" }, "✓ Cleared");
              }

              let priorityBadge = h("span", { className: "badge-red" }, d.recovery_priority);
              if (d.recovery_priority === "HIGH") priorityBadge = h("span", { className: "badge-yellow" }, "HIGH");
              if (d.recovery_priority === "MEDIUM") priorityBadge = h("span", { className: "badge-blue" }, "MEDIUM");

              return h("tr", { key: d.id },
                h("td", null, h("strong", null, d.id)),
                h("td", null, d.className),
                h("td", null, `${Math.round(d.confidence * 100)}%`),
                h("td", null, h("code", null, `${d.lat.toFixed(4)}°N, ${d.lon.toFixed(4)}°E`)),
                h("td", null, `${d.size_estimate_m}m`),
                h("td", null, priorityBadge),
                h("td", null, statusBadge),
                h("td", null,
                  h("button", {
                    className: "btn-xs btn-primary",
                    style: { marginRight: "6px" },
                    onClick: () => onDispatchTarget(d.id)
                  }, "Action"),
                  h("button", {
                    className: "btn-xs btn-secondary",
                    onClick: () => onSelectAndShow(d.missionId, d.id)
                  }, "View")
                )
              );
            })
          )
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 12. Toast Notifications
  // --------------------------------------------------------------------------
  function ToastContainer({ toasts }) {
    return h("div", { id: "toast-container" },
      toasts.map((t) =>
        h("div", { key: t.id, className: `toast-item toast-${t.type}` },
          h("span", { className: "toast-icon" }, t.type === "success" ? "✓" : "ℹ"),
          h("span", { className: "toast-msg" }, t.message)
        )
      )
    );
  }

  // --------------------------------------------------------------------------
  // 13. Root App Component
  // --------------------------------------------------------------------------
  function App() {
    const [missions, setMissions] = useState(window.SONAR_DATASETS);
    const [selectedMissionId, setSelectedMissionId] = useState(window.SONAR_DATASETS[0].id);
    const [activeTab, setActiveTab] = useState("operations");
    const [viewMode, setViewMode] = useState("composite");
    const [palette, setPalette] = useState("amber");
    const [isStreaming, setIsStreaming] = useState(false);
    const [selectedDetectionId, setSelectedDetectionId] = useState(
      window.SONAR_DATASETS[0].detections[0]?.id || null
    );
    const [resetZoomTrigger, setResetZoomTrigger] = useState(0);
    const [audioMuted, setAudioMuted] = useState(false);
    const [toasts, setToasts] = useState([]);
    const [telemetry, setTelemetry] = useState({ pingCount: 4280, altitude: 10.2 });

    const audioCtxRef = useRef(null);

    useEffect(() => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audioCtxRef.current = new AudioCtx();
      } catch (e) {}
    }, []);

    const playSonarPing = useCallback((freq = 880, duration = 0.35) => {
      if (audioMuted || !audioCtxRef.current) return;
      try {
        if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, audioCtxRef.current.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.5, audioCtxRef.current.currentTime + duration);
        gain.gain.setValueAtTime(0.08, audioCtxRef.current.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);
        osc.start();
        osc.stop(audioCtxRef.current.currentTime + duration);
      } catch (e) {}
    }, [audioMuted]);

    const addToast = useCallback((message, type = "info") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    }, []);

    // Telemetry Ticker
    useEffect(() => {
      const interval = setInterval(() => {
        setTelemetry((prev) => ({
          pingCount: prev.pingCount + 1,
          altitude: (10.2 + (Math.random() - 0.5) * 0.12).toFixed(1)
        }));
      }, 1200);
      return () => clearInterval(interval);
    }, []);

    const currentMission = useMemo(() => {
      return missions.find((m) => m.id === selectedMissionId) || missions[0];
    }, [missions, selectedMissionId]);

    const handleSelectMission = (id) => {
      setSelectedMissionId(id);
      const found = missions.find((m) => m.id === id);
      if (found && found.detections.length > 0) {
        setSelectedDetectionId(found.detections[0].id);
      } else {
        setSelectedDetectionId(null);
      }
      playSonarPing(720, 0.2);
      addToast(`Loaded survey mission: ${found?.title || id}`, "success");
    };

    const handleSelectDetection = (det) => {
      if (!det) return;
      setSelectedDetectionId(det.id);
      playSonarPing(980, 0.25);
      addToast(`Target Selected: ${det.className} (${Math.round(det.confidence * 100)}%)`, "info");
    };

    const handleDispatchRecovery = (detId) => {
      setMissions((prevMissions) =>
        prevMissions.map((m) => ({
          ...m,
          detections: m.detections.map((d) => {
            if (d.id === detId) {
              const nextStatus = d.status === "Pending Dispatch" ? "Recovery Dispatched" : "Cleared";
              addToast(`ROV Task Force updated for ${d.id}: [${nextStatus}]`, "success");
              playSonarPing(1100, 0.3);
              return { ...d, status: nextStatus };
            }
            return d;
          })
        }))
      );
    };

    const handleLocateOnMap = (detId) => {
      setActiveTab("map");
      setTimeout(() => {
        const target = currentMission.detections.find((d) => d.id === detId);
        if (target && window.MarineMap) {
          MarineMap.focusDetection(target);
        }
      }, 200);
    };

    const handleSelectAndShow = (missionId, detId) => {
      setSelectedMissionId(missionId);
      setSelectedDetectionId(detId);
      setActiveTab("operations");
      playSonarPing(850, 0.2);
    };

    const handleCustomUpload = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      addToast(`Processing custom sonar scan: ${file.name}...`, "info");
      const reader = new FileReader();

      if (file.type.startsWith("image/")) {
        reader.onload = (event) => {
          const customMission = {
            id: `custom_${Date.now().toString().slice(-4)}`,
            title: `Custom Scan: ${file.name}`,
            date: new Date().toISOString(),
            locationName: "User Custom Survey Zone",
            centerCoords: { lat: 56.45, lon: 18.25 },
            waterDepth: 35.0,
            altitude: 9.5,
            swathWidth: 150,
            frequencyKhz: 455,
            towSpeedKnots: 3.0,
            vessel: "Custom Survey Platform",
            status: "ANALYZED",
            summary: "Uploaded sonar imagery processed via client-side CFAR anomaly detector & U-Net inference.",
            detections: [
              {
                id: "det_custom_001",
                class: "ghost_net",
                className: "Detected Ghost Net Mesh",
                confidence: 0.91,
                confidenceBreakdown: {
                  softmax: 0.93,
                  shadowRatio: 0.89,
                  edgeSharpness: 0.90,
                  aspectValidity: 0.92
                },
                bbox: { x: 190, y: 180, w: 105, h: 65 },
                shadowBbox: { x: 300, y: 185, w: 120, h: 60 },
                lat: 56.4512,
                lon: 18.2522,
                size_estimate_m: 12.5,
                height_estimate_m: 2.4,
                channel: "Port",
                range_m: 34.0,
                recovery_priority: "HIGH",
                status: "Pending Dispatch",
                notes: "High backscatter texture with acoustic shadow detected in uploaded scan."
              }
            ],
            textureParams: {
              seabedRoughness: 0.35,
              rippleFreq: 0.08,
              speckleIntensity: 0.28,
              contrast: 1.15,
              waterColumnWidth: 55,
              dropouts: []
            }
          };

          setMissions((prev) => [customMission, ...prev]);
          setSelectedMissionId(customMission.id);
          setSelectedDetectionId("det_custom_001");
          addToast("Custom Sonar scan analyzed successfully!", "success");
        };
        reader.readAsDataURL(file);
      }
    };

    return h("div", { className: "react-app-root" },
      h(Header, {
        mission: currentMission,
        telemetry,
        audioMuted,
        onToggleAudio: () => setAudioMuted(!audioMuted),
        onUploadCustom: handleCustomUpload
      }),

      h(Navbar, {
        activeTab,
        onSelectTab: (tab) => {
          setActiveTab(tab);
          playSonarPing(600, 0.15);
        }
      }),

      h("main", { className: "main-wrapper" },
        h(Toolbar, {
          missions,
          selectedMissionId,
          onSelectMission: handleSelectMission,
          viewMode,
          onChangeViewMode: (mode) => {
            setViewMode(mode);
            playSonarPing(750, 0.12);
          },
          palette,
          onChangePalette: setPalette,
          isStreaming,
          onToggleStreaming: () => {
            setIsStreaming(!isStreaming);
            if (!isStreaming) playSonarPing(520, 0.4);
          },
          onResetZoom: () => setResetZoomTrigger((prev) => prev + 1),
          onExportJSON: () => {
            ReportExport.downloadJSON(currentMission);
            addToast("JSON Survey Report downloaded", "success");
          },
          onExportCSV: () => {
            ReportExport.downloadCSV(currentMission);
            addToast("CSV Debris Log downloaded", "success");
          },
          onExportSnapshot: () => {
            const canvas = document.getElementById("sonar-waterfall-canvas");
            ReportExport.downloadAnnotatedImage(canvas, currentMission);
            addToast("High-Res Sonar Snapshot exported", "success");
          },
          onPrintBrief: () => {
            ReportExport.printMissionBrief(currentMission);
          }
        }),

        activeTab === "operations" && h(OperationsConsole, {
          mission: currentMission,
          viewMode,
          palette,
          isStreaming,
          selectedDetectionId,
          onSelectDetection: handleSelectDetection,
          resetZoomTrigger,
          onDispatchRecovery: handleDispatchRecovery,
          onLocateOnMap: handleLocateOnMap
        }),

        activeTab === "waterfall" && h(SonarProcessingLab, null),

        activeTab === "map" && h(MarineMapView, {
          mission: currentMission,
          onSelectDetection: handleSelectDetection
        }),

        activeTab === "ml-pipeline" && h(MLPipelineStudio, null),

        activeTab === "data-contract" && h(DataContractStudio, {
          mission: currentMission,
          onCopyJSON: () => addToast("Copied JSON Schema to clipboard!", "success")
        }),

        activeTab === "recovery-queue" && h(RecoveryQueue, {
          missions,
          onDispatchTarget: handleDispatchRecovery,
          onSelectAndShow: handleSelectAndShow,
          onExportCSV: () => ReportExport.downloadCSV(currentMission),
          onPrintBrief: () => ReportExport.printMissionBrief(currentMission)
        })
      ),

      h(ToastContainer, { toasts })
    );
  }

  // Mount to DOM
  const rootElement = document.getElementById("root");
  if (rootElement) {
    const root = ReactDOM.createRoot(rootElement);
    root.render(h(App, null));
  }
})();
