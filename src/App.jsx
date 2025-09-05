import React, { useEffect, useState } from "react";

const STORAGE_KEY = "job_tracker_data_v1";
const STAGES = ["Applied", "Interviewing", "Offer", "Rejected"];

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function seedData() {
  return [
    {
      id: uid(),
      company: "Acme Corp",
      role: "Frontend Engineer",
      notes: "Applied via website. Follow up in 7 days.",
      stage: "Applied",
      date: new Date().toISOString(),
      tags: ["react", "remote"],
    },
    {
      id: uid(),
      company: "Globex",
      role: "UI Engineer",
      notes: "Phone screen scheduled.",
      stage: "Interviewing",
      date: new Date().toISOString(),
      tags: ["design"],
    },
  ];
}

export default function App() {
  const [jobs, setJobs] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : seedData();
    } catch (e) {
      return seedData();
    }
  });

  const [query, setQuery] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  }, [jobs]);

  // Derived data
  const tags = Array.from(new Set(jobs.flatMap((j) => j.tags || [])));
  const counts = STAGES.reduce(
    (acc, s) => ({ ...acc, [s]: jobs.filter((j) => j.stage === s).length }),
    {}
  );

  // CRUD
  function addJob(data) {
    const newJob = { id: uid(), date: new Date().toISOString(), ...data };
    setJobs((p) => [newJob, ...p]);
    setShowForm(false);
  }

  function updateJob(id, updates) {
    setJobs((p) => p.map((j) => (j.id === id ? { ...j, ...updates } : j)));
    setEditing(null);
    setShowForm(false);
  }

  function removeJob(id) {
    if (!confirm("Delete this application?")) return;
    setJobs((p) => p.filter((j) => j.id !== id));
  }

  // Search & filter
  function matches(job) {
    const q = query.trim().toLowerCase();
    if (q) {
      const hay = `${job.company} ${job.role} ${job.notes} ${(job.tags || []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (tagFilter) {
      if (!job.tags || !job.tags.includes(tagFilter)) return false;
    }
    return true;
  }

  // Clear all
  function clearAll() {
    if (!confirm("Clear all stored applications?")) return;
    setJobs([]);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6 font-sans text-slate-100">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold">Job Application Tracker</h1>
            <p className="text-sm text-slate-400">
              Track your applications, interviews and offers — locally stored.
            </p>
          </div>

          <div className="flex gap-3 items-center">
            <div className="text-sm text-slate-400">
              {new Date().toLocaleDateString()}
            </div>
            <button
              className="bg-slate-700 hover:bg-slate-600 px-3 py-2 rounded"
              onClick={() => {
                setShowForm(true);
                setEditing(null);
              }}
            >
              + New
            </button>
            <button
              className="bg-red-600 hover:bg-red-500 px-3 py-2 rounded"
              onClick={clearAll}
            >
              Clear
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="col-span-2">
            <div className="flex gap-2">
              <input
                className="flex-1 bg-slate-700/40 px-3 py-2 rounded placeholder:text-slate-400"
                placeholder="Search company, role or note"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                className="bg-slate-700/40 px-3 py-2 rounded"
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
              >
                <option value="">All tags</option>
                {tags.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 items-center">
            <div className="text-sm text-slate-400">Analytics:</div>
            {STAGES.map((s) => (
              <div
                key={s}
                className="px-2 py-1 bg-slate-700/40 rounded text-sm"
              >
                {s}: {counts[s] || 0}
              </div>
            ))}
          </div>
        </div>

        <main className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {STAGES.map((stage) => (
            <section
              key={stage}
              className="bg-slate-800/60 rounded p-3 min-h-[220px]"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">{stage}</h3>
                <div className="text-sm text-slate-400">
                  {jobs.filter((j) => j.stage === stage).length}
                </div>
              </div>

              <div className="space-y-2">
                {jobs
                  .filter((j) => j.stage === stage && matches(j))
                  .map((job) => (
                    <article
                      key={job.id}
                      className="bg-slate-700/30 p-3 rounded shadow-sm hover:shadow-md"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className="flex gap-2 items-baseline">
                            <strong className="text-sm">{job.company}</strong>
                            <span className="text-xs text-slate-400">
                              • {job.role}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-1 line-clamp-3">
                            {job.notes}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1 items-end">
                          <div className="text-xs text-slate-400">
                            {new Date(job.date).toLocaleDateString()}
                          </div>
                          <div className="flex gap-1 mt-2">
                            <button
                              className="text-xs px-2 py-1 bg-slate-600 rounded"
                              onClick={() => {
                                setEditing(job);
                                setShowForm(true);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="text-xs px-2 py-1 bg-red-600 rounded"
                              onClick={() => removeJob(job.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex gap-1 flex-wrap">
                        {(job.tags || []).map((t) => (
                          <span
                            key={t}
                            className="text-xs bg-slate-700/20 px-2 py-1 rounded"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
              </div>
            </section>
          ))}
        </main>

        {/* Form modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-slate-900 w-full max-w-2xl rounded p-4">
              <JobForm
                initial={editing}
                onCancel={() => {
                  setShowForm(false);
                  setEditing(null);
                }}
                onSave={(data) => {
                  if (editing) updateJob(editing.id, data);
                  else addJob(data);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function JobForm({ initial, onSave, onCancel }) {
  const [company, setCompany] = useState(initial?.company || "");
  const [role, setRole] = useState(initial?.role || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [stage, setStage] = useState(initial?.stage || STAGES[0]);
  const [tags, setTags] = useState((initial?.tags || []).join(", "));

  function submit(e) {
    e.preventDefault();
    const tagArr = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    onSave({ company, role, notes, stage, tags: tagArr });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {initial ? "Edit Application" : "New Application"}
        </h2>
        <div className="text-sm text-slate-400">
          {new Date().toLocaleString()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <input
          required
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company"
          className="px-3 py-2 rounded bg-slate-700/30"
        />
        <input
          required
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Role"
          className="px-3 py-2 rounded bg-slate-700/30"
        />
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notes/where you applied"
        className="w-full px-3 py-2 rounded bg-slate-700/30 h-24"
      />

      <div className="flex gap-2 items-center">
        <select
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          className="px-3 py-2 rounded bg-slate-700/30"
        >
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Tags (comma separated)"
          className="flex-1 px-3 py-2 rounded bg-slate-700/30"
        />
      </div>

      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-2 rounded bg-slate-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-3 py-2 rounded bg-emerald-600"
        >
          Save
        </button>
      </div>
    </form>
  );
}
