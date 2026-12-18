
"use client";

import { useState } from "react";

type Priority = "Low" | "Medium" | "High";

type RequestFormProps = {
  onCreate: (
    title: string,
    description: string,
    category: string | null,
    priority: Priority | null,
    summary: string | null
  ) => Promise<void>;
  onClose: () => void;
};

type ExtractedData = {
  title: string;
  description: string;
  category: string;
  priority: Priority;
  summary: string;
};

export default function RequestForm({
  onCreate,
  onClose,
}: RequestFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState<Priority | "">("");
  const [summary, setSummary] = useState("");

  const [error, setError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // AI Extraction
  const handleAIExtract = async () => {
    if (prompt.trim().length < 10) {
      setError("Please describe your request in at least 10 characters.");
      return;
    }

    try {
      setError("");
      setAiLoading(true);

      const response = await fetch("/api/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: prompt }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "AI extraction failed");
      }

      const data: ExtractedData = result.data;

      setTitle(data.title);
      setDescription(data.description);
      setCategory(data.category);
      setPriority(data.priority);
      setSummary(data.summary);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "AI extraction failed"
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Save Request
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters.");
      return;
    }

    if (description.trim().length < 10) {
      setError("Description must be at least 10 characters.");
      return;
    }

    try {
      setSaving(true);

      await onCreate(
        title.trim(),
        description.trim(),
        category.trim() || null,
        priority || null,
        summary.trim() || null
      );

      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save request"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">Create New Request</h3>
            <p className="mt-1 text-sm text-slate-500">
              Create manually or use AI to extract request details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-xl text-slate-400 hover:text-slate-700"
          >
            ×
          </button>
        </div>

        {/* AI Assistant */}
        <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">✨</span>
            <h4 className="font-semibold text-indigo-900">
              AI Request Assistant
            </h4>
          </div>

          <p className="mt-1 text-sm text-slate-600">
            Describe your requirement and let AI generate structured details.
          </p>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your requirement here..."
            rows={3}
            className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />

          <button
            type="button"
            onClick={handleAIExtract}
            disabled={aiLoading || saving}
            className="mt-3 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {aiLoading ? "Generating..." : "✨ Generate with AI"}
          </button>
        </div>

        {/* Request Details */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Request Title
            </label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter request title"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your request"
              rows={3}
              className="w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="font-semibold text-slate-800">
              AI Extracted Details
            </h4>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category
                </label>

                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Hardware"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Priority
                </label>

                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as Priority | "")
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select Priority</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium">
                AI Summary
              </label>

              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="AI generated summary"
                rows={2}
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || aiLoading}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save as Draft"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
