import { HEIGHT, WIDTH } from '../../data/portrait-scene'
import { createStrands, type Field } from './strands'

const SKY = 0.5

export type FieldRequest = { sky: ImageBitmap } | Field

const drawStrands = createStrands()
const half = new OffscreenCanvas(1, 1)
const full = new OffscreenCanvas(1, 1)
const brush = half.getContext('2d')
const sheet = full.getContext('2d')
let sky: ImageBitmap | null = null

function setup(image: ImageBitmap) {
    sky = image
    full.width = image.width
    half.width = image.width / 2
    full.height = half.height = image.height
}

function render(field: Field) {
    if (!brush || !sheet || !sky) return
    brush.setTransform(1, 0, 0, 1, 0, 0)
    brush.clearRect(0, 0, half.width, half.height)
    brush.setTransform(half.width / (WIDTH / 2), 0, 0, half.height / HEIGHT, 0, 0)
    drawStrands(brush, field)
    sheet.setTransform(1, 0, 0, 1, 0, 0)
    sheet.globalAlpha = SKY
    sheet.drawImage(sky, 0, 0)
    sheet.globalAlpha = 1
    sheet.drawImage(half, half.width, 0)
    sheet.setTransform(-1, 0, 0, 1, half.width, 0)
    sheet.drawImage(half, 0, 0)
    const image = full.transferToImageBitmap()
    postMessage(image, { transfer: [image] })
}

addEventListener('message', ({ data }: MessageEvent<FieldRequest>) => {
    if ('sky' in data) setup(data.sky)
    else render(data)
})
