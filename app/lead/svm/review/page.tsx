"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const employees: Record<number, string> = {
  1: "Carlos Mendes",
  2: "Marco",
  3: "Birbal",
};

const skills = [
  "React",
  "Next.js",
  "JavaScript",
  "Problem Solving",
  "Communication",
];

export default function ReviewRatingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const employeeParam = searchParams.get("employee");
  const employeeId = employeeParam ? Number(employeeParam) : null;

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [average, setAverage] = useState<number | null>(null);

  useEffect(() => {
    if (!employeeId) return;

    const stored = JSON.parse(
      localStorage.getItem("svmRatings") || "[]"
    );

    const record = stored.find(
      (r: any) =>
        r.employeeId === employeeId && r.type === "peer"
    );

    // ✅ SAFETY CHECK
    if (!record || !record.ratings) {
      setRatings({});
      setAverage(null);
      return;
    }

    setRatings(record.ratings);

    // Calculate average safely
    const total = skills.reduce(
      (sum, skill) => sum + (record.ratings[skill] ?? 0),
      0
    );

    const avg = Number((total / skills.length).toFixed(2));
    setAverage(avg);
  }, [employeeId]);

  // 🚫 Missing employee param
  if (!employeeId) {
    return (
      <div className="section-card">
        <p>Invalid employee selected.</p>
        <button
          className="login-button"
          style={{ marginTop: "10px" }}
          onClick={() => router.push("/lead/svm")}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="section-title">Review Ratings</h1>
      <p className="section-subtitle">
        {employees[employeeId] || "Employee"}
      </p>

      {/* Summary */}
      <div className="section-card" style={{ marginBottom: "16px" }}>
        <strong>Average Rating:</strong>{" "}
        {average !== null ? average : "N/A"}
      </div>

      {/* Details */}
      <div className="section-card">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ fontSize: "0.85rem", color: "#c9c4d8" }}>
              <th>#</th>
              <th>Skill</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((skill, index) => (
              <tr key={skill} style={{ borderTop: "1px solid #2b1a3d" }}>
                <td>{index + 1}</td>
                <td>{skill}</td>
                <td>{ratings[skill] ?? "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
