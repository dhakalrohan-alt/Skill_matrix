"use client";

import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name || !email || !password || !confirm) {
      setError("Please fill all fields.");
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await setDoc(doc(db, "users", result.user.uid), {
        name,
        email,
        role: "employee",
        createdAt: new Date(),
      });

      router.push("/home");
    } catch {
      setError("Signup failed. Try a stronger password.");
    }
  }

  return (
    <main className="welcome-page">
      <div className="welcome-container">
        {/* ---------- LEFT TEXT ---------- */}
        <div className="welcome-left">
          <span className="brand-pill">
            Join Skill Matrix
          </span>

          <h1 className="welcome-title">
            Create your
            <span>Skill Profile</span>
          </h1>

          <p className="welcome-subtitle">
            Track progress, receive tasks, and grow your
            professional skillset through guided modules.
          </p>

          <ul className="welcome-points">
            <li>Task-based learning</li>
            <li>Skill validation</li>
            <li>Lead feedback & ratings</li>
            <li>Career growth tracking</li>
          </ul>
        </div>

        {/* ---------- SIGNUP CARD ---------- */}
        <div className="welcome-right">
          <div className="login-card">
            <h2 className="login-title">
              Create Account
            </h2>
            <p className="login-subtitle">
              Start your journey today
            </p>

            <form
              onSubmit={handleSignup}
              className="login-form"
            >
              <label className="login-label">
                Full Name
                <input
                  className="login-input"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                />
              </label>

              <label className="login-label">
                Email
                <input
                  className="login-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                />
              </label>

              <label className="login-label">
                Password
                <input
                  className="login-input"
                  type="password"
                  placeholder="Create password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                />
              </label>

              <label className="login-label">
                Confirm Password
                <input
                  className="login-input"
                  type="password"
                  placeholder="Repeat password"
                  value={confirm}
                  onChange={(e) =>
                    setConfirm(e.target.value)
                  }
                />
              </label>

              {error && (
                <div className="login-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-button"
              >
                Sign Up
              </button>

              <p className="login-footer-text">
                Already have an account?{" "}
                <span
                  className="login-link"
                  onClick={() => router.push("/")}
                >
                  Login
                </span>
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
