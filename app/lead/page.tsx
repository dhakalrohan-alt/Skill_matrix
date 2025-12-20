"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";

/* ---------- Types ---------- */

type Module = {
  id: string;
  taskId: string;
  title: string;
  assignedTo: string;
  deadline?: string;
  status: string;
};

type Task = {
  id: string;
  title: string;
  createdBy: string;
  modules: Module[];
};

/* ---------- Component ---------- */

export default function LeadDashboard() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [userMap, setUserMap] = useState<Record<string, string>>(
    {}
  );

  useEffect(() => {
    async function loadDashboard() {
      const taskSnap = await getDocs(collection(db, "tasks"));
      const moduleSnap = await getDocs(collection(db, "modules"));
      const userSnap = await getDocs(collection(db, "users"));

      const users: Record<string, string> = {};
      userSnap.docs.forEach((doc) => {
        const data = doc.data();
        users[doc.id] = data.name || data.email;
      });

      setUserMap(users);

      const modules: Module[] = moduleSnap.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Module, "id">),
      }));

      const tasksData: Task[] = taskSnap.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Task, "id" | "modules">),
        modules: [],
      }));

      tasksData.forEach((task) => {
        task.modules = modules.filter(
          (m) => m.taskId === task.id
        );
      });

      setTasks(tasksData);
    }

    loadDashboard();
  }, []);

  return (
    <div className="employee-main">
      <h1 className="section-title">Lead Dashboard</h1>
      <p className="section-subtitle">
        Task overview and assignments
      </p>

      {tasks.length === 0 ? (
        <div className="section-card" style={{ textAlign: "center" }}>
          <h3>No tasks assigned yet</h3>
          <button
            className="login-button"
            onClick={() => router.push("/lead/tasks")}
          >
            Assign Task
          </button>
        </div>
      ) : (
        tasks.map((task) => (
          <div key={task.id} className="section-card">
            <h2 style={{ marginBottom: "12px" }}>
              {task.title}
            </h2>

            <div className="task-grid">
              {task.modules.map((mod) => (
                <div key={mod.id} className="task-card">
                  <div className="task-card-header">
                    <div className="task-title">{mod.title}</div>
                    <span
                      className={`task-status-badge status-${String(
                        mod.status
                      )}`}
                    >
                      {String(mod.status)}
                    </span>
                  </div>

                  <p className="task-description">
                    Assigned module
                  </p>

                  <div className="task-footer">
                    <span className="task-deadline-label">
                      Deadline:
                    </span>
                    <span className="task-deadline">
                      {mod.deadline || "N/A"}
                    </span>
                  </div>

                  <hr style={{ margin: "10px 0", opacity: 0.2 }} />

                  <p style={{ fontSize: "0.85rem" }}>
                    <strong>Employee:</strong>{" "}
                    {userMap[mod.assignedTo] ||
                      "Unassigned"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
      
    </div>
  );
}
