export function shippingHighlightHtml(text: string): string {
  return `<span class="shipping-highlight">${text}</span>`;
}

export function shippingHighlightMissing(): string {
  return `<span class="shipping-highlight-missing">[weight needed]</span>`;
}