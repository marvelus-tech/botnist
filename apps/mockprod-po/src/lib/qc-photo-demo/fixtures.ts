import { CHECKLIST_VIEWS, type ChecklistViewId } from "@/lib/qc-photo-demo/constants";
import { QC_DEMO_ERP_WRITE_AT } from "@/lib/qc-photo-demo/dates";
import { STOCK, VIEW_STOCK } from "@/lib/qc-photo-demo/assets";
import type { JobFolder, QcPhoto, QcPhotoDemoState } from "@/lib/qc-photo-demo/types";

function folderPath(slug: string, jobNumber: string, unit: number): string {
  return `Customers/${slug}/${jobNumber}/Unit ${unit}`;
}

export function jobFolderPath(job: JobFolder, unit: number): string {
  return folderPath(job.customerSlug, job.jobNumber, unit);
}

function makePhoto(
  jobId: string,
  unit: number,
  view: ChecklistViewId,
  index: number,
  capturedAtIso: string,
): QcPhoto {
  const key = VIEW_STOCK[view] ?? "warehouseFloor";
  return {
    id: `${jobId}-u${unit}-${view}-${index}`,
    jobId,
    unit,
    view,
    src: STOCK[key],
    credit: { photographer: "Unsplash", unsplashId: STOCK[key] },
    uploadStatus: "synced",
    capturedAtIso,
  };
}

function seedPhotos(
  jobId: string,
  units: number[],
  perUnit: ChecklistViewId[],
  baseTime: string,
): QcPhoto[] {
  const out: QcPhoto[] = [];
  let i = 0;
  for (const u of units) {
    for (const v of perUnit) {
      out.push(makePhoto(jobId, u, v, i++, baseTime));
    }
  }
  return out;
}

const VIEWS_ALL = CHECKLIST_VIEWS.map((v) => v.id);

function tessaroPhotos(): QcPhoto[] {
  const jobId = "job-24-131";
  const views: ChecklistViewId[] = ["front", "back", "left", "right", "top", "nameplate", "packaging"];
  const photos: QcPhoto[] = [];
  for (let unit = 1; unit <= 5; unit++) {
    for (const v of views) {
      photos.push(makePhoto(jobId, unit, v, photos.length, QC_DEMO_ERP_WRITE_AT));
    }
    photos.push(makePhoto(jobId, unit, "front", photos.length, QC_DEMO_ERP_WRITE_AT));
    photos.push(makePhoto(jobId, unit, "left", photos.length, QC_DEMO_ERP_WRITE_AT));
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
      seedPhotos("job-24-127", [1, 2], VIEWS_ALL, QC_DEMO_ERP_WRITE_AT).slice(0, 12),
  },
  {
    id: "job-24-129",
    jobNumber: "24-129",
    customerName: "Greer & Lowe Fulfillment",
    customerSlug: "Greer-Lowe",
    partNumber: "GL-1102",
    status: "empty" as const,
    extraPhotos: () => [],
  },
  {
    id: "job-24-135",
    jobNumber: "24-135",
    customerName: "Calder Point Technical College",
    customerSlug: "Calder-Point",
    partNumber: "CP-LAB-18",
    status: "open" as const,
    extraPhotos: () =>
      seedPhotos("job-24-135", [1], VIEWS_ALL, QC_DEMO_ERP_WRITE_AT),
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
      seedPhotos("job-24-118", [1], ["front", "back", "packaging"], QC_DEMO_ERP_WRITE_AT),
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
  };
}

export function jobByNumber(state: QcPhotoDemoState, jobNumber: string): JobFolder | undefined {
  return state.jobs.find((j) => j.jobNumber === jobNumber);
}

export function jobById(state: QcPhotoDemoState, id: string): JobFolder | undefined {
  return state.jobs.find((j) => j.id === id);
}

export { folderPath };