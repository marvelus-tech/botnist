import { buildInitialQcPhotoDemoState } from "@/lib/qc-photo-demo/fixtures";
import type { QcPhotoDemoState } from "@/lib/qc-photo-demo/types";

export type QcPresenterScenario =
  | "baseline"
  | "unreadable-tag"
  | "unknown-job"
  | "closed-job"
  | "failed-upload"
  | "offline-queue"
  | "erp-timeout";

export function applyQcScenario(id: QcPresenterScenario): QcPhotoDemoState {
  const base = buildInitialQcPhotoDemoState();
  if (id === "baseline") return base;

  if (id === "unreadable-tag") {
    return {
      ...base,
      active: {
        jobId: "",
        unit: 1,
        phase: "tag_blocked",
        folderPath: "",
        checklistDone: {},
        blockReason: "unreadable_tag",
      },
      banner: {
        tone: "warn",
        title: "Tag unreadable",
        detail: "Hold the camera steady and retake, or pick the job manually / scan QR.",
      },
    };
  }
  if (id === "unknown-job") {
    return {
      ...base,
      active: {
        jobId: "",
        unit: 1,
        phase: "tag_blocked",
        folderPath: "",
        checklistDone: {},
        blockReason: "unknown_job",
      },
      banner: {
        tone: "warn",
        title: "Unknown job number",
        detail: "24-999 is not in Global Shop.",
      },
    };
  }
  if (id === "closed-job") {
    return {
      ...base,
      active: {
        jobId: "job-24-118",
        unit: 1,
        phase: "tag_blocked",
        folderPath: "Customers/Copperline/24-118/Unit 1",
        checklistDone: {},
        blockReason: "closed_job",
      },
      banner: {
        tone: "warn",
        title: "Job already closed",
        detail: "24-118 shipped — confirm with office before filing more photos.",
      },
    };
  }
  if (id === "failed-upload") {
    const j = base.jobs.find((x) => x.id === "job-24-127")!;
    const last = j.photos[j.photos.length - 1];
    const p0 = j.photos[0];
    const p1 = j.photos[1];
    const p2 = j.photos[2];
    if (!last) return base;
    return {
      ...base,
      active: {
        jobId: j.id,
        unit: 1,
        phase: "capturing",
        folderPath: "Customers/Kessler-Dunn/24-127/Unit 1",
        checklistDone: { front: true },
      },
      jobs: base.jobs.map((job) =>
        job.id === j.id
          ? {
              ...job,
              photos: job.photos.map((p) =>
                p.id === last.id ? { ...p, uploadStatus: "failed" as const } : p,
              ),
            }
          : job,
      ),
      exceptions: [
        {
          id: "ex-fail-demo",
          kind: "failed_upload",
          title: "Upload failed",
          detail: "Retry keeps the capture on device.",
          photoIds: [last.id],
        },
        {
          id: "ex-blur-demo",
          kind: "blur",
          title: "Blurry photo flagged",
          detail: "Human review — reassign if this landed on the wrong job.",
          photoIds: [p0?.id ?? last.id],
        },
        {
          id: "ex-dup-demo",
          kind: "duplicate",
          title: "Duplicate shutter press",
          detail: "Two nearly identical left-side shots — keep one or reassign.",
          photoIds: [p1?.id ?? last.id],
        },
        {
          id: "ex-wrong-unit",
          kind: "blur",
          title: "Photos on wrong unit",
          detail: "Unit 2 cart photos may belong on Unit 1 — reassign before closing the job.",
          photoIds: [p2?.id ?? last.id],
        },
      ],
      officeOpen: true,
      mainView: "office",
    };
  }
  if (id === "erp-timeout") {
    return {
      ...base,
      mainView: "capture",
      galleryJobId: "job-24-131",
      selectedJobId: "job-24-131",
      erpSimulateTimeout: true,
      shareDraft: null,
      erpWriteStatus: "idle",
    };
  }
  if (id === "offline-queue") {
    return {
      ...base,
      offlineQueued: 2,
      banner: {
        tone: "info",
        title: "Offline captures queued",
        detail: "Two photos will sync when the dock Wi‑Fi returns.",
      },
    };
  }
  return base;
}