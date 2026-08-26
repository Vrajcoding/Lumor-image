/**
 * Navbar Component - Tab Switcher for React Views
 */
window.Navbar = function Navbar({ activeTab, onSelectTab }) {
  const tabs = [
    { id: "operations", label: "🛰️ Operations Console" },
    { id: "waterfall", label: "🌊 Sonar Processing Lab" },
    { id: "map", label: "🗺️ Bathymetric Sonar Map" },
    { id: "ml-pipeline", label: "🧠 ML Pipeline & Edge Studio" },
    { id: "data-contract", label: "⚙️ Data Contract & XTF Parser" },
    { id: "recovery-queue", label: "📋 Recovery Task Force Queue" }
  ];

  return (
    <nav className="nav-tab-container">
      <div className="nav-tabs-wrapper">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`nav-tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
};
