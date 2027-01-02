export const SHIPPING_CARRIERS = [
  {
    id: "redvane",
    name: "Redvane Freight",
    contact: "Marisol Okafor",
    email: "quotes@redvanefreight.example",
  },
  {
    id: "lakeshore",
    name: "Lakeshore LTL",
    contact: "Trent Vollmer",
    email: "dispatch@lakeshoreltl.example",
  },
  {
    id: "prairie",
    name: "Prairie Wren Carriers",
    contact: "Gus Halvorsen",
    email: "gus@prairiewren.example",
  },
  {
    id: "highcairn",
    name: "Highcairn Express",
    contact: "Renata Castellano",
    email: "renata@highcairn.example",
  },
] as const;

export type CarrierId = (typeof SHIPPING_CARRIERS)[number]["id"];