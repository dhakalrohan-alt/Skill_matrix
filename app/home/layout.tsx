"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function HomeLayout({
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

        <div className="employee-sidebar-footer">
          <span className="employee-user-label">Logged in as</span>
          <span className="employee-user-name">Carlos</span>
        </div>
      </aside>

      <section className="employee-main">{children}</section>
    </main>
  );
}
