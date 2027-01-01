import type { ChecklistViewId, QcPhotoViewId } from "@/lib/qc-photo-demo/constants";
import type { QcImageVariant } from "@/lib/qc-photo-demo/assets";

export type UploadStatus = "pending" | "syncing" | "synced" | "failed" | "queued_offline";

export interface StockCredit {
  photographer: string;
  unsplashId: string;
}

export interface QcPhoto {
  id: string;
  jobId: string;
  unit: number;
  view: QcPhotoViewId;
  src: string;
  imageVariant?: QcImageVariant;
  packagingOverlay?: boolean;
  credit?: StockCredit;
  uploadStatus: UploadStatus;
  capturedAtIso: string;
  flag?: "blur" | "duplicate";
}

export type JobStatus = "open" | "closed" | "empty";

export interface JobFolder {
  id: string;
  jobNumber: string;
  customerName: string;
  customerSlug: string;
  partNumber: string;
  status: JobStatus;
  photos: QcPhoto[];
  /** Shown on phone as “unit N of M”. */
  plannedUnits?: number;
  erpNoteWritten?: boolean;
}

export type CapturePhase =
  | "await_tag"
  | "reading_tag"
  | "tag_confirmed"
  | "capturing"
  | "tag_blocked";

export interface ActiveCapture {
  jobId: string;
  unit: number;
  phase: CapturePhase;
  folderPath: string;
  checklistDone: Partial<Record<QcPhotoViewId, boolean>>;
  blockReason?: string;
}

export interface OfficeException {
  id: string;
  kind: "blur" | "duplicate" | "unknown_job" | "closed_job" | "failed_upload" | "offline_batch";
  title: string;
  detail: string;
  jobId?: string;
  photoIds?: string[];
  resolved?: boolean;
}

export interface ShareEmailDraft {
  id: string;
  jobId: string;
  to: string;
  subject: string;
  bodyHtml: string;
  approved: boolean;
}

export interface QcOutboxEmail {
  id: string;
  to: string;
  subject: string;
  approvedBy: string;
  bodyHtml: string;
  approvedAtIso: string;
}

export interface QcBanner {
  tone: "warn" | "error" | "info";
  title: string;
  detail: string;
}

export type QcMainView = "capture" | "office" | "dent-claim";

export interface QcPhotoDemoState {
  jobs: JobFolder[];
  active: ActiveCapture | null;
  lastThumbnailSrc: string | null;
  searchQuery: string;
  selectedJobId: string | null;
  galleryJobId: string | null;
  shareDraft: ShareEmailDraft | null;
  outbox: QcOutboxEmail[];
  exceptions: OfficeException[];
  officeOpen: boolean;
  mainView: QcMainView;
  dentClaimReplyDrafted: boolean;
  pendingMoveCount: number | null;
  erpWriteStatus: "idle" | "success" | "timeout";
  erpSimulateTimeout?: boolean;
  erpWriteDetail: string | null;
  erpLastWriteAt: string | null;
  erpWriteJobId: string | null;
  banner: QcBanner | null;
  photosFiledToday: number;
  unitsCompletedToday: number;
  offlineQueued: number;
  undoReassign: { photoIds: string[]; fromJobId: string; toJobId: string } | null;
  /** Shown in the status panel when no active capture session. */
  idleStatusLine: string;
}