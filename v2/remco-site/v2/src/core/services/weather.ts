import { cacheLife } from 'next/cache'

import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'
import type { LemmerWeather } from '@/types/semantics'

type Forecast = {
    current?: Partial<Record<string, number | string>>
    daily?: { temperature_2m_max?: (number | null)[] }
}

const current = [
    'temperature_2m',
    'rain',
    'showers',
    'snowfall',
    'snow_depth',
    'weather_code',
    'cloud_cover',
    'wind_speed_10m',
    'wind_direction_10m',
    'wind_gusts_10m',
    'visibility'
].join(',')

const endpoint = `https://api.open-meteo.com/v1/forecast?latitude=52.8436&longitude=5.7106&current=${current}&daily=temperature_2m_max&past_days=3&forecast_days=1&timezone=Europe%2FAmsterdam`

const weatherLife = { stale: 300, revalidate: 900, expire: 3600 }

function read(source: Forecast['current'], key: string) {
    const value = source?.[key]
    return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

/**
 * @name toLemmerWeather
 * @description Maps an Open-Meteo forecast payload to the weather the footer scene draws. The water counts as frozen when the three previous days never rose above zero and it still freezes now. Returns null when the payload has no current temperature.
 * @example
 * const weather = toLemmerWeather(await response.json());
 */
export function toLemmerWeather(forecast: Forecast): LemmerWeather | null {
    const now = forecast.current
    if (typeof now?.temperature_2m !== 'number') return null
    const highs = (forecast.daily?.temperature_2m_max ?? []).slice(0, 3)
    const temperature = read(now, 'temperature_2m')
    return {
        code: read(now, 'weather_code'),
        temperature,
        windSpeed: read(now, 'wind_speed_10m'),
        windGust: Math.max(read(now, 'wind_gusts_10m'), read(now, 'wind_speed_10m')),
        windDirection: read(now, 'wind_direction_10m'),
        cloudCover: Math.max(0, Math.min(1, read(now, 'cloud_cover') / 100)),
        rain: read(now, 'rain') + read(now, 'showers'),
        snowfall: read(now, 'snowfall'),
        snowDepth: read(now, 'snow_depth'),
        visibility: read(now, 'visibility'),
        frozen:
            temperature <= 0 &&
            highs.length === 3 &&
            highs.every((high) => typeof high === 'number' && high <= 0)
    }
}

async function loadWeather() {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error(`forecast request failed with ${response.status}`)
    const forecast: Forecast = await response.json()
    const weather = toLemmerWeather(forecast)
    if (!weather) throw new Error('forecast response has no current temperature')
    return weather
}

/**
 * @name getLemmerWeather
 * @description Fetches the current weather in Lemmer from Open-Meteo, cached for fifteen minutes so visitors never hit the weather service themselves, or one minute after a failure, which is logged. Returns null when the service is unreachable.
 * @example
 * const weather = await getLemmerWeather();
 */
export async function getLemmerWeather(): Promise<LemmerWeather | null> {
    'use cache'

    const weather = await loadWeather().catch((error) => reportUpstream('open-meteo', error))
    cacheLife(weather ? weatherLife : upstreamFailureLife)
    return weather
}
