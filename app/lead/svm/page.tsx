"use client";

import { useState } from "react";

const employees = [
  { id: 1, name: "Carlos" },
  { id: 2, name: "Marco" },
  { id: 3, name: "Birbal" },
];

const skills = [
  "React",
  "Next.js",
  "JavaScript",
  "Problem Solving",
  "Communication",
];

export default function LeadSVMPage() {
  const [selectedEmployee, setSelectedEmployee] = useState<number | null>(null);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState("");

  function handleRate(skill: string, value: number) {
    if (submitted) return;

    setRatings((prev) => ({
      ...prev,
      [skill]: value,
    }));
  }

  function handleSubmit() {
    if (!selectedEmployee) {
      alert("Please select an employee");
      return;
    }

    const existing = JSON.parse(
      localStorage.getItem("svmRatings") || "[]"
    );

    const payload = {
      id: Date.now(),
      employeeId: selectedEmployee,
      ratings,
      type: "peer",
    };

    localStorage.setItem(
      "svmRatings",
      JSON.stringify([...existing, payload])
    );

    setSuccess("Ratings submitted successfully!");
    setSubmitted(true);
  }

  return (
    <div>
      <h1 className="section-title">Skill Validation Matrix</h1>
      <p className="section-subtitle">
        Rate your team members’ skills
      </p>

      {/* Employee selector */}
      <div className="section-card" style={{ marginBottom: "16px" }}>
        <label className="login-label">
          Select Employee
          <select
            className="login-input"
            value={selectedEmployee ?? ""}
            onChange={(e) => {
              setSelectedEmployee(Number(e.target.value));
              setRatings({});
              setSubmitted(false);
              setSuccess("");
            }}
          >
            <option value="">-- Select --</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Skills table */}
      {selectedEmployee && (
        <div className="section-card">
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ fontSize: "0.85rem", color: "#c9c4d8" }}>
                <th align="left">#</th>
                <th align="left">Skill</th>
                <th align="left">Rating</th>
                <th align="left">Points</th>
              </tr>
            </thead>

            <tbody>
              {skills.map((skill, index) => (
                <tr key={skill} style={{ borderTop: "1px solid #2b1a3d" }}>
                  <td style={{ padding: "10px 0" }}>{index + 1}</td>
                  <td>{skill}</td>
                  <td>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        onClick={() => handleRate(skill, star)}
                        style={{
                          cursor: submitted
                            ? "not-allowed"
                            : "pointer",
                          fontSize: "18px",
                          marginRight: "2px",
                          color:
                            (ratings[skill] || 0) >= star
                              ? "#7322B5"
                              : "#9ca3af",
                        }}
                      >
                        ★
                      </span>
                    ))}
                  </td>
                  <td>{ratings[skill] || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Submit button */}
          <button
            className="login-button"
            style={{
              marginTop: "16px",
              opacity: submitted ? 0.6 : 1,
              cursor: submitted ? "not-allowed" : "pointer",
            }}
            disabled={submitted}
            onClick={handleSubmit}
          >
            {submitted ? "Ratings Submitted" : "Submit Ratings"}
          </button>

          {/* Review button */}
          {submitted && (
            <button
              className="login-button"
              style={{
                marginTop: "10px",
                background: "#1f2937",
              }}
              onClick={() =>
                (window.location.href = `/lead/svm/review?employee=${selectedEmployee}`)
              }
            >
              Review Ratings
            </button>
          )}

          {success && (
            <p style={{ marginTop: "10px", color: "#86efac" }}>
              {success}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
