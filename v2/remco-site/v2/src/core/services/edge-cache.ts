import { site } from '@/core/configs/site-config'

type EdgeCaches = CacheStorage & { default?: Cache }

const schemaVersion = 2

function edgeCache() {
    return (globalThis.caches as EdgeCaches | undefined)?.default ?? null
}

/**
 * @name edgeCached
 * @description Shares a JSON result between all Worker instances in one Cloudflare data center through the Cache API, so an upstream API is called once per data center per window. Outside Workers it calls load directly. Null results are never stored and errors from load propagate. Bump schemaVersion when a cached shape changes.
 * @example
 * const listening = await edgeCached("spotify-listening", 120, loadListening);
 */
export async function edgeCached<T>(
    key: string,
    seconds: number,
    load: () => Promise<T | null>
): Promise<T | null> {
    const cache = edgeCache()
    if (!cache) return load()

    const request = new Request(`${site.url}/__edge-cache/v${schemaVersion}/${key}`)
    const hit = await cache.match(request).catch(() => undefined)
    if (hit) return hit.json()

    const value = await load()
    if (value === null) return null
    const response = new Response(JSON.stringify(value), {
        headers: { 'Cache-Control': `max-age=${seconds}`, 'Content-Type': 'application/json' }
    })
    await cache.put(request, response).catch(() => undefined)
    return value
}
