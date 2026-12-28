import { HEIGHT, type Plates, type Sprite } from './linocut-plates'

export type Ink = readonly [red: number, green: number, blue: number]
export type PlateName = 'shore' | 'grain' | 'atlas'
export type Press = ReturnType<typeof createPress>

const FLOATS = 14
const LIMIT = 4096
const SOLID: Sprite = [0, 0, -1, 0]
const RING: Sprite = [0, 0, -2, 0]
const WHOLE: Sprite = [0, 0, 1, 1]
const WHITE: Ink = [1, 1, 1]

const VERTEX = `#version 300 es
layout(location = 0) in vec2 origin;
layout(location = 1) in vec4 edges;
layout(location = 2) in vec4 region;
layout(location = 3) in vec4 tint;
uniform vec3 paper;
out vec2 spot;
flat out vec2 span;
flat out vec4 area;
flat out vec4 ink;
void main() {
    vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    span = vec2(length(edges.xy), length(edges.zw)) * paper.z;
    if (region.z < 0.) corner += (corner * 2. - 1.) * .5 / max(span, .001);
    vec2 at = origin + edges.xy * corner.x + edges.zw * corner.y;
    gl_Position = vec4(at.x / paper.x * 2. - 1., 1. - at.y / paper.y * 2., 0, 1);
    spot = corner;
    area = region;
    ink = tint;
}`

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D plate;
in vec2 spot;
flat in vec2 span;
flat in vec4 area;
flat in vec4 ink;
out vec4 color;
void main() {
    float reach = length((spot * 2. - 1.) * 1.25);
    float spread = max(fwidth(reach), .0001);
    if (area.z > 0.) {
        color = textureLod(plate, area.xy + spot * area.zw, 0.) * ink;
    } else if (area.z > -1.5) {
        vec2 inside = clamp(min(spot, 1. - spot) * span + .5, 0., 1.);
        color = ink * inside.x * inside.y;
    } else {
        float away = abs(reach - 1.) / spread;
        color = ink * (1. - smoothstep(area.w - .5, area.w + .5, away));
    }
}`

/**
 * @name toInk
 * @description Turns a six-digit hex colour into the red, green and blue fractions the press prints with.
 * @example const hot = toInk('#ffbf65');
 */
export function toInk(hex: string): Ink {
    const value = Number.parseInt(hex.slice(1), 16)
    return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('Shader unavailable')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
}

/**
 * @name draftProgram
 * @description Starts building the shader program without waiting for it. Asking about a program that is still linking freezes the page, so check ready() until it is true and only then call createPress.
 * @example
 * const draft = draftProgram(gl);
 * if (draft.ready()) createPress(gl, draft.program);
 */
export function draftProgram(gl: WebGL2RenderingContext) {
    const parallel = gl.getExtension('KHR_parallel_shader_compile')
    const program = gl.createProgram()
    for (const shader of [
        compile(gl, gl.VERTEX_SHADER, VERTEX),
        compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    ]) {
        gl.attachShader(program, shader)
        gl.deleteShader(shader)
    }
    gl.linkProgram(program)

    function ready() {
        if (!parallel || gl.isContextLost()) return true
        return Boolean(gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
    }

    return { program, ready }
}

/**
 * @name createPress
 * @description Prints the linocut on the graphics card. Every moving part is a rectangle in one buffer, so a frame costs a few draw calls and no pixels on the processor.
 * @example
 * const press = createPress(gl, draft.program);
 * press.upload('shore', plates.shore);
 * press.fit(plates);
 * press.cover('shore');
 * press.end();
 */
export function createPress(gl: WebGL2RenderingContext, program: WebGLProgram) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost())
        throw new Error(gl.getProgramInfoLog(program) ?? 'Shader failed')

    const data = new Float32Array(LIMIT * FLOATS)
    const buffer = gl.createBuffer()
    const layout = gl.createVertexArray()
    gl.bindVertexArray(layout)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    for (let index = 0; index < 4; index++) {
        gl.enableVertexAttribArray(index)
        gl.vertexAttribDivisor(index, 1)
    }
    gl.useProgram(program)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    const paper = gl.getUniformLocation(program, 'paper')
    const textures = {
        shore: gl.createTexture(),
        grain: gl.createTexture(),
        atlas: gl.createTexture()
    }
    let sprites: Plates<TexImageSource>['sprites'] | undefined
    let width = 0
    let scale = 1
    const runs = Array.from({ length: 8 }, () => ({
        plate: 'atlas' as PlateName,
        bottom: HEIGHT,
        start: 0
    }))
    let count = 0
    let runCount = 0

    function upload(name: PlateName, source: TexImageSource) {
        gl.bindTexture(gl.TEXTURE_2D, textures[name])
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }

    function fit(plates: Plates<TexImageSource>) {
        width = plates.width
        scale = plates.scale
        sprites = plates.sprites
        gl.canvas.width = Math.round(width * scale)
        gl.canvas.height = Math.round(HEIGHT * scale)
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height)
        gl.uniform3f(paper, width, HEIGHT, scale)
    }

    function cut(plate: PlateName, bottom = HEIGHT) {
        const run = runs[runCount - 1]
        if (run && run.start === count) runCount--
        const next = runs[runCount++]
        next.plate = plate
        next.bottom = bottom
        next.start = count
    }

    function end() {
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW, 0, count * FLOATS)
        for (let i = 0; i < runCount; i++) {
            const { plate, bottom, start } = runs[i]
            const size = (i + 1 < runCount ? runs[i + 1].start : count) - start
            if (!size) continue
            const at = start * FLOATS * 4
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, FLOATS * 4, at)
            gl.vertexAttribPointer(1, 4, gl.FLOAT, false, FLOATS * 4, at + 8)
            gl.vertexAttribPointer(2, 4, gl.FLOAT, false, FLOATS * 4, at + 24)
            gl.vertexAttribPointer(3, 4, gl.FLOAT, false, FLOATS * 4, at + 40)
            if (plate === 'shore') gl.disable(gl.BLEND)
            else gl.enable(gl.BLEND)
            if (bottom < HEIGHT) {
                const y = Math.round((HEIGHT - bottom) * scale)
                gl.enable(gl.SCISSOR_TEST)
                gl.scissor(0, y, gl.canvas.width, gl.canvas.height - y)
            } else gl.disable(gl.SCISSOR_TEST)
            gl.bindTexture(gl.TEXTURE_2D, textures[plate])
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, size)
        }
        count = 0
        runCount = 0
    }

    function quad(
        x: number,
        y: number,
        ax: number,
        ay: number,
        bx: number,
        by: number,
        region: Sprite,
        ink: Ink,
        alpha: number,
        weight = region[3]
    ) {
        if (count === LIMIT) return
        const at = count * FLOATS
        data[at] = x + width / 2
        data[at + 1] = y
        data[at + 2] = ax
        data[at + 3] = ay
        data[at + 4] = bx
        data[at + 5] = by
        data[at + 6] = region[0]
        data[at + 7] = region[1]
        data[at + 8] = region[2]
        data[at + 9] = weight
        data[at + 10] = ink[0] * alpha
        data[at + 11] = ink[1] * alpha
        data[at + 12] = ink[2] * alpha
        data[at + 13] = alpha
        count++
    }

    function box(x: number, y: number, w: number, h: number, ink: Ink, alpha = 1) {
        quad(x, y, w, 0, 0, h, SOLID, ink, alpha)
    }

    function line(
        x: number,
        y: number,
        toX: number,
        toY: number,
        weight: number,
        ink: Ink,
        alpha = 1
    ) {
        const ax = toX - x
        const ay = toY - y
        const k = weight / (Math.hypot(ax, ay) || 1)
        const bx = -ay * k
        const by = ax * k
        quad(x - bx / 2, y - by / 2, ax, ay, bx, by, SOLID, ink, alpha)
    }

    function ring(x: number, y: number, rx: number, ry: number, ink: Ink, alpha: number) {
        const w = rx * 1.25
        const h = ry * 1.25
        quad(x - w, y - h, w * 2, 0, 0, h * 2, RING, ink, alpha, 0.4 * scale)
    }

    function stamp(
        name: keyof NonNullable<typeof sprites>,
        x: number,
        y: number,
        w: number,
        h: number,
        alpha = 1
    ) {
        if (sprites) quad(x, y, w, 0, 0, h, sprites[name], WHITE, alpha)
    }

    function tilt(
        name: keyof NonNullable<typeof sprites>,
        x: number,
        y: number,
        ax: number,
        ay: number,
        bx: number,
        by: number,
        alpha = 1
    ) {
        if (sprites) quad(x, y, ax, ay, bx, by, sprites[name], WHITE, alpha)
    }

    function cover(name: 'shore' | 'grain') {
        cut(name)
        quad(-width / 2, 0, width, 0, 0, HEIGHT, WHOLE, WHITE, 1)
        cut('atlas')
    }

    function clip(bottom: number) {
        cut('atlas', bottom)
    }

    function dispose() {
        for (const texture of Object.values(textures)) gl.deleteTexture(texture)
        gl.deleteBuffer(buffer)
        gl.deleteVertexArray(layout)
        gl.deleteProgram(program)
    }

    return { upload, fit, end, box, line, ring, stamp, tilt, cover, clip, dispose }
}
