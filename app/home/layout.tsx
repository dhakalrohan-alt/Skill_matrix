"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import LogoutButton from "@/components/LogoutButton";

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/home") return pathname === "/home";
    return pathname.startsWith(href);
  };

  return (
    <AuthGuard role="employee">
      <main className="employee-shell">
        <aside className="employee-sidebar">
          <div>
            <div className="employee-logo">
              <div className="employee-logo-mark">S</div>
              <div>
                <div className="employee-logo-title">IGM Portal</div>
                <div className="employee-logo-subtitle">Employee</div>
              </div>
            </div>

            <nav className="employee-nav">
              <Link
                href="/home"
                className={`employee-nav-item ${
                  isActive("/home") ? "active" : ""
                }`}
              >
                Tasks
              </Link>

              <Link
                href="/home/svm"
                className={`employee-nav-item ${
                  isActive("/home/svm") ? "active" : ""
                }`}
              >
                SVM
              </Link>

              <Link
                href="/home/leaderboard"
                className={`employee-nav-item ${
                  isActive("/home/leaderboard") ? "active" : ""
                }`}
              >
                Leaderboard
              </Link>

              <Link
                href="/home/activity"
                className={`employee-nav-item ${
                  isActive("/home/activity") ? "active" : ""
                }`}
              >
                Activity Progress
              </Link>
            </nav>
          </div>

          {/* Footer */}
          <div className="employee-sidebar-footer">
            <span className="employee-user-label">Logged in as</span>
            <span className="employee-user-name">Carlos</span>

            {/* Logout */}
            <div style={{ marginTop: "10px" }}>
              <LogoutButton />
            </div>
          </div>
        </aside>

        <section className="employee-main">{children}</section>
      </main>
    </AuthGuard>
  );
}
