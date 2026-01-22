"use client";

export default function TaskModal({
  title,
  description,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  hideCancel = false,
}: {
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel?: () => void;
  confirmText?: string;
  hideCancel?: boolean;
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: "#120020",
          padding: "24px",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "380px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <h3>{title}</h3>
        <p style={{ color: "#b4adc9", fontSize: "0.9rem" }}>
          {description}
        </p>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          {!hideCancel && (
            <button
              className="login-button"
              style={{ background: "#1f2937" }}
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
          <button className="login-button" onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}