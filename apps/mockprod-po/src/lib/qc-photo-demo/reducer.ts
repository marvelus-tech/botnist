import {
  checklistViewsForJob,
  type ChecklistViewId,
  type QcPhotoViewId,
} from "@/lib/qc-photo-demo/constants";
import {
  formatDemoDate,
  QC_DENT_CLAIM_APPROVED_AT,
  QC_ERP_WRITE_AT,
  QC_DENT_CLAIM_EMAIL_DATE,
  QC_SHIP_DATE_LABEL,
  qcShootTimestamp,
} from "@/lib/qc-photo-demo/dates";
import { photoRefForJob } from "@/lib/qc-photo-demo/assets";
import { atShipPhotos, jobById, jobByNumber, jobFolderPath } from "@/lib/qc-photo-demo/fixtures";
import { OAKMERE_OPERATOR } from "@/lib/vendor-demo/operators";
import type { QcPhoto, QcPhotoDemoState } from "@/lib/qc-photo-demo/types";

let photoSeq = 1000;

function nextPhotoId(): string {
  photoSeq += 1;
  return `ph-${photoSeq}`;
}

function pendingCount(state: QcPhotoDemoState): number {
  return state.jobs
    .flatMap((j) => j.photos)
    .filter((p) => p.uploadStatus === "pending" || p.uploadStatus === "syncing" || p.uploadStatus === "failed")
    .length;
}

export function setSearch(state: QcPhotoDemoState, q: string): QcPhotoDemoState {
  return { ...state, searchQuery: q };
}

function withGalleryOpen(state: QcPhotoDemoState, jobId: string): QcPhotoDemoState {
  return {
    ...state,
    selectedJobId: jobId,
    galleryJobId: jobId,
    erpWriteStatus: "idle",
    erpWriteDetail: null,
    erpLastWriteAt: null,
    erpWriteJobId: null,
    erpSimulateTimeout: false,
  };
}

export function selectJob(state: QcPhotoDemoState, jobId: string): QcPhotoDemoState {
  return withGalleryOpen(state, jobId);
}

export function openGallery(state: QcPhotoDemoState, jobId: string): QcPhotoDemoState {
  return withGalleryOpen(state, jobId);
}

export function closeGallery(state: QcPhotoDemoState): QcPhotoDemoState {
  return {
    ...state,
    galleryJobId: null,
    shareDraft: state.mainView === "dent-claim" ? state.shareDraft : null,
  };
}

export function shutterTag(state: QcPhotoDemoState): QcPhotoDemoState {
  if (state.active && state.active.phase !== "await_tag") return state;
  return {
    ...state,
    banner: null,
    active: {
      jobId: "",
      unit: 1,
      phase: "reading_tag",
      folderPath: "",
      checklistDone: {},
    },
  };
}

export function completeTagRead(
  state: QcPhotoDemoState,
  tagJobNumber: string,
  unit = 1,
): QcPhotoDemoState {
  const job = jobByNumber(state, tagJobNumber);
  if (!job) {
    return {
      ...state,
      active: {
        jobId: "",
        unit,
        phase: "tag_blocked",
        folderPath: "",
        checklistDone: {},
        blockReason: "unknown_job",
      },
      banner: {
        tone: "warn",
        title: "Unknown job number",
        detail: `${tagJobNumber} is not in Global Shop. Pick a job manually or flag the office.`,
      },
      exceptions: [
        ...state.exceptions,
        {
          id: "ex-unknown",
          kind: "unknown_job",
          title: `Unknown tag ${tagJobNumber}`,
          detail: "Worker could not match tag to ERP.",
        },
      ],
    };
  }
  if (job.status === "closed") {
    return {
      ...state,
      active: {
        jobId: job.id,
        unit,
        phase: "tag_blocked",
        folderPath: jobFolderPath(job, unit),
        checklistDone: {},
        blockReason: "closed_job",
      },
      banner: {
        tone: "warn",
        title: "Job already closed",
        detail: `${job.jobNumber} shipped last week — confirm with office before filing more photos.`,
      },
    };
  }
  return {
    ...state,
    active: {
      jobId: job.id,
      unit,
      phase: "tag_confirmed",
      folderPath: jobFolderPath(job, unit),
      checklistDone: {},
    },
    lastThumbnailSrc: null,
  };
}

function checklistDoneForUnit(job: { photos: { unit: number; view: QcPhotoViewId }[] }, unit: number) {
  const done: Partial<Record<QcPhotoViewId, boolean>> = {};
  for (const p of job.photos) {
    if (p.unit !== unit || p.view === "job_tag") continue;
    done[p.view] = true;
  }
  return done;
}

export function confirmTagAndCapture(state: QcPhotoDemoState): QcPhotoDemoState {
  if (!state.active || state.active.phase !== "tag_confirmed") return state;
  const job = jobById(state, state.active.jobId);
  const checklistDone = job
    ? checklistDoneForUnit(job, state.active.unit)
    : state.active.checklistDone;
  return {
    ...state,
    active: { ...state.active, phase: "capturing", checklistDone },
  };
}

export function capturePhoto(state: QcPhotoDemoState): QcPhotoDemoState {
  const act = state.active;
  if (!act || act.phase !== "capturing") return state;
  const job = jobById(state, act.jobId);
  if (!job) return state;

  const views = checklistViewsForJob(job.jobNumber);
  const nextView =
    views.find((v) => !act.checklistDone[v.id])?.id ?? views[views.length - 1]!.id;
  const ref = photoRefForJob(job.jobNumber, nextView);
  const photo: QcPhoto = {
    id: nextPhotoId(),
    jobId: job.id,
    unit: act.unit,
    view: nextView,
    src: ref.src,
    imageVariant: ref.variant,
    packagingOverlay: ref.packagingOverlay,
    uploadStatus: "syncing",
    capturedAtIso: qcShootTimestamp(state.photosFiledToday),
  };

  const jobs = state.jobs.map((j) =>
    j.id === job.id ? { ...j, photos: [...j.photos, photo] } : j,
  );

  let next: QcPhotoDemoState = {
    ...state,
    jobs,
    lastThumbnailSrc: photo.src,
    photosFiledToday: state.photosFiledToday + 1,
    active: {
      ...act,
      checklistDone: { ...act.checklistDone, [nextView]: true },
    },
  };

  next = syncPhotoNow(next, photo.id);
  return next;
}

function syncPhotoNow(state: QcPhotoDemoState, photoId: string): QcPhotoDemoState {
  return {
    ...state,
    jobs: state.jobs.map((j) => ({
      ...j,
      photos: j.photos.map((p) =>
        p.id === photoId ? { ...p, uploadStatus: "synced" as const } : p,
      ),
    })),
  };
}

export function failLastUpload(state: QcPhotoDemoState): QcPhotoDemoState {
  const all = state.jobs.flatMap((j) => j.photos);
  const last = all[all.length - 1];
  if (!last) return state;
  return {
    ...state,
    jobs: state.jobs.map((j) => ({
      ...j,
      photos: j.photos.map((p) =>
        p.id === last.id ? { ...p, uploadStatus: "failed" as const } : p,
      ),
    })),
    exceptions: [
      ...state.exceptions,
      {
        id: `ex-fail-${last.id}`,
        kind: "failed_upload",
        title: "Upload failed",
        detail: "Photo kept on device — retry will not lose the capture.",
        photoIds: [last.id],
      },
    ],
  };
}

export function retryPhotoUpload(state: QcPhotoDemoState, photoId: string): QcPhotoDemoState {
  let next = {
    ...state,
    jobs: state.jobs.map((j) => ({
      ...j,
      photos: j.photos.map((p) =>
        p.id === photoId ? { ...p, uploadStatus: "syncing" as const } : p,
      ),
    })),
  };
  next = syncPhotoNow(next, photoId);
  next.exceptions = next.exceptions.filter((e) => !e.photoIds?.includes(photoId));
  return next;
}

export function nextUnit(state: QcPhotoDemoState): QcPhotoDemoState {
  const act = state.active;
  if (!act) return state;
  const pending = pendingCount(state);
  if (pending > 0) {
    return {
      ...state,
      banner: {
        tone: "warn",
        title: "Uploads still pending",
        detail: `${pending} photo(s) still uploading. Wait or move photos if you started the wrong unit.`,
      },
      pendingMoveCount: Math.min(3, act.unit === 1 ? 2 : 1),
    };
  }
  return {
    ...state,
    active: null,
    banner: null,
    pendingMoveCount: null,
    unitsCompletedToday: state.unitsCompletedToday + 1,
    idleStatusLine: "Waiting for the next job tag",
  };
}

export function moveLastPhotosToUnit(
  state: QcPhotoDemoState,
  count: number,
  targetUnit: number,
): QcPhotoDemoState {
  const act = state.active;
  if (!act) return state;
  const job = jobById(state, act.jobId);
  if (!job) return state;
  const unitPhotos = job.photos.filter((p) => p.unit === act.unit);
  const toMove = unitPhotos.slice(-count);
  const jobs = state.jobs.map((j) => {
    if (j.id !== job.id) return j;
    return {
      ...j,
      photos: j.photos.map((p) =>
        toMove.some((m) => m.id === p.id) ? { ...p, unit: targetUnit } : p,
      ),
    };
  });
  return {
    ...state,
    jobs,
    pendingMoveCount: null,
    banner: {
      tone: "info",
      title: "Photos moved",
      detail: `Moved ${count} photo(s) to Unit ${targetUnit}.`,
    },
  };
}

export function manualPickJob(state: QcPhotoDemoState, jobId: string, unit = 1): QcPhotoDemoState {
  const job = jobById(state, jobId);
  if (!job) return state;
  return completeTagRead({ ...state, banner: null }, job.jobNumber, unit);
}

export function toggleOffice(state: QcPhotoDemoState, open: boolean): QcPhotoDemoState {
  return {
    ...state,
    officeOpen: open,
    mainView: open ? "office" : "capture",
    galleryJobId: open ? null : state.galleryJobId,
  };
}

export function setMainView(state: QcPhotoDemoState, view: QcPhotoDemoState["mainView"]): QcPhotoDemoState {
  return {
    ...state,
    mainView: view,
    officeOpen: view === "office",
    galleryJobId: view === "capture" ? state.galleryJobId : null,
  };
}

export function openDentClaimWalkthrough(state: QcPhotoDemoState): QcPhotoDemoState {
  return {
    ...state,
    mainView: "dent-claim",
    officeOpen: false,
    galleryJobId: null,
    searchQuery: "24-127",
    selectedJobId: "job-24-127",
    shareDraft: null,
    dentClaimReplyDrafted: false,
  };
}

export function draftDentClaimReply(state: QcPhotoDemoState): QcPhotoDemoState {
  return draftShareGallery(state, "job-24-127", { dentReply: true });
}

export function reassignPhoto(
  state: QcPhotoDemoState,
  photoId: string,
  toJobId: string,
): QcPhotoDemoState {
  let fromJobId = "";
  const jobs = state.jobs.map((j) => {
    const hit = j.photos.find((p) => p.id === photoId);
    if (hit) fromJobId = j.id;
    return {
      ...j,
      photos: j.photos.filter((p) => p.id !== photoId),
    };
  });
  const toJob = jobs.find((j) => j.id === toJobId);
  if (!toJob || !fromJobId) return state;
  const photo = state.jobs.flatMap((j) => j.photos).find((p) => p.id === photoId);
  if (!photo) return state;
  const updated = jobs.map((j) =>
    j.id === toJobId ? { ...j, photos: [...j.photos, { ...photo, jobId: toJobId }] } : j,
  );
  return {
    ...state,
    jobs: updated,
    undoReassign: { photoIds: [photoId], fromJobId, toJobId },
    exceptions: state.exceptions.map((e) =>
      e.photoIds?.includes(photoId) ? { ...e, resolved: true } : e,
    ),
  };
}

export function undoReassign(state: QcPhotoDemoState): QcPhotoDemoState {
  const u = state.undoReassign;
  if (!u) return state;
  let photo: QcPhoto | undefined;
  const jobs = state.jobs.map((j) => {
    if (j.id === u.toJobId) {
      photo = j.photos.find((p) => u.photoIds.includes(p.id));
      return { ...j, photos: j.photos.filter((p) => !u.photoIds.includes(p.id)) };
    }
    return j;
  });
  if (!photo) return { ...state, undoReassign: null };
  const restored = jobs.map((j) =>
    j.id === u.fromJobId ? { ...j, photos: [...j.photos, { ...photo!, jobId: u.fromJobId }] } : j,
  );
  return { ...state, jobs: restored, undoReassign: null };
}

export function draftShareGallery(
  state: QcPhotoDemoState,
  jobId: string,
  opts?: { dentReply?: boolean },
): QcPhotoDemoState {
  const job = jobById(state, jobId);
  if (!job) return state;
  const galleryUrl = `https://photos.oakmere.demo/share/${job.jobNumber}-unit-1`;
  if (opts?.dentReply) {
    const count = atShipPhotos(job, 1).length;
    return {
      ...state,
      dentClaimReplyDrafted: true,
      shareDraft: {
        id: "share-dent",
        jobId,
        to: "claims@kessler-dunn.example",
        subject: `Re: Dent on utility cart · Job ${job.jobNumber} · shipped ${QC_SHIP_DATE_LABEL}`,
        bodyHtml: `<div class="shipping-email-body text-sm leading-relaxed">
<p>Hi Kessler-Dunn team,</p>
<p class="mt-3">Thanks for your note on ${QC_DENT_CLAIM_EMAIL_DATE} about a dent on cart serial <strong>24127-01</strong> (job <strong>${job.jobNumber}</strong>).</p>
<p class="mt-2">Attached are the at-ship photos taken Thu, Jan 7, 2:38 to 2:43 PM — ${count} timestamped images showing all sides and packaging before we released the unit to freight.</p>
<p class="mt-2">Gallery link: ${galleryUrl}</p>
<p class="mt-2">Happy to discuss if anything still looks unclear on your end.</p>
<p class="mt-4">${OAKMERE_OPERATOR.name}<br/>Oakmere Industrial<br/>Fort Wayne, IN</p>
</div>`,
        approved: false,
      },
    };
  }
  const galleryCount = job.photos.length;
  return {
    ...state,
    shareDraft: {
      id: "share-1",
      jobId,
      to: "claims@tessaro-precision.example",
      subject: `QC photos · ${job.jobNumber} · ship condition`,
      bodyHtml: `<div class="shipping-email-body text-sm leading-relaxed">
<p>Hi team,</p>
<p class="mt-3">Attached is the QC gallery for <strong>${job.jobNumber}</strong> (${job.customerName}) — ${galleryCount} photos from ${formatDemoDate("2027-01-07")} showing unit condition before we released it to freight.</p>
<p class="mt-2">Use these if a transit damage claim comes in later.</p>
<p class="mt-4">${OAKMERE_OPERATOR.name}<br/>Oakmere Industrial</p>
</div>`,
      approved: false,
    },
  };
}

export function approveShareEmail(state: QcPhotoDemoState): QcPhotoDemoState {
  const d = state.shareDraft;
  if (!d || d.approved) return state;
  return {
    ...state,
    shareDraft: { ...d, approved: true },
    outbox: [
      ...state.outbox,
      {
        id: `qc-ob-${state.outbox.length + 1}`,
        to: d.to,
        subject: d.subject,
        approvedBy: OAKMERE_OPERATOR.name,
        bodyHtml: d.bodyHtml,
        approvedAtIso: d.id === "share-dent" ? QC_DENT_CLAIM_APPROVED_AT : QC_ERP_WRITE_AT,
      },
    ],
  };
}

export function commitErpPhotoNote(state: QcPhotoDemoState, jobId: string): QcPhotoDemoState {
  const job = jobById(state, jobId);
  if (!job) return state;
  if (state.erpWriteStatus === "timeout") return retryErp(state, jobId);
  if (state.erpSimulateTimeout && state.erpWriteStatus === "idle") {
    return {
      ...state,
      erpWriteStatus: "timeout",
      erpWriteJobId: jobId,
      erpSimulateTimeout: false,
    };
  }
  const count = atShipPhotos(job, 1).length;
  const path = `Customers/${job.customerSlug}/${job.jobNumber}`;
  const detail = `JOB_PHOTOS ${job.jobNumber} · COUNT ${count} · LINK ${path}`;
  return {
    ...state,
    erpWriteStatus: "success",
    erpWriteDetail: detail,
    erpLastWriteAt: QC_ERP_WRITE_AT,
    erpWriteJobId: jobId,
    jobs: state.jobs.map((j) => (j.id === jobId ? { ...j, erpNoteWritten: true } : j)),
  };
}

export function retryErp(state: QcPhotoDemoState, jobId: string): QcPhotoDemoState {
  const job = jobById(state, jobId);
  if (!job) return state;
  const count = atShipPhotos(job, 1).length;
  const path = `Customers/${job.customerSlug}/${job.jobNumber}`;
  return {
    ...state,
    erpWriteStatus: "success",
    erpWriteDetail: `JOB_PHOTOS ${job.jobNumber} · COUNT ${count} · LINK ${path}`,
    erpLastWriteAt: QC_ERP_WRITE_AT,
    erpWriteJobId: jobId,
    jobs: state.jobs.map((j) => (j.id === jobId ? { ...j, erpNoteWritten: true } : j)),
  };
}

const BLOCK_COPY: Record<string, string> = {
  unreadable_tag: "Tag unreadable — hold steady, retake, or pick the job manually.",
  unknown_job: "Unknown job on tag — pick manually or flag the office.",
  closed_job: "This job already shipped — confirm with the office before filing more photos.",
};

export function humanBlockReason(reason?: string): string {
  if (!reason) return "Tag blocked — retake or pick the job manually.";
  return BLOCK_COPY[reason] ?? "Tag blocked — retake or pick the job manually.";
}

export function statusLine(state: QcPhotoDemoState): string {
  const panel = statusPanel(state);
  return panel.secondary ? `${panel.primary}\n${panel.secondary}` : panel.primary;
}

export function statusPanel(state: QcPhotoDemoState): {
  primary: string;
  secondary?: string;
  showCheck?: boolean;
  muted?: boolean;
} {
  const act = state.active;
  if (!act) {
    const idle = state.idleStatusLine || "";
    const waiting = "Waiting for the next job tag";
    if (idle && idle !== waiting) {
      return { primary: idle, secondary: waiting, showCheck: true };
    }
    return { primary: waiting, muted: true };
  }
  if (act.phase === "reading_tag") return { primary: "Reading tag…" };
  if (act.phase === "tag_blocked") {
    return { primary: humanBlockReason(act.blockReason), muted: true };
  }
  if (act.phase === "tag_confirmed") {
    const job = jobById(state, act.jobId);
    return {
      primary: job ? `${job.jobNumber} · ${job.customerName}` : "Tag matched",
      secondary: act.folderPath,
    };
  }
  const job = jobById(state, act.jobId);
  if (!job) return { primary: "Waiting for the next job tag", muted: true };
  const count = job.photos.filter((p) => p.unit === act.unit && p.view !== "job_tag").length;
  return {
    primary: `${job.jobNumber}, unit ${act.unit}: ${count} photos filed`,
    showCheck: count > 0,
  };
}

export function filteredJobs(state: QcPhotoDemoState) {
  const q = state.searchQuery.trim().toLowerCase();
  if (!q) return state.jobs;
  return state.jobs.filter(
    (j) =>
      j.jobNumber.toLowerCase().includes(q) ||
      j.customerName.toLowerCase().includes(q) ||
      j.partNumber.toLowerCase().includes(q),
  );
}