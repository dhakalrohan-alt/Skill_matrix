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

interface Task {
  id: string;
  title: string;
  description: string;
  status?: "pending" | "completed";
}

interface Module {
  id: string;
  taskId: string;
  title: string;
  deadline: string;
}

export default function EmployeeTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!auth.currentUser) return;

      // Fetch tasks assigned to employee
      const taskQuery = query(
        collection(db, "tasks"),
        where("assignedTo", "==", auth.currentUser.uid)
      );
      const taskSnap = await getDocs(taskQuery);

      const taskList = taskSnap.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Task, "id">),
      }));

      // Fetch modules
      const taskIds = taskList.map((t) => t.id);

      let moduleList: Module[] = [];
      if (taskIds.length > 0) {
        const moduleQuery = query(
          collection(db, "modules"),
          where("taskId", "in", taskIds)
        );
        const moduleSnap = await getDocs(moduleQuery);
        moduleList = moduleSnap.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Module, "id">),
        }));
      }

      setTasks(taskList);
      setModules(moduleList);
      setLoading(false);
    }

    fetchData();
  }, []);

  async function updateTaskStatus(
    taskId: string,
    status: "pending" | "completed"
  ) {
    try {
      await updateDoc(doc(db, "tasks", taskId), { status });

      // Update UI immediately
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, status } : task
        )
      );
    } catch (error) {
      console.error(error);
      alert("Failed to update task status");
    }
  }

  if (loading) {
    return <div>Loading tasks...</div>;
  }

  if (tasks.length === 0) {
    return <div className="section-card">No tasks assigned yet.</div>;
  }

  return (
    <>
      <h1 className="section-title">My Tasks</h1>
      <p className="section-subtitle">
        Tasks assigned to you by your lead
      </p>

      {tasks.map((task) => (
        <div
          key={task.id}
          className="section-card"
          style={{ marginBottom: "18px" }}
        >
          {/* Task Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "6px",
            }}
          >
            <h3>{task.title}</h3>

            <span
              style={{
                fontSize: "0.75rem",
                padding: "4px 10px",
                borderRadius: "999px",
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
              {task.status ?? "pending"}
            </span>
          </div>

          <p style={{ marginBottom: "12px", color: "#b4adc9" }}>
            {task.description}
          </p>

          {/* Modules */}
          <div style={{ marginBottom: "14px" }}>
            {modules
              .filter((m) => m.taskId === task.id)
              .map((mod) => (
                <div
                  key={mod.id}
                  style={{
                    padding: "10px",
                    marginBottom: "8px",
                    borderRadius: "8px",
                    background: "#120020",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>{mod.title}</span>
                  <span style={{ fontSize: "0.75rem" }}>
                    Due: {mod.deadline}
                  </span>
                </div>
              ))}
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              className="task-toggle-btn"
              onClick={() => updateTaskStatus(task.id, "pending")}
              disabled={task.status === "pending"}
            >
              Mark Pending
            </button>

            <button
              className="task-toggle-btn"
              style={{
                background: "#22c55e",
              }}
              onClick={() => updateTaskStatus(task.id, "completed")}
              disabled={task.status === "completed"}
            >
              Mark Completed
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
