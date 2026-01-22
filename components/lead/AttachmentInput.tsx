"use client";

import { Paperclip, X } from "lucide-react";

export default function AttachmentInput({
  file,
  onChange,
}: {
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <label style={{ cursor: "pointer", display: "flex" }}>
        {file ? (
          <X size={18} color="#ef4444" />
        ) : (
          <Paperclip size={18} />
        )}

        <input
          type="file"
          hidden
          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              onChange(e.target.files[0]);
            }
          }}
        />
      </label>

      {file && (
        <span
          style={{
            fontSize: "0.75rem",
            color: "#b4adc9",
            maxWidth: "160px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {file.name}
        </span>
      )}

      {file && (
        <button
          onClick={() => onChange(null)}
          style={{
            background: "transparent",
            border: "none",
            color: "#ef4444",
            cursor: "pointer",
          }}
        >
          Remove
        </button>
      )}
    </div>
  );
}