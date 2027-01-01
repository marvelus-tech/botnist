/** Split a comma-separated US ship-to into form fields. */
export function parseShipTo(
  raw: string,
  options?: { siteName?: string },
): { name: string; street: string; city: string; state: string; zip: string } {
  const text = raw.trim();
  if (!text) {
    return { name: "", street: "", city: "", state: "", zip: "" };
  }

  const parts = text.split(/,\s*/).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) {
    return {
      name: options?.siteName ?? "",
      street: text,
      city: "",
      state: "",
      zip: "",
    };
  }

  let state = "";
  let zip = "";
  const tail = parts[parts.length - 1];
  const stateZip = tail.match(/^([A-Za-z]{2})\s+(\d{5}(?:-\d{4})?)$/);
  if (stateZip) {
    state = stateZip[1].toUpperCase();
    zip = stateZip[2].slice(0, 5);
    parts.pop();
  } else if (/^\d{5}/.test(tail)) {
    zip = tail.match(/\d{5}/)![0];
    parts.pop();
    const maybeState = parts[parts.length - 1];
    if (maybeState && /^[A-Za-z]{2}$/.test(maybeState)) {
      state = maybeState.toUpperCase();
      parts.pop();
    }
  }

  const city = parts.length ? parts.pop()! : "";
  const street = parts.join(", ");
  const name = options?.siteName?.trim() ?? "";

  return { name, street, city, state, zip };
}

export function formatShipTo(parts: {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}) {
  const cityLine = [parts.city, parts.state, parts.zip].filter(Boolean).join(" ");
  const address = [parts.street, cityLine].filter(Boolean).join(", ");
  if (parts.name && parts.name !== parts.street) {
    return [parts.name, address].filter(Boolean).join(", ");
  }
  return address;
}