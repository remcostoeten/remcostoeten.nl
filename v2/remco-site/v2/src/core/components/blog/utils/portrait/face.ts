import {
    BRIGHTNESS,
    BUST_WIDTH,
    COMMANDS,
    CORAL,
    GOLD,
    HEIGHT,
    INK,
    IVORY,
    JADE,
    LIGHTS
} from '../../data/portrait-scene'
import type { Engraving } from './engraving'
import { clamp, smooth } from './math'
import type { Pen } from './pen'
import type { Scene } from './scene'

const { abs, atan, cos, floor, max, min, sin } = Math

/**
 * @name createFace
 * @description Draws the living part of the portrait on its own canvas: the three eyes, the pulses through the nerves and the command typed across the forehead.
 * @example const face = createFace(scene, pen, engraving)
 * face.draw(time, 0, 1.2, 0.5)
 */
export function createFace(scene: Scene, pen: Pen, { bust, nerves, keys, cap, irises }: Engraving) {
    const { begin, paint, dot, glow, star, lettering } = pen
    const head = pen.sheet(BUST_WIDTH, HEIGHT)
    const eyeOutline = new Path2D('M-42 2 C-20 -19 6 -29 42 -3 C19 23 -16 21 -42 2Z')
    const upperLid = new Path2D(
        'M-42 2 C-20 -19 6 -29 42 -3 Q50 -7 54 -13 Q48 1 37 4 C10 -18 -12 -16 -42 2Z'
    )

    function eye(
        x: number,
        y: number,
        angle: number,
        size: number,
        open: number,
        dx: number,
        dy: number,
        index: number,
        t: number
    ) {
        pen.g.save()
        pen.g.translate(x, y)
        pen.g.rotate(angle)
        pen.g.scale(size, size)
        glow(0, 0, 48, index ? CORAL : JADE, 0.17)
        pen.g.save()
        pen.g.scale(1, max(0.028, open))
        paint(eyeOutline, INK, 7, 1, IVORY)
        paint(eyeOutline, GOLD, 2.8, 1)
        pen.g.clip(eyeOutline)
        pen.g.scale(1, 1 / max(open, 0.028))
        pen.g.translate(dx, dy)
        pen.g.save()
        pen.g.rotate(sin(t * 0.9) * 0.26 + index * t * 0.19)
        pen.g.drawImage(irises[index], -30, -30, 60, 60)
        pen.g.restore()
        dot(0, 0, 8.2 + 1.15 * sin(t * 1.78), INK)
        dot(-5, -6, 3.6, '#fff9e8')
        dot(5, 5, 1.42, IVORY)
        if (index) star(0, 0, 6, IVORY, 0.97)
        pen.g.restore()
        pen.g.scale(1, open)
        paint(upperLid, INK, 1.1, 1, INK)
        paint(eyeOutline, CORAL, 1.2, 0.93)
        pen.g.restore()
    }

    function command(index: number, age: number) {
        const s = COMMANDS[index]
        const count = min(s.length, floor(clamp((age - 0.18) / 1.44) * (s.length + 1)))
        const text = '> ' + s.substring(0, count)
        const advance = min(10.3, 147 / (s.length + 3))
        const active = s[count - 1]
        for (let i = 0; i < keys.length; i++) {
            const k = keys[i]
            if (i === scene.highlight || (active && k.ch === active.toUpperCase() && age < 1.78))
                cap(k, 1)
        }
        for (let i = 0; i <= text.length; i++) {
            const x = (i - text.length / 2) * advance
            pen.g.save()
            pen.g.translate(x, 169 - 0.00312 * x * x)
            pen.g.rotate(atan(-0.00624 * x))
            if (i === text.length) {
                pen.g.globalAlpha = age < 1.7 ? 1 : 0.6 + 0.4 * cos(scene.time * 9)
                pen.g.fillStyle = JADE
                pen.g.fillRect(-3, -7, 7, 13)
            } else
                lettering(
                    text[i],
                    0,
                    0,
                    min(16.7, advance * 1.66),
                    i === 0 || scene.focused ? JADE : IVORY
                )
            pen.g.restore()
        }
    }

    function electrical(t: number, power: number) {
        pen.g.save()
        pen.g.globalCompositeOperation = 'lighter'
        for (let j = 0; j < nerves.length; j++) {
            const n = nerves[j],
                m = n.matrix
            pen.g.setTransform(m.a, m.b, m.c, m.d, m.e + (head.width - bust.width) / 2, m.f)
            pen.g.setLineDash([15 + power * 23, 174])
            pen.g.lineDashOffset = -t * 108 + n.phase * 210
            paint(n.p, n.c, n.w + 4, 0.22 + power * 0.22)
            paint(n.p, n.c, n.w + 0.8, 0.94)
            pen.g.setLineDash([3.5, 185.5 + power * 23])
            paint(n.p, IVORY, n.w + 1.6, 0.97)
        }
        pen.g.restore()
    }

    function draw(t: number, index: number, age: number, power: number) {
        begin(head)
        pen.blit(bust, true)
        electrical(t, power)
        const blink = min(
            1,
            smooth(abs(((t + 1.2) % 5.7) - 2.85) / 0.145),
            smooth(abs(t - scene.lastBlink) / 0.15)
        )
        const glance = scene.tracking ? scene.focusX : sin(t * 1.89) * 0.4 + 0.12 * sin(4 * t)
        const lift = scene.tracking ? scene.focusY : cos(t * 1.66) * 0.31
        eye(-62, 234, 0.09, 1, blink, glance * 13, lift * 7, 0, t)
        eye(62, 234, -0.09, 1, blink, glance * 13, lift * 7, 0, t)
        eye(0, 117, 0, 1.16, 0.94 + 0.06 * sin(t * 2.2), glance * 9, lift * 6, 1, t)
        command(index, age)
        pen.g.globalCompositeOperation = 'lighter'
        glow(0, 117, 57, CORAL, 0.09 + 0.17 * power)
        glow(0, 202, 29, JADE, 0.14 + 0.26 * power)
        if (index === LIGHTS || index === BRIGHTNESS) {
            for (let s = -1; s <= 1; s += 2)
                glow(s * 110, 114, 110, index === BRIGHTNESS ? JADE : GOLD, power * 0.3)
        }
        pen.g.globalCompositeOperation = 'source-over'
    }

    return { head, draw }
}
