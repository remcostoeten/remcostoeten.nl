import type { ToolSlug } from './tools'

type ToolFaq = {
    question: string
    answer: string
}

export type ToolSeoContent = {
    metaTitle: string
    metaDescription: string
    intro: string
    highlights: readonly string[]
    steps: readonly string[]
    formats: string
    faqs: readonly ToolFaq[]
}

const TOOL_SEO_CONTENT = {
    'find-replace': {
        metaTitle: 'Find and Replace Text Online with Regex',
        metaDescription:
            'Find and replace text in the browser with regex, extract matches, convert case, join or split lines, sort and clean up text, with snapshots and undo. Nothing is uploaded.',
        intro: 'A find and replace editor for text that is too big or too messy for a quick edit. Matches are highlighted live, regular expressions support capture groups, and every change can be undone or saved as a snapshot to compare later.',
        highlights: [
            'Match case, whole words, regular expressions and multiline patterns, with an option to preserve the case of each match.',
            'Extract only the matches, one per line, and use capture groups such as $1 to keep just the part you need.',
            'Sort, trim, dedupe and remove empty lines, add a prefix or suffix to every line, number lines, join or split them, or turn them into a JavaScript array or SQL IN list.',
            'Convert text to lower case, UPPER CASE, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case or CONSTANT_CASE.',
            'Keep up to 20 workspaces and 50 snapshots in your browser, and send any snapshot to the Diff Checker.'
        ],
        steps: [
            'Paste text, drop a file onto the editor or press Ctrl+V anywhere on the page.',
            'Type what to find and what to replace it with, and set the match options.',
            'Step through matches with F3, then replace one, or all with Ctrl+Shift+H, and copy or download the result.'
        ],
        formats:
            'Input: pasted text or text files up to 10 MB, such as .txt, .md, .json, .csv, .log, .xml, .yaml, .html, .css, .js, .ts, .sql and .env. Output: the edited text, copied or downloaded.',
        faqs: [
            {
                question: 'Does the find and replace tool support regular expressions?',
                answer: 'Yes. Turn on regex mode to use patterns with capture groups such as $1 in the replacement. Multiline mode lets ^ and $ match at every line.'
            },
            {
                question: 'Is my text uploaded anywhere?',
                answer: "No. All matching and replacing happens in your browser. Workspaces and snapshots are stored in your browser's local storage, not on a server."
            },
            {
                question: 'Can I pull only the matches out of a text?',
                answer: 'Yes. Turn on extract mode next to the replace field. The output then lists every match on its own line. With regex mode on, a replacement such as $1 keeps only that capture group, for example the domain of each email address.'
            },
            {
                question: 'Can I undo a replace all?',
                answer: 'Yes. Replacements can be undone step by step, and you can save a snapshot before a large edit to compare it later in the Diff Checker.'
            }
        ]
    },
    'diff-checker': {
        metaTitle: 'Diff Checker: Compare Two Texts Online',
        metaDescription:
            'Compare two pieces of text side by side and see added and removed lines, words or characters. Runs in your browser, nothing is uploaded.',
        intro: 'Paste an original and a changed version to see exactly what differs. Switch between line, word and character granularity depending on whether you are reviewing a config file, a paragraph or a single identifier.',
        highlights: [
            'Line, word and character level diffs with added and removed counts.',
            'Line numbers for both sides, so a change can be traced back to its source.',
            'Receives snapshots from Find and Replace to compare an edit against the current output.'
        ],
        steps: [
            'Paste the original text on the left and the changed text on the right.',
            'Pick line, word or character granularity.',
            'Read the highlighted changes and copy either side when you are done.'
        ],
        formats:
            'Input: any plain text, including code, JSON, CSV and prose. Output: an inline view of added, removed and unchanged text.',
        faqs: [
            {
                question: 'How do I compare two texts?',
                answer: 'Paste the original on the left and the changed version on the right. Added and removed parts are highlighted right away.'
            },
            {
                question: 'What is the difference between line, word and character mode?',
                answer: 'Line mode marks whole lines that changed, which suits code and config files. Word mode suits prose. Character mode shows single-letter changes, such as a renamed identifier.'
            },
            {
                question: 'Is the text I compare sent to a server?',
                answer: 'No. The diff is calculated in your browser and nothing is uploaded.'
            }
        ]
    },
    'json-tool': {
        metaTitle: 'JSON Formatter, Validator and Converter',
        metaDescription:
            'Format, validate and minify JSON, sort keys, and convert JSON to a TypeScript type, YAML or CSV. Syntax errors show their exact line and column.',
        intro: 'A JSON workbench that runs in the browser. Paste a payload to check that it parses, pretty-print or minify it, and turn it into the shape you need next, from a TypeScript type to a CSV for a spreadsheet.',
        highlights: [
            'Validation that points at the exact line and column of a syntax error.',
            'Formatted output with two spaces, four spaces or tabs, or minified to a single line, with optional key sorting.',
            'Conversion to a named TypeScript type, YAML or CSV.'
        ],
        steps: [
            'Paste JSON into the input panel or start from the sample.',
            'Choose an output format and indentation, and turn on key sorting if you want stable output.',
            'Copy the result or download it as a file.'
        ],
        formats:
            'Input: JSON up to 5 million characters. Output: formatted or minified JSON, TypeScript, YAML and CSV.',
        faqs: [
            {
                question: 'How do I find a JSON syntax error?',
                answer: 'Paste the JSON. When it does not parse, the tool shows the line and column where the parser stopped, which is usually where the error is or just after it.'
            },
            {
                question: 'Can I convert JSON to a TypeScript type?',
                answer: 'Yes. Pick TypeScript as the output and the tool generates a named type from the structure of your JSON. YAML and CSV are also available.'
            },
            {
                question: 'Is there a size limit?',
                answer: "The tool accepts JSON up to 5 million characters. It runs in your browser, so very large files depend on your device's memory."
            }
        ]
    },
    'svg-converter': {
        metaTitle: 'SVG to React Converter: Generate TSX Components',
        metaDescription:
            'Convert SVG markup into clean React TSX components. Sanitize icons, rewrite IDs, preview changes and export individual files or a ZIP locally.',
        intro: 'Turn raw SVG markup or complete icon sets into reusable React components without sending source files to a server. The converter normalizes attributes, protects colliding IDs and keeps the output deterministic.',
        highlights: [
            'Convert one SVG or an entire icon set into typed React TSX components.',
            'Rewrite IDs, inspect colors and sanitize unsafe or unnecessary markup.',
            'Copy code directly or download individual files, a registry or a ZIP package.'
        ],
        steps: [
            'Paste SVG markup or add multiple SVG files to the local workbench.',
            'Review component names, colors and conversion settings in the live preview.',
            'Copy the generated TSX or export the complete collection as files or a ZIP.'
        ],
        formats:
            'Input: SVG markup and .svg files. Output: React TSX components, combined registries and downloadable ZIP packages.',
        faqs: [
            {
                question: 'How do I convert an SVG to a React component?',
                answer: 'Paste the SVG markup or drop .svg files. The tool generates a TSX component per SVG that you can copy, or download as files or a ZIP.'
            },
            {
                question: 'Why does the converter rewrite IDs?',
                answer: 'Icons often reuse the same IDs for gradients and masks. When several icons render on one page, those IDs collide. Rewriting them keeps each component self-contained.'
            },
            {
                question: 'Are my SVG files uploaded?',
                answer: 'No. Parsing, sanitizing and conversion run in your browser.'
            }
        ]
    },
    'link-extractor': {
        metaTitle: 'Link Extractor: Pull URLs Out of Any Text',
        metaDescription:
            'Extract every link from pasted text, filter lines by keyword or regex, dedupe and sort URLs, and open them in batches. Runs in your browser.',
        intro: 'Paste a chat export, an email thread or a page of notes and get the links out of it. The same panel filters lines by keyword, so it also works as a quick grep for text that is not in a file.',
        highlights: [
            'Keep or delete lines that contain a word or match a regular expression.',
            'Keep only links or only prose, and put every link on its own line.',
            'Sort and dedupe the result, then open links in batches of up to 50 tabs.'
        ],
        steps: [
            'Paste text into the input panel.',
            'Set a keyword filter, choose a link filter and turn on sorting or deduping.',
            'Copy the output or open the links in batches.'
        ],
        formats:
            'Input: plain text up to 2 million characters. Output: filtered text or a list of URLs, one per line.',
        faqs: [
            {
                question: 'How do I get all links out of a block of text?',
                answer: 'Paste the text and set the link filter to keep only links. Each URL ends up on its own line, and you can sort and dedupe the list.'
            },
            {
                question: 'Can I filter lines by keyword?',
                answer: 'Yes. Keep or delete lines that contain a word or match a regular expression, so it also works as a quick grep for pasted text.'
            },
            {
                question: 'Can I open all extracted links at once?',
                answer: 'They open in batches of up to 50 tabs at a time. Your browser may ask once to allow pop-ups for the site.'
            }
        ]
    },
    'coordinate-marker': {
        metaTitle: 'Coordinate Marker: Get Latitude and Longitude from a Map',
        metaDescription:
            'Click a map to drop a pin and read its latitude, longitude, city and address. Search places, copy values and keep pins saved in your browser.',
        intro: 'Find the coordinates of any spot by clicking it on the map. Each pin is looked up in OpenStreetMap, so you get the address and city next to the numbers, ready to copy into a spreadsheet, a config file or a message.',
        highlights: [
            'Drop pins by clicking the map or by searching for a place.',
            'Reverse geocoding through OpenStreetMap Nominatim for the address and city of every pin.',
            'Pins stay in your browser and can be sent to Hemelsbreed Radius as circles.'
        ],
        steps: [
            'Pan and zoom to the area you need, or search for a place.',
            'Click the map to drop a pin.',
            'Click a coordinate, city or address in the list to copy it.'
        ],
        formats:
            'Output: decimal latitude and longitude, city and street address per pin. Map tiles come from Esri, based on OpenStreetMap and other sources.',
        faqs: [
            {
                question: 'How do I find the coordinates of a place on a map?',
                answer: 'Click the spot on the map to drop a pin. The pin shows its latitude and longitude in decimal degrees, plus the address and city from OpenStreetMap.'
            },
            {
                question: 'Are my pins saved?',
                answer: "Yes, in your browser's local storage. They are still there when you come back on the same device and browser."
            },
            {
                question: 'What data is sent to other services?',
                answer: "Map tiles come from Esri, and each pin's coordinates are sent to OpenStreetMap Nominatim to look up its address."
            }
        ]
    },
    'my-location': {
        metaTitle: 'My Location: Show My Current Coordinates and Address',
        metaDescription:
            'Detect your current location and see its latitude, longitude, street, postcode, city and country. Copy one value, all of them, or JSON.',
        intro: 'Ask the browser where you are and get the answer in a form you can paste somewhere. The position comes from your device through the Geolocation API and is resolved to an address with OpenStreetMap.',
        highlights: [
            'Latitude and longitude with the accuracy your device reports.',
            'Street, postcode, city and country from OpenStreetMap reverse geocoding.',
            'Copy a single field, every field, or the whole result as JSON.'
        ],
        steps: [
            'Press the locate button and allow location access when the browser asks.',
            'Wait for the coordinates and the address lookup to finish.',
            'Copy the values you need, or send the point to Coordinate Marker or Hemelsbreed Radius.'
        ],
        formats:
            'Output: decimal coordinates, address fields and a JSON object with all of them. Your position is only sent to OpenStreetMap for the address lookup.',
        faqs: [
            {
                question: 'How does the tool know where I am?',
                answer: 'It asks your browser through the Geolocation API. Your device decides how to determine the position, for example with GPS or nearby Wi-Fi networks, and reports how accurate it is.'
            },
            {
                question: 'Why is my location not accurate?',
                answer: 'On a laptop without GPS, the position is usually based on Wi-Fi or your IP address and can be off by hundreds of metres. A phone outdoors is usually much more accurate.'
            },
            {
                question: 'Is my location stored?',
                answer: 'Only when you save it as a pin or send it to another tool. To find the address, the coordinates are sent to OpenStreetMap.'
            }
        ]
    },
    hemelsbreed: {
        metaTitle: 'Hemelsbreed Radius Map: Draw Distance Circles in the Netherlands',
        metaDescription:
            'Draw as-the-crow-flies radius circles from Dutch addresses, postcodes or map clicks, see where they overlap and estimate the crossing point.',
        intro: 'Hemelsbreed is Dutch for as the crow flies. Draw a circle with a known straight-line distance around each address, and the place you are looking for sits where the circles overlap. With three or more circles the tool estimates the most likely crossing point.',
        highlights: [
            'Search Dutch addresses, postcodes and places through the PDOK Locatieserver, or paste coordinates and Google Maps links.',
            'Overlap shading, a best-fit crossing point with an error ring, and a ruler for straight-line distance and bearing.',
            'Save several named maps in your browser and import circles from a list of coordinates.'
        ],
        steps: [
            'Search an address or click the map to add a circle, then set its radius in kilometres.',
            'Add more circles for every known distance.',
            'Read the overlap and the estimated crossing point, then focus on it or open it in a maps app.'
        ],
        formats:
            'Input: Dutch addresses and postcodes, decimal coordinates and full Google Maps URLs. Output: circles on a map, a crossing estimate in decimal coordinates and saved maps.',
        faqs: [
            {
                question: 'What does hemelsbreed mean?',
                answer: 'Hemelsbreed is Dutch for as the crow flies: the straight-line distance between two points, ignoring roads.'
            },
            {
                question: 'How do I find a place from several distances?',
                answer: 'Add a circle around each known point with its straight-line distance as the radius. The place sits where the circles overlap, and with three or more circles the tool estimates the most likely crossing point.'
            },
            {
                question: 'Does it work outside the Netherlands?',
                answer: 'Address search uses the Dutch PDOK Locatieserver, so it only finds Dutch addresses and postcodes. You can still add circles anywhere by clicking the map or pasting coordinates.'
            }
        ]
    },
    'heic-converter': {
        metaTitle: 'HEIC to JPG and PNG Converter in Your Browser',
        metaDescription:
            'Convert HEIC and HEIF photos to JPG or PNG privately in your browser. Batch convert iPhone images with quality control and no uploads.',
        intro: 'Open iPhone photos in apps and websites that do not support HEIC. The decoder runs locally in your browser, lets you convert several photos in one pass and creates standard JPG or PNG files without an upload queue.',
        highlights: [
            'Batch convert up to 12 HEIC or HEIF photos at a time.',
            'Choose compact JPG with quality control or lossless PNG output.',
            'Keep photos on your device. The converter does not upload them.'
        ],
        steps: [
            'Drop HEIC or HEIF photos into the converter or choose them from your device.',
            'Select JPG or PNG and adjust JPG quality if needed.',
            'Convert, inspect the previews and download one image or the whole batch.'
        ],
        formats:
            'Input: HEIC and HEIF photos. Output: broadly compatible JPG or lossless PNG images. EXIF metadata is not copied to the converted files.',
        faqs: [
            {
                question: 'How do I open an iPhone HEIC photo on Windows or in a website?',
                answer: 'Convert it to JPG or PNG. Drop the HEIC files in the converter, pick a format and download the result. JPG and PNG open everywhere.'
            },
            {
                question: 'Should I pick JPG or PNG?',
                answer: 'JPG gives much smaller files and is fine for photos. PNG is lossless but larger, which helps when you need to edit the image further.'
            },
            {
                question: 'Are my photos uploaded?',
                answer: 'No. The photos are decoded and converted in your browser. EXIF metadata such as location is not copied to the converted files.'
            }
        ]
    },
    'sendable-video': {
        metaTitle: 'WhatsApp Video Converter: MOV and MKV to MP4',
        metaDescription:
            'Convert MOV, MKV, WebM or AVI video to a WhatsApp-friendly MP4. Trim and optimize clips privately in your browser with no uploads.',
        intro: 'Create a broadly compatible MP4 for WhatsApp Web and other chat apps when the original video will not send or preview correctly. Conversion and trimming run on your device using browser-based FFmpeg.',
        highlights: [
            'Convert common video formats to H.264 MP4 for wider chat-app compatibility.',
            'Trim unwanted footage before encoding to reduce processing time and file size.',
            'Keep private videos on your device. The source never needs to be uploaded.'
        ],
        steps: [
            'Drop an MP4, MOV, MKV, WebM or AVI file into the converter.',
            'Preview the clip and set a start or end point if it needs trimming.',
            'Export a compatible MP4 or an optimized GIF and download it locally.'
        ],
        formats:
            'Input: MP4, MOV, MKV, WebM and AVI. Output: chat-friendly H.264 MP4 or an optimized animated GIF.',
        faqs: [
            {
                question: "Why won't my video send on WhatsApp Web?",
                answer: 'WhatsApp handles H.264 MP4 best. Videos in MOV, MKV, WebM or AVI, or with an unusual codec, often fail to send or preview. Converting to H.264 MP4 usually fixes that.'
            },
            {
                question: 'How large can the video be?',
                answer: 'Up to 500 MB. Conversion runs in your browser with FFmpeg, so long or high-resolution videos take a while on slower devices. Trimming first makes it faster.'
            },
            {
                question: 'Is my video uploaded?',
                answer: 'No. The video is processed on your device. Only the FFmpeg program itself is downloaded the first time you convert.'
            }
        ]
    },
    'gif-to-video': {
        metaTitle: 'GIF to MP4 and WebM Converter',
        metaDescription:
            'Convert animated GIFs to smaller MP4 or WebM videos with quality presets and instant previews. Free, private and entirely browser-based.',
        intro: 'Convert an animated GIF into a modern video file that is usually much smaller and easier to share. The source is processed locally with browser-based FFmpeg, so it never needs to leave your device.',
        highlights: [
            'Export broadly compatible MP4 or efficient WebM video.',
            'Choose a quality preset and preview the result before downloading.',
            'Process private or work-related GIFs locally without an upload queue.'
        ],
        steps: [
            'Drop an animated GIF into the converter or choose one from your device.',
            'Select MP4 or WebM and choose the balance between quality and file size.',
            'Convert, inspect the preview and download the finished video.'
        ],
        formats:
            'Input: animated GIF files. Output: H.264 MP4 for compatibility or WebM for efficient web delivery.',
        faqs: [
            {
                question: 'Why convert a GIF to MP4?',
                answer: 'A GIF stores every frame with a limited palette, which makes files large. The same animation as an MP4 or WebM video is usually many times smaller and looks the same or better.'
            },
            {
                question: 'Should I choose MP4 or WebM?',
                answer: 'MP4 with H.264 plays almost everywhere, including chat apps and older devices. WebM with VP9 is often smaller but mainly plays in browsers.'
            },
            {
                question: 'Is my GIF uploaded?',
                answer: 'No. The GIF is converted in your browser with FFmpeg. GIFs up to 300 MB are accepted.'
            }
        ]
    },
    'video-to-gif': {
        metaTitle: 'Video to GIF Converter for MP4, MOV and WebM',
        metaDescription:
            'Convert MP4, MOV, MKV, WebM or AVI clips to optimized looping GIFs. Trim, resize and control frame rate privately in your browser.',
        intro: 'Make an optimized looping GIF from a short video clip without uploading it. Trim the source, choose its width, frame rate and quality, then preview an estimate before rendering the complete animation.',
        highlights: [
            'Trim the exact moment you want before starting the full conversion.',
            'Control width, frame rate and palette quality to manage the output size.',
            'Preview a short sample and size estimate before committing to a long render.'
        ],
        steps: [
            'Choose an MP4, MOV, MKV, WebM or AVI video from your device.',
            'Set the clip range, output width, frame rate and quality.',
            'Render the looping GIF, review it and download the result.'
        ],
        formats:
            'Input: MP4, MOV, MKV, WebM and AVI video. Output: optimized animated GIF with a generated color palette.',
        faqs: [
            {
                question: 'How do I make a small GIF from a video?',
                answer: 'Trim to the shortest clip you need, lower the width and the frame rate, and pick a lower quality. The preview shows an estimated size before you render the whole clip.'
            },
            {
                question: 'Which video formats work?',
                answer: 'MP4, MOV, MKV, WebM and AVI, up to 500 MB.'
            },
            {
                question: 'Is my video uploaded?',
                answer: 'No. The conversion runs in your browser with FFmpeg. Only the FFmpeg program itself is downloaded the first time you convert.'
            }
        ]
    },
    'remove-duplicate-lines': {
        metaTitle: 'Remove Duplicate Lines Online',
        metaDescription:
            'Paste a list and remove duplicate lines instantly. Ignore case or surrounding whitespace, drop empty lines, and keep the first or last occurrence. Runs in your browser.',
        intro: 'Paste a list of emails, URLs, tags, log lines or anything else with one item per line, and get it back with every repeated line removed. The order of the remaining lines stays the same, and the result updates while you type or change an option.',
        highlights: [
            'Ignore case so that Apple and apple count as the same line, and trim whitespace so that indented or padded copies count as duplicates too.',
            'Keep the first or the last occurrence of each line, and optionally drop empty and whitespace-only lines.',
            'See how many duplicates were removed, then copy the result or feed it back in as new input. For sorting, regex replacing and other text edits, use Sort Lines or Find & Replace.'
        ],
        steps: [
            'Paste your text into the input panel, one item per line.',
            'Choose whether to ignore case, trim whitespace, remove empty lines, and keep the first or last occurrence.',
            'Copy the deduplicated output, or move it to the input to process it further.'
        ],
        formats:
            'Input: any plain text with one item per line, separated by LF or CRLF line breaks. Output: the same lines without duplicates, separated by LF line breaks.',
        faqs: [
            {
                question: 'Which occurrence of a duplicate line is kept?',
                answer: 'By default the first occurrence stays where it is and later copies are removed. Switch to keep last to keep the final occurrence instead. Either way the kept lines stay in their original order.'
            },
            {
                question: 'Does trim whitespace change my lines?',
                answer: 'No. Trimming only affects the comparison, so a line with extra spaces at the start or end matches the same line without them. The line you keep is copied to the output unchanged.'
            },
            {
                question: 'Is my text uploaded anywhere?',
                answer: 'No. Duplicate lines are removed in your browser and nothing is sent to a server or saved after you leave the page.'
            }
        ]
    },
    'sort-lines': {
        metaTitle: 'Sort Lines Alphabetically, Numerically or by Length',
        metaDescription:
            'Sort lines of text A to Z, Z to A, in natural number order or by length, or reverse and shuffle them. Remove empty and duplicate lines. Runs in your browser.',
        intro: 'Paste a list with one item per line and sort it the way you need. Natural order sorts numbers by their value, so item 2 comes before item 10, which a plain alphabetical sort gets wrong. The output updates while you type or switch modes.',
        highlights: [
            'Sort A to Z or Z to A, in natural numeric order, from shortest to longest line, in reverse input order, or shuffled.',
            'Ignore case while sorting, and remove empty or duplicate lines in the same pass.',
            'Copy the result or move it back to the input to keep working. To remove duplicates with more control, use Remove Duplicate Lines, and for regex replacing and other text edits, use Find & Replace.'
        ],
        steps: [
            'Paste your text into the input panel, one item per line.',
            'Pick a sort mode and turn on ignore case, remove empty or remove duplicates if you need them.',
            'Copy the sorted output, or move it to the input to sort or edit it again.'
        ],
        formats:
            'Input: any plain text with one item per line, separated by LF or CRLF line breaks. Output: the reordered lines, separated by LF line breaks.',
        faqs: [
            {
                question: 'What is the difference between A to Z and natural sort?',
                answer: 'A to Z compares lines character by character, so item 10 comes before item 2 because 1 is lower than 2. Natural sort reads runs of digits as numbers, so item 2 comes before item 10.'
            },
            {
                question: 'How does ignore case affect sorting?',
                answer: "Sorting already follows your browser's language rules, so apple and Banana are ordered alphabetically either way. With ignore case off, lines that differ only in case are put uppercase first. With it on they count as equal and keep their input order, and remove duplicates treats them as the same line."
            },
            {
                question: 'Is my text sent to a server?',
                answer: 'No. Sorting, shuffling and removing lines all happen in your browser and nothing is uploaded or stored.'
            }
        ]
    }
} as const satisfies Record<ToolSlug, ToolSeoContent>

/**
 * @name getToolSeoContent
 * @description Returns the server-rendered guide content and meta copy for a tool slug.
 * @example getToolSeoContent('json-tool')?.metaTitle
 */
export function getToolSeoContent(slug: ToolSlug): ToolSeoContent {
    return TOOL_SEO_CONTENT[slug]
}
