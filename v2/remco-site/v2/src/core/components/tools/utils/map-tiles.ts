import type * as L from 'leaflet'

const ESRI_CANVAS = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas'
const ATTRIBUTION = 'Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'

/**
 * @name addDarkBaseTiles
 * @description Adds Esri's dark gray canvas and its label layer to a Leaflet map. They need no API key, unlike the CARTO basemaps, which now refuse browser requests without one.
 * @example addDarkBaseTiles(leaflet, map)
 */
export function addDarkBaseTiles(leaflet: typeof L, map: L.Map) {
    const options = { attribution: ATTRIBUTION, maxNativeZoom: 16, maxZoom: 19 }
    leaflet
        .tileLayer(`${ESRI_CANVAS}/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`, options)
        .addTo(map)
    leaflet
        .tileLayer(`${ESRI_CANVAS}/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`, {
            ...options,
            attribution: ''
        })
        .addTo(map)
}
