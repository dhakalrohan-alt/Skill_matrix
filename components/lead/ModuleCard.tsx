"use client";

import { useState } from "react";

/* ================= TYPES ================= */

export type ModuleInput = {
  title: string;
  description: string;
  deadline: string;
  assignedTo: string;
  attachment: {
    name: string;
    url: string;
  } | null;
};

type Employee = {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
};

/* ================= COMPONENT ================= */

export default function ModuleCard({
  index,
  module,
  employees,
  onChange,
  onRemove,
  onError,
}: {
  index: number;
  module: ModuleInput;
  employees: Employee[];
  onChange: (index: number, field: keyof ModuleInput, value: any) => void;
  onRemove: (index: number) => void;
  onError: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function uploadFile(file: File) {
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append(
        "upload_preset",
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
      );

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`,
        { method: "POST", body: formData }
      );

      const data = await res.json();

      if (!data.secure_url) throw new Error();

      onChange(index, "attachment", {
        name: data.original_filename,
        url: data.secure_url,
      });
    } catch {
      onError("File upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      style={{
        background: "#120020",
        padding: "18px",
        borderRadius: "14px",
        display: "grid",
        gap: "10px",
      }}
    >
      <input
        className="login-input"
        placeholder="Module name"
        value={module.title}
        onChange={(e) => onChange(index, "title", e.target.value)}
      />

      <textarea
        className="login-input"
        placeholder="Module description"
        style={{ height: "70px", resize: "none" }}
        value={module.description}
        onChange={(e) =>
          onChange(index, "description", e.target.value)
        }
      />

      <input
        type="date"
        className="login-input"
        value={module.deadline}
        onChange={(e) => onChange(index, "deadline", e.target.value)}
      />

      {/* EMPLOYEE */}
      <select
        className="login-input"
        value={module.assignedTo}
        onChange={(e) => onChange(index, "assignedTo", e.target.value)}
      >
        <option value="" disabled>
          Assign employee
        </option>
        {employees.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name || e.fullName || e.email}
          </option>
        ))}
      </select>

      {/* ATTACHMENT */}
      {!module.attachment ? (
        <label style={{ color: "#a78bfa", cursor: "pointer" }}>
          📎 Attach document
          <input
            type="file"
            hidden
            onChange={(e) =>
              e.target.files && uploadFile(e.target.files[0])
            }
          />
          {uploading && <span> Uploading...</span>}
        </label>
      ) : (
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "#a78bfa" }}>
            📎 {module.attachment.name}
          </span>
          <button
            onClick={() => onChange(index, "attachment", null)}
            style={{ color: "#ef4444", background: "none", border: "none" }}
          >
            Remove
          </button>
        </div>
      )}

      <button
        onClick={() => onRemove(index)}
        style={{
          alignSelf: "flex-end",
          border: "1px solid #ef4444",
          color: "#ef4444",
          background: "transparent",
          padding: "4px 12px",
          borderRadius: "6px",
        }}
      >
        Remove Module
      </button>
    </div>
  );
}