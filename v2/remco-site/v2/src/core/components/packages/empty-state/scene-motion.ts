import { easeInOut, easeOut, type IllustrationMotion } from './illustration-motion'

type Frame = readonly [time: number, pose: Keyframe, easing?: string]

export type SceneTrack = readonly [part: string, frames: readonly Frame[]]

type SceneClip = {
    duration: number
    tracks: () => readonly SceneTrack[]
}

export type Scene = {
    loop: SceneClip
    response: SceneClip
}

const settleMs = 180
const primaryAction = 'button[data-variant="primary"]'

function noop() {}

function keyframes(frames: readonly Frame[], duration: number): Keyframe[] {
    const first = frames[0]
    const last = frames[frames.length - 1]
    const full = [
        ...(first[0] > 0 ? [[0, first[1], 'linear'] as const] : []),
        ...frames,
        ...(last[0] < duration ? [[duration, last[1]] as const] : [])
    ]
    return full.map(([time, pose, easing = easeInOut]) => ({
        ...pose,
        easing,
        offset: Math.min(time / duration, 1)
    }))
}

/**
 * @name playClip
 * @description Starts every track of a clip on the parts of a drawing that carry its name in
 * `data-a`, and returns the running animations.
 *
 * @example
 * const running = playClip(node, scene.loop, { iterations: Infinity });
 */
export function playClip(node: HTMLElement, clip: SceneClip, timing: KeyframeAnimationOptions) {
    return clip
        .tracks()
        .flatMap(([part, frames]) =>
            [...node.querySelectorAll<SVGElement>(`[data-a="${part}"]`)].map((target) =>
                target.animate(keyframes(frames, clip.duration), {
                    duration: clip.duration,
                    ...timing
                })
            )
        )
}

function poseOf(part: SVGElement): Keyframe {
    const { transform, opacity, strokeDashoffset } = getComputedStyle(part)
    return {
        transform: transform === 'none' ? 'matrix(1, 0, 0, 1, 0, 0)' : transform,
        opacity,
        strokeDashoffset
    }
}

/**
 * @name sceneMotion
 * @description Loops a scene and plays its response once when the primary action of the
 * EmptyState around it is pressed. The drawing settles into its still pose before the response.
 *
 * @example
 * const ref = useIllustrationMotion(sceneMotion(scenes.members));
 */
export function sceneMotion(scene: Scene): IllustrationMotion {
    return (node) => {
        const host = node.closest('section')
        let running = playClip(node, scene.loop, { iterations: Infinity })

        function replace(start: () => Animation[]) {
            const rate = running[0]?.playbackRate ?? 1
            for (const animation of running) animation.cancel()
            running = start()
            for (const animation of running) animation.playbackRate = rate
        }

        function afterwards(next: () => void) {
            const current = running
            Promise.all(current.map((animation) => animation.finished)).then(() => {
                if (current === running) next()
            }, noop)
        }

        function settle() {
            const parts = [...node.querySelectorAll<SVGElement>('[data-a]')]
            const before = parts.map(poseOf)
            replace(() => {
                const still = parts.map(poseOf)
                return parts.map((part, index) =>
                    part.animate([before[index], still[index]], {
                        duration: settleMs,
                        easing: easeOut,
                        fill: 'both'
                    })
                )
            })
        }

        function respond(event: Event) {
            if (!(event.target instanceof Element) || !event.target.closest(primaryAction)) return
            settle()
            afterwards(() => {
                replace(() => playClip(node, scene.response, { fill: 'both' }))
                afterwards(() =>
                    replace(() => playClip(node, scene.loop, { iterations: Infinity }))
                )
            })
        }

        host?.addEventListener('click', respond)
        return () => {
            host?.removeEventListener('click', respond)
            for (const animation of running) animation.cancel()
            running = []
        }
    }
}

function eased(progress: number) {
    let low = 0
    let high = 1
    let t = progress
    for (let step = 0; step < 20; step++) {
        t = (low + high) / 2
        const x = 3 * (1 - t) ** 2 * t * 0.77 + 3 * (1 - t) * t * t * 0.175 + t ** 3
        if (x < progress) low = t
        else high = t
    }
    return 3 * (1 - t) * t * t + t ** 3
}

/**
 * @name sampled
 * @description Returns linear frames that follow a value from one number to another with the
 * ease-in-out curve, for poses that CSS cannot interpolate along the right path.
 *
 * @example
 * const frames = sampled(0, 180, 500, 1500, (angle) => ({ transform: hinge(angle) }));
 */
export function sampled(
    from: number,
    to: number,
    start: number,
    end: number,
    pose: (value: number) => Keyframe,
    steps = 14
): Frame[] {
    return Array.from({ length: steps + 1 }, (_, index) => {
        const progress = index / steps
        const value = from + (to - from) * eased(progress)
        return [start + (end - start) * progress, pose(value), 'linear']
    })
}

/**
 * @name easedTime
 * @description Returns the share of a move's duration after which the ease-in-out curve has
 * covered the given share of its distance.
 *
 * @example
 * const halfway = easedTime(0.5);
 */
export function easedTime(distance: number) {
    let progress = 0
    while (eased(progress) < distance) progress += 0.005
    return progress
}

/**
 * @name flash
 * @description Returns a track that fades a part in at one time and out at another.
 *
 * @example
 * const lamp = flash("lamp", 1480, 3500);
 */
export function flash(part: string, on: number, off: number): SceneTrack {
    return [
        part,
        [
            [on, { opacity: 0 }, easeOut],
            [on + 160, { opacity: 1 }],
            [off, { opacity: 1 }, 'ease'],
            [off + 400, { opacity: 0 }]
        ]
    ]
}

/**
 * @name dim
 * @description Returns a track that fades a part out at one time and back in at another.
 *
 * @example
 * const ghost = dim("ghost", 300, 2800);
 */
export function dim(part: string, off: number, on: number): SceneTrack {
    return [
        part,
        [
            [off, { opacity: 1 }, 'ease'],
            [off + 200, { opacity: 0 }],
            [on, { opacity: 0 }, 'ease'],
            [on + 300, { opacity: 1 }]
        ]
    ]
}

/**
 * @name drawn
 * @description Returns a track that draws a line with a path length of 1 between two times and
 * fades it out at a third.
 *
 * @example
 * const route = drawn("route", 1540, 2270, 3600);
 */
export function drawn(part: string, start: number, end: number, out: number): SceneTrack {
    return [
        part,
        [
            [start, { strokeDashoffset: 1, opacity: 1 }],
            [end, { strokeDashoffset: 0, opacity: 1 }],
            [out, { strokeDashoffset: 0, opacity: 1 }, 'ease'],
            [out + 300, { strokeDashoffset: 0, opacity: 0 }, 'linear'],
            [out + 301, { strokeDashoffset: 1, opacity: 0 }, 'linear'],
            [out + 302, { strokeDashoffset: 1, opacity: 1 }]
        ]
    ]
}
