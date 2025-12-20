"use client";

import { useState } from "react";

type SvmMode = "self" | "peer";

type Skill = {
  id: number;
  name: string;
};

const SKILLS: Skill[] = [
  { id: 1, name: "Communication" },
  { id: 2, name: "Problem Solving" },
  { id: 3, name: "Teamwork" },
  { id: 4, name: "Time Management" },
  { id: 5, name: "Technical Knowledge" },
];

export default function SvmPage() {
  const [svmMode, setSvmMode] = useState<SvmMode>("self");

  const [selfRatings, setSelfRatings] = useState<Record<number, number>>({});
  const [peerRatings, setPeerRatings] = useState<Record<number, number>>({});

  function handleStarClick(skillId: number, rating: number) {
    if (svmMode === "self") {
      setSelfRatings((prev) => ({ ...prev, [skillId]: rating }));
    } else {
      setPeerRatings((prev) => ({ ...prev, [skillId]: rating }));
    }
  }

  function getRatingForSkill(skillId: number): number {
    return svmMode === "self"
      ? selfRatings[skillId] || 0
      : peerRatings[skillId] || 0;
  }

  return (
    <div>
      {/* Self / Peer toggle */}
      <div className="svm-toggle-row">
        <button
          className={`svm-toggle-btn ${svmMode === "self" ? "active" : ""}`}
          onClick={() => setSvmMode("self")}
        >
          Self
        </button>
        <button
          className={`svm-toggle-btn ${svmMode === "peer" ? "active" : ""}`}
          onClick={() => setSvmMode("peer")}
        >
          Peer
        </button>
      </div>

      <div className="svm-header">
        <h1 className="section-title">Skill Validation Matrix</h1>
        <p className="section-subtitle">
          {svmMode === "self"
            ? "Rate your own skills from 1 to 5 stars."
            : "Rate your peer's skills from 1 to 5 stars."}
        </p>
      </div>

      <div className="svm-table-wrapper">
        <table className="svm-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Skill</th>
              <th>Rating</th>
              <th>Skill points</th>
            </tr>
          </thead>
          <tbody>
            {SKILLS.map((skill, index) => {
              const rating = getRatingForSkill(skill.id);
              return (
                <tr key={skill.id}>
                  <td>{index + 1}</td>
                  <td>{skill.name}</td>
                  <td>
                    <div className="svm-stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={
                            "svm-star" + (star <= rating ? " filled" : "")
                          }
                          onClick={() => handleStarClick(skill.id, star)}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="svm-points">{rating}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
