export const QC_PHOTO_DEMO_STORAGE_KEY = "mockprod-qc-photo-demo-state-v5";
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

/** Filed job tag image (not a checklist side). */
export type JobTagViewId = "job_tag";
export type QcPhotoViewId = ChecklistViewId | JobTagViewId;

export const VIEW_LABEL: Record<QcPhotoViewId, string> = {
  ...(Object.fromEntries(CHECKLIST_VIEWS.map((v) => [v.id, v.label])) as Record<
    ChecklistViewId,
    string
  >),
  job_tag: "Job tag",
};

/** Per job / product type — labels must match real capture assets. */
const CHECKLIST_IDS_BY_JOB: Record<string, ChecklistViewId[]> = {
  "24-127": ["front", "back", "left", "right", "top", "nameplate", "packaging"],
  "24-131": ["front", "back", "left", "right", "top", "nameplate", "packaging", "drawer"],
};

export function checklistViewsForJob(jobNumber: string) {
  const ids = CHECKLIST_IDS_BY_JOB[jobNumber] ?? CHECKLIST_VIEWS.map((v) => v.id);
  return ids.map((id) => CHECKLIST_VIEWS.find((v) => v.id === id)!);
}

export function checklistViewIdsForJob(jobNumber: string): ChecklistViewId[] {
  return checklistViewsForJob(jobNumber).map((v) => v.id);
}