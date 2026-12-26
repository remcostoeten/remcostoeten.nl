import { paintPlates, type PlateRequest, type Plates } from './linocut-plates'

type WorkerScope = {
    onmessage: ((event: MessageEvent<PlateRequest>) => void) | null
    postMessage: (message: Plates<ImageBitmap>, transfer: Transferable[]) => void
}

const scope = self as unknown as WorkerScope

scope.onmessage = ({ data }) => {
    const { shore, grain, atlas, ...rest } = paintPlates(data)
    const plates = {
        ...rest,
        shore: shore.transferToImageBitmap(),
        grain: grain.transferToImageBitmap(),
        atlas: atlas.transferToImageBitmap()
    }
    scope.postMessage(plates, [plates.shore, plates.grain, plates.atlas])
}
