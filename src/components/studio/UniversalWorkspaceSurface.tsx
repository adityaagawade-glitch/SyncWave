import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FileText,
  Kanban,
  Paperclip,
  Plus,
  Table2,
  Terminal,
} from "lucide-react";
import { useState } from "react";
import { TactileButton } from "@/components/ui/TactileButton";
import { getWorkspaceAdapter } from "@/engine/workspace-adapter/adapters";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { ProjectTask } from "@/types/continuity";

export function UniversalWorkspaceSurface() {
  const { document: doc, context, role, updateAdapterContext, commitUniversalDocument } =
    useSyncWaveStore();
  const readOnly = role === "viewer";
  const category = doc.workspaceType ?? "analytics";
  const meta = getWorkspaceAdapter(category).meta;

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [selectedCell, setSelectedCell] = useState<string>(
    String(context.adapterState?.activeCell ?? "B4")
  );
  const [newRefLabel, setNewRefLabel] = useState("");

  if (category === "forms" && doc.formsData) {
    const f = doc.formsData;
    const sections = [
      "Personal details",
      "Applicant & conditional fields",
      "Statement & attachments",
      "Review & submit",
    ];
    const updateAnswer = (key: string, val: string | boolean) => {
      if (readOnly) return;
      const nextErrors = { ...f.validationErrors };
      if (key === "email" && typeof val === "string") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
          nextErrors.email = "Enter a valid institutional or personal email.";
        } else {
          delete nextErrors.email;
        }
      }
      void commitUniversalDocument(
        {
          ...doc,
          formsData: {
            ...f,
            answers: { ...f.answers, [key]: val },
            validationErrors: nextErrors,
          },
        },
        `Updated form field "${key}"`
      );
    };

    const handleSection = (idx: number) => {
      void commitUniversalDocument(
        { ...doc, formsData: { ...f, sectionIndex: idx } },
        `Moved to form section ${idx + 1}`
      );
    };

    return (
      <section className="silver-glass-elevated rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(191,198,209,0.16)] pb-4">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5 text-[#C65A35]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-[#F2F3F5]">{doc.title}</h2>
              <p className="text-xs text-[#A4ABB5]">
                {meta.label} · Section {f.sectionIndex + 1} of {sections.length} · Deadline:{" "}
                {f.deadlineIso ? new Date(f.deadlineIso).toLocaleDateString() : "Open"}
              </p>
            </div>
          </div>
          {f.submittedAt ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B8F34A]/15 px-3 py-1 text-xs font-semibold text-[#B8F34A]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Submitted
            </span>
          ) : (
            <span className="rounded-full bg-[#EAB45B]/15 px-3 py-1 text-xs font-medium text-[#EAB45B]">
              Draft protected
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {sections.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => handleSection(idx)}
              className={`cursor-pointer rounded-xl border p-3 text-left text-xs transition-colors ${
                f.sectionIndex === idx
                  ? "border-[#C65A35] bg-[#C65A35]/15 text-[#F2F3F5]"
                  : "border-[rgba(191,198,209,0.16)] bg-[#090A0C] text-[#A4ABB5]"
              }`}
            >
              <span className="font-mono text-[10px] text-[#C65A35]">Section {idx + 1}</span>
              <p className="mt-1 font-medium">{label}</p>
            </button>
          ))}
        </div>

        {f.sectionIndex === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs">
              <span className="mb-1 block text-[#A4ABB5]">Full name</span>
              <input
                type="text"
                disabled={readOnly}
                value={String(f.answers.fullName ?? "")}
                onChange={(e) => updateAnswer("fullName", e.target.value)}
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-2 text-xs text-[#F2F3F5] focus:border-[#C65A35] focus:outline-none"
              />
            </label>
            <label className="text-xs">
              <span className="mb-1 block text-[#A4ABB5]">Email (validation-aware recovery)</span>
              <input
                type="email"
                disabled={readOnly}
                value={String(f.answers.email ?? "")}
                onChange={(e) => updateAnswer("email", e.target.value)}
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-2 text-xs text-[#F2F3F5] focus:border-[#C65A35] focus:outline-none"
              />
              {f.validationErrors.email && (
                <p className="mt-1 text-[11px] text-[#F07178]">{f.validationErrors.email}</p>
              )}
            </label>
          </div>
        )}

        {f.sectionIndex === 1 && (
          <div className="space-y-4">
            <label className="block max-w-xs text-xs">
              <span className="mb-1 block text-[#A4ABB5]">Applicant category</span>
              <select
                disabled={readOnly}
                value={String(f.answers.applicantType ?? "Student")}
                onChange={(e) => updateAnswer("applicantType", e.target.value)}
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-2 text-xs text-[#F2F3F5]"
              >
                <option value="Student">Student</option>
                <option value="Self-Employed / Founder">Self-Employed / Founder</option>
                <option value="Researcher">Researcher</option>
              </select>
            </label>

            {f.answers.applicantType === "Self-Employed / Founder" && (
              <div className="rounded-xl border border-[#C65A35]/40 bg-[#090A0C] p-4 grid gap-3 sm:grid-cols-2">
                <label className="text-xs">
                  <span className="mb-1 block text-[#A4ABB5]">Registered venture / business name</span>
                  <input
                    type="text"
                    disabled={readOnly}
                    value={String(f.answers.businessName ?? "")}
                    onChange={(e) => updateAnswer("businessName", e.target.value)}
                    className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[rgba(191,198,209,0.04)] px-3 py-2 text-xs text-[#F2F3F5]"
                  />
                </label>
                <label className="text-xs">
                  <span className="mb-1 block text-[#A4ABB5]">Annual operating grant / revenue</span>
                  <input
                    type="text"
                    disabled={readOnly}
                    value={String(f.answers.annualIncome ?? "")}
                    onChange={(e) => updateAnswer("annualIncome", e.target.value)}
                    className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[rgba(191,198,209,0.04)] px-3 py-2 text-xs text-[#F2F3F5]"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {f.sectionIndex === 2 && (
          <div className="space-y-4">
            <label className="block text-xs">
              <span className="mb-1 block text-[#A4ABB5]">Project / Purpose Statement</span>
              <textarea
                rows={4}
                disabled={readOnly}
                value={String(f.answers.statement ?? "")}
                onChange={(e) => updateAnswer("statement", e.target.value)}
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-3 text-xs text-[#F2F3F5]"
              />
            </label>
            <div className="rounded-xl border border-[#EAB45B]/35 bg-[#EAB45B]/10 p-3 text-xs text-[#EAB45B]">
              <div className="flex items-center gap-2 font-semibold">
                <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                Local attachment references preserved ({f.attachments.length})
              </div>
              <p className="mt-1 text-[11px] text-[#A4ABB5]">
                {f.attachments.map((a) => `${a.fileName} (${a.synced ? "uploaded" : "selected locally — re-upload if switching devices"})`).join(" · ")}
              </p>
            </div>
          </div>
        )}

        {f.sectionIndex === 3 && (
          <div className="space-y-4 rounded-xl bg-[#090A0C] p-4 text-xs">
            <p className="text-[#F2F3F5] font-medium">Ready to submit application draft?</p>
            <p className="text-[#A4ABB5]">
              SyncWave records an idempotent submission timestamp so network interruptions never submit twice.
            </p>
            <TactileButton
              size="sm"
              variant="primary"
              disabled={readOnly || Boolean(f.validationErrors.email)}
              onClick={() =>
                void commitUniversalDocument(
                  {
                    ...doc,
                    formsData: { ...f, submittedAt: new Date().toISOString() },
                  },
                  "Submitted form application"
                )
              }
            >
              Submit Application Safely
            </TactileButton>
          </div>
        )}
      </section>
    );
  }

  if (category === "projects" && doc.projectsData) {
    const p = doc.projectsData;
    const cols: ProjectTask["column"][] = ["Backlog", "In Progress", "Review", "Done"];
    const selectedTaskId = (context.adapterState?.selectedTaskId as string | undefined) ?? p.tasks[0]?.id;

    const moveTask = (taskId: string, column: ProjectTask["column"]) => {
      if (readOnly) return;
      void commitUniversalDocument(
        {
          ...doc,
          projectsData: {
            ...p,
            tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, column } : t)),
          },
        },
        `Moved task "${taskId}" to ${column}`
      );
    };

    const addTask = (e: React.FormEvent) => {
      e.preventDefault();
      if (readOnly || !newTaskTitle.trim()) return;
      const newTask: ProjectTask = {
        id: `task-${crypto.randomUUID().slice(0, 6)}`,
        title: newTaskTitle.trim(),
        column: "Backlog",
        priority: "medium",
        assignee: "Team",
      };
      setNewTaskTitle("");
      void commitUniversalDocument(
        {
          ...doc,
          projectsData: { ...p, tasks: [...p.tasks, newTask] },
        },
        `Added task "${newTask.title}"`
      );
    };

    return (
      <section className="silver-glass-elevated rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(191,198,209,0.16)] pb-4">
          <div className="flex items-center gap-2.5">
            <Kanban className="h-5 w-5 text-[#C65A35]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-[#F2F3F5]">{doc.title}</h2>
              <p className="text-xs text-[#A4ABB5]">
                {p.activeSprint} · {p.tasks.length} tracked tasks · Dependency-aware recovery
              </p>
            </div>
          </div>

          <form onSubmit={addTask} className="flex items-center gap-2">
            <input
              type="text"
              disabled={readOnly}
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="New task title…"
              className="rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-1.5 text-xs text-[#F2F3F5] focus:border-[#C65A35] focus:outline-none"
            />
            <TactileButton type="submit" size="sm" variant="primary" disabled={readOnly}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Task
            </TactileButton>
          </form>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          {cols.map((col) => (
            <div key={col} className="rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3 space-y-2.5">
              <p className="text-xs font-semibold text-[#F2F3F5]">{col}</p>
              {p.tasks
                .filter((t) => t.column === col)
                .map((task) => {
                  const blockers = (task.dependsOnIds ?? []).filter(
                    (depId) => p.tasks.find((d) => d.id === depId)?.column !== "Done"
                  );
                  const isSel = selectedTaskId === task.id;
                  return (
                    <div
                      key={task.id}
                      onClick={() => void updateAdapterContext({ selectedTaskId: task.id })}
                      className={`cursor-pointer rounded-lg border p-3 text-xs space-y-2 ${
                        isSel
                          ? "border-[#C65A35] bg-[#C65A35]/10"
                          : "border-[rgba(191,198,209,0.14)] bg-[rgba(191,198,209,0.04)]"
                      }`}
                    >
                      <p className="font-semibold text-[#F2F3F5]">{task.title}</p>
                      {blockers.length > 0 && (
                        <p className="inline-flex items-center gap-1 rounded bg-[#EAB45B]/15 px-1.5 py-0.5 text-[10px] text-[#EAB45B]">
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          Blocked by {blockers.join(", ")}
                        </p>
                      )}
                      {!readOnly && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {cols
                            .filter((c) => c !== col)
                            .map((nextCol) => (
                              <button
                                key={nextCol}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveTask(task.id, nextCol);
                                }}
                                className="cursor-pointer rounded border border-[rgba(191,198,209,0.18)] px-1.5 py-0.5 text-[10px] text-[#A4ABB5] hover:text-[#F2F3F5]"
                              >
                                → {nextCol}
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (category === "documents" && doc.documentsData) {
    const d = doc.documentsData;
    const activeSec =
      d.sections.find((s) => s.id === d.activeSectionId) ?? d.sections[0];

    const addReference = (e: React.FormEvent) => {
      e.preventDefault();
      if (readOnly || !newRefLabel.trim()) return;
      void commitUniversalDocument(
        {
          ...doc,
          documentsData: {
            ...d,
            references: [
              ...d.references,
              { id: `ref-${Date.now()}`, label: newRefLabel.trim(), url: "#" },
            ],
          },
        },
        `Added citation "${newRefLabel.trim()}"`
      );
      setNewRefLabel("");
    };

    return (
      <section className="silver-glass-elevated rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-[rgba(191,198,209,0.16)] pb-4">
          <FileText className="h-5 w-5 text-[#C65A35]" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-[#F2F3F5]">{doc.title}</h2>
            <p className="text-xs text-[#A4ABB5]">
              Semantic section anchors &amp; citation state preserved offline and across devices.
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[220px_1fr_240px]">
          <aside className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777F8B]">
              Sections
            </p>
            {d.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() =>
                  void commitUniversalDocument(
                    { ...doc, documentsData: { ...d, activeSectionId: sec.id } },
                    `Focused section "${sec.title}"`
                  )
                }
                className={`block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs ${
                  activeSec?.id === sec.id
                    ? "bg-[#C65A35]/15 font-semibold text-[#F2F3F5]"
                    : "text-[#A4ABB5] hover:bg-[rgba(191,198,209,0.06)]"
                }`}
              >
                {sec.title}
              </button>
            ))}
          </aside>

          {activeSec && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#F2F3F5]">{activeSec.title}</p>
              <textarea
                rows={9}
                disabled={readOnly}
                value={activeSec.body}
                onChange={(e) => {
                  const val = e.target.value;
                  void commitUniversalDocument(
                    {
                      ...doc,
                      documentsData: {
                        ...d,
                        sections: d.sections.map((s) =>
                          s.id === activeSec.id ? { ...s, body: val } : s
                        ),
                      },
                    },
                    `Edited "${activeSec.title}"`
                  );
                }}
                className="w-full rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4 text-sm leading-relaxed text-[#F2F3F5] focus:border-[#C65A35] focus:outline-none"
              />
            </div>
          )}

          <aside className="space-y-3 rounded-xl bg-[#090A0C] p-3.5 text-xs">
            <p className="font-semibold text-[#F2F3F5]">References ({d.references.length})</p>
            <ul className="space-y-1.5 text-[#A4ABB5]">
              {d.references.map((ref) => (
                <li key={ref.id} className="rounded border border-[rgba(191,198,209,0.12)] px-2.5 py-1.5">
                  {ref.label}
                </li>
              ))}
            </ul>
            {!readOnly && (
              <form onSubmit={addReference} className="flex gap-1.5">
                <input
                  type="text"
                  value={newRefLabel}
                  onChange={(e) => setNewRefLabel(e.target.value)}
                  placeholder="Citation label…"
                  className="min-w-0 flex-1 rounded border border-[rgba(191,198,209,0.18)] bg-[rgba(191,198,209,0.04)] px-2 py-1 text-xs text-[#F2F3F5]"
                />
                <TactileButton type="submit" size="sm" variant="secondary">
                  Add
                </TactileButton>
              </form>
            )}
          </aside>
        </div>
      </section>
    );
  }

  if (category === "spreadsheet" && doc.spreadsheetData) {
    const s = doc.spreadsheetData;
    const keys = Object.keys(s.cells);
    return (
      <section className="silver-glass-elevated rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[rgba(191,198,209,0.16)] pb-3">
          <div className="flex items-center gap-2">
            <Table2 className="h-5 w-5 text-[#C65A35]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#F2F3F5]">
              {doc.title} · {s.activeSheetName}
            </h2>
          </div>
          <span className="font-mono text-xs text-[#B8F34A]">Active cell: {selectedCell}</span>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-[#090A0C] p-2 text-xs">
          <span className="font-mono font-semibold text-[#C65A35] px-2">{selectedCell} fx</span>
          <input
            type="text"
            disabled={readOnly}
            value={s.cells[selectedCell] ?? ""}
            onChange={(e) =>
              void commitUniversalDocument(
                {
                  ...doc,
                  spreadsheetData: {
                    ...s,
                    cells: { ...s.cells, [selectedCell]: e.target.value },
                  },
                },
                `Updated cell ${selectedCell}`
              )
            }
            className="flex-1 bg-transparent font-mono text-[#F2F3F5] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {keys.map((cellKey) => (
            <button
              key={cellKey}
              type="button"
              onClick={() => {
                setSelectedCell(cellKey);
                void updateAdapterContext({ activeCell: cellKey });
              }}
              className={`cursor-pointer rounded-lg border p-2.5 text-left text-xs ${
                selectedCell === cellKey
                  ? "border-[#C65A35] bg-[#C65A35]/12"
                  : "border-[rgba(191,198,209,0.14)] bg-[#090A0C]"
              }`}
            >
              <span className="font-mono text-[10px] text-[#777F8B]">{cellKey}</span>
              <p className="mt-0.5 font-mono text-[#F2F3F5] truncate">{s.cells[cellKey]}</p>
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (category === "development" && doc.developmentData) {
    const dev = doc.developmentData;
    const fileNames = Object.keys(dev.files);
    return (
      <section className="silver-glass-elevated rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[rgba(191,198,209,0.16)] pb-3">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-[#C65A35]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#F2F3F5]">
              {doc.title} · {dev.repository}
            </h2>
          </div>
          <div className="flex gap-1.5">
            {fileNames.map((fn) => (
              <button
                key={fn}
                type="button"
                onClick={() =>
                  void commitUniversalDocument(
                    { ...doc, developmentData: { ...dev, activeFile: fn } },
                    `Switched active file to ${fn}`
                  )
                }
                className={`cursor-pointer rounded px-2.5 py-1 font-mono text-xs ${
                  dev.activeFile === fn
                    ? "bg-[#C65A35] text-white"
                    : "bg-[#090A0C] text-[#A4ABB5]"
                }`}
              >
                {fn}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={7}
          disabled={readOnly}
          value={dev.files[dev.activeFile] ?? ""}
          onChange={(e) =>
            void commitUniversalDocument(
              {
                ...doc,
                developmentData: {
                  ...dev,
                  files: { ...dev.files, [dev.activeFile]: e.target.value },
                },
              },
              `Edited ${dev.activeFile}`
            )
          }
          className="w-full rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4 font-mono text-xs text-[#F2F3F5]"
        />

        <div className="rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3 font-mono text-xs">
          <p className="flex items-center gap-2 text-[#EAB45B]">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            $ {dev.lastCommand}
          </p>
          <p className="mt-1 text-[#A4ABB5]">{dev.lastOutput}</p>
        </div>
      </section>
    );
  }

  return null;
}
