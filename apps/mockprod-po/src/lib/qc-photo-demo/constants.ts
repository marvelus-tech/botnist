export const QC_PHOTO_DEMO_STORAGE_KEY = "mockprod-qc-photo-demo-state-v3";
export const QC_PRESENTER_KEY = "mockprod-qc-photo-presenter";

export const CHECKLIST_VIEWS = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left side" },
  { id: "right", label: "Right side" },
  { id: "top", label: "Top" },
  { id: "nameplate", label: "Nameplate / serial" },
  { id: "packaging", label: "Packaging" },
  { id: "drawer", label: "Drawer open" },
] as const;

export type ChecklistViewId = (typeof CHECKLIST_VIEWS)[number]["id"];

export const VIEW_LABEL: Record<ChecklistViewId, string> = Object.fromEntries(
  CHECKLIST_VIEWS.map((v) => [v.id, v.label]),
) as Record<ChecklistViewId, string>;