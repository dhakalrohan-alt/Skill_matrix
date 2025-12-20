"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export default function EmployeeHome() {
  const [modules, setModules] = useState<any[]>([]);

  useEffect(() => {
    async function loadModules() {
      if (!auth.currentUser) return;

      const snap = await getDocs(collection(db, "modules"));
      const data = snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter(
          (m: any) => m.assignedTo === auth.currentUser?.uid
        );

      setModules(data);
    }

    loadModules();
  }, []);

  return (
    <div className="employee-main">
      <h1 className="section-title">My Tasks</h1>

      <div className="task-grid">
        {modules.map((mod) => (
          <div key={mod.id} className="task-card">
            <div className="task-card-header">
              <div className="task-title">{mod.title}</div>
              <span className={`status-${mod.status}`}>
                {mod.status}
              </span>
            </div>

            <p>Deadline: {mod.deadline || "N/A"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
