import type { TToolSlug } from "./tools";

export type TToolSeoContent = {
  metaTitle: string;
  metaDescription: string;
  intro: string;
  highlights: readonly string[];
  steps: readonly string[];
  formats: string;
};

const TOOL_SEO_CONTENT = {
  "find-replace": {
    metaTitle: "Find and Replace Text Online with Regex",
    metaDescription:
      "Find and replace text in the browser with regex, whole-word and case options, line sorting, whitespace cleanup, snapshots and undo. Nothing is uploaded.",
    intro:
      "A find and replace editor for text that is too big or too messy for a quick edit. Matches are highlighted live, regular expressions support capture groups, and every change can be undone or saved as a snapshot to compare later.",
    highlights: [
      "Match case, whole words, regular expressions and multiline patterns, with an option to preserve the case of each match.",
      "Sort, trim, dedupe and remove empty lines, or collapse runs of blank lines.",
      "Keep up to 20 workspaces and 50 snapshots in your browser, and send any snapshot to the Diff Checker.",
    ],
    steps: [
      "Paste text, drop a file onto the editor or press Ctrl+V anywhere on the page.",
      "Type what to find and what to replace it with, and set the match options.",
      "Step through matches with F3, then replace one, or all with Ctrl+Shift+H, and copy or download the result.",
    ],
    formats:
      "Input: pasted text or text files up to 10 MB, such as .txt, .md, .json, .csv, .log, .xml, .yaml, .html, .css, .js, .ts, .sql and .env. Output: the edited text, copied or downloaded.",
  },
  "diff-checker": {
    metaTitle: "Diff Checker: Compare Two Texts Online",
    metaDescription:
      "Compare two pieces of text side by side and see added and removed lines, words or characters. Runs in your browser, nothing is uploaded.",
    intro:
      "Paste an original and a changed version to see exactly what differs. Switch between line, word and character granularity depending on whether you are reviewing a config file, a paragraph or a single identifier.",
    highlights: [
      "Line, word and character level diffs with added and removed counts.",
      "Line numbers for both sides, so a change can be traced back to its source.",
      "Receives snapshots from Find and Replace to compare an edit against the current output.",
    ],
    steps: [
      "Paste the original text on the left and the changed text on the right.",
      "Pick line, word or character granularity.",
      "Read the highlighted changes and copy either side when you are done.",
    ],
    formats:
      "Input: any plain text, including code, JSON, CSV and prose. Output: an inline view of added, removed and unchanged text.",
  },
  "json-tool": {
    metaTitle: "JSON Formatter, Validator and Converter",
    metaDescription:
      "Format, validate and minify JSON, sort keys, and convert JSON to a TypeScript type, YAML or CSV. Syntax errors show their exact line and column.",
    intro:
      "A JSON workbench that runs in the browser. Paste a payload to check that it parses, pretty-print or minify it, and turn it into the shape you need next, from a TypeScript type to a CSV for a spreadsheet.",
    highlights: [
      "Validation that points at the exact line and column of a syntax error.",
      "Formatted output with two spaces, four spaces or tabs, or minified to a single line, with optional key sorting.",
      "Conversion to a named TypeScript type, YAML or CSV.",
    ],
    steps: [
      "Paste JSON into the input panel or start from the sample.",
      "Choose an output format and indentation, and turn on key sorting if you want stable output.",
      "Copy the result or download it as a file.",
    ],
    formats:
      "Input: JSON up to 5 million characters. Output: formatted or minified JSON, TypeScript, YAML and CSV.",
  },
  "svg-converter": {
    metaTitle: "SVG to React Converter: Generate TSX Components",
    metaDescription:
      "Convert SVG markup into clean React TSX components. Sanitize icons, rewrite IDs, preview changes and export individual files or a ZIP locally.",
    intro:
      "Turn raw SVG markup or complete icon sets into reusable React components without sending source files to a server. The converter normalizes attributes, protects colliding IDs and keeps the output deterministic.",
    highlights: [
      "Convert one SVG or an entire icon set into typed React TSX components.",
      "Rewrite IDs, inspect colors and sanitize unsafe or unnecessary markup.",
      "Copy code directly or download individual files, a registry or a ZIP package.",
    ],
    steps: [
      "Paste SVG markup or add multiple SVG files to the local workbench.",
      "Review component names, colors and conversion settings in the live preview.",
      "Copy the generated TSX or export the complete collection as files or a ZIP.",
    ],
    formats:
      "Input: SVG markup and .svg files. Output: React TSX components, combined registries and downloadable ZIP packages.",
  },
  "link-extractor": {
    metaTitle: "Link Extractor: Pull URLs Out of Any Text",
    metaDescription:
      "Extract every link from pasted text, filter lines by keyword or regex, dedupe and sort URLs, and open them in batches. Runs in your browser.",
    intro:
      "Paste a chat export, an email thread or a page of notes and get the links out of it. The same panel filters lines by keyword, so it also works as a quick grep for text that is not in a file.",
    highlights: [
      "Keep or delete lines that contain a word or match a regular expression.",
      "Keep only links or only prose, and put every link on its own line.",
      "Sort and dedupe the result, then open links in batches of up to 50 tabs.",
    ],
    steps: [
      "Paste text into the input panel.",
      "Set a keyword filter, choose a link filter and turn on sorting or deduping.",
      "Copy the output or open the links in batches.",
    ],
    formats:
      "Input: plain text up to 2 million characters. Output: filtered text or a list of URLs, one per line.",
  },
  "coordinate-marker": {
    metaTitle: "Coordinate Marker: Get Latitude and Longitude from a Map",
    metaDescription:
      "Click a map to drop a pin and read its latitude, longitude, city and address. Search places, copy values and keep pins saved in your browser.",
    intro:
      "Find the coordinates of any spot by clicking it on the map. Each pin is looked up in OpenStreetMap, so you get the address and city next to the numbers, ready to copy into a spreadsheet, a config file or a message.",
    highlights: [
      "Drop pins by clicking the map or by searching for a place.",
      "Reverse geocoding through OpenStreetMap Nominatim for the address and city of every pin.",
      "Pins stay in your browser and can be sent to Hemelsbreed Radius as circles.",
    ],
    steps: [
      "Pan and zoom to the area you need, or search for a place.",
      "Click the map to drop a pin.",
      "Click a coordinate, city or address in the list to copy it.",
    ],
    formats:
      "Output: decimal latitude and longitude, city and street address per pin. Map tiles come from CARTO and OpenStreetMap.",
  },
  "my-location": {
    metaTitle: "My Location: Show My Current Coordinates and Address",
    metaDescription:
      "Detect your current location and see its latitude, longitude, street, postcode, city and country. Copy one value, all of them, or JSON.",
    intro:
      "Ask the browser where you are and get the answer in a form you can paste somewhere. The position comes from your device through the Geolocation API and is resolved to an address with OpenStreetMap.",
    highlights: [
      "Latitude and longitude with the accuracy your device reports.",
      "Street, postcode, city and country from OpenStreetMap reverse geocoding.",
      "Copy a single field, every field, or the whole result as JSON.",
    ],
    steps: [
      "Press the locate button and allow location access when the browser asks.",
      "Wait for the coordinates and the address lookup to finish.",
      "Copy the values you need, or send the point to Coordinate Marker or Hemelsbreed Radius.",
    ],
    formats:
      "Output: decimal coordinates, address fields and a JSON object with all of them. Your position is only sent to OpenStreetMap for the address lookup.",
  },
  hemelsbreed: {
    metaTitle: "Hemelsbreed Radius Map: Draw Distance Circles in the Netherlands",
    metaDescription:
      "Draw as-the-crow-flies radius circles from Dutch addresses, postcodes or map clicks, see where they overlap and estimate the crossing point.",
    intro:
      "Hemelsbreed is Dutch for as the crow flies. Draw a circle with a known straight-line distance around each address, and the place you are looking for sits where the circles overlap. With three or more circles the tool estimates the most likely crossing point.",
    highlights: [
      "Search Dutch addresses, postcodes and places through the PDOK Locatieserver, or paste coordinates and Google Maps links.",
      "Overlap shading, a best-fit crossing point with an error ring, and a ruler for straight-line distance and bearing.",
      "Save several named maps in your browser and import circles from a list of coordinates.",
    ],
    steps: [
      "Search an address or click the map to add a circle, then set its radius in kilometres.",
      "Add more circles for every known distance.",
      "Read the overlap and the estimated crossing point, then focus on it or open it in a maps app.",
    ],
    formats:
      "Input: Dutch addresses and postcodes, decimal coordinates and full Google Maps URLs. Output: circles on a map, a crossing estimate in decimal coordinates and saved maps.",
  },
  "heic-converter": {
    metaTitle: "HEIC to JPG and PNG Converter in Your Browser",
    metaDescription:
      "Convert HEIC and HEIF photos to JPG or PNG privately in your browser. Batch convert iPhone images with quality control and no uploads.",
    intro:
      "Open iPhone photos in apps and websites that do not support HEIC. The decoder runs locally in your browser, lets you convert several photos in one pass and creates standard JPG or PNG files without an upload queue.",
    highlights: [
      "Batch convert up to 12 HEIC or HEIF photos at a time.",
      "Choose compact JPG with quality control or lossless PNG output.",
      "Keep photos on your device. The converter does not upload them.",
    ],
    steps: [
      "Drop HEIC or HEIF photos into the converter or choose them from your device.",
      "Select JPG or PNG and adjust JPG quality if needed.",
      "Convert, inspect the previews and download one image or the whole batch.",
    ],
    formats:
      "Input: HEIC and HEIF photos. Output: broadly compatible JPG or lossless PNG images. EXIF metadata is not copied to the converted files.",
  },
  "sendable-video": {
    metaTitle: "WhatsApp Video Converter: MOV and MKV to MP4",
    metaDescription:
      "Convert MOV, MKV, WebM or AVI video to a WhatsApp-friendly MP4. Trim and optimize clips privately in your browser with no uploads.",
    intro:
      "Create a broadly compatible MP4 for WhatsApp Web and other chat apps when the original video will not send or preview correctly. Conversion and trimming run on your device using browser-based FFmpeg.",
    highlights: [
      "Convert common video formats to H.264 MP4 for wider chat-app compatibility.",
      "Trim unwanted footage before encoding to reduce processing time and file size.",
      "Keep private videos on your device. The source never needs to be uploaded.",
    ],
    steps: [
      "Drop an MP4, MOV, MKV, WebM or AVI file into the converter.",
      "Preview the clip and set a start or end point if it needs trimming.",
      "Export a compatible MP4 or an optimized GIF and download it locally.",
    ],
    formats:
      "Input: MP4, MOV, MKV, WebM and AVI. Output: chat-friendly H.264 MP4 or an optimized animated GIF.",
  },
  "gif-to-video": {
    metaTitle: "GIF to MP4 and WebM Converter",
    metaDescription:
      "Convert animated GIFs to smaller MP4 or WebM videos with quality presets and instant previews. Free, private and entirely browser-based.",
    intro:
      "Convert an animated GIF into a modern video file that is usually much smaller and easier to share. The source is processed locally with browser-based FFmpeg, so it never needs to leave your device.",
    highlights: [
      "Export broadly compatible MP4 or efficient WebM video.",
      "Choose a quality preset and preview the result before downloading.",
      "Process private or work-related GIFs locally without an upload queue.",
    ],
    steps: [
      "Drop an animated GIF into the converter or choose one from your device.",
      "Select MP4 or WebM and choose the balance between quality and file size.",
      "Convert, inspect the preview and download the finished video.",
    ],
    formats:
      "Input: animated GIF files. Output: H.264 MP4 for compatibility or WebM for efficient web delivery.",
  },
  "video-to-gif": {
    metaTitle: "Video to GIF Converter for MP4, MOV and WebM",
    metaDescription:
      "Convert MP4, MOV, MKV, WebM or AVI clips to optimized looping GIFs. Trim, resize and control frame rate privately in your browser.",
    intro:
      "Make an optimized looping GIF from a short video clip without uploading it. Trim the source, choose its width, frame rate and quality, then preview an estimate before rendering the complete animation.",
    highlights: [
      "Trim the exact moment you want before starting the full conversion.",
      "Control width, frame rate and palette quality to manage the output size.",
      "Preview a short sample and size estimate before committing to a long render.",
    ],
    steps: [
      "Choose an MP4, MOV, MKV, WebM or AVI video from your device.",
      "Set the clip range, output width, frame rate and quality.",
      "Render the looping GIF, review it and download the result.",
    ],
    formats:
      "Input: MP4, MOV, MKV, WebM and AVI video. Output: optimized animated GIF with a generated color palette.",
  },
} as const satisfies Record<TToolSlug, TToolSeoContent>;

/**
 * @name getToolSeoContent
 * @description Returns the server-rendered guide content and meta copy for a tool slug.
 * @example getToolSeoContent('json-tool')?.metaTitle
 */
export function getToolSeoContent(slug: TToolSlug): TToolSeoContent {
  return TOOL_SEO_CONTENT[slug];
}
