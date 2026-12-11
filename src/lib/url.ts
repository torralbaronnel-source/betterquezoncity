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
