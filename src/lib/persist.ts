/** Asks the browser not to evict this site's data when the device runs low on space or after long disuse. */
export async function keepStorage(): Promise<boolean | null> {
  const s = typeof navigator !== "undefined" ? navigator.storage : undefined;
  if (!s?.persist) return null;
  try { return (await s.persisted()) || (await s.persist()); } catch { return false; }
}
