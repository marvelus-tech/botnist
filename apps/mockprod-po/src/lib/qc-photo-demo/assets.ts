/** Licensed stock URLs (Unsplash) — see public/qc-demo/CREDITS.md */
export const STOCK = {
  warehouseFloor:
    "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80",
  utilityCart:
    "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=900&q=80",
  metalCabinet:
    "https://images.unsplash.com/photo-1504917591157-1dbf78af40a0?auto=format&fit=crop&w=900&q=80",
  shelving:
    "https://images.unsplash.com/photo-1565688534245-05d4bfc4ae3b?auto=format&fit=crop&w=900&q=80",
  platformTruck:
    "https://images.unsplash.com/photo-1601584115907-9e71c020ca2d?auto=format&fit=crop&w=900&q=80",
  reefer:
    "https://images.unsplash.com/photo-1621451537824-481eb6e8d72f?auto=format&fit=crop&w=900&q=80",
  dock:
    "https://images.unsplash.com/photo-1605745341112-85968b19335b?auto=format&fit=crop&w=900&q=80",
} as const;

export const VIEW_STOCK: Record<string, keyof typeof STOCK> = {
  front: "utilityCart",
  back: "warehouseFloor",
  left: "metalCabinet",
  right: "shelving",
  top: "platformTruck",
  nameplate: "metalCabinet",
  packaging: "dock",
};