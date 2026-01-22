"use client";

import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";

/* ================= TYPES ================= */

type Employee = {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  role: string;
};

type ModuleInput = {
  title: string;
  description: string;
  deadline: string;
  assignedTo: string;
  attachment: null | {
    name: string;
    url: string;
  };
};

/* ================= PAGE ================= */

export default function LeadTasksPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [modules, setModules] = useState<ModuleInput[]>([]);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  /* ================= FETCH EMPLOYEES ================= */

  useEffect(() => {
    async function fetchEmployees() {
      const snap = await getDocs(collection(db, "users"));
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as Employee))
        .filter((u) => u.role === "employee");

      setEmployees(list);
    }

    fetchEmployees();
  }, []);

  /* ================= MODULE HANDLERS ================= */

  function addModule() {
    setModules([
      ...modules,
      {
        title: "",
        description: "",
        deadline: "",
        assignedTo: "",
        attachment: null,
      },
    ]);
  }

  function updateModule(
    index: number,
    field: keyof ModuleInput,
    value: any
  ) {
    const updated = [...modules];
    updated[index][field] = value;
    setModules(updated);
  }

  function removeModule(index: number) {
    setModules(modules.filter((_, i) => i !== index));
  }

  /* ================= CLOUDINARY UPLOAD ================= */

  async function uploadFile(file: File, index: number) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append(
        "upload_preset",
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
      );

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      updateModule(index, "attachment", {
        name: data.original_filename,
        url: data.secure_url,
      });
    } catch {
      setError("File upload failed");
    }
  }

  /* ================= CREATE TASK ================= */

  async function createTask() {
    if (!title || modules.length === 0) {
      setError("Task title and at least one module required");
      return;
    }

    if (modules.some((m) => !m.assignedTo)) {
      setError("Each module must be assigned to an employee");
      return;
    }

    setLoading(true);

    const taskRef = await addDoc(collection(db, "tasks"), {
      title,
      description,
      createdBy: auth.currentUser?.uid,
      createdAt: serverTimestamp(),
    });

    for (const mod of modules) {
      await addDoc(collection(db, "modules"), {
        taskId: taskRef.id,
        title: mod.title,
        description: mod.description,
        deadline: mod.deadline,
        assignedTo: mod.assignedTo,
        attachment: mod.attachment,
        status: "pending",
      });
    }

    setTitle("");
    setDescription("");
    setModules([]);
    setLoading(false);
    setSuccess(true);
  }

  /* ================= UI ================= */

  return (
    <>
      <h1 className="section-title">Assign Task</h1>
      <p className="section-subtitle">
        Create tasks and assign individual modules to employees
      </p>

      <div
        className="section-card"
        style={{
          maxWidth: "820px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        {/* TASK INFO */}
        <input
          className="login-input"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className="login-input"
          placeholder="Task description"
          style={{ height: "90px", resize: "none" }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* MODULES */}
        {modules.map((mod, i) => (
          <div
            key={i}
            style={{
              background: "#120020",
              borderRadius: "14px",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <input
              className="login-input"
              placeholder="Module title"
              value={mod.title}
              onChange={(e) =>
                updateModule(i, "title", e.target.value)
              }
            />

            <textarea
              className="login-input"
              placeholder="Module description"
              style={{ height: "70px", resize: "none" }}
              value={mod.description}
              onChange={(e) =>
                updateModule(i, "description", e.target.value)
              }
            />

            <div style={{ display: "flex", gap: "10px" }}>
              <input
                type="date"
                className="login-input"
                value={mod.deadline}
                onChange={(e) =>
                  updateModule(i, "deadline", e.target.value)
                }
              />

              <select
                className="login-input"
                value={mod.assignedTo}
                onChange={(e) =>
                  updateModule(i, "assignedTo", e.target.value)
                }
              >
                <option value="">Assign employee</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name || e.fullName || e.email}
                  </option>
                ))}
              </select>
            </div>

            {/* ATTACHMENT */}
            {!mod.attachment ? (
              <label style={{ fontSize: "0.8rem", color: "#a78bfa" }}>
                📎 Attach document
                <input
                  type="file"
                  hidden
                  onChange={(e) =>
                    e.target.files &&
                    uploadFile(e.target.files[0], i)
                  }
                />
              </label>
            ) : (
              <div
                style={{
                  fontSize: "0.8rem",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ color: "#a78bfa" }}>
                  📎 {mod.attachment.name}
                </span>
                <button
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#ef4444",
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    updateModule(i, "attachment", null)
                  }
                >
                  Remove
                </button>
              </div>
            )}

            <button
              onClick={() => removeModule(i)}
              style={{
                alignSelf: "flex-end",
                background: "transparent",
                border: "1px solid #ef4444",
                color: "#ef4444",
                padding: "4px 12px",
                borderRadius: "6px",
                fontSize: "0.75rem",
              }}
            >
              Remove Module
            </button>
          </div>
        ))}

        <button
          className="login-button"
          style={{ background: "#1f2937" }}
          onClick={addModule}
        >
          + Add Module
        </button>

        <button
          className="login-button"
          disabled={loading}
          onClick={createTask}
        >
          {loading ? "Creating..." : "Create Task"}
        </button>
      </div>

      {error && (
        <SimpleModal
          title="Error"
          message={error}
          onClose={() => setError("")}
        />
      )}

      {success && (
        <SimpleModal
          title="Success"
          message="Task and modules assigned successfully"
          onClose={() => setSuccess(false)}
        />
      )}
    </>
  );
}

/* ================= MODAL ================= */

function SimpleModal({
  title,
  message,
  onClose,
}: {
  title: string;
  message: string;
  onClose: () => void;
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
        <p style={{ color: "#b4adc9" }}>{message}</p>
        <button className="login-button" onClick={onClose}>
          OK
        </button>
      </div>
    </div>
  );
}