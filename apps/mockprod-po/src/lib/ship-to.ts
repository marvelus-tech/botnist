/** Split a single ship-to string into form fields (demo-friendly). */
export function parseShipTo(raw: string) {
  const text = raw.trim();
  if (!text) {
    return { name: "", street: "", city: "", state: "", zip: "" };
  }
  const lines = text.split(/,\s*/);
  if (lines.length >= 4) {
    const zip = lines.at(-1) ?? "";
    const state = lines.at(-2) ?? "";
    const city = lines.at(-3) ?? "";
    const street = lines.at(-4) ?? "";
    const name = lines.slice(0, -4).join(", ") || street;
    return { name, street, city, state, zip };
  }
  return { name: text, street: text, city: "", state: "", zip: "" };
}

export function formatShipTo(parts: {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}) {
  const line = [parts.street, parts.city, parts.state, parts.zip]
    .filter(Boolean)
    .join(", ");
  if (parts.name && parts.name !== parts.street) {
    return [parts.name, line].filter(Boolean).join(", ");
  }
  return line;
}