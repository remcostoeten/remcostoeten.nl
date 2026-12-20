/**
 * @name upstreamFailureLife
 * @description Cache lifetime for a failed call to an external API, short enough that the next request after a minute tries again instead of serving the fallback for the full window.
 * @example
 * cacheLife(result ? listeningLife : upstreamFailureLife);
 */
export const upstreamFailureLife = { stale: 30, revalidate: 30, expire: 60 }

/**
 * @name reportUpstream
 * @description Logs a failed call to an external API with the service name, so a missing token, an HTTP error and a changed response shape show up in the Worker logs instead of disappearing behind a fallback. Returns null so it can end a promise chain.
 * @example
 * const listening = await loadListening().catch((error) => reportUpstream("spotify", error));
 */
export function reportUpstream(service: string, error: unknown): null {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`[upstream:${service}] ${message}`)
    return null
}
