import type { LemmerWeather } from '@/types/semantics'

export type Conditions = {
    wind: number
    gust: number
    across: number
    cloud: number
    rain: number
    snow: number
    lying: number
    fog: number
    thunder: number
    ice: number
}

type Preview = {
    label: string
    conditions: Conditions
}

const SYNODIC_DAYS = 29.530588853
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)
const BEAUFORT = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118]
const POINTS = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW'
]
const NAMES: Record<number, string> = {
    0: 'Clear',
    1: 'Mostly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Freezing fog',
    51: 'Light drizzle',
    53: 'Drizzle',
    55: 'Drizzle',
    56: 'Freezing drizzle',
    57: 'Freezing drizzle',
    61: 'Light rain',
    63: 'Rain',
    65: 'Heavy rain',
    66: 'Freezing rain',
    67: 'Freezing rain',
    71: 'Light snow',
    73: 'Snow',
    75: 'Heavy snow',
    77: 'Snow',
    80: 'Light showers',
    81: 'Showers',
    82: 'Heavy showers',
    85: 'Snow showers',
    86: 'Snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm',
    99: 'Thunderstorm'
}
const KEYS: (keyof Conditions)[] = [
    'wind',
    'gust',
    'across',
    'cloud',
    'rain',
    'snow',
    'lying',
    'fog',
    'thunder',
    'ice'
]

export const calm: Conditions = {
    wind: 14,
    gust: 20,
    across: 1,
    cloud: 0.1,
    rain: 0,
    snow: 0,
    lying: 0,
    fog: 0,
    thunder: 0,
    ice: 0
}

export const previews: Preview[] = [
    {
        label: 'Thunderstorm',
        conditions: {
            wind: 58,
            gust: 92,
            across: 0.9,
            cloud: 1,
            rain: 1,
            snow: 0,
            lying: 0,
            fog: 0,
            thunder: 1,
            ice: 0
        }
    },
    {
        label: 'Snow',
        conditions: {
            wind: 10,
            gust: 16,
            across: -0.6,
            cloud: 1,
            rain: 0,
            snow: 0.85,
            lying: 1,
            fog: 0.12,
            thunder: 0,
            ice: 0
        }
    },
    {
        label: 'Fog',
        conditions: {
            wind: 3,
            gust: 5,
            across: 0.4,
            cloud: 0.5,
            rain: 0,
            snow: 0,
            lying: 0,
            fog: 1,
            thunder: 0,
            ice: 0
        }
    },
    {
        label: 'Hard frost',
        conditions: {
            wind: 7,
            gust: 11,
            across: -0.8,
            cloud: 0.04,
            rain: 0,
            snow: 0,
            lying: 0.7,
            fog: 0,
            thunder: 0,
            ice: 1
        }
    },
    {
        label: 'Clear night',
        conditions: {
            wind: 9,
            gust: 12,
            across: 0.8,
            cloud: 0,
            rain: 0,
            snow: 0,
            lying: 0,
            fog: 0,
            thunder: 0,
            ice: 0
        }
    }
]

/**
 * @name unit
 * @description Clamps a number to the range from 0 to 1.
 * @example
 * const strength = unit(rain / 7);
 */
export function unit(value: number) {
    return Math.max(0, Math.min(1, value))
}

/**
 * @name ramp
 * @description Eases smoothly from 0 to 1 while a value travels from one bound to the other.
 * @example
 * const lying = ramp(0.005, 0.04, snowDepth);
 */
export function ramp(from: number, to: number, value: number) {
    const k = unit((value - from) / (to - from))
    return k * k * (3 - 2 * k)
}

/**
 * @name beaufort
 * @description Converts a wind speed in km/h to its force on the Beaufort scale.
 * @example
 * const force = beaufort(31);
 */
export function beaufort(speed: number) {
    return BEAUFORT.filter((limit) => speed >= limit).length
}

/**
 * @name compass
 * @description Names the sixteen-point compass direction a wind comes from.
 * @example
 * const point = compass(248);
 */
export function compass(degrees: number) {
    return POINTS[Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16]
}

/**
 * @name moonPhase
 * @description Returns the phase of the moon on a date as a fraction of the lunar month, where 0 is new moon and 0.5 is full moon.
 * @example
 * const phase = moonPhase(new Date("2026-12-24"));
 */
export function moonPhase(date: Date) {
    const days = (date.getTime() - KNOWN_NEW_MOON) / 86_400_000
    return (((days % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS) / SYNODIC_DAYS
}

/**
 * @name describeWeather
 * @description Writes the short footer readout for the current weather: sky, temperature, then wind direction and Beaufort force, such as "Light rain · 8° · WSW 5".
 * @example
 * const readout = describeWeather(weather);
 */
export function describeWeather(weather: LemmerWeather) {
    const name = NAMES[weather.code] ?? 'Cloudy'
    const wind = `${compass(weather.windDirection)} ${beaufort(weather.windSpeed)}`
    return `${name} · ${Math.round(weather.temperature)}° · ${wind}`
}

/**
 * @name toConditions
 * @description Turns measured weather into the drawing strengths of the scene: wind and its sideways component, cloud cover, rain and snow intensity, lying snow, fog, thunder and ice.
 * @example
 * const conditions = toConditions(weather);
 */
export function toConditions(weather: LemmerWeather): Conditions {
    const { code } = weather
    const drizzle = code >= 51 && code <= 57
    const wet = drizzle || (code >= 61 && code <= 67) || (code >= 80 && code <= 82) || code >= 95
    const white = (code >= 71 && code <= 77) || code === 85 || code === 86
    const rain = Math.max(unit(weather.rain / 7) ** 0.6, wet ? (drizzle ? 0.14 : 0.32) : 0)
    const snow = Math.max(unit(weather.snowfall / 1.5) ** 0.6, white ? 0.3 : 0)
    const fog = code === 45 || code === 48 ? 1 : 1 - ramp(600, 4000, weather.visibility || 4000)
    return {
        wind: weather.windSpeed,
        gust: weather.windGust,
        across: -Math.sin((weather.windDirection * Math.PI) / 180),
        cloud: rain > 0 || snow > 0 ? Math.max(0.85, weather.cloudCover) : weather.cloudCover,
        rain,
        snow,
        lying: Math.max(ramp(0.005, 0.04, weather.snowDepth), snow > 0.5 ? 0.6 : 0),
        fog,
        thunder: code >= 95 ? 1 : 0,
        ice: weather.frozen ? 1 : 0
    }
}

/**
 * @name easeConditions
 * @description Moves every strength of the drawn conditions a fraction of the way to a target, so a change in weather rolls in instead of popping.
 * @example
 * easeConditions(drawn, target, 0.02);
 */
export function easeConditions(drawn: Conditions, target: Conditions, fraction: number) {
    for (const key of KEYS) drawn[key] += (target[key] - drawn[key]) * fraction
}
