import { CHECKLIST_VIEWS, type ChecklistViewId } from "@/lib/qc-photo-demo/constants";
import { photoRefForJob } from "@/lib/qc-photo-demo/assets";
import { qcShootTimestamp } from "@/lib/qc-photo-demo/dates";
import type { JobFolder, QcPhoto, QcPhotoDemoState } from "@/lib/qc-photo-demo/types";

function folderPath(slug: string, jobNumber: string, unit: number): string {
  return `Customers/${slug}/${jobNumber}/Unit ${unit}`;
}

export function jobFolderPath(job: JobFolder, unit: number): string {
  return folderPath(job.customerSlug, job.jobNumber, unit);
}

function makePhoto(
  job: { id: string; jobNumber: string },
  unit: number,
  view: ChecklistViewId,
  index: number,
): QcPhoto {
  const ref = photoRefForJob(job.jobNumber, view);
  return {
    id: `${job.id}-u${unit}-${view}-${index}`,
    jobId: job.id,
    unit,
    view,
    src: ref.src,
    imageVariant: ref.variant,
    packagingOverlay: ref.packagingOverlay,
    uploadStatus: "synced",
    capturedAtIso: qcShootTimestamp(index),
  };
}

function seedJobPhotos(
  job: { id: string; jobNumber: string },
  units: number[],
  views: ChecklistViewId[],
  startIndex: number,
): QcPhoto[] {
  const out: QcPhoto[] = [];
  let idx = startIndex;
  for (const u of units) {
    for (const v of views) {
      out.push(makePhoto(job, u, v, idx++));
    }
  }
  return out;
}

const VIEWS_ALL = CHECKLIST_VIEWS.map((v) => v.id);

function tessaroPhotos(): QcPhoto[] {
  const job = { id: "job-24-131", jobNumber: "24-131" };
  const views: ChecklistViewId[] = ["front", "back", "left", "right", "top", "nameplate", "packaging"];
  const photos: QcPhoto[] = [];
  let idx = 20;
  for (let unit = 1; unit <= 5; unit++) {
    for (const v of views) {
      photos.push(makePhoto(job, unit, v, idx++));
    }
    if (photos.length < 37) photos.push(makePhoto(job, unit, "front", idx++));
    if (photos.length < 37) photos.push(makePhoto(job, unit, "left", idx++));
  }
  return photos.slice(0, 37);
}

const JOB_DEFS = [
  {
    id: "job-24-131",
    jobNumber: "24-131",
    customerName: "Tessaro Precision Machining",
    customerSlug: "Tessaro-Precision",
    partNumber: "TC-4400-2",
    status: "open" as const,
    extraPhotos: tessaroPhotos,
  },
  {
    id: "job-24-127",
    jobNumber: "24-127",
    customerName: "Kessler-Dunn Industrial Supply",
    customerSlug: "Kessler-Dunn",
    partNumber: "UC-4824-3",
    status: "open" as const,
    extraPhotos: () =>
      [
        ...seedJobPhotos({ id: "job-24-127", jobNumber: "24-127" }, [1], VIEWS_ALL, 0),
        ...seedJobPhotos({ id: "job-24-127", jobNumber: "24-127" }, [2], VIEWS_ALL, 7),
      ],
  },
  {
    id: "job-24-129",
    jobNumber: "24-129",
    customerName: "Greer & Lowe Fulfillment",
    customerSlug: "Greer-Lowe",
    partNumber: "GL-1102",
    status: "open" as const,
    extraPhotos: () =>
      seedJobPhotos({ id: "job-24-129", jobNumber: "24-129" }, [1], VIEWS_ALL, 50),
  },
  {
    id: "job-24-135",
    jobNumber: "24-135",
    customerName: "Calder Point Technical College",
    customerSlug: "Calder-Point",
    partNumber: "CP-LAB-18",
    status: "open" as const,
    extraPhotos: () =>
      seedJobPhotos({ id: "job-24-135", jobNumber: "24-135" }, [1], VIEWS_ALL, 60),
  },
  {
    id: "job-24-137",
    jobNumber: "24-137",
    customerName: "Redwick Electronics Assembly",
    customerSlug: "Redwick-Electronics",
    partNumber: "RE-700",
    status: "empty" as const,
    extraPhotos: () => [],
  },
  {
    id: "job-24-118",
    jobNumber: "24-118",
    customerName: "Copperline Collision Centers",
    customerSlug: "Copperline",
    partNumber: "CC-BAY-4",
    status: "closed" as const,
    extraPhotos: () =>
      seedJobPhotos(
        { id: "job-24-118", jobNumber: "24-118" },
        [1],
        ["front", "back", "left", "right", "packaging"],
        70,
      ),
  },
];

export function buildInitialQcPhotoDemoState(): QcPhotoDemoState {
  const jobs: JobFolder[] = JOB_DEFS.map((j) => ({
    id: j.id,
    jobNumber: j.jobNumber,
    customerName: j.customerName,
    customerSlug: j.customerSlug,
    partNumber: j.partNumber,
    status: j.status,
    photos: j.extraPhotos(),
  }));

  return {
    jobs,
    active: null,
    lastThumbnailSrc: null,
    searchQuery: "",
    selectedJobId: "job-24-131",
    galleryJobId: null,
    shareDraft: null,
    outbox: [],
    exceptions: [],
    officeOpen: false,
    mainView: "capture",
    pendingMoveCount: null,
    erpWriteStatus: "idle",
    erpWriteDetail: null,
    erpLastWriteAt: null,
    banner: null,
    photosFiledToday: 51,
    unitsCompletedToday: 6,
    offlineQueued: 0,
    undoReassign: null,
    idleStatusLine: "24-131, unit 2: 34 photos filed",
    dentClaimReplyDrafted: false,
  };
}

export function jobByNumber(state: QcPhotoDemoState, jobNumber: string): JobFolder | undefined {
  return state.jobs.find((j) => j.jobNumber === jobNumber);
}

export function jobById(state: QcPhotoDemoState, id: string): JobFolder | undefined {
  return state.jobs.find((j) => j.id === id);
}

export { folderPath };