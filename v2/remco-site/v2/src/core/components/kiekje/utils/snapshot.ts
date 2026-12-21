const SVG = 'http://www.w3.org/2000/svg'
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
// Matches url(...) in CSS, except data URLs and #fragment references.
const CSS_URL = /url\((["']?)(?!data:|#)([^"')]+)\1\)/g
const files = new Map<string, Promise<string>>()
const sheetText = new WeakMap<CSSStyleSheet, Promise<string>>()

function readBlob(blob: Blob) {
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(blob)
    })
}

async function fetchFile(url: string) {
    const response = await fetch(url, { cache: 'force-cache', signal: AbortSignal.timeout(3000) })
    if (!response.ok) throw new Error(url)
    return readBlob(await response.blob())
}

function dataUrl(url: string) {
    const known = files.get(url)
    if (known) return known
    const file = fetchFile(url).catch(() => {
        files.delete(url)
        return BLANK
    })
    files.set(url, file)
    return file
}

async function embedUrls(css: string, base: string) {
    const urls = new Set(Array.from(css.matchAll(CSS_URL), (match) => match[2]))
    const embedded = new Map<string, string>()
    await Promise.all(
        Array.from(urls, async (url) => embedded.set(url, await dataUrl(new URL(url, base).href)))
    )
    return css.replace(CSS_URL, (_, _quote, url) => 'url("' + embedded.get(url) + '")')
}

function rulesOf(sheet: CSSStyleSheet): CSSRule[] {
    try {
        return Array.from(sheet.cssRules).flatMap((rule) => {
            if (!(rule instanceof CSSImportRule)) return [rule]
            return rule.styleSheet ? rulesOf(rule.styleSheet) : []
        })
    } catch {
        // Browsers refuse to read stylesheets from another origin.
        return []
    }
}

function family(name: string) {
    return name.replace(/["']/g, '')
}

/**
 * @name loadStyles
 * @description Collects the page's CSS with its fonts and images embedded, and caches the files.
 *
 * @example
 * button.onpointerenter = () => void loadStyles()
 */
export async function loadStyles() {
    const sheets = [...document.styleSheets, ...document.adoptedStyleSheets]
    const used = new Set(
        Array.from(document.fonts)
            .filter((font) => font.status === 'loaded')
            .map((font) => family(font.family))
    )
    const parts = sheets.flatMap((sheet) => {
        const base = sheet.href ?? document.baseURI
        const rules = rulesOf(sheet)
        let text = sheetText.get(sheet)
        if (!text) {
            const plain = rules.filter((rule) => !(rule instanceof CSSFontFaceRule))
            text = embedUrls(plain.map((rule) => rule.cssText).join('\n'), base)
            sheetText.set(sheet, text)
        }
        const faces = rules
            .filter((rule) => rule instanceof CSSFontFaceRule)
            .filter((rule) => used.has(family(rule.style.getPropertyValue('font-family'))))
            .map((rule) => embedUrls(rule.cssText, base))
        return [text, ...faces]
    })
    return (await Promise.all(parts)).join('\n')
}

function afterPaint() {
    return new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))
}

function isInView(el: Element) {
    const r = el.getBoundingClientRect()
    return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth
}

function currentFrame(el: HTMLVideoElement | HTMLCanvasElement) {
    try {
        if (el instanceof HTMLCanvasElement) return el.toDataURL()
        const canvas = document.createElement('canvas')
        canvas.width = el.videoWidth
        canvas.height = el.videoHeight
        canvas.getContext('2d')?.drawImage(el, 0, 0)
        return canvas.toDataURL()
    } catch {
        // Media from another origin cannot be read back.
        return BLANK
    }
}

function keepSize(el: Element, copy: HTMLElement | SVGElement) {
    const { width, height, objectFit } = getComputedStyle(el)
    Object.assign(copy.style, { width, height, objectFit })
}

function stickyOffset(el: HTMLElement) {
    const shown = el.getBoundingClientRect()
    const { position } = el.style
    el.style.position = 'static'
    const rest = el.getBoundingClientRect()
    el.style.position = position
    return { x: shown.left - rest.left, y: shown.top - rest.top }
}

function freezeAnimations(copies: Map<Element, Element>) {
    let css =
        '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent}'
    document.getAnimations().forEach((animation, i) => {
        const effect = animation.effect
        if (!(effect instanceof KeyframeEffect) || !effect.target) return
        const copy = copies.get(effect.target)
        if (!copy) return
        const names = new Set(effect.getKeyframes().flatMap((frame) => Object.keys(frame)))
        for (const name of ['offset', 'computedOffset', 'easing', 'composite']) names.delete(name)
        const style = getComputedStyle(effect.target, effect.pseudoElement)
        const values = Array.from(names, (name) => {
            const property = name.startsWith('--')
                ? name
                : name.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())
            return property + ':' + style.getPropertyValue(property) + '!important'
        })
        copy.setAttribute('data-still-' + i, '')
        css += `[data-still-${i}]${effect.pseudoElement ?? ''}{${values.join(';')}}`
    })
    return css
}

async function copyBody() {
    const body = document.body.cloneNode(true) as HTMLElement
    const originals = document.body.querySelectorAll('*')
    const nodes = body.querySelectorAll('*')
    const copies = new Map<Element, Element>([[document.body, body]])
    const work: Promise<void>[] = []
    const dropped: Element[] = []
    originals.forEach((el, i) => {
        const copy = nodes[i]
        copies.set(el, copy)
        if (el.matches('[data-kiekje-ui], noscript, nextjs-portal')) dropped.push(copy)
        else if (el.matches('script, style')) copy.textContent = ''
        else if (el instanceof HTMLSourceElement) copy.removeAttribute('srcset')
        else if (el instanceof HTMLIFrameElement) copy.removeAttribute('src')
        else if (copy instanceof HTMLImageElement && el instanceof HTMLImageElement) {
            keepSize(el, copy)
            copy.removeAttribute('srcset')
            copy.removeAttribute('loading')
            copy.src = BLANK
            if (el.currentSrc && isInView(el))
                work.push(
                    dataUrl(el.currentSrc).then((url) => {
                        copy.src = url
                    })
                )
        } else if (el instanceof HTMLVideoElement || el instanceof HTMLCanvasElement) {
            const still = new Image()
            still.className = el.className
            still.style.cssText = el.style.cssText
            keepSize(el, still)
            still.src = isInView(el) && el.clientWidth ? currentFrame(el) : BLANK
            copy.replaceWith(still)
            copies.set(el, still)
        } else if (el instanceof SVGImageElement && isInView(el))
            work.push(dataUrl(el.href.baseVal).then((url) => copy.setAttribute('href', url)))
        else if (el instanceof HTMLInputElement) copy.setAttribute('value', el.value)
        else if (
            el instanceof HTMLElement &&
            copy instanceof HTMLElement &&
            getComputedStyle(el).position === 'sticky'
        ) {
            const { x, y } = stickyOffset(el)
            copy.style.cssText += `;position:relative!important;inset:${y}px auto auto ${x}px!important`
        }
    })
    const still = freezeAnimations(copies)
    for (const copy of dropped) copy.remove()
    await Promise.all(work)
    return { body, still }
}

/**
 * @name snapshot
 * @description Draws the visible part of the page to a canvas by rendering a copy of it, with the
 * page's own stylesheets, fonts and images, inside an SVG image.
 *
 * @example
 * const frame = await snapshot()
 * context.drawImage(frame, 0, 0)
 */
export async function snapshot() {
    await afterPaint()
    const { scrollX, scrollY, innerWidth, innerHeight } = window
    const root = document.documentElement
    const { clientWidth, scrollHeight } = root
    const rootStyle = getComputedStyle(root)
    const background = [document.body, root]
        .map((el) => getComputedStyle(el).backgroundColor)
        .find((color) => color !== 'rgba(0, 0, 0, 0)')
    const [{ body, still }, css] = await Promise.all([copyBody(), loadStyles()])

    const svg = document.createElementNS(SVG, 'svg')
    for (const { name, value } of root.attributes) svg.setAttribute(name, value)
    svg.setAttribute('width', String(innerWidth))
    svg.setAttribute('height', String(innerHeight))
    svg.style.cssText += `;display:block;width:${innerWidth}px;height:${innerHeight}px;font-size:${rootStyle.fontSize}`
    const style = document.createElementNS(SVG, 'style')
    style.textContent = css + '\n' + still
    const holder = document.createElementNS(SVG, 'foreignObject')
    holder.setAttribute('width', '100%')
    holder.setAttribute('height', '100%')
    const page = root.cloneNode(false) as HTMLElement
    page.style.cssText += `;position:relative;overflow:visible;width:${clientWidth}px;height:${scrollHeight}px;margin:${-scrollY}px 0 0 ${-scrollX}px`
    page.append(body)
    holder.append(page)
    svg.append(style, holder)

    // Matches the control characters that XML does not allow.
    const xml = new XMLSerializer().serializeToString(svg).replace(/[^\P{Cc}\t\n\r]/gu, '')
    const image = new Image()
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
    await image.decode()
    const frame = document.createElement('canvas')
    frame.width = innerWidth
    frame.height = innerHeight
    const g = frame.getContext('2d', { willReadFrequently: true })
    if (!g) throw new Error('Canvas unavailable')
    g.fillStyle = background ?? '#ffffff'
    g.fillRect(0, 0, innerWidth, innerHeight)
    g.drawImage(image, 0, 0)
    return frame
}
