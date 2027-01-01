export const QC_PHOTO_DEMO_STORAGE_KEY = "mockprod-qc-photo-demo-state-v6";
export const QC_PRESENTER_KEY = "mockprod-qc-photo-presenter";

export const CHECKLIST_VIEWS = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left side" },
  { id: "right", label: "Right side" },
  { id: "top", label: "Top" },
  { id: "nameplate", label: "Nameplate / serial" },
  { id: "packaging", label: "Packaging" },
  { id: "drawer", label: "Drawers open" },
] as const;

export type ChecklistViewId = (typeof CHECKLIST_VIEWS)[number]["id"];

/** 20-ft display case (job 24-129) — not the generic cabinet checklist. */
export type DisplayCaseViewId = "control_panel" | "shelving_detail";

export type JobTagViewId = "job_tag";
export type QcPhotoViewId = ChecklistViewId | JobTagViewId | DisplayCaseViewId;

const DISPLAY_CASE_24_129: { id: QcPhotoViewId; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "left", label: "Left end" },
  { id: "right", label: "Right end" },
  { id: "control_panel", label: "Control panel" },
  { id: "shelving_detail", label: "Shelving detail" },
];

export const VIEW_LABEL: Record<QcPhotoViewId, string> = {
  ...(Object.fromEntries(CHECKLIST_VIEWS.map((v) => [v.id, v.label])) as Record<
    ChecklistViewId,
    string
  >),
  job_tag: "Job tag",
  control_panel: "Control panel",
  shelving_detail: "Shelving detail",
};

const CHECKLIST_IDS_BY_JOB: Record<string, ChecklistViewId[]> = {
  "24-127": ["front", "back", "left", "right", "top", "nameplate", "packaging"],
  "24-131": ["front", "back", "left", "right", "top", "nameplate", "packaging", "drawer"],
};

export function checklistViewsForJob(jobNumber: string): { id: QcPhotoViewId; label: string }[] {
  if (jobNumber === "24-129") return DISPLAY_CASE_24_129;
  const ids = CHECKLIST_IDS_BY_JOB[jobNumber] ?? CHECKLIST_VIEWS.map((v) => v.id);
  return ids.map((id) => ({ id, label: VIEW_LABEL[id] }));
}

export function checklistViewIdsForJob(jobNumber: string): QcPhotoViewId[] {
  return checklistViewsForJob(jobNumber).map((v) => v.id);
}