"use client";
import LogoutButton from "@/components/LogoutButton";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function LeadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(path + "/");

  return (
    <main className="employee-shell">
      {/* Sidebar */}
      <aside className="employee-sidebar">
        <div>
          <div className="employee-logo">
            <div className="employee-logo-mark">L</div>
            <div>
              <div className="employee-logo-title">IGM Portal</div>
              <div className="employee-logo-subtitle">Lead</div>
            </div>
          </div>

          <nav className="employee-nav">
            <Link
              href="/lead"
              className={`employee-nav-item ${
                isActive("/lead") ? "active" : ""
              }`}
            >
              Dashboard
            </Link>

            <Link
              href="/lead/employees"
              className={`employee-nav-item ${
                isActive("/lead/employees") ? "active" : ""
              }`}
            >
              Employees
            </Link>

            <Link
              href="/lead/tasks"
              className={`employee-nav-item ${
                isActive("/lead/tasks") ? "active" : ""
              }`}
            >
              Tasks
            </Link>

            <Link
              href="/lead/svm"
              className={`employee-nav-item ${
                isActive("/lead/svm") ? "active" : ""
              }`}
            >
              SVM
            </Link>
          </nav>
        </div>

        <div className="employee-sidebar-footer">
          <span className="employee-user-label">Logged in as</span>
          <span className="employee-user-name">Lead</span>
        </div>
      </aside>

      {/* Main content */}
      <section className="employee-main">{children}</section>
    </main>
  );
}
