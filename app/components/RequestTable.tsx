
import type { Request } from "../types/request";

type RequestTableProps = {
  requests: Request[];
  role: "Creator" | "Reviewer";
  onSubmit: (id: string) => void;
  onReview: (id: string, status: "Approved" | "Rejected") => void;
  onCancel: (id: string) => void;
};

const statusStyle: Record<Request["status"], string> = {
  Draft: "bg-slate-100 text-slate-700",
  Submitted: "bg-amber-50 text-amber-700",
  Approved: "bg-green-50 text-green-700",
  Rejected: "bg-red-50 text-red-700",
  Cancelled: "bg-slate-100 text-slate-500",
};

const priorityStyle: Record<string, string> = {
  Low: "bg-blue-50 text-blue-700",
  Medium: "bg-amber-50 text-amber-700",
  High: "bg-red-50 text-red-700",
};

export default function RequestTable({
  requests,
  role,
  onSubmit,
  onReview,
  onCancel,
}: RequestTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-5 py-4">Request Details</th>
            <th className="px-5 py-4">Category</th>
            <th className="px-5 py-4">Priority</th>
            <th className="px-5 py-4">Created By</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Action</th>
          </tr>
        </thead>

        <tbody>
          {requests.map((request) => (
            <tr key={request.id} className="border-t border-slate-100 align-top">
              <td className="min-w-64 px-5 py-4">
                <p className="font-semibold text-slate-800">
                  {request.title}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {request.description}
                </p>

                {request.summary && (
                  <div className="mt-3 rounded-lg bg-indigo-50 p-3">
                    <p className="text-xs font-semibold text-indigo-700">
                      AI Summary
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {request.summary}
                    </p>
                  </div>
                )}

                <p className="mt-2 text-xs text-slate-400">
                  ID: {request.id}
                </p>
              </td>

              <td className="px-5 py-4">
                {request.category || "—"}
              </td>

              <td className="px-5 py-4">
                {request.priority ? (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      priorityStyle[request.priority] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {request.priority}
                  </span>
                ) : (
                  "—"
                )}
              </td>

              <td className="px-5 py-4">
                {request.createdBy}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle[request.status]}`}
                >
                  {request.status}
                </span>
              </td>

              <td className="min-w-40 px-5 py-4">
                {role === "Creator" && request.status === "Draft" && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onSubmit(request.id)}
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                    >
                      Submit
                    </button>

                    <button
                      onClick={() => onCancel(request.id)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {role === "Creator" && request.status === "Submitted" && (
                  <button
                    onClick={() => onCancel(request.id)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  >
                    Cancel Request
                  </button>
                )}

                {role === "Reviewer" && request.status === "Submitted" && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onReview(request.id, "Approved")}
                      className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white"
                    >
                      Approve
                    </button>

                    <button
                      onClick={() => onReview(request.id, "Rejected")}
                      className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {request.status === "Approved" && (
                  <span className="text-xs text-green-600">
                    Completed
                  </span>
                )}

                {request.status === "Rejected" && (
                  <span className="text-xs text-red-600">
                    Rejected
                  </span>
                )}

                {request.status === "Cancelled" && (
                  <span className="text-xs text-slate-400">
                    Cancelled
                  </span>
                )}
              </td>
            </tr>
          ))}

          {requests.length === 0 && (
            <tr>
              <td colSpan={6} className="p-8 text-center text-slate-400">
                No requests found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
