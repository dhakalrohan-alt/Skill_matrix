"use client";

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface ModuleInput {
  title: string;
  deadline: string;
}

export default function LeadTaskPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [employees, setEmployees] = useState<any[]>([]);
  const [employeeId, setEmployeeId] = useState("");
  const [moduleCount, setModuleCount] = useState(0);
  const [modules, setModules] = useState<ModuleInput[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch only employees
  useEffect(() => {
    async function fetchEmployees() {
      const q = query(
        collection(db, "users"),
        where("role", "==", "employee")
      );
      const snap = await getDocs(q);
      setEmployees(
        snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    }
    fetchEmployees();
  }, []);

  // Handle module count
  function handleModuleCountChange(count: number) {
    if (count < 1) {
      setModules([]);
      setModuleCount(0);
      return;
    }

    setModuleCount(count);
    setModules(
      Array.from({ length: count }, () => ({
        title: "",
        deadline: "",
      }))
    );
  }

  // Update module fields
  function updateModule(
    index: number,
    field: "title" | "deadline",
    value: string
  ) {
    const updated = [...modules];
    updated[index][field] = value;
    setModules(updated);
  }

  async function assignTask() {
    if (!title || !description || !employeeId || modules.length === 0) {
      alert("Please complete all fields");
      return;
    }

    for (const mod of modules) {
      if (!mod.title || !mod.deadline) {
        alert("All modules must have description and deadline");
        return;
      }
    }

    try {
      setLoading(true);

      // Create task
      const taskRef = await addDoc(collection(db, "tasks"), {
        title,
        description,
        assignedTo: employeeId,
        status: "assigned",
        createdBy: auth.currentUser?.uid,
        createdAt: serverTimestamp(),
      });

      // Create modules
      for (const mod of modules) {
        await addDoc(collection(db, "modules"), {
          taskId: taskRef.id,
          title: mod.title,
          deadline: mod.deadline,
          status: "pending",
        });
      }

      // Reset form
      setTitle("");
      setDescription("");
      setEmployeeId("");
      setModuleCount(0);
      setModules([]);

      alert("Task assigned successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to assign task");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Page Header */}
      <div style={{ marginBottom: "24px" }}>
        <h1 className="section-title">Assign Task</h1>
        <p className="section-subtitle">
          Create tasks with custom modules and deadlines
        </p>
      </div>

      {/* Task Card */}
      <div
        className="section-card"
        style={{
          maxWidth: "640px",
          padding: "24px",
        }}
      >
        {/* Task Name */}
        <div style={{ marginBottom: "18px" }}>
          <label className="login-label">Task Name</label>
          <input
            className="login-input"
            style={{ width: "100%" }}
            placeholder="e.g. Build Employee Dashboard"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Task Description */}
        <div style={{ marginBottom: "18px" }}>
          <label className="login-label">Task Description</label>
          <textarea
            className="login-input"
            style={{ width: "100%", minHeight: "100px" }}
            placeholder="Describe the task clearly"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Assign To */}
        <div style={{ marginBottom: "18px" }}>
          <label className="login-label">Assign To</label>
          <select
            className="login-input"
            style={{ width: "100%" }}
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
          >
            <option value="">Select employee</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.email}
              </option>
            ))}
          </select>
        </div>

        {/* Module Count */}
        <div style={{ marginBottom: "24px" }}>
          <label className="login-label">Number of Modules</label>
          <input
            type="number"
            min={1}
            className="login-input"
            style={{ width: "100%" }}
            value={moduleCount || ""}
            onChange={(e) =>
              handleModuleCountChange(Number(e.target.value))
            }
          />
        </div>

        {/* Modules */}
        {modules.map((mod, index) => (
          <div
            key={index}
            style={{
              marginBottom: "20px",
              padding: "16px",
              borderRadius: "12px",
              background: "#120020",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              style={{
                fontSize: "0.85rem",
                fontWeight: 600,
                marginBottom: "12px",
                color: "#c4b5fd",
              }}
            >
              Module {index + 1}
            </div>

            <div style={{ marginBottom: "12px" }}>
              <input
                className="login-input"
                style={{ width: "100%" }}
                placeholder="Module description"
                value={mod.title}
                onChange={(e) =>
                  updateModule(index, "title", e.target.value)
                }
              />
            </div>

            <div>
              <input
                type="date"
                className="login-input"
                style={{ width: "100%" }}
                value={mod.deadline}
                onChange={(e) =>
                  updateModule(index, "deadline", e.target.value)
                }
              />
            </div>
          </div>
        ))}

        {/* Submit */}
        <button
          className="login-button"
          style={{ width: "100%", marginTop: "16px" }}
          onClick={assignTask}
          disabled={loading}
        >
          {loading ? "Assigning..." : "Assign Task"}
        </button>
      </div>
    </>
  );
}
