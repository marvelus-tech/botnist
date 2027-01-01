"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ChecklistViewId, QcPhotoViewId } from "@/lib/qc-photo-demo/constants";
import { QcPhotoImg } from "@/components/qc-photo-demo/QcPhotoImg";
import type { JobFolder, QcPhoto, QcPhotoDemoState, ShareEmailDraft } from "@/lib/qc-photo-demo/types";
import { photoRefForJob, TAG_VIEWFINDER_SRC } from "@/lib/qc-photo-demo/assets";
import {
  checklistViewsForJob,
  QC_PHOTO_DEMO_STORAGE_KEY,
  QC_PRESENTER_KEY,
} from "@/lib/qc-photo-demo/constants";
import { viewLabelForPhoto } from "@/lib/qc-photo-demo/view-labels";
import {
  QC_DENT_CLAIM_EMAIL_DATE,
  QC_SHIP_DATE_LABEL,
  demoTodayLabel,
  formatDemoDateTime,
} from "@/lib/qc-photo-demo/dates";
import {
  atShipPhotos,
  buildInitialQcPhotoDemoState,
  folderCardThumbnails,
  jobById,
} from "@/lib/qc-photo-demo/fixtures";
import {
  approveShareEmail,
  capturePhoto,
  closeGallery,
  commitErpPhotoNote,
  completeTagRead,
  confirmTagAndCapture,
  draftDentClaimReply,
  filteredJobs,
  manualPickJob,
  moveLastPhotosToUnit,
  nextUnit,
  openDentClaimWalkthrough,
  openGallery,
  retryPhotoUpload,
  reassignPhoto,
  setMainView,
  setSearch,
  shutterTag,
  statusPanel,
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
  const panel = useMemo(() => statusPanel(state), [state]);
  const activeJob = state.active?.jobId ? jobById(state, state.active.jobId) : null;
  const galleryJob = state.galleryJobId ? jobById(state, state.galleryJobId) : null;
  const kesslerJob = jobById(state, "job-24-127");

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
            data-testid="qc-dent-claim-open"
            onClick={() => setState((s) => openDentClaimWalkthrough(s))}
          >
            Dent claim walkthrough
          </button>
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

      {state.banner && <DemoBanner banner={state.banner} />}

      <div className="grid gap-6 lg:grid-cols-[minmax(300px,390px)_1fr]">
        <PhoneCapture
          state={state}
          activeJob={activeJob}
          onShutterTag={() => setState((s) => shutterTag(s))}
          onConfirmTag={() => setState((s) => confirmTagAndCapture(s))}
          onCapture={() => setState((s) => capturePhoto(s))}
          onNextUnit={() => setState((s) => nextUnit(s))}
          onRetakeTag={() => setState((s) => ({ ...s, active: null, banner: null }))}
          onManualJob={() => setState((s) => manualPickJob(s, "job-24-127", 1))}
          onMovePhotos={(n) =>
            setState((s) => moveLastPhotosToUnit(s, n, (s.active?.unit ?? 1) + 1))
          }
        />

        <div className="min-w-0">
          <input
            type="search"
            placeholder="Find photos by customer, job number, or serial"
            className="mb-3 w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm"
            value={state.searchQuery}
            onChange={(e) => setState((s) => setSearch(s, e.target.value))}
            data-testid="qc-search"
          />

          <StatusPanel
            panel={panel}
            checklist={state.active?.checklistDone}
            phase={state.active?.phase}
            checklistViews={activeJob ? checklistViewsForJob(activeJob.jobNumber) : []}
          />

          <div className="mb-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={`rounded-lg px-3 py-1.5 text-sm ${state.mainView === "capture" ? "demo-cta" : "demo-cta-secondary"}`}
              onClick={() => setState((s) => setMainView(s, "capture"))}
              data-testid="qc-view-capture"
            >
              Job folders
            </button>
            <button
              type="button"
              className={`rounded-lg px-3 py-1.5 text-sm ${state.mainView === "office" ? "demo-cta" : "demo-cta-secondary"}`}
              onClick={() => setState((s) => toggleOffice(s, s.mainView !== "office"))}
              data-testid="qc-office-toggle"
            >
              Office review
            </button>
            {state.undoReassign && state.mainView === "office" && (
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

          {state.mainView === "office" && (
            <OfficeView
              state={state}
              onBack={() => setState((s) => setMainView(s, "capture"))}
              onReassign={(photoId, toJobId) => setState((s) => reassignPhoto(s, photoId, toJobId))}
              onRetry={(id) => setState((s) => retryPhotoUpload(s, id))}
            />
          )}

          {state.mainView === "dent-claim" && kesslerJob && (
            <DentClaimView
              job={kesslerJob}
              state={state}
              onBack={() => setState((s) => setMainView(s, "capture"))}
              onDraftReply={() => setState((s) => draftDentClaimReply(s))}
              onApprove={() => setState((s) => approveShareEmail(s))}
            />
          )}

          {state.mainView === "capture" && (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" data-testid="qc-job-grid">
              {jobs.map((j) => (
                <JobFolderCard
                  key={j.id}
                  job={j}
                  selected={state.selectedJobId === j.id}
                  onOpen={() => setState((s) => openGallery(s, j.id))}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {galleryJob && state.mainView === "capture" && (
        <GalleryModal
          job={galleryJob}
          shareDraft={state.shareDraft}
          erpStatus={state.erpWriteStatus}
          erpDetail={state.erpWriteDetail}
          erpAt={state.erpLastWriteAt}
          erpWriteJobId={state.erpWriteJobId}
          onClose={() => setState((s) => closeGallery(s))}
          onErp={() => setState((s) => commitErpPhotoNote(s, galleryJob.id))}
        />
      )}
    </div>
  );
}

function StatusPanel({
  panel,
  checklist,
  phase,
  checklistViews,
}: {
  panel: ReturnType<typeof statusPanel>;
  checklist?: Partial<Record<QcPhotoViewId, boolean>>;
  phase?: string;
  checklistViews: { id: QcPhotoViewId; label: string }[];
}) {
  return (
    <div
      className="mb-4 rounded-2xl border border-[var(--color-border)] bg-white px-5 py-5"
      data-testid="qc-status-panel"
    >
      <div className="flex items-start gap-3">
        {panel.showCheck ? (
          <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
            ✓
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <p
            className={`font-display leading-tight ${panel.muted ? "text-2xl text-[var(--color-muted)]" : "text-2xl text-[var(--color-ink)]"}`}
            data-testid="qc-status-line"
          >
            {panel.primary}
          </p>
          {panel.secondary ? (
            <p className="mt-2 font-display text-xl text-[var(--color-muted)]">{panel.secondary}</p>
          ) : null}
        </div>
      </div>
      {phase === "capturing" && checklist && checklistViews.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--color-border)] pt-3" data-testid="qc-checklist-status">
          {checklistViews.map((v) => (
            <span
              key={v.id}
              className={`rounded-full px-2 py-0.5 text-[10px] ${
                checklist[v.id]
                  ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
                  : "bg-[var(--color-surface-soft)] text-[var(--color-muted)]"
              }`}
            >
              {checklist[v.id] ? "✓ " : ""}
              {v.label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function JobFolderCard({
  job,
  selected,
  onOpen,
}: {
  job: JobFolder;
  selected: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`relative rounded-xl border p-3 text-left ${selected ? "border-[var(--color-success)]" : "border-[var(--color-border)]"} bg-white`}
      data-testid={`qc-job-card-${job.jobNumber}`}
    >
      <span className="absolute right-3 top-3 font-mono-ui text-xs text-[var(--color-muted)]">
        {job.photos.length === 0 ? "Empty" : `${job.photos.length} photos`}
      </span>
      <div className="flex items-center gap-2">
        <FolderGlyph className="h-5 w-5 text-[var(--color-gold)]" />
        <span className="font-mono-ui text-lg">{job.jobNumber}</span>
      </div>
      <div className="mt-1 text-sm text-[var(--color-muted)]">{job.customerName}</div>
      {job.photos.length > 0 ? (
        <div className="mt-3 flex gap-1">
          {folderCardThumbnails(job).map((p) => (
            <QcPhotoImg
              key={p.id}
              src={p.src}
              variant={p.imageVariant}
              packagingOverlay={p.packagingOverlay}
              className="h-11 w-11 rounded"
              alt=""
            />
          ))}
        </div>
      ) : (
        <p className="mt-3 text-xs text-[var(--color-muted)]">No photos filed yet</p>
      )}
    </button>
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
  const showTag =
    !act || phase === "await_tag" || phase === "reading_tag" || phase === "tag_blocked";
  const checklist = act?.checklistDone ?? {};
  const checklistViews = activeJob ? checklistViewsForJob(activeJob.jobNumber) : [];
  const nextViewId =
    checklistViews.find((v) => !checklist[v.id])?.id ??
    checklistViews[checklistViews.length - 1]?.id;
  const viewfinderRef =
    activeJob && nextViewId ? photoRefForJob(activeJob.jobNumber, nextViewId) : null;

  return (
    <div
      className="mx-auto flex w-full max-w-[390px] flex-col rounded-[2.25rem] border-[10px] border-neutral-900 bg-neutral-900 p-1.5 shadow-xl"
      data-testid="qc-phone-frame"
    >
      <div className="flex flex-col rounded-[1.65rem] bg-white px-3 pb-3 pt-2">
        <div className="flex justify-center py-1">
          <div className="h-5 w-24 rounded-full bg-neutral-200" aria-hidden />
        </div>
        <div className="mt-1 flex flex-col items-center gap-0.5 text-xs font-medium">
          <span className="flex items-center gap-1.5">
            <CameraGlyph className="h-4 w-4" />
            Job tag first
          </span>
          {activeJob?.plannedUnits && act && (phase === "capturing" || phase === "tag_confirmed") ? (
            <span className="font-mono-ui text-[10px] text-[var(--color-muted)]" data-testid="qc-unit-of">
              Unit {act.unit} of {activeJob.plannedUnits}
            </span>
          ) : null}
        </div>

        <div
          className="relative mt-2 aspect-[9/16] max-h-[520px] w-full overflow-hidden rounded-2xl bg-neutral-900"
          data-testid="qc-viewfinder"
        >
          <ViewfinderCorners />
          {showTag && (
            <QcPhotoImg
              src={TAG_VIEWFINDER_SRC}
              mode="viewfinder"
              className="absolute inset-0 h-full w-full opacity-95"
            />
          )}
          {!showTag && phase === "tag_confirmed" && activeJob && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900/90 p-4 text-center text-sm text-white"
              data-testid="qc-tag-confirmed"
            >
              <p className="text-lg font-medium">{activeJob.jobNumber}</p>
              <p className="text-white/70">{activeJob.customerName}</p>
              <p className="mt-2 font-mono-ui text-xs text-emerald-300" data-testid="qc-folder-path">
                {act?.folderPath}
              </p>
              <button
                type="button"
                className="demo-cta mt-4 rounded-lg px-3 py-2 text-xs text-[var(--color-ink)]"
                onClick={onConfirmTag}
              >
                Start unit photos
              </button>
            </div>
          )}
          {phase === "capturing" && viewfinderRef && (
            <QcPhotoImg
              src={viewfinderRef.src}
              mode="viewfinder"
              className="absolute inset-0 h-full w-full"
            />
          )}
          {state.lastThumbnailSrc && phase === "capturing" && (
            <QcPhotoImg
              src={state.lastThumbnailSrc}
              mode="viewfinder"
              className="absolute bottom-3 left-3 h-14 w-14 rounded-lg border-2 border-white shadow"
            />
          )}
        </div>

        {phase === "capturing" && checklistViews.length > 0 && (
          <div className="mt-2 flex flex-wrap justify-center gap-1" data-testid="qc-checklist">
            {checklistViews.map((v) => (
              <span
                key={v.id}
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  checklist[v.id]
                    ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
                    : "bg-[var(--color-surface-soft)] text-[var(--color-muted)]"
                }`}
              >
                {checklist[v.id] ? "✓ " : ""}
                {v.label}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3 flex justify-center">
          {showTag || phase === "tag_confirmed" ? (
            <button
              type="button"
              className="h-16 w-16 rounded-full border-4 border-neutral-900 bg-white ring-4 ring-neutral-200"
              onClick={phase === "await_tag" || phase === "tag_blocked" ? onShutterTag : onConfirmTag}
              data-testid="qc-shutter"
              aria-label="Shutter"
            />
          ) : (
            <button
              type="button"
              className="h-16 w-16 rounded-full border-4 border-neutral-900 bg-[var(--color-gold-soft)] ring-4 ring-[var(--color-gold)]/40"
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
            <button
              type="button"
              className="demo-cta w-full rounded-lg py-2 text-xs"
              onClick={onManualJob}
              data-testid="qc-manual-job"
            >
              Pick job manually
            </button>
          </div>
        )}

        <button
          type="button"
          className="demo-cta-secondary mt-3 w-full rounded-lg py-2.5 text-sm font-medium"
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

function ViewfinderCorners() {
  const c = "pointer-events-none absolute h-8 w-8 border-white";
  return (
    <>
      <div className={`${c} left-4 top-4 border-l-2 border-t-2`} />
      <div className={`${c} right-4 top-4 border-r-2 border-t-2`} />
      <div className={`${c} bottom-4 left-4 border-b-2 border-l-2`} />
      <div className={`${c} bottom-4 right-4 border-b-2 border-r-2`} />
    </>
  );
}

function OfficeView({
  state,
  onBack,
  onReassign,
  onRetry,
}: {
  state: QcPhotoDemoState;
  onBack: () => void;
  onReassign: (photoId: string, toJobId: string) => void;
  onRetry: (id: string) => void;
}) {
  const open = state.exceptions.filter((e) => !e.resolved);
  return (
    <div className="rounded-2xl border border-[var(--color-gold)] bg-[var(--color-gold-soft)]/30 p-4" data-testid="qc-office-panel">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-xl">Office review</h2>
        <button type="button" className="text-sm underline" onClick={onBack}>
          Back to folders
        </button>
      </div>
      <p className="text-sm text-[var(--color-muted)]">
        Exceptions only — human checks for dents, colour, and completeness (not automated defect detection).
      </p>
      {open.length === 0 ? (
        <p className="mt-4 text-sm">No open exceptions in the queue.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {open.map((e) => (
            <li key={e.id} className="rounded-xl bg-white p-3 text-sm shadow-sm">
              <strong>{e.title}</strong>
              <p className="mt-1 text-xs text-[var(--color-muted)]">{e.detail}</p>
              {e.kind === "failed_upload" && e.photoIds?.[0] && (
                <button type="button" className="mt-2 text-xs underline" onClick={() => onRetry(e.photoIds![0]!)}>
                  Retry upload
                </button>
              )}
              {e.photoIds?.[0] && e.kind !== "failed_upload" && (
                <button
                  type="button"
                  className="mt-2 text-xs underline"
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

function DentClaimView({
  job,
  state,
  onBack,
  onDraftReply,
  onApprove,
}: {
  job: JobFolder;
  state: QcPhotoDemoState;
  onBack: () => void;
  onDraftReply: () => void;
  onApprove: () => void;
}) {
  const unitPhotos = atShipPhotos(job, 1);

  return (
    <div className="space-y-4" data-testid="qc-dent-claim-view">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl">Dent claim · Kessler-Dunn</h2>
        <button type="button" className="text-sm underline" onClick={onBack}>
          Back to capture
        </button>
      </div>

      <article className="rounded-xl border border-[var(--color-border)] bg-white p-4 text-sm" data-testid="qc-dent-inbound">
        <p className="font-mono-ui text-xs text-[var(--color-muted)]">Inbound · {QC_DENT_CLAIM_EMAIL_DATE}</p>
        <p className="mt-1 font-medium">From: claims@kessler-dunn.example</p>
        <p className="mt-1 font-medium">Subject: Dent on utility cart · Job 24-127 · serial 24127-01</p>
        <p className="mt-3 leading-relaxed text-[var(--color-muted)]">
          We received cart UC-4824-3 last week and found a new dent on the left panel. Please send proof of
          condition at ship or discuss credit.
        </p>
      </article>

      <p className="text-sm text-[var(--color-muted)]">
        Search result for <strong>24-127</strong> — at-ship photos ({QC_SHIP_DATE_LABEL})
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="qc-dent-gallery">
        {unitPhotos.map((p) => (
          <PhotoThumb key={p.id} photo={p} jobNumber={job.jobNumber} />
        ))}
      </div>

      {!state.shareDraft && (
        <button type="button" className="demo-cta rounded-lg px-4 py-2 text-sm" onClick={onDraftReply} data-testid="qc-dent-draft-reply">
          Draft reply with gallery link
        </button>
      )}

      {state.shareDraft && !state.shareDraft.approved && (
        <ShareDraftPanel draft={state.shareDraft} onApprove={onApprove} testId="qc-dent-reply-draft" />
      )}

      {state.outbox.length > 0 && (
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-4" data-testid="qc-outbox-panel">
          <h3 className="font-display text-lg">Outbox</h3>
          <p className="text-xs text-[var(--color-muted)]">Approved sends (demo queue)</p>
          <ul className="mt-3 space-y-2 text-sm">
            {state.outbox.map((e) => (
              <li
                key={e.id}
                className="rounded-lg border border-[var(--color-border)] px-3 py-2"
                data-testid="qc-outbox-row"
              >
                <span className="font-mono-ui text-xs text-[var(--color-muted)]">To {e.to}</span>
                <p className="font-medium">{e.subject}</p>
                <p className="text-xs text-[var(--color-muted)]">
                  Approved by {e.approvedBy} · {formatDemoDateTime(e.approvedAtIso)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PhotoThumb({ photo, jobNumber }: { photo: QcPhoto; jobNumber: string }) {
  const label = viewLabelForPhoto(jobNumber, photo.view);
  return (
    <div className="text-[10px]" data-testid={`qc-thumb-${photo.view}`}>
      <QcPhotoImg
        src={photo.src}
        variant={photo.imageVariant}
        packagingOverlay={photo.packagingOverlay}
        className="aspect-square w-full rounded-lg"
        alt={label}
      />
      <span className="mt-0.5 block font-medium">{label}</span>
      <span className="block font-mono-ui text-[var(--color-muted)]">
        {formatDemoDateTime(photo.capturedAtIso)}
      </span>
    </div>
  );
}

function GalleryModal({
  job,
  shareDraft,
  erpStatus,
  erpDetail,
  erpAt,
  erpWriteJobId,
  onClose,
  onErp,
}: {
  job: JobFolder;
  shareDraft: ShareEmailDraft | null;
  erpStatus: QcPhotoDemoState["erpWriteStatus"];
  erpDetail: string | null;
  erpAt: string | null;
  erpWriteJobId: string | null;
  onClose: () => void;
  onErp: () => void;
}) {
  const erpForThisJob = erpWriteJobId === job.id;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" data-testid="qc-gallery">
      <Card>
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
        <div className="mt-3 space-y-4">
          {[...new Set(job.photos.map((p) => p.unit))].sort().map((unit) => {
            const unitPhotos = job.photos.filter((p) => p.unit === unit);
            return (
              <div key={unit}>
                <p className="mb-2 font-mono-ui text-xs text-[var(--color-muted)]">Unit {unit}</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {unitPhotos.map((p) => (
                    <PhotoThumb key={p.id} photo={p} jobNumber={job.jobNumber} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="demo-cta-secondary rounded-lg px-3 py-2 text-sm" onClick={onErp} data-testid="qc-erp-write">
            Write ERP photo note
          </button>
        </div>
        {shareDraft && !shareDraft.approved && <ShareDraftPanel draft={shareDraft} onApprove={() => {}} />}
        {erpForThisJob && (erpStatus === "success" || erpStatus === "timeout") && (
          <ErpNoteCard status={erpStatus} detail={erpDetail} at={erpAt} onRetry={onErp} />
        )}
      </Card>
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-xl bg-white p-4">{children}</div>
  );
}

function ShareDraftPanel({
  draft,
  onApprove,
  testId = "qc-share-draft",
}: {
  draft: ShareEmailDraft;
  onApprove: () => void;
  testId?: string;
}) {
  return (
    <div className="mt-4 rounded-xl border border-[var(--color-border)] p-4" data-testid={testId}>
      <p className="font-mono-ui text-xs text-[var(--color-muted)]">To: {draft.to}</p>
      <p className="mt-1 text-sm font-medium">Subject: {draft.subject}</p>
      <div
        className="mt-3 rounded-lg bg-[var(--color-surface-soft)] p-4 text-sm leading-relaxed"
        dangerouslySetInnerHTML={{ __html: draft.bodyHtml }}
      />
      <button type="button" className="demo-cta mt-4 rounded-lg px-4 py-2 text-sm" onClick={onApprove} data-testid="qc-approve-share">
        Approve email
      </button>
    </div>
  );
}

function DailyStrip({ state }: { state: QcPhotoDemoState }) {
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
    </div>
  );
}

function DemoBanner({ banner }: { banner: NonNullable<QcPhotoDemoState["banner"]> }) {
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
      id="qc-erp-anchor"
      className={`mt-4 rounded-xl border p-3 text-sm ${status === "timeout" ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)]/30" : "border-[var(--color-border)]"}`}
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
        <div
          className="mt-2 rounded-lg border border-[var(--color-gold)] bg-[var(--color-gold-soft)] px-3 py-2"
          data-testid="qc-erp-timeout-banner"
        >
          <p className="font-medium text-[var(--color-ink)]">ERP didn&apos;t respond</p>
          <p className="text-sm text-[var(--color-muted)]">Photo note was not saved to Global Shop yet.</p>
          <button
            type="button"
            className="demo-cta-secondary mt-2 rounded-lg px-3 py-1.5 text-xs"
            onClick={onRetry}
            data-testid="qc-erp-retry"
          >
            Retry ERP write
          </button>
        </div>
      )}
    </div>
  );
}

function FolderGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M3 6a2 2 0 0 1 2-2h3.5l1.5 1.5H15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z" />
    </svg>
  );
}

function CameraGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M3 4.5h2l1-1h4l1 1h2A1.5 1.5 0 0 1 14.5 6v6a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 2 12V6A1.5 1.5 0 0 1 3.5 4.5H3zm5 1.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
    </svg>
  );
}