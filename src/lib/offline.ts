/** Saves exercise images for use without a connection (e.g. in a basement gym). */
export const MEDIA_CACHE = "fp-media";
export const offlineSupported = () => typeof caches !== "undefined";

export async function saveOffline(urls: string[], onProgress: (done: number) => void): Promise<number> {
  const cache = await caches.open(MEDIA_CACHE);
  let done = 0, failed = 0;
  for (let i = 0; i < urls.length; i += 6) {
    await Promise.all(urls.slice(i, i + 6).map(async u => {
      try { if (!(await cache.match(u))) await cache.add(u); } catch { failed++; }
      onProgress(++done);
    }));
  }
  return failed;
}
