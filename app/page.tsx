"use client";

import { useState } from "react";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const uid = result.user.uid;
      const userRef = doc(db, "users", uid);
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        const role =
          email === "marco@iqm.com" ? "lead" : "employee";

        await setDoc(userRef, {
          email,
          role,
          createdAt: new Date(),
        });

        router.push(role === "lead" ? "/lead" : "/home");
        return;
      }

      const { role } = snap.data();
      router.push(role === "lead" ? "/lead" : "/home");
    } catch {
      setError("Invalid email or password");
    }
  }

  async function handleForgotPassword() {
    if (!email) {
      setError("Enter your email to reset password.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      setInfo("Password reset email sent.");
    } catch {
      setError("Unable to send reset email.");
    }
  }

  return (
    <main className="welcome-page">
      <div className="welcome-container">
        {/* ---------- LEFT HERO SECTION ---------- */}
        <div className="welcome-left">
          <span className="brand-pill">
            Skill Matrix Platform
          </span>

          <h1 className="welcome-title">
            Track Skills.
            <span>Build Teams.</span>
            Grow Faster.
          </h1>

          <p className="welcome-subtitle">
            A centralized platform for employees to track
            progress and for leads to assign, evaluate, and
            grow talent effectively.
          </p>

          <ul className="welcome-points">
            <li>Module-based task tracking</li>
            <li>Skill validation & ratings</li>
            <li>Real-time progress updates</li>
            <li>Lead & employee dashboards</li>
          </ul>
        </div>

        {/* ---------- RIGHT LOGIN CARD ---------- */}
        <div className="welcome-right">
          <div className="login-card">
            <h2 className="login-title">
              Welcome back 
            </h2>
            <p className="login-subtitle">
              Login to continue to Skill Matrix
            </p>

            <form
              onSubmit={handleLogin}
              className="login-form"
            >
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
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                />
              </label>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.8rem",
                }}
              >
                <span
                  className="login-link"
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </span>

                <span
                  className="login-link"
                  onClick={() =>
                    router.push("/signup")
                  }
                >
                  Create account
                </span>
              </div>

              {error && (
                <div className="login-error">
                  {error}
                </div>
              )}

              {info && (
                <div
                  style={{
                    color: "#86efac",
                    fontSize: "0.8rem",
                    textAlign: "center",
                  }}
                >
                  {info}
                </div>
              )}

              <button
                type="submit"
                className="login-button"
              >
                Login
              </button>
            </form>

            <p className="login-footer-text">
              Secure • Scalable • Role-based access
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
