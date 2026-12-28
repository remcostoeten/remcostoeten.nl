'use client'

import { useEffect, useRef } from 'react'

import { stillMotion } from '@/core/utils/still-motion'

const IDLE_MS = 1800
const RIPPLES = 4
const MAX_RATIO = 1.25

const vertex = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragment = `
#extension GL_OES_standard_derivatives : enable
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uActive;
uniform vec3 uBg;
uniform vec3 uInk;
uniform vec3 uHot;
uniform vec3 uRipple[${RIPPLES}];

const float HORIZON = 0.97;

float hash(vec2 p) {
  p = mod(p, 289.0);
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 turn = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p = turn * p;
    amplitude *= 0.5;
  }
  return value;
}

vec2 world(vec2 s) {
  float aspect = uRes.x / uRes.y;
  float depth = 0.32 / max(HORIZON - s.y, 0.02);
  return vec2((s.x - 0.5) * aspect * depth * 1.7, depth * 2.0);
}

float height(vec2 w) {
  vec2 warp = vec2(fbm(w * 0.22 + vec2(0.0, uTime * 0.05)),
                   fbm(w * 0.22 + vec2(5.2, 1.3) - uTime * 0.04));
  float h = fbm(w * 0.28 + warp * 1.6 + uTime * 0.025);

  vec2 m = world(uMouse);
  float d = length(w - m);
  h += uActive * 0.32 * exp(-d * d * 1.4);
  h += uActive * 0.05 * sin(d * 8.0 - uTime * 5.0) * exp(-d * 0.8);

  for (int i = 0; i < ${RIPPLES}; i++) {
    vec3 ripple = uRipple[i];
    if (ripple.z < 0.0) continue;
    float age = uTime - ripple.z;
    float reach = length(w - world(ripple.xy));
    float front = age * 2.6;
    h += 0.16 * exp(-pow((reach - front) * 2.4, 2.0)) * exp(-age * 0.7);
  }
  return h;
}

void main() {
  vec2 s = gl_FragCoord.xy / uRes;
  vec2 w = world(vec2(s.x, min(s.y, HORIZON - 0.02)));
  float h = height(w) * 26.0;
  float width = fwidth(h) * 1.1;
  float minor = 1.0 - smoothstep(0.0, width, abs(fract(h + 0.5) - 0.5));
  float major = 1.0 - smoothstep(0.0, width * 1.4, abs(fract(h / 5.0 + 0.5) - 0.5) * 5.0);
  float near = exp(-pow(length(w - world(uMouse)), 2.0) * 2.2) * uActive;
  float fade = (1.0 - smoothstep(0.5, HORIZON, s.y)) * (1.0 - smoothstep(9.0, 20.0, w.y));

  float ink = max(minor * 0.2, major * 0.5) * fade;
  vec3 line = mix(uInk, uHot, smoothstep(0.15, 0.6, near));
  float glow = max(minor, major) * near * 0.85 * fade;
  vec3 color = mix(uBg, line, clamp(ink + glow, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
}

function rgb(color: string) {
    const probe = document.createElement('canvas').getContext('2d')
    if (!probe) return [0, 0, 0]
    probe.fillStyle = color
    probe.fillRect(0, 0, 1, 1)
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
    return [r / 255, g / 255, b / 255]
}

/**
 * @name TerrainHero
 * @description Header art for the personal software post: a WebGL landscape in perspective, drawn only as thin contour lines in the site's line style. The pointer pushes a hill into it with rings around it, and a click sends a wave across. Without a pointer, the hill wanders on its own.
 * @example <TerrainHero />
 */
export function TerrainHero() {
    const ref = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = ref.current
        const gl = canvas?.getContext('webgl', { antialias: false, alpha: false })
        if (!canvas || !gl || !gl.getExtension('OES_standard_derivatives')) return

        const vs = compile(gl, gl.VERTEX_SHADER, vertex)
        const fs = compile(gl, gl.FRAGMENT_SHADER, fragment)
        const program = gl.createProgram()
        if (!vs || !fs || !program) return
        gl.attachShader(program, vs)
        gl.attachShader(program, fs)
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
        gl.useProgram(program)

        const buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const position = gl.getAttribLocation(program, 'position')
        gl.enableVertexAttribArray(position)
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

        const uniform = {
            res: gl.getUniformLocation(program, 'uRes'),
            time: gl.getUniformLocation(program, 'uTime'),
            mouse: gl.getUniformLocation(program, 'uMouse'),
            active: gl.getUniformLocation(program, 'uActive'),
            bg: gl.getUniformLocation(program, 'uBg'),
            ink: gl.getUniformLocation(program, 'uInk'),
            hot: gl.getUniformLocation(program, 'uHot'),
            ripple: gl.getUniformLocation(program, 'uRipple')
        }

        const begin = performance.now()
        const pointer = { x: 0.5, y: 0.4 }
        const cursor = { x: 0.5, y: 0.4 }
        const ripples = new Float32Array(RIPPLES * 3).fill(-1)
        let rippleIndex = 0
        let lastPointer = -Infinity
        let active = 0
        let frame = 0
        let visible = false
        let last = begin
        const still = stillMotion()

        function background() {
            let node: HTMLElement | null = canvas!.parentElement
            let color = 'rgba(0, 0, 0, 0)'
            while (node && color === 'rgba(0, 0, 0, 0)') {
                color = getComputedStyle(node).backgroundColor
                node = node.parentElement
            }
            const [r, g, b] = rgb(color)
            gl!.uniform3f(uniform.bg, r, g, b)
            const [ir, ig, ib] = rgb(getComputedStyle(canvas!).color)
            gl!.uniform3f(uniform.ink, ir, ig, ib)
            const dark = document.documentElement.classList.contains('dark')
            const [hr, hg, hb] = rgb(dark ? '#f0883e' : '#d9621c')
            gl!.uniform3f(uniform.hot, hr, hg, hb)
        }

        function resize() {
            const ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1)
            canvas!.width = Math.round(canvas!.clientWidth * ratio)
            canvas!.height = Math.round(canvas!.clientHeight * ratio)
            gl!.viewport(0, 0, canvas!.width, canvas!.height)
            gl!.uniform2f(uniform.res, canvas!.width, canvas!.height)
            background()
        }

        function tick(now: number) {
            const step = Math.min(0.05, (now - last) / 1000)
            last = now
            const time = (now - begin) / 1000
            const idle = now - lastPointer > IDLE_MS
            const goalX = idle ? 0.5 + 0.3 * Math.sin(time / 2.8) : pointer.x
            const goalY = idle ? 0.32 + 0.16 * Math.sin(time / 2.1 + 1) : pointer.y
            cursor.x += (goalX - cursor.x) * Math.min(1, step * (idle ? 1.5 : 8))
            cursor.y += (goalY - cursor.y) * Math.min(1, step * (idle ? 1.5 : 8))
            active += ((idle ? 0.65 : 1) - active) * Math.min(1, step * 3)

            gl!.uniform1f(uniform.time, time)
            gl!.uniform2f(uniform.mouse, cursor.x, cursor.y)
            gl!.uniform1f(uniform.active, active)
            gl!.uniform3fv(uniform.ripple, ripples)
            gl!.drawArrays(gl!.TRIANGLES, 0, 3)
            frame = still.matches ? 0 : requestAnimationFrame(tick)
        }

        function start() {
            if (frame || !visible || document.hidden) return
            last = performance.now()
            frame = requestAnimationFrame(tick)
        }

        function stop() {
            cancelAnimationFrame(frame)
            frame = 0
        }

        function local(event: PointerEvent) {
            const rect = canvas!.getBoundingClientRect()
            const x = (event.clientX - rect.left) / rect.width
            const y = 1 - (event.clientY - rect.top) / rect.height
            return { x, y, inside: x >= 0 && x <= 1 && y >= 0 && y <= 1 }
        }

        function move(event: PointerEvent) {
            const { x, y, inside } = local(event)
            if (!inside) return
            pointer.x = x
            pointer.y = Math.min(y, 0.8)
            lastPointer = performance.now()
        }

        function press(event: PointerEvent) {
            const { x, y, inside } = local(event)
            if (!inside) return
            ripples.set([x, Math.min(y, 0.8), (performance.now() - begin) / 1000], rippleIndex * 3)
            rippleIndex = (rippleIndex + 1) % RIPPLES
        }

        function visibility() {
            if (document.hidden) stop()
            else start()
        }

        function redraw() {
            stop()
            start()
        }

        const sizes = new ResizeObserver(() => {
            resize()
            redraw()
        })
        sizes.observe(canvas)
        const views = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            if (visible) start()
            else stop()
        })
        views.observe(canvas)
        const theme = new MutationObserver(() => {
            background()
            redraw()
        })
        still.addEventListener('change', redraw)
        theme.observe(document.documentElement, { attributeFilter: ['class'] })
        window.addEventListener('pointermove', move, { passive: true })
        window.addEventListener('pointerdown', press, { passive: true })
        document.addEventListener('visibilitychange', visibility)

        return () => {
            stop()
            sizes.disconnect()
            views.disconnect()
            theme.disconnect()
            still.removeEventListener('change', redraw)
            window.removeEventListener('pointermove', move)
            window.removeEventListener('pointerdown', press)
            document.removeEventListener('visibilitychange', visibility)
            gl.deleteProgram(program)
            gl.deleteBuffer(buffer)
        }
    }, [])

    return (
        <canvas
            aria-hidden='true'
            className='absolute inset-0 size-full text-foreground'
            ref={ref}
        />
    )
}
