import {
  checklistViewsForJob,
  VIEW_LABEL,
  type QcPhotoViewId,
} from "@/lib/qc-photo-demo/constants";

export function viewLabelForPhoto(jobNumber: string, view: QcPhotoViewId): string {
  const fromJob = checklistViewsForJob(jobNumber).find((v) => v.id === view);
  if (fromJob) return fromJob.label;
  return VIEW_LABEL[view] ?? view;
}