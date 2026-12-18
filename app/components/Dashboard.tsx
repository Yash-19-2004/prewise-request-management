
"use client";

import { useEffect, useState } from "react";

import type { Request } from "../types/request";

import StatsCards from "./StatsCards";
import RequestForm from "./RequestForm";
import RequestTable from "./RequestTable";

type Role = "Creator" | "Reviewer";

export default function Dashboard() {
  const [role, setRole] = useState<Role>("Creator");
  const [requests, setRequests] = useState<Request[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUser = "Yash";

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/requests");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch requests");
        }

        setRequests(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  const handleCreate = async (
    title: string,
    description: string,
    category: string | null = null,
    priority: "Low" | "Medium" | "High" | null = null,
    summary: string | null = null
  ) => {
    try {
      setError("");

      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          createdBy: currentUser,
          category,
          priority,
          summary,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create request");
      }

      setRequests((previous) => [result.data, ...previous]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create request"
      );
      throw err;
    }
  };

  const handleStatusUpdate = async (
    id: string,
    status: "Submitted" | "Approved" | "Rejected" | "Cancelled"
  ) => {
    try {
      setError("");

      const response = await fetch("/api/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          role,
          user: currentUser,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update request");
      }

      setRequests((previous) =>
        previous.map((request) => (request.id === id ? result.data : request))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update request"
      );
    }
  };

  const visibleRequests = requests.filter((request) =>
    role === "Reviewer"
      ? request.status === "Submitted"
      : request.createdBy === currentUser
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 border-r border-slate-200 bg-white p-6 md:block">
          <h1 className="text-2xl font-bold text-indigo-600">RequestFlow</h1>
          <p className="mt-1 text-sm text-slate-400">
            Request Management System
          </p>

          <nav className="mt-10 space-y-3">
            <div className="rounded-lg bg-indigo-50 px-4 py-3 font-medium text-indigo-700">
              Dashboard
            </div>
            <div className="px-4 py-3 text-slate-500">All Requests</div>
            <div className="px-4 py-3 text-slate-500">Create Request</div>
          </nav>

          <div className="mt-16 rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold">Current Role</p>
            <p className="mt-1 text-sm text-indigo-600">{role}</p>
          </div>
        </aside>

        <section className="flex-1 p-5 md:p-9">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Dashboard</h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage and track your requests in one place.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">Role:</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm outline-none"
              >
                <option value="Creator">Creator</option>
                <option value="Reviewer">Reviewer</option>
              </select>
            </div>
          </header>

          <StatsCards requests={requests} />

          <div className="mt-9 rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-semibold">
                  {role === "Creator" ? "My Requests" : "Requests to Review"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  View and manage request activity.
                </p>
              </div>

              {role === "Creator" && (
                <button
                  onClick={() => setShowForm(true)}
                  className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  + Create Request
                </button>
              )}
            </div>

            {error && (
              <div className="m-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {loading ? (
              <p className="p-8 text-center text-slate-500">
                Loading requests...
              </p>
            ) : (
              <RequestTable
                requests={visibleRequests}
                role={role}
                onSubmit={(id) => handleStatusUpdate(id, "Submitted")}
                onReview={(id, status) => handleStatusUpdate(id, status)}
                onCancel={(id) => handleStatusUpdate(id, "Cancelled")}
              />
            )}
          </div>

          {showForm && (
            <RequestForm
              onCreate={handleCreate}
              onClose={() => setShowForm(false)}
            />
          )}
        </section>
      </div>
    </main>
  );
}
