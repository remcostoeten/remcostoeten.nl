import type { ConversionSettings } from '../types'

export const DEFAULT_SETTINGS: ConversionSettings = {
    colorMode: 'preserve',
    replacePrimary: false,
    replaceBlack: false,
    removeDimensions: true,
    defaultSize: '1em',
    preserveAspectRatio: true,
    preserveTitle: true,
    preserveDesc: true,
    decorative: true,
    includeLabel: true,
    preserveIds: false,
    prefixIds: true,
    format: true,
    optimizePrecision: false,
    preserveDecimalPrecision: true,
    precision: 3,
    removeMetadata: true
}
