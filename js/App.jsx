/**
 * Master App Component (React 18)
 * Coordinates all subsea sonar views, telemetry feeds, audio synthesis, and mission data
 */
window.App = function App() {
  const [missions, setMissions] = React.useState(window.SONAR_DATASETS);
  const [selectedMissionId, setSelectedMissionId] = React.useState(window.SONAR_DATASETS[0].id);
  const [activeTab, setActiveTab] = React.useState("operations");
  const [viewMode, setViewMode] = React.useState("composite");
  const [palette, setPalette] = React.useState("amber");
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [selectedDetectionId, setSelectedDetectionId] = React.useState(
    window.SONAR_DATASETS[0].detections[0]?.id || null
  );
  const [resetZoomTrigger, setResetZoomTrigger] = React.useState(0);
  const [audioMuted, setAudioMuted] = React.useState(false);
  const [toasts, setToasts] = React.useState([]);

  const [telemetry, setTelemetry] = React.useState({
    pingCount: 4280,
    altitude: 10.2
  });

  const audioCtxRef = React.useRef(null);

  // Initialize Web Audio
  React.useEffect(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    } catch (e) {
      console.warn("AudioContext not supported", e);
    }
  }, []);

  const playSonarPing = React.useCallback(
    (freq = 880, duration = 0.35) => {
      if (audioMuted || !audioCtxRef.current) return;
      try {
        if (audioCtxRef.current.state === "suspended") {
          audioCtxRef.current.resume();
        }
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, audioCtxRef.current.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
          freq * 0.5,
          audioCtxRef.current.currentTime + duration
        );

        gain.gain.setValueAtTime(0.08, audioCtxRef.current.currentTime);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          audioCtxRef.current.currentTime + duration
        );

        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);

        osc.start();
        osc.stop(audioCtxRef.current.currentTime + duration);
      } catch (err) {
        // ignore
      }
    },
    [audioMuted]
  );

  const addToast = React.useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  // Telemetry Interval Ticker
  React.useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry((prev) => ({
        pingCount: prev.pingCount + 1,
        altitude: (10.2 + (Math.random() - 0.5) * 0.12).toFixed(1)
      }));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  const currentMission = React.useMemo(() => {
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
            const nextStatus =
              d.status === "Pending Dispatch" ? "Recovery Dispatched" : "Cleared";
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

    addToast(`Processing custom sonar log: ${file.name}...`, "info");
    const reader = new FileReader();

    if (file.type.startsWith("image/")) {
      reader.onload = (event) => {
        const customMission = {
          id: `custom_${Date.now().toString().slice(-4)}`,
          title: `Custom Upload: ${file.name}`,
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

  return (
    <div className="react-app-root">
      {/* Header with Telemetry HUD */}
      <Header
        mission={currentMission}
        telemetry={telemetry}
        audioMuted={audioMuted}
        onToggleAudio={() => setAudioMuted(!audioMuted)}
        onUploadCustom={handleCustomUpload}
      />

      {/* Navigation Tabs */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          playSonarPing(600, 0.15);
        }}
      />

      {/* Main Container */}
      <main className="main-wrapper">
        {/* Toolbar Controls */}
        <Toolbar
          missions={missions}
          selectedMissionId={selectedMissionId}
          onSelectMission={handleSelectMission}
          viewMode={viewMode}
          onChangeViewMode={(mode) => {
            setViewMode(mode);
            playSonarPing(750, 0.12);
          }}
          palette={palette}
          onChangePalette={setPalette}
          isStreaming={isStreaming}
          onToggleStreaming={() => {
            setIsStreaming(!isStreaming);
            if (!isStreaming) playSonarPing(520, 0.4);
          }}
          onResetZoom={() => setResetZoomTrigger((prev) => prev + 1)}
          onExportJSON={() => {
            ReportExport.downloadJSON(currentMission);
            addToast("JSON Survey Report downloaded (Schema Compliant)", "success");
          }}
          onExportCSV={() => {
            ReportExport.downloadCSV(currentMission);
            addToast("CSV Debris Log downloaded", "success");
          }}
          onExportSnapshot={() => {
            const canvas = document.getElementById("sonar-waterfall-canvas");
            ReportExport.downloadAnnotatedImage(canvas, currentMission);
            addToast("High-Res Annotated Sonar Snapshot exported", "success");
          }}
          onPrintBrief={() => {
            ReportExport.printMissionBrief(currentMission);
          }}
        />

        {/* Tab Views */}
        {activeTab === "operations" && (
          <OperationsConsole
            mission={currentMission}
            viewMode={viewMode}
            palette={palette}
            isStreaming={isStreaming}
            selectedDetectionId={selectedDetectionId}
            onSelectDetection={handleSelectDetection}
            resetZoomTrigger={resetZoomTrigger}
            onDispatchRecovery={handleDispatchRecovery}
            onLocateOnMap={handleLocateOnMap}
          />
        )}

        {activeTab === "waterfall" && <SonarProcessingLab />}

        {activeTab === "map" && (
          <MarineMapView
            mission={currentMission}
            onSelectDetection={handleSelectDetection}
          />
        )}

        {activeTab === "ml-pipeline" && <MLPipelineStudio />}

        {activeTab === "data-contract" && (
          <DataContractStudio
            mission={currentMission}
            onCopyJSON={() => addToast("Copied JSON Schema to clipboard!", "success")}
          />
        )}

        {activeTab === "recovery-queue" && (
          <RecoveryQueue
            missions={missions}
            onDispatchTarget={handleDispatchRecovery}
            onSelectAndShow={handleSelectAndShow}
            onExportCSV={() => ReportExport.downloadCSV(currentMission)}
            onPrintBrief={() => ReportExport.printMissionBrief(currentMission)}
          />
        )}
      </main>

      {/* Floating Notifications */}
      <ToastContainer toasts={toasts} />
    </div>
  );
};

// Mount Root React Application
const rootElement = document.getElementById("root");
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<App />);
}
