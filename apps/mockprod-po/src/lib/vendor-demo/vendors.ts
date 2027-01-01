import type { VendorProfile } from "@/lib/vendor-demo/types";

export const VENDORS: VendorProfile[] = [
  {
    id: "whitlow",
    name: "Whitlow Caster Works",
    category: "Casters & wheels",
    tagline: "Industrial mobility since 1968",
    address: "410 Peen Avenue, Whitlow, OH 43822",
    contactName: "Mara Whitlow",
    contactEmail: "mara@whitlowcaster.example",
    quietThresholdBusinessDays: 3,
    folderPath: "Vendors/Whitlow Caster Works",
  },
  {
    id: "calder",
    name: "Calder Mill Tube Co.",
    category: "Steel tube",
    tagline: "Drawn, welded & cut-to-length tube",
    address: "88 Mill Row, Calder, PA 16845",
    contactName: "Evan Calder",
    contactEmail: "evan@caldermill.example",
    quietThresholdBusinessDays: 3,
    folderPath: "Vendors/Calder Mill Tube Co.",
  },
  {
    id: "fennimore",
    name: "Fennimore Finishing",
    category: "Powder coat",
    tagline: "Batch powder coat & masking",
    address: "1200 Line 9 Rd, Fennimore, WI 53818",
    contactName: "Ray Fennimore",
    contactEmail: "orders@fennimorefinish.example",
    quietThresholdBusinessDays: 3,
    folderPath: "Vendors/Fennimore Finishing",
  },
  {
    id: "brackwell",
    name: "Brackwell Steel Service",
    category: "Steel sheet & plate",
    tagline: "Cut-to-size sheet and light plate",
    address: "901 Foundry Rd, Brackwell, IN 46941",
    contactName: "Jordan Brackwell",
    contactEmail: "jordan@brackwellsteel.example",
    quietThresholdBusinessDays: 3,
    folderPath: "Vendors/Brackwell Steel Service",
  },
  {
    id: "tolland",
    name: "Tolland Fastener Supply",
    category: "Fasteners",
    tagline: "MRO fasteners & kitting",
    address: "5 Depot Way, Tolland, CT 06084",
    contactName: "Nina Tolland",
    contactEmail: "nina@tollandfastener.example",
    quietThresholdBusinessDays: 2,
    folderPath: "Vendors/Tolland Fastener Supply",
  },
];

export function vendorById(id: string): VendorProfile {
  const v = VENDORS.find((x) => x.id === id);
  if (!v) throw new Error(`Unknown vendor ${id}`);
  return v;
}