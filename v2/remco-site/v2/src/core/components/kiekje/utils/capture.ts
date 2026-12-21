import type { Box } from './drawing'

let reader: ReturnType<typeof createReader> | undefined

async function createReader() {
    const { createWorker } = await import('tesseract.js')
    return createWorker('eng')
}

export function loadReader() {
    reader ??= createReader().catch((error) => {
        reader = undefined
        throw error
    })
    return reader
}

export async function readText(image: HTMLCanvasElement) {
    const worker = await loadReader()
    reader = undefined
    try {
        return await recognize(worker, image)
    } finally {
        await worker.terminate()
    }
}

async function recognize(
    worker: Awaited<ReturnType<typeof createReader>>,
    image: HTMLCanvasElement
) {
    const enlarged = document.createElement('canvas')
    enlarged.width = image.width * 2
    enlarged.height = image.height * 2
    const g = enlarged.getContext('2d', { willReadFrequently: true })!
    g.drawImage(image, 0, 0, enlarged.width, enlarged.height)
    const data = g.getImageData(0, 0, enlarged.width, enlarged.height)
    let light = 0
    for (let i = 0; i < data.data.length; i += 64) light += data.data[i + 1]
    if (light < (128 * data.data.length) / 64) {
        g.filter = 'invert(1)'
        g.drawImage(image, 0, 0, enlarged.width, enlarged.height)
    }
    return (await worker.recognize(enlarged)).data.text.trim()
}

export async function record(box: Box, finish: (blob?: Blob) => void) {
    const options: DisplayMediaStreamOptions & { preferCurrentTab: boolean } = {
        video: { frameRate: 30 },
        audio: false,
        preferCurrentTab: true
    }
    const tab = await navigator.mediaDevices.getDisplayMedia(options)
    const [track] = tab.getVideoTracks()
    if (track.getSettings().displaySurface !== 'browser') {
        track.stop()
        throw new Error('Not a browser tab')
    }
    const video = document.createElement('video')
    video.muted = true
    video.srcObject = tab
    const canvas = document.createElement('canvas')
    canvas.width = box.w
    canvas.height = box.h
    const g = canvas.getContext('2d')
    const stream = canvas.captureStream(30)
    const chunks: Blob[] = []
    let recorder: MediaRecorder
    try {
        await video.play()
        recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
    } catch (error) {
        for (const item of [...stream.getTracks(), ...tab.getTracks()]) item.stop()
        throw error
    }
    let cancelled = false
    function draw() {
        if (recorder.state === 'inactive') return
        const scale = video.videoWidth / innerWidth
        g?.drawImage(
            video,
            box.x * scale,
            box.y * scale,
            box.w * scale,
            box.h * scale,
            0,
            0,
            box.w,
            box.h
        )
        video.requestVideoFrameCallback(draw)
    }
    function stop(discard = false) {
        cancelled = discard
        if (recorder.state !== 'inactive') recorder.stop()
        for (const item of [...stream.getTracks(), track]) item.stop()
    }
    recorder.ondataavailable = (e) => chunks.push(e.data)
    recorder.onstop = () =>
        finish(cancelled || !chunks.length ? undefined : new Blob(chunks, { type: 'video/webm' }))
    recorder.onerror = () => stop(true)
    track.onended = () => stop()
    recorder.start()
    draw()
    return stop
}

export async function saveImage(out: HTMLCanvasElement, choose: boolean) {
    const picker = (
        window as Window & {
            showSaveFilePicker?: (options: {
                suggestedName: string
                types: unknown[]
            }) => Promise<FileSystemFileHandle>
        }
    ).showSaveFilePicker
    if (choose && picker) {
        const handle = await picker.call(window, {
            suggestedName: 'Kiekje.png',
            types: [{ description: 'PNG', accept: { 'image/png': ['.png'] } }]
        })
        const blob = await new Promise<Blob>((resolve, reject) =>
            out.toBlob((b) => (b ? resolve(b) : reject()))
        )
        const file = await handle.createWritable()
        await file.write(blob)
        await file.close()
        return 'Saved'
    }
    const name = choose ? prompt('File name', 'Kiekje.png') : 'Kiekje.png'
    if (!name) return
    const link = document.createElement('a')
    link.download = name.endsWith('.png') ? name : name + '.png'
    link.href = out.toDataURL()
    link.click()
    return 'Downloaded'
}
