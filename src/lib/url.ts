/**
 * URL guard for hrefs that come from synced snapshots or external APIs:
 * only http(s)/protocol-relative/root-relative/fragment hrefs become
 * clickable links; anything else (e.g. a poisoned javascript: URL)
 * renders inert instead of executing on click.
 */
export function safeHref(href: string | null | undefined): string | undefined {
  if (!href) return undefined;
  return /^(https?:)?\/\//i.test(href) || href.startsWith('/') || href.startsWith('#') ? href : undefined;
}

/**
 * Dialable `tel:` href from a free-text phone field. A tel: URI carries ONE
 * number, so keep only the first number and drop extensions and any further
 * numbers ("8927-5914 / 8928-4396 local 123" → tel:89275914) instead of
 * concatenating every digit into an invalid number.
 */
export function telHref(phone: string): string {
  const first = phone.split(/\blocal\b|\bloc\.?\b|\bext\.?\b|\/|;|,|\bor\b/i)[0]?.trim() ?? phone;
  return `tel:${first.replace(/[^+\d]/g, '')}`;
}
