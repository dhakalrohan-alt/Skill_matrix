"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

/* ===================== TYPES ===================== */

type Attachment = {
  name: string;
  url: string;
};

type Task = {
  id: string;
  title: string;
  description: string;
  status?: "pending" | "completed";
};

type Module = {
  id: string;
  taskId: string;
  title: string;
  deadline: string;
  status?: "pending" | "completed";
  attachment?: Attachment;
};

/* ===================== COMPONENT ===================== */

export default function EmployeeTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [filter, setFilter] = useState<"pending" | "completed">("pending");

  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [downloadModule, setDownloadModule] = useState<Module | null>(null);

  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    async function fetchData() {
      if (!auth.currentUser) return;

      const taskSnap = await getDocs(
        query(
          collection(db, "tasks"),
          where("assignedTo", "==", auth.currentUser.uid)
        )
      );

      const taskData: Task[] = taskSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Task, "id">),
        status: d.data().status ?? "pending",
      }));

      setTasks(taskData);

      if (taskData.length === 0) {
        setModules([]);
        setLoading(false);
        return;
      }

      const moduleSnap = await getDocs(
        query(
          collection(db, "modules"),
          where("taskId", "in", taskData.map((t) => t.id))
        )
      );

      setModules(
        moduleSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Module, "id">),
        }))
      );

      setLoading(false);
    }

    fetchData();
  }, []);

  /* ================= MODULE COMPLETE ================= */

  async function confirmModuleCompletion() {
    if (!selectedModule || !auth.currentUser) return;

    await updateDoc(doc(db, "modules", selectedModule.id), {
      status: "completed",
      completedBy: auth.currentUser.uid,
      completedAt: new Date(),
    });

    setModules((prev) =>
      prev.map((m) =>
        m.id === selectedModule.id ? { ...m, status: "completed" } : m
      )
    );

    setSelectedModule(null);
    setShowConfirmPopup(false);
  }

  /* ================= DOWNLOAD ================= */

  function confirmDownload() {
    if (!downloadModule?.attachment) return;

    window.location.href = `/api/download?url=${encodeURIComponent(
      downloadModule.attachment.url
    )}&name=${encodeURIComponent(downloadModule.attachment.name)}`;

    setDownloadModule(null);
  }

  /* ================= RENDER ================= */

  if (loading) return <div>Loading tasks...</div>;

  const visibleTasks = tasks.filter((t) => t.status === filter);

  return (
    <>
      <h1 className="section-title">My Tasks</h1>
      <p className="section-subtitle">Tasks assigned by your lead</p>

      {/* FILTER BUTTONS */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "22px" }}>
        <button
          className="login-button"
          style={{
            background: filter === "pending" ? "#7322B5" : "#1f2937",
            flex: 1,
          }}
          onClick={() => setFilter("pending")}
        >
          Active
        </button>

        <button
          className="login-button"
          style={{
            background: filter === "completed" ? "#22c55e" : "#1f2937",
            flex: 1,
          }}
          onClick={() => setFilter("completed")}
        >
          Completed
        </button>
      </div>

      {visibleTasks.length === 0 && (
        <div className="section-card">No tasks available.</div>
      )}

      {visibleTasks.map((task) => (
        <div key={task.id} className="section-card" style={{ marginBottom: "18px" }}>
          <h3>{task.title}</h3>

          <p style={{ color: "#b4adc9", marginBottom: "12px" }}>
            {task.description}
          </p>

          {modules
            .filter((m) => m.taskId === task.id)
            .map((mod) => (
              <div
                key={mod.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px",
                  borderRadius: "8px",
                  background: "#120020",
                  marginBottom: "10px",
                }}
              >
                <div>
                  <div>{mod.title}</div>

                  <div style={{ fontSize: "0.75rem", color: "#b4adc9" }}>
                    Due: {mod.deadline}
                  </div>

                  {mod.attachment && (
                    <button
                      onClick={() => setDownloadModule(mod)}
                      style={{
                        marginTop: "6px",
                        fontSize: "0.75rem",
                        background: "transparent",
                        border: "none",
                        color: "#a78bfa",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      📎 Download {mod.attachment.name}
                    </button>
                  )}
                </div>

                {mod.status === "completed" ? (
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "999px",
                      fontSize: "0.7rem",
                      background: "rgba(34,197,94,0.2)",
                      color: "#22c55e",
                    }}
                  >
                    completed
                  </span>
                ) : (
                  <button
                    className="task-toggle-btn"
                    onClick={() => {
                      setSelectedModule(mod);
                      setShowConfirmPopup(true);
                    }}
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            ))}
        </div>
      ))}

      {/* COMPLETE CONFIRM */}
      {showConfirmPopup && selectedModule && (
        <Modal
          title="Confirm Completion"
          description="Once completed, your lead will be notified."
          confirmText="Confirm"
          confirmColor="#22c55e"
          onCancel={() => setShowConfirmPopup(false)}
          onConfirm={confirmModuleCompletion}
        />
      )}

      {/* DOWNLOAD CONFIRM */}
      {downloadModule && (
        <Modal
          title="Download File?"
          description={`Do you want to download "${downloadModule.attachment?.name}"?`}
          confirmText="Download"
          onCancel={() => setDownloadModule(null)}
          onConfirm={confirmDownload}
        />
      )}
    </>
  );
}

/* ================= MODAL ================= */

function Modal({
  title,
  description,
  onCancel,
  onConfirm,
  confirmText = "Confirm",
  confirmColor,
}: {
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmText?: string;
  confirmColor?: string;
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: "#120020",
          padding: "22px",
          borderRadius: "14px",
          width: "100%",
          maxWidth: "380px",
        }}
      >
        <h3>{title}</h3>

        <p style={{ color: "#b4adc9", marginBottom: "18px" }}>
          {description}
        </p>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button
            className="login-button"
            style={{ background: "#1f2937" }}
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            className="login-button"
            style={{ background: confirmColor ?? "#6366f1" }}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}