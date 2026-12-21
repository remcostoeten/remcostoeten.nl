import type { FieldRequest } from './field.worker'
import type { Pen } from './pen'
import type { Story } from './story'

const REFRESH_SECONDS = 0.055
const START_LIMIT_MS = 4000

function startWorker() {
    if (typeof OffscreenCanvas === 'undefined') return null
    return new Worker(new URL('./field.worker.ts', import.meta.url), { type: 'module' })
}

/**
 * @name createField
 * @description Keeps the strands behind the portrait moving. A worker draws them, so the page only copies the finished image. Without worker support the plain sky stays.
 * @example const field = await createField(engraving.sky, time, readStory(time))
 * field.draw(pen, time, story)
 */
export async function createField(sky: HTMLCanvasElement, time: number, story: Story) {
    const worker = startWorker()
    let shown: ImageBitmap | null = null
    let waiting = false
    let asked = time

    function send(request: FieldRequest, transfer: Transferable[] = []) {
        worker?.postMessage(request, transfer)
    }

    function refresh(now: number, { recording, tidy }: Story) {
        waiting = true
        asked = now
        send({ time: now, recording, tidy })
    }

    function draw(pen: Pen, now: number, next: Story) {
        pen.blit(shown ?? sky, true)
        if (shown && !waiting && now - asked > REFRESH_SECONDS) refresh(now, next)
    }

    function stop() {
        worker?.terminate()
        shown?.close()
        shown = null
    }

    if (worker) {
        const image = await createImageBitmap(sky)
        send({ sky: image }, [image])
        refresh(time, story)
        await new Promise<void>((resolve) => {
            worker.addEventListener('message', ({ data }: MessageEvent<ImageBitmap>) => {
                shown?.close()
                shown = data
                waiting = false
                resolve()
            })
            worker.addEventListener('error', () => resolve())
            setTimeout(resolve, START_LIMIT_MS)
        })
    }

    return { draw, stop }
}
