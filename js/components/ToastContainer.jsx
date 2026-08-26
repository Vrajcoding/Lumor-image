/**
 * ToastContainer Component - Floating Alerts
 */
window.ToastContainer = function ToastContainer({ toasts }) {
  return (
    <div id="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-item toast-${t.type}`}>
          <span className="toast-icon">{t.type === "success" ? "✓" : "ℹ"}</span>
          <span className="toast-msg">{t.message}</span>
        </div>
      ))}
    </div>
  );
};
