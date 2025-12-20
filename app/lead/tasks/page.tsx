"use client";

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  serverTimestamp,
  getDocs,
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

/* ---------- Types ---------- */

type Employee = {
  uid: string;
  name: string;
  email: string;
};

/* ---------- Constants ---------- */

const MODULES = [
  "Project setup",
  "Login & role handling",
  "Dashboard layout",
  "Task management",
  "Testing & fixes",
];

/* ---------- Component ---------- */

export default function LeadTasksPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [modules, setModules] = useState(
    MODULES.map((m) => ({
      title: m,
      assignedTo: "",
      deadline: "",
    }))
  );

  /* ---------- Load Employees ---------- */

  useEffect(() => {
    async function loadEmployees() {
      const snap = await getDocs(collection(db, "users"));

      const data: Employee[] = snap.docs
        .map((doc) => ({
          uid: doc.id,
          ...(doc.data() as any),
        }))
        .filter((u) => u.role === "employee")
        .map((u) => ({
          uid: u.uid,
          name: u.name || u.email,
          email: u.email,
        }));

      setEmployees(data);
    }

    loadEmployees();
  }, []);

  /* ---------- Handlers ---------- */

  function updateModule(
    index: number,
    field: "assignedTo" | "deadline",
    value: string
  ) {
    setModules((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  }

  async function saveTask() {
    if (!auth.currentUser) return;

    const taskRef = await addDoc(collection(db, "tasks"), {
      title,
      createdBy: auth.currentUser.uid,
      createdAt: serverTimestamp(),
    });

    for (const mod of modules) {
      await addDoc(collection(db, "modules"), {
        taskId: taskRef.id,
        title: mod.title,
        assignedTo: mod.assignedTo,
        deadline: mod.deadline,
        status: "pending",
      });
    }

    router.push("/lead");
  }

  /* ---------- UI ---------- */

  return (
    <div className="employee-main">
      <h1 className="section-title">Assign Task</h1>
      <p className="section-subtitle">
        Assign modules to employees
      </p>

      <input
        className="login-input"
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <div className="task-grid">
        {modules.map((mod, i) => (
          <div key={i} className="task-card">
            <strong>{mod.title}</strong>

            <select
              className="login-input"
              value={mod.assignedTo}
              onChange={(e) =>
                updateModule(i, "assignedTo", e.target.value)
              }
            >
              <option value="">Select employee</option>
              {employees.map((emp) => (
                <option key={emp.uid} value={emp.uid}>
                  {emp.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              className="login-input"
              value={mod.deadline}
              onChange={(e) =>
                updateModule(i, "deadline", e.target.value)
              }
            />
          </div>
        ))}
      </div>

      <button className="login-button" onClick={saveTask}>
        Save Task
      </button>
    </div>
  );
}
