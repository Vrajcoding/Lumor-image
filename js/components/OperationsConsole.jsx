/**
 * OperationsConsole Component - Master View combining SonarCanvas and TargetInspector
 */
window.OperationsConsole = function OperationsConsole({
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

  return (
    <div className="operations-grid">
      <SonarCanvas
        mission={mission}
        viewMode={viewMode}
        palette={palette}
        isStreaming={isStreaming}
        selectedDetectionId={selectedDetectionId}
        onSelectDetection={onSelectDetection}
        resetZoomTrigger={resetZoomTrigger}
      />

      <TargetInspector
        detection={selectedDetection}
        onDispatchRecovery={onDispatchRecovery}
        onLocateOnMap={onLocateOnMap}
      />
    </div>
  );
};
