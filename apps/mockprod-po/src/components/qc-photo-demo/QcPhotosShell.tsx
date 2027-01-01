"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { JobFolder, QcPhotoDemoState, ShareEmailDraft } from "@/lib/qc-photo-demo/types";
import { CHECKLIST_VIEWS, QC_PHOTO_DEMO_STORAGE_KEY, QC_PRESENTER_KEY } from "@/lib/qc-photo-demo/constants";
import { demoTodayLabel, formatDemoDateTime } from "@/lib/qc-photo-demo/dates";
import { buildInitialQcPhotoDemoState, jobById } from "@/lib/qc-photo-demo/fixtures";
import {
  approveShareEmail,
  capturePhoto,
  closeGallery,
  commitErpPhotoNote,
  completeTagRead,
  confirmTagAndCapture,
  draftShareGallery,
  filteredJobs,
  manualPickJob,
  moveLastPhotosToUnit,
  nextUnit,
  openGallery,
  retryPhotoUpload,
  reassignPhoto,
  setSearch,
  shutterTag,
  statusLine,
  toggleOffice,
  undoReassign,
} from "@/lib/qc-photo-demo/reducer";
import { applyQcScenario, type QcPresenterScenario } from "@/lib/qc-photo-demo/scenarios";

const PRESENTER: { id: QcPresenterScenario; label: string }[] = [
  { id: "baseline", label: "Baseline" },
  { id: "unreadable-tag", label: "Unreadable tag" },
  { id: "unknown-job", label: "Unknown job" },
  { id: "closed-job", label: "Closed job" },
  { id: "failed-upload", label: "Failed upload" },
  { id: "offline-queue", label: "Offline queue" },
  { id: "erp-timeout", label: "ERP timeout" },
];

export function QcPhotosShell() {
  const [state, setState] = useState(() => buildInitialQcPhotoDemoState());
  const [presenter, setPresenter] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [defaultTagJob] = useState("24-127");

  useEffect(() => {
    const raw = sessionStorage.getItem(QC_PHOTO_DEMO_STORAGE_KEY);
    if (raw) {
      try {
        setState(JSON.parse(raw));
      } catch {
        /* */
      }
    }
    setPresenter(sessionStorage.getItem(QC_PRESENTER_KEY) === "1");
  }, []);

  useEffect(() => {
    sessionStorage.setItem(QC_PHOTO_DEMO_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (state.active?.phase !== "reading_tag") return;
    const t = setTimeout(() => {
      setState((s) => completeTagRead(s, defaultTagJob, 1));
    }, 2000);
    return () => clearTimeout(t);
  }, [state.active?.phase, defaultTagJob]);

  const jobs = useMemo(() => filteredJobs(state), [state]);
  const status = statusLine(state);
  const activeJob = state.active?.jobId ? jobById(state, state.active.jobId) : null;

  const resetDemo = useCallback(async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/qc-photo-demo/reset", { method: "POST" });
      setState(res.ok ? await res.json() : buildInitialQcPhotoDemoState());
    } catch {
      setState(buildInitialQcPhotoDemoState());
    } finally {
      setResetting(false);
    }
  }, []);

  const galleryJob = state.galleryJobId ? jobById(state, state.galleryJobId) : null;

  return (
    <div className="qc-demo-shell mx-auto max-w-[1440px] px-4 py-3 md:px-6" data-testid="qc-photos-page">
      <header className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-3">
        <div>
          <p className="font-mono-ui text-xs text-[var(--color-muted)]">
            {demoTodayLabel()} · Oakmere Industrial · Fort Wayne dock
          </p>
          <h1 className="font-display text-3xl text-[var(--color-ink)]">QC photos</h1>
          <p className="mt-0.5 text-sm text-[var(--color-muted)]">
            First photo is the job tag. Every photo after it goes in that job&apos;s folder.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="demo-cta-secondary rounded-lg px-3 py-2 text-sm"
            data-testid="qc-presenter-toggle"
            onClick={() => {
              const n = !presenter;
              setPresenter(n);
              sessionStorage.setItem(QC_PRESENTER_KEY, n ? "1" : "0");
            }}
          >
            {presenter ? "Hide" : "Presentation"} scenarios
          </button>
          <button
            type="button"
            className="demo-cta-secondary rounded-lg px-3 py-2 text-sm"
            onClick={resetDemo}
            disabled={resetting}
            data-testid="qc-reset-demo"
          >
            {resetting ? "Resetting…" : "Reset demo"}
          </button>
        </div>
      </header>

      <DailyStrip state={state} />

      {presenter && (
        <div className="mb-3 flex flex-wrap gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-2">
          {PRESENTER.map((s) => (
            <button
              key={s.id}
              type="button"
              className="rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-xs"
              onClick={() => setState(applyQcScenario(s.id))}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {state.banner && (
        <DemoBanner banner={state.banner} />
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(280px,360px)_1fr]">
        <PhoneCapture
          state={state}
          activeJob={activeJob}
          onShutterTag={() => setState((s) => shutterTag(s))}
          onConfirmTag={() => setState((s) => confirmTagAndCapture(s))}
          onCapture={() => setState((s) => capturePhoto(s))}
          onNextUnit={() => setState((s) => nextUnit(s))}
          onRetakeTag={() =>
            setState((s) => ({ ...s, active: null, banner: null }))
          }
          onManualJob={() => setState((s) => manualPickJob(s, "job-24-127", 1))}
          onMovePhotos={(n) =>
            setState((s) => moveLastPhotosToUnit(s, n, (s.active?.unit ?? 1) + 1))
          }
        />

        <div>
          <input
            type="search"
            placeholder="Find photos by customer or job number"
            className="mb-3 w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm"
            value={state.searchQuery}
            onChange={(e) => setState((s) => setSearch(s, e.target.value))}
            data-testid="qc-search"
          />

          <p className="mb-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm font-medium" data-testid="qc-status-line">
            {status}
          </p>

          <div className="mb-3 flex gap-2">
            <button
              type="button"
              className={`rounded-lg px-3 py-1.5 text-sm ${state.officeOpen ? "demo-cta" : "demo-cta-secondary"}`}
              onClick={() => setState((s) => toggleOffice(s, !s.officeOpen))}
              data-testid="qc-office-toggle"
            >
              Office review
            </button>
            {state.undoReassign && (
              <button
                type="button"
                className="text-sm underline"
                onClick={() => setState((s) => undoReassign(s))}
                data-testid="qc-undo-reassign"
              >
                Undo reassign
              </button>
            )}
          </div>

          {state.officeOpen && (
            <OfficePanel
              state={state}
              onReassign={(photoId, toJobId) =>
                setState((s) => reassignPhoto(s, photoId, toJobId))
              }
              onRetry={(id) => setState((s) => retryPhotoUpload(s, id))}
            />
          )}

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" data-testid="qc-job-grid">
            {jobs.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => setState((s) => openGallery(s, j.id))}
                className={`rounded-xl border p-3 text-left ${
                  state.selectedJobId === j.id
                    ? "border-[var(--color-success)] bg-white"
                    : "border-[var(--color-border)] bg-white"
                }`}
                data-testid={`qc-job-card-${j.jobNumber}`}
              >
                <div className="font-mono-ui text-lg">{j.jobNumber}</div>
                <div className="text-sm text-[var(--color-muted)]">{j.customerName}</div>
                <div className="mt-2 font-mono-ui text-xs">
                  {j.photos.length} photos{j.photos.length === 0 ? " · Empty" : ""}
                </div>
                {j.photos.length > 0 && (
                  <div className="mt-2 flex gap-1">
                    {j.photos.slice(-4).map((p) => (
                      <img
                        key={p.id}
                        src={p.src}
                        alt=""
                        className="h-10 w-10 rounded object-cover"
                      />
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {galleryJob && (
        <GalleryModal
          job={galleryJob}
          shareDraft={state.shareDraft}
          erpStatus={state.erpWriteStatus}
          erpDetail={state.erpWriteDetail}
          erpAt={state.erpLastWriteAt}
          onClose={() => setState((s) => closeGallery(s))}
          onShare={() => setState((s) => draftShareGallery(s, galleryJob.id))}
          onApproveShare={() => setState((s) => approveShareEmail(s))}
          onErp={() => setState((s) => commitErpPhotoNote(s, galleryJob.id))}
        />
      )}
    </div>
  );
}

function DailyStrip({ state }: { state: ReturnType<typeof buildInitialQcPhotoDemoState> }) {
  return (
    <div
      className="mb-4 flex flex-wrap gap-4 rounded-xl border border-[var(--color-border)] bg-white px-4 py-2 text-sm"
      data-testid="qc-daily-strip"
    >
      <span>
        <strong>{state.photosFiledToday}</strong> photos filed today
      </span>
      <span>
        <strong>{state.unitsCompletedToday}</strong> units completed
      </span>
      <span>
        <strong>{state.exceptions.filter((e) => !e.resolved).length}</strong> waiting for review
      </span>
      {state.offlineQueued > 0 && (
        <span className="text-[var(--color-muted)]">{state.offlineQueued} offline queued</span>
      )}
    </div>
  );
}

function DemoBanner({ banner }: { banner: NonNullable<ReturnType<typeof buildInitialQcPhotoDemoState>["banner"]> }) {
  const cls =
    banner.tone === "error"
      ? "border-[var(--color-error)] bg-[var(--color-error-soft)]"
      : banner.tone === "warn"
        ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)]"
        : "border-[var(--color-border)] bg-[var(--color-surface-soft)]";
  return (
    <div className={`mb-3 rounded-xl border px-4 py-3 text-sm ${cls}`} data-testid="qc-banner">
      <strong>{banner.title}</strong>
      <p className="mt-1 text-[var(--color-muted)]">{banner.detail}</p>
    </div>
  );
}

function PhoneCapture({
  state,
  activeJob,
  onShutterTag,
  onConfirmTag,
  onCapture,
  onNextUnit,
  onRetakeTag,
  onManualJob,
  onMovePhotos,
}: {
  state: QcPhotoDemoState;
  activeJob: JobFolder | null | undefined;
  onShutterTag: () => void;
  onConfirmTag: () => void;
  onCapture: () => void;
  onNextUnit: () => void;
  onRetakeTag: () => void;
  onManualJob: () => void;
  onMovePhotos: (n: number) => void;
}) {
  const act = state.active;
  const phase = act?.phase ?? "await_tag";
  const showTag = !act || phase === "await_tag" || phase === "reading_tag" || phase === "tag_blocked";
  const checklist = act?.checklistDone ?? {};

  return (
    <div
      className="mx-auto w-full max-w-[340px] rounded-[2rem] border-4 border-[var(--color-ink)] bg-[var(--color-ink)] p-2 shadow-lg"
      data-testid="qc-phone-frame"
    >
      <div className="rounded-[1.5rem] bg-white p-3">
        <p className="text-center font-mono-ui text-xs font-medium uppercase tracking-wide">Job tag first</p>
        <div className="relative mt-2 aspect-[3/4] overflow-hidden rounded-xl bg-[var(--color-surface-soft)]">
          <div className="pointer-events-none absolute inset-4 border-2 border-dashed border-[var(--color-gold)]" />
          {showTag && (
            <TagPaper phase={phase} />
          )}
          {!showTag && phase === "tag_confirmed" && activeJob && (
            <div className="flex h-full flex-col items-center justify-center p-4 text-center text-sm" data-testid="qc-tag-confirmed">
              <p className="font-medium">{activeJob.jobNumber}</p>
              <p className="text-[var(--color-muted)]">{activeJob.customerName}</p>
              <p className="mt-2 font-mono-ui text-xs text-[var(--color-success)]" data-testid="qc-folder-path">
                {act?.folderPath}
              </p>
              <button type="button" className="demo-cta mt-4 rounded-lg px-3 py-2 text-xs" onClick={onConfirmTag}>
                Start unit photos
              </button>
            </div>
          )}
          {phase === "capturing" && (
            <img
              src={state.lastThumbnailSrc ?? activeJob?.photos.at(-1)?.src}
              alt=""
              className="h-full w-full object-cover opacity-90"
            />
          )}
        </div>
        {state.lastThumbnailSrc && phase === "capturing" && (
          <img src={state.lastThumbnailSrc} alt="" className="mt-2 h-12 w-12 rounded object-cover" />
        )}
        <div className="mt-3 flex justify-center">
          {showTag || phase === "tag_confirmed" ? (
            <button
              type="button"
              className="h-14 w-14 rounded-full border-4 border-[var(--color-ink)] bg-white"
              onClick={phase === "await_tag" || phase === "tag_blocked" ? onShutterTag : onConfirmTag}
              data-testid="qc-shutter"
              aria-label="Shutter"
            />
          ) : (
            <button
              type="button"
              className="h-14 w-14 rounded-full border-4 border-[var(--color-ink)] bg-[var(--color-gold-soft)]"
              onClick={onCapture}
              data-testid="qc-shutter"
              aria-label="Capture photo"
            />
          )}
        </div>
        {phase === "reading_tag" && (
          <p className="mt-2 text-center text-sm text-[var(--color-muted)]" data-testid="qc-reading-tag">
            Reading tag…
          </p>
        )}
        {phase === "tag_blocked" && (
          <div className="mt-2 space-y-2">
            <button type="button" className="demo-cta-secondary w-full rounded-lg py-2 text-xs" onClick={onRetakeTag}>
              Retake tag
            </button>
            <button type="button" className="demo-cta w-full rounded-lg py-2 text-xs" onClick={onManualJob} data-testid="qc-manual-job">
              Pick job manually
            </button>
          </div>
        )}
        {phase === "capturing" && (
          <ul className="mt-3 space-y-1 text-xs" data-testid="qc-checklist">
            {CHECKLIST_VIEWS.map((v) => (
              <li key={v.id} className={checklist[v.id] ? "text-[var(--color-success)]" : "text-[var(--color-muted)]"}>
                {checklist[v.id] ? "✓" : "○"} {v.label}
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className="demo-cta-secondary mt-3 w-full rounded-lg py-2 text-sm"
          onClick={onNextUnit}
          data-testid="qc-next-unit"
        >
          Next unit
        </button>
        {state.pendingMoveCount != null && (
          <button
            type="button"
            className="mt-2 w-full rounded-lg border border-[var(--color-gold)] bg-[var(--color-gold-soft)] py-2 text-xs"
            onClick={() => onMovePhotos(state.pendingMoveCount!)}
            data-testid="qc-move-photos"
          >
            Move last {state.pendingMoveCount} photos to next unit
          </button>
        )}
      </div>
    </div>
  );
}

function TagPaper({ phase }: { phase: string }) {
  return (
    <div className="flex h-full items-center justify-center p-3" data-testid="qc-tag-view">
      <div className="rotate-[-2deg] rounded border border-[var(--color-border)] bg-white p-3 text-[10px] leading-snug shadow-sm">
        <div className="font-bold tracking-wide">OAKMERE INDUSTRIAL</div>
        <div className="mt-1 border-y border-[var(--color-ink)] py-1 text-center font-bold">QC READY TO SHIP</div>
        <div className="mt-2 font-mono-ui">JOB NO. 24-127</div>
        <div>PART UC-4824-3</div>
        <div>UNIT 1 of 1</div>
        <div className="mt-2">QC BY D.R.</div>
        <div>DATE 1/7</div>
        <div className="mt-2 inline-block rounded border-2 border-[var(--color-success)] px-2 font-bold text-[var(--color-success)]">
          QC PASSED
        </div>
      </div>
      {phase === "reading_tag" && <span className="sr-only">reading</span>}
    </div>
  );
}

function OfficePanel({
  state,
  onReassign,
  onRetry,
}: {
  state: QcPhotoDemoState;
  onReassign: (photoId: string, toJobId: string) => void;
  onRetry: (id: string) => void;
}) {
  const open = state.exceptions.filter((e) => !e.resolved);
  return (
    <div className="mb-3 rounded-xl border border-[var(--color-gold)] bg-[var(--color-gold-soft)]/40 p-3 text-sm" data-testid="qc-office-panel">
      <p className="font-medium">Exceptions (office only)</p>
      {open.length === 0 ? (
        <p className="mt-1 text-[var(--color-muted)]">No open exceptions — checklist: dents, colour, completeness (human review).</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {open.map((e) => (
            <li key={e.id} className="rounded-lg bg-white p-2">
              <strong>{e.title}</strong>
              <p className="text-xs text-[var(--color-muted)]">{e.detail}</p>
              {e.kind === "failed_upload" && e.photoIds?.[0] && (
                <button type="button" className="mt-1 text-xs underline" onClick={() => onRetry(e.photoIds![0]!)}>
                  Retry upload
                </button>
              )}
              {e.photoIds?.[0] && e.kind !== "failed_upload" && (
                <button
                  type="button"
                  className="mt-1 text-xs underline"
                  data-testid="qc-reassign-btn"
                  onClick={() => onReassign(e.photoIds![0]!, "job-24-131")}
                >
                  Reassign to 24-131
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GalleryModal({
  job,
  shareDraft,
  erpStatus,
  erpDetail,
  erpAt,
  onClose,
  onShare,
  onApproveShare,
  onErp,
}: {
  job: JobFolder;
  shareDraft: ShareEmailDraft | null;
  erpStatus: QcPhotoDemoState["erpWriteStatus"];
  erpDetail: string | null;
  erpAt: string | null;
  onClose: () => void;
  onShare: () => void;
  onApproveShare: () => void;
  onErp: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" data-testid="qc-gallery">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-xl bg-white p-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl">
              {job.jobNumber} · {job.customerName}
            </h2>
            <p className="text-sm text-[var(--color-muted)]">{job.photos.length} photos</p>
          </div>
          <button type="button" className="text-sm underline" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {job.photos.map((p) => (
            <div key={p.id} className="text-xs">
              <img src={p.src} alt="" className="aspect-square w-full rounded object-cover" />
              <span className="font-mono-ui">{formatDemoDateTime(p.capturedAtIso).split("·")[1]?.trim()}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="demo-cta-secondary rounded-lg px-3 py-2 text-sm" onClick={onShare} data-testid="qc-share-gallery">
            Share gallery with customer
          </button>
          <button type="button" className="demo-cta-secondary rounded-lg px-3 py-2 text-sm" onClick={onErp} data-testid="qc-erp-write">
            Write ERP photo note
          </button>
        </div>
        {shareDraft && !shareDraft.approved && (
          <ShareDraftPanel draft={shareDraft} onApprove={onApproveShare} />
        )}
        {(erpStatus === "success" || erpStatus === "timeout") && (
          <ErpNoteCard status={erpStatus} detail={erpDetail} at={erpAt} onRetry={onErp} />
        )}
      </div>
    </div>
  );
}

function ShareDraftPanel({ draft, onApprove }: { draft: ShareEmailDraft; onApprove: () => void }) {
  return (
    <div className="mt-4 rounded-xl border border-[var(--color-border)] p-3" data-testid="qc-share-draft">
      <p className="text-xs text-[var(--color-muted)]">To {draft.to}</p>
      <p className="text-sm font-medium">{draft.subject}</p>
      <div className="mt-2 rounded bg-[var(--color-surface-soft)] p-3 text-sm" dangerouslySetInnerHTML={{ __html: draft.bodyHtml }} />
      <button type="button" className="demo-cta mt-3 rounded-lg px-4 py-2 text-sm" onClick={onApprove} data-testid="qc-approve-share">
        Approve email
      </button>
    </div>
  );
}

function ErpNoteCard({
  status,
  detail,
  at,
  onRetry,
}: {
  status: string;
  detail: string | null;
  at: string | null;
  onRetry: () => void;
}) {
  return (
    <div
      className={`mt-4 rounded-xl border p-3 text-sm ${status === "timeout" ? "border-[var(--color-error)] bg-[var(--color-error-soft)]/40" : "border-[var(--color-border)]"}`}
      data-testid="qc-erp-result"
    >
      <p className="font-mono-ui text-xs uppercase text-[var(--color-muted)]">ERP job update</p>
      <p className="font-medium">Global Shop Solutions (simulated)</p>
      {status === "success" && detail && (
        <p className="mt-2 text-[var(--color-success)]">
          Written — {detail}
          {at ? ` · ${formatDemoDateTime(at)}` : ""}
        </p>
      )}
      {status === "timeout" && (
        <div className="mt-2">
          <p className="text-[var(--color-error)]">Not saved — ERP timeout (retry available)</p>
          <button type="button" className="demo-cta-secondary mt-2 rounded-lg px-3 py-1.5 text-xs" onClick={onRetry} data-testid="qc-erp-retry">
            Retry ERP write
          </button>
        </div>
      )}
    </div>
  );
}