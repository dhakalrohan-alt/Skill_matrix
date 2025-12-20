"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const employees = [
  {
    id: 1,
    name: "Carlos",
    email: "carlos@igm.com",
  },
  {
    id: 2,
    name: "Marco",
    email: "marco@igm.com",
  },
  {
    id: 3,
    name: "Birbal",
    email: "birbal@igm.com",
  },
];

const skills = [
  "React",
  "Next.js",
  "JavaScript",
  "Problem Solving",
  "Communication",
];

export default function LeadEmployeesPage() {
  const router = useRouter();
  const [ratingsMap, setRatingsMap] = useState<Record<number, number | null>>(
    {}
  );

  useEffect(() => {
    const stored = JSON.parse(
      localStorage.getItem("svmRatings") || "[]"
    );

    const map: Record<number, number | null> = {};

    employees.forEach((emp) => {
      const record = stored.find(
        (r: any) =>
          r.employeeId === emp.id && r.type === "peer"
      );

      if (!record || !record.ratings) {
        map[emp.id] = null;
        return;
      }

      const total = skills.reduce(
        (sum, skill) => sum + (record.ratings[skill] ?? 0),
        0
      );

      const avg = Number((total / skills.length).toFixed(2));
      map[emp.id] = avg;
    });

    setRatingsMap(map);
  }, []);

  return (
    <div>
      <h1 className="section-title">Employees</h1>
      <p className="section-subtitle">
        View employee performance and manage tasks
      </p>

      <div className="section-card">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ fontSize: "0.85rem", color: "#c9c4d8" }}>
              <th align="left">Name</th>
              <th align="left">Email</th>
              <th align="left">Rating</th>
              <th align="left">Actions</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} style={{ borderTop: "1px solid #2b1a3d" }}>
                <td style={{ padding: "10px 0" }}>{emp.name}</td>
                <td>{emp.email}</td>

                <td>
                  {ratingsMap[emp.id] !== null ? (
                    <span
                      style={{
                        color: "#7322B5",
                        fontWeight: 600,
                      }}
                    >
                      ★ {ratingsMap[emp.id]}
                    </span>
                  ) : (
                    "N/A"
                  )}
                </td>

                <td>
                  <button
                    className="task-toggle-btn"
                    style={{ marginRight: "8px" }}
                    onClick={() =>
                      router.push(`/lead/tasks?employee=${emp.id}`)
                    }
                  >
                    Assign Task
                  </button>

                  <button
                    className="task-toggle-btn"
                    onClick={() =>
                      router.push(`/lead/svm/review?employee=${emp.id}`)
                    }
                  >
                    Overall Review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
