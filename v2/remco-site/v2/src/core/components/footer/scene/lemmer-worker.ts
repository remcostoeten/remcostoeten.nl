import type { HostMessage, SceneMessage } from './lemmer-protocol'
import { createLemmerScene } from './lemmer-scene'

type WorkerScope = {
    onmessage: ((event: MessageEvent<HostMessage>) => void) | null
    postMessage: (message: SceneMessage) => void
}

const scope = self as unknown as WorkerScope
let canvas: OffscreenCanvas | null = null
let scene: ReturnType<typeof createLemmerScene> | null = null

scope.onmessage = ({ data }) => {
    if (data.type === 'init') {
        scene?.dispose()
        scene = null
        if (data.canvas) canvas = data.canvas
        if (!canvas) return
        scene = createLemmerScene({
            canvas,
            weather: data.weather,
            reduced: data.reduced,
            post: (message) => scope.postMessage(message)
        })
        return
    }
    if (data.type === 'dispose') {
        scene?.dispose()
        scene = null
        return
    }
    scene?.receive(data)
}
