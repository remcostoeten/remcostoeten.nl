import type { LemmerWeather } from '@/types/semantics'

export const SCENE_H = 440

export type HostMessage =
    | { type: 'init'; canvas?: OffscreenCanvas; weather: LemmerWeather | null; reduced: boolean }
    | { type: 'size'; width: number; height: number; dpr: number }
    | { type: 'view'; spaceTop: number; scrollY: number; viewH: number }
    | { type: 'scroll'; scrollY: number }
    | { type: 'visible'; value: boolean }
    | { type: 'hidden'; value: boolean }
    | { type: 'reduced'; value: boolean }
    | { type: 'pointer'; x: number; y: number }
    | { type: 'click'; x: number; y: number }
    | { type: 'preview'; index: number }
    | { type: 'dispose' }

export type SceneMessage = { type: 'painted' } | { type: 'cursor'; value: string }
