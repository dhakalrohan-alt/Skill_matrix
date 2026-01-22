"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ================= TYPES ================= */

type Task = {
  id: string;
  title: string;
  description?: string;
  status?: "pending" | "completed";
};

type Module = {
  id: string;
  taskId: string;
  title: string;
  deadline: string;
  status?: "pending" | "completed";
  attachment?: {
    name: string;
    url: string;
  };
};

/* ================= PAGE ================= */

export default function LeadDashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [filter, setFilter] = useState<"pending" | "completed">("pending");

  const [actionTask, setActionTask] = useState<Task | null>(null);
  const [moduleToRemove, setModuleToRemove] = useState<Module | null>(null);
  const [step, setStep] = useState<
    "choose" | "selectModule" | "confirmTask" | "confirmModule" | null
  >(null);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    async function fetchData() {
      const taskSnap = await getDocs(collection(db, "tasks"));

      const taskData: Task[] = taskSnap.docs.map((docSnap) => {
        const data = docSnap.data() as Omit<Task, "id">;
        return {
          id: docSnap.id,
          ...data,
          status: data.status ?? "pending",
        };
      });

      setTasks(taskData);

      if (taskData.length === 0) {
        setModules([]);
        return;
      }

      const moduleSnap = await getDocs(
        query(
          collection(db, "modules"),
          where(
            "taskId",
            "in",
            taskData.map((t) => t.id)
          )
        )
      );

      setModules(
        moduleSnap.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<Module, "id">),
        }))
      );
    }

    fetchData();
  }, []);

  /* ================= AUTO TASK RECONCILIATION ================= */

  useEffect(() => {
    async function reconcileTasks() {
      for (const task of tasks) {
        const relatedModules = modules.filter(
          (m) => m.taskId === task.id
        );

        // Remove task if all modules removed
        if (relatedModules.length === 0) {
          await deleteDoc(doc(db, "tasks", task.id));
          setTasks((prev) => prev.filter((t) => t.id !== task.id));
          continue;
        }

        const allCompleted = relatedModules.every(
          (m) => m.status === "completed"
        );

        const newStatus: "pending" | "completed" =
          allCompleted ? "completed" : "pending";

        if (task.status !== newStatus) {
          await updateDoc(doc(db, "tasks", task.id), {
            status: newStatus,
          });

          setTasks((prev) =>
            prev.map((t) =>
              t.id === task.id ? { ...t, status: newStatus } : t
            )
          );
        }
      }
    }

    if (tasks.length) reconcileTasks();
  }, [modules]);

  /* ================= DELETE HANDLERS ================= */

  async function deleteTask() {
    if (!actionTask) return;

    await deleteDoc(doc(db, "tasks", actionTask.id));
    setTasks((prev) => prev.filter((t) => t.id !== actionTask.id));
    setModules((prev) => prev.filter((m) => m.taskId !== actionTask.id));
    resetPopup();
  }

  async function deleteModule() {
    if (!moduleToRemove) return;

    await deleteDoc(doc(db, "modules", moduleToRemove.id));
    setModules((prev) => prev.filter((m) => m.id !== moduleToRemove.id));
    resetPopup();
  }

  function resetPopup() {
    setActionTask(null);
    setModuleToRemove(null);
    setStep(null);
  }

  const filteredTasks = tasks.filter(
    (t) => (t.status ?? "pending") === filter
  );

  /* ================= UI ================= */

  return (
    <>
      <h1 className="section-title">Lead Dashboard</h1>
      <p className="section-subtitle">
        Assigned tasks with module breakdown
      </p>

      {/* FILTER BUTTONS */}
      <div style={{ display: "flex", gap: "14px", marginBottom: "24px" }}>
        <button
          className="login-button"
          style={{
            background: filter === "pending" ? "#7322B5" : "#1f2937",
            flex: 1,
          }}
          onClick={() => setFilter("pending")}
        >
          Pending Tasks
        </button>

        <button
          className="login-button"
          style={{
            background: filter === "completed" ? "#22c55e" : "#1f2937",
            flex: 1,
          }}
          onClick={() => setFilter("completed")}
        >
          Completed Tasks
        </button>
      </div>

      {filteredTasks.length === 0 && (
        <div className="section-card">
          No {filter} tasks found.
        </div>
      )}

      {filteredTasks.map((task) => (
        <div key={task.id} className="section-card">
          {/* TASK HEADER */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "10px",
            }}
          >
            <strong>{task.title}</strong>

            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: "999px",
                  fontSize: "0.72rem",
                  background:
                    task.status === "completed"
                      ? "rgba(34,197,94,0.2)"
                      : "rgba(250,204,21,0.2)",
                  color:
                    task.status === "completed"
                      ? "#22c55e"
                      : "#facc15",
                }}
              >
                {task.status}
              </span>

              <button
                onClick={() => {
                  setActionTask(task);
                  setStep("choose");
                }}
                style={{
                  background: "transparent",
                  border: "1px solid #ef4444",
                  color: "#ef4444",
                  borderRadius: "8px",
                  padding: "4px 10px",
                  fontSize: "0.75rem",
                }}
              >
                Remove
              </button>
            </div>
          </div>

          {/* DESCRIPTION */}
          {task.description && (
            <div
              style={{
                fontSize: "0.85rem",
                color: "#b4adc9",
                marginBottom: "10px",
              }}
            >
              {task.description}
            </div>
          )}

          {/* MODULES */}
          {modules
            .filter((m) => m.taskId === task.id)
            .map((mod) => (
              <div
                key={mod.id}
                style={{
                  background: "#120020",
                  padding: "10px",
                  borderRadius: "8px",
                  marginBottom: "6px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  {mod.attachment && (
                    <span
                      title={mod.attachment.name}
                      style={{
                        fontSize: "1rem",
                        color: "#8b5cf6", // Pin color
                      }}
                    >
                      📎
                    </span>
                  )}
                  <span>{mod.title}</span>
                </div>

                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      padding: "2px 8px",
                      borderRadius: "999px",
                      background:
                        mod.status === "completed"
                          ? "rgba(34,197,94,0.2)"
                          : "rgba(250,204,21,0.2)",
                      color:
                        mod.status === "completed"
                          ? "#22c55e"
                          : "#facc15",
                    }}
                  >
                    {mod.status ?? "pending"}
                  </span>

                  <span style={{ fontSize: "0.75rem" }}>
                    Due: {mod.deadline}
                  </span>
                </div>
              </div>
            ))}
        </div>
      ))}

      {/* POPUPS */}
      {step && (
        <Modal>
          {step === "choose" && (
            <>
              <h3>Remove options</h3>
              <button
                className="login-button"
                onClick={() => setStep("confirmTask")}
              >
                Remove whole task
              </button>
              <button
                className="login-button"
                style={{ background: "#1f2937" }}
                onClick={() => setStep("selectModule")}
              >
                Remove a module
              </button>
            </>
          )}

          {step === "selectModule" &&
            modules
              .filter((m) => m.taskId === actionTask?.id)
              .map((m) => (
                <button
                  key={m.id}
                  className="login-button"
                  onClick={() => {
                    setModuleToRemove(m);
                    setStep("confirmModule");
                  }}
                >
                  {m.title}
                </button>
              ))}

          {step === "confirmTask" && (
            <>
              <h3>Are you sure?</h3>
              <p>This will remove the entire task and its modules.</p>
              <button
                className="login-button"
                style={{ background: "#ef4444" }}
                onClick={deleteTask}
              >
                Yes, remove task
              </button>
            </>
          )}

          {step === "confirmModule" && (
            <>
              <h3>Are you sure?</h3>
              <p>This will remove the selected module.</p>
              <button
                className="login-button"
                style={{ background: "#ef4444" }}
                onClick={deleteModule}
              >
                Yes, remove module
              </button>
            </>
          )}

          <button
            className="login-button"
            style={{ background: "#1f2937" }}
            onClick={resetPopup}
          >
            Cancel
          </button>
        </Modal>
      )}
    </>
  );
}

/* ================= MODAL ================= */

function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
    >
      <div
        style={{
          background: "#120020",
          borderRadius: "14px",
          padding: "22px",
          width: "100%",
          maxWidth: "380px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {children}
      </div>
    </div>
  );
}