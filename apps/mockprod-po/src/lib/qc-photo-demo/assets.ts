import type { ChecklistViewId } from "@/lib/qc-photo-demo/constants";

const BASE = "/qc/generated";

export const QC_IMAGES = {
  tag127: `${BASE}/tag-24-127.jpg`,
  cartFront: `${BASE}/cart-front.jpg`,
  cartNameplate: `${BASE}/cart-nameplate.jpg`,
  cartPackaging: `${BASE}/cart-packaging.jpg`,
  toolCabinet: `${BASE}/toolcabinet-side.jpg`,
  platformTruck: `${BASE}/platform-truck.jpg`,
  shelving: `${BASE}/shelving-back.jpg`,
  reefer: `${BASE}/refrigeration-unit.jpg`,
} as const;

export type QcImageVariant = "default" | "flip" | "crop-left" | "crop-right" | "crop-tight";

export interface QcImageRef {
  src: string;
  variant?: QcImageVariant;
  packagingOverlay?: boolean;
}

function mapWithDrawer(base: Record<string, QcImageRef>, drawer: QcImageRef): Record<ChecklistViewId, QcImageRef> {
  return { ...base, drawer } as Record<ChecklistViewId, QcImageRef>;
}

const CART_VIEWS = mapWithDrawer(
  {
    front: { src: QC_IMAGES.cartFront },
    back: { src: QC_IMAGES.cartFront, variant: "flip" },
    left: { src: QC_IMAGES.cartFront, variant: "crop-left" },
    right: { src: QC_IMAGES.cartFront, variant: "crop-right" },
    top: { src: QC_IMAGES.cartFront, variant: "crop-tight" },
    nameplate: { src: QC_IMAGES.cartNameplate },
    packaging: { src: QC_IMAGES.cartPackaging, packagingOverlay: true },
  },
  { src: QC_IMAGES.cartFront, variant: "crop-right" },
);

const CABINET_VIEWS = mapWithDrawer(
  {
    front: { src: QC_IMAGES.toolCabinet },
    back: { src: QC_IMAGES.toolCabinet, variant: "flip" },
    left: { src: QC_IMAGES.toolCabinet, variant: "crop-left" },
    right: { src: QC_IMAGES.toolCabinet, variant: "crop-right" },
    top: { src: QC_IMAGES.toolCabinet, variant: "crop-tight" },
    nameplate: { src: QC_IMAGES.toolCabinet, variant: "crop-right" },
    packaging: { src: QC_IMAGES.toolCabinet, variant: "flip" },
  },
  { src: QC_IMAGES.toolCabinet, variant: "crop-tight" },
);

const TRUCK_VIEWS = mapWithDrawer(
  {
    front: { src: QC_IMAGES.platformTruck },
    back: { src: QC_IMAGES.platformTruck, variant: "flip" },
    left: { src: QC_IMAGES.platformTruck, variant: "crop-left" },
    right: { src: QC_IMAGES.platformTruck, variant: "crop-right" },
    top: { src: QC_IMAGES.platformTruck, variant: "crop-tight" },
    nameplate: { src: QC_IMAGES.platformTruck, variant: "crop-right" },
    packaging: { src: QC_IMAGES.platformTruck, variant: "flip" },
  },
  { src: QC_IMAGES.platformTruck, variant: "crop-left" },
);

const SHELF_VIEWS = mapWithDrawer(
  {
    front: { src: QC_IMAGES.shelving },
    back: { src: QC_IMAGES.shelving, variant: "flip" },
    left: { src: QC_IMAGES.shelving, variant: "crop-left" },
    right: { src: QC_IMAGES.shelving, variant: "crop-right" },
    top: { src: QC_IMAGES.shelving, variant: "crop-tight" },
    nameplate: { src: QC_IMAGES.shelving, variant: "crop-right" },
    packaging: { src: QC_IMAGES.shelving, variant: "flip" },
  },
  { src: QC_IMAGES.shelving, variant: "crop-left" },
);

/** Reefer: avoid shelf-like side crops — use full frame + flip/zoom only. */
const REEFER_VIEWS = mapWithDrawer(
  {
    front: { src: QC_IMAGES.reefer },
    back: { src: QC_IMAGES.reefer, variant: "flip" },
    left: { src: QC_IMAGES.reefer, variant: "default" },
    right: { src: QC_IMAGES.reefer, variant: "flip" },
    top: { src: QC_IMAGES.reefer, variant: "crop-tight" },
    nameplate: { src: QC_IMAGES.reefer, variant: "crop-right" },
    packaging: { src: QC_IMAGES.reefer, variant: "flip" },
  },
  { src: QC_IMAGES.reefer, variant: "crop-tight" },
);

const BY_JOB: Record<string, Record<ChecklistViewId, QcImageRef>> = {
  "24-127": CART_VIEWS,
  "24-131": CABINET_VIEWS,
  "24-118": TRUCK_VIEWS,
  "24-135": SHELF_VIEWS,
  "24-129": REEFER_VIEWS,
};

export function photoRefForJob(jobNumber: string, view: ChecklistViewId): QcImageRef {
  const map = BY_JOB[jobNumber];
  if (!map) return CART_VIEWS[view] ?? CART_VIEWS.front;
  return map[view] ?? map.front;
}

export const TAG_VIEWFINDER_SRC = QC_IMAGES.tag127;