import { isNumber } from '../shared/stats.mjs'
import { log, paint, stripAnsi } from '../shared/ui.mjs'
import {
	HEADLINE_KEYS,
	METRICS,
	METRICS_BY_KEY,
	formatBytes,
	formatDelta,
	formatMetric,
	formatPercent
} from './metrics.mjs'

const CHANGE_COLORS = {
	improved: 'green',
	regressed: 'red',
	unchanged: 'grey',
	unavailable: 'yellow'
}
const SUMMARY_COLUMNS = [
	'performance',
	'accessibility',
	'bestPractices',
	'seo',
	'fcp',
	'lcp',
	'cls',
	'tbt',
	'speedIndex',
	'tti',
	'jsBytes',
	'cssBytes',
	'totalBytes',
	'requestCount'
]

/**
 * @name escapeHtml
 * @description Escapes text for safe use in HTML content and attributes.
 *
 * @example
 * escapeHtml('<a href="x">') === '&lt;a href=&quot;x&quot;&gt;'
 */
export function escapeHtml(value) {
	return String(value ?? '')
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;')
}

/**
 * @name toCsv
 * @description Serializes rows to RFC 4180 CSV. Null becomes an empty field.
 *
 * @example
 * toCsv([['a', 'b,c']]) === 'a,"b,c"\n'
 */
export function toCsv(rows) {
	return `${rows
		.map(row =>
			row
				.map(value => {
					if (value === null || value === undefined) return ''
					const text = String(value)
					return /[",\n\r]/.test(text)
						? `"${text.replaceAll('"', '""')}"`
						: text
				})
				.join(',')
		)
		.join('\n')}\n`
}

function htmlShell(title, body) {
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
:root { --bg: #fbfbfa; --fg: #1c1c1a; --muted: #6b6b66; --line: #e3e3df; --card: #ffffff; --good: #18794e; --good-bg: #e6f4ec; --bad: #b42318; --bad-bg: #fdecea; --same: #6b6b66; --warn: #9a6700; --warn-bg: #fff6dd; }
@media (prefers-color-scheme: dark) { :root { --bg: #151514; --fg: #ececea; --muted: #9b9b95; --line: #2c2c2a; --card: #1c1c1b; --good: #5fd39a; --good-bg: #12301f; --bad: #ff8a80; --bad-bg: #3a1714; --same: #8f8f89; --warn: #f0c35b; --warn-bg: #3a2e10; } }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--fg); font: 14px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
main { max-width: 1400px; margin: 0 auto; padding: 24px 16px 64px; }
h1 { font-size: 22px; margin: 0 0 4px; }
h2 { font-size: 17px; margin: 32px 0 8px; }
h3 { font-size: 15px; margin: 20px 0 6px; }
p, li { color: var(--muted); }
.meta { display: flex; flex-wrap: wrap; gap: 8px 24px; color: var(--muted); margin: 8px 0 16px; }
.scroll { overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; background: var(--card); }
table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; }
th, td { padding: 6px 10px; border-bottom: 1px solid var(--line); text-align: right; white-space: nowrap; }
th { font-weight: 600; color: var(--muted); position: sticky; top: 0; background: var(--card); }
td:first-child, th:first-child, td.left, th.left { text-align: left; }
tr:last-child td { border-bottom: 0; }
.improved { color: var(--good); background: var(--good-bg); }
.regressed { color: var(--bad); background: var(--bad-bg); }
.unchanged { color: var(--same); }
.unavailable { color: var(--warn); }
.status-failed, .status-skipped { color: var(--bad); }
.status-partial, .status-pending { color: var(--warn); }
.note { background: var(--warn-bg); color: var(--warn); padding: 8px 12px; border-radius: 6px; margin: 6px 0; }
.small { font-size: 12px; color: var(--muted); }
a { color: inherit; }
code { font-size: 12px; }
</style>
</head>
<body><main>
${body}
</main></body>
</html>
`
}

function table(headers, rows) {
	const head = headers
		.map(
			(header, index) =>
				`<th class="${index === 0 ? 'left' : ''}">${escapeHtml(header)}</th>`
		)
		.join('')
	return `<div class="scroll"><table><thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}

function cell(content, className = '') {
	return `<td class="${className}">${content}</td>`
}

/**
 * @name renderSummaryCsv
 * @description Renders summary.csv with one row per route and device.
 *
 * @example
 * await writeFile('summary.csv', renderSummaryCsv(summary))
 */
export function renderSummaryCsv(summary) {
	const header = [
		'path',
		'pattern',
		'device',
		'status',
		'runs_succeeded',
		'runs_attempted',
		...METRICS.map(metric => metric.key),
		'build_first_load_js_bytes',
		'build_first_load_js_gzip_bytes',
		'console_errors',
		'error'
	]
	const rows = [header]
	for (const route of summary.routes) {
		for (const [device, entry] of Object.entries(route.devices)) {
			rows.push([
				route.path,
				route.pattern,
				device,
				entry.status,
				entry.runsSucceeded,
				entry.runsAttempted,
				...METRICS.map(metric =>
					isNumber(entry.metrics?.[metric.key])
						? entry.metrics[metric.key]
						: null
				),
				route.buildFirstLoadJsBytes,
				route.buildFirstLoadJsGzipBytes,
				entry.consoleErrorCount,
				entry.error
			])
		}
	}
	return toCsv(rows)
}

/**
 * @name renderSummaryHtml
 * @description Renders summary.html with overall medians per device, a route
 * table with links to each Lighthouse report and the unresolved routes.
 *
 * @example
 * await writeFile('summary.html', renderSummaryHtml(summary))
 */
export function renderSummaryHtml(summary) {
	const parts = []
	parts.push(`<h1>Performance baseline: ${escapeHtml(summary.name)}</h1>`)
	parts.push(
		`<div class="meta"><span>Status: <strong>${escapeHtml(summary.status)}</strong></span><span>Created ${escapeHtml(summary.createdAt)}</span><span>Commit <code>${escapeHtml(summary.project?.git?.commit?.slice(0, 12) ?? 'n/a')}</code>${summary.project?.git?.dirty ? ' (uncommitted changes)' : ''}</span><span>${escapeHtml(summary.settings.baseUrl)}</span><span>${summary.settings.repeat} runs per route and device</span><span>Lighthouse ${escapeHtml(summary.settings.lighthouseVersion ?? 'n/a')}, Chrome ${escapeHtml(summary.settings.chromeVersion ?? 'n/a')}</span></div>`
	)
	parts.push(
		`<p>${escapeHtml(summary.aggregation)} All values are lab measurements, not field data.</p>`
	)

	parts.push('<h2>Overall</h2>')
	for (const [device, overall] of Object.entries(summary.overall)) {
		parts.push(
			`<h3>${escapeHtml(device)}: ${overall.routesMeasured} routes, ${escapeHtml(overall.aggregation)}</h3>`
		)
		const rows = SUMMARY_COLUMNS.map(key => {
			const metric = METRICS_BY_KEY.get(key)
			return `<tr>${cell(escapeHtml(metric.label))}${cell(escapeHtml(formatMetric(metric, overall.medians[key])))}</tr>`
		})
		parts.push(table(['Metric', 'Median'], rows))
	}

	for (const device of summary.settings.devices) {
		parts.push(`<h2>Routes, ${escapeHtml(device)}</h2>`)
		const rows = summary.routes.map(route => {
			const entry = route.devices[device]
			if (!entry) return ''
			const report = `../routes/${encodeURIComponent(route.folder)}/${device}/lighthouse.html`
			const values = SUMMARY_COLUMNS.map(key =>
				cell(
					escapeHtml(
						formatMetric(
							METRICS_BY_KEY.get(key),
							entry.metrics?.[key]
						)
					)
				)
			)
			return `<tr>${cell(`<a href="${escapeHtml(report)}">${escapeHtml(route.path)}</a>`, 'left')}${cell(escapeHtml(entry.status), `status-${entry.status}`)}${cell(`${entry.runsSucceeded}/${entry.runsAttempted}`)}${values.join('')}${cell(escapeHtml(formatBytes(route.buildFirstLoadJsGzipBytes)))}</tr>`
		})
		parts.push(
			table(
				[
					'Route',
					'Status',
					'Runs',
					...SUMMARY_COLUMNS.map(
						key => METRICS_BY_KEY.get(key).label
					),
					'Build JS (gzip)'
				],
				rows
			)
		)
	}

	const problems = summary.routes.flatMap(route =>
		Object.entries(route.devices)
			.filter(([, entry]) => entry.error)
			.map(
				([device, entry]) =>
					`<li><code>${escapeHtml(route.path)}</code> ${escapeHtml(device)}: ${escapeHtml(entry.error)}</li>`
			)
	)
	if (problems.length > 0)
		parts.push(`<h2>Failed or skipped</h2><ul>${problems.join('')}</ul>`)

	if (summary.unresolved?.length > 0) {
		parts.push(
			`<h2>Unresolved routes (not audited)</h2><ul>${summary.unresolved
				.map(
					item =>
						`<li><code>${escapeHtml(item.pattern)}</code>: ${escapeHtml(item.reason)}</li>`
				)
				.join('')}</ul>`
		)
	}
	parts.push(
		'<p class="small">Dynamic routes are measured only for the example paths listed above. Other parameter values were not tested.</p>'
	)
	return htmlShell(`Baseline ${summary.name}`, parts.join('\n'))
}

function changeCell(metric, comparison) {
	const title = `${formatMetric(metric, comparison.before)} to ${formatMetric(metric, comparison.after)}`
	const text =
		comparison.change === 'unavailable'
			? 'unavailable'
			: `${formatMetric(metric, comparison.after)} <span class="small">(${escapeHtml(formatDelta(metric, comparison.delta))}${isNumber(comparison.percent) ? `, ${escapeHtml(formatPercent(comparison.percent))}` : comparison.before === 0 && comparison.after !== 0 ? ', from 0' : ''})</span>`
	return `<td class="${comparison.change}" title="${escapeHtml(title)}">${text}</td>`
}

/**
 * @name renderComparisonHtml
 * @description Renders comparison.html with coloured improvements and
 * regressions, overall medians per device, highlights, failed, new and
 * removed routes and a per-route table.
 *
 * @example
 * await writeFile('comparison.html', renderComparisonHtml(comparison))
 */
export function renderComparisonHtml(comparison) {
	const parts = []
	parts.push(
		`<h1>${escapeHtml(comparison.before.name)} vs ${escapeHtml(comparison.after.name)}</h1>`
	)
	parts.push(
		`<div class="meta"><span>Before: <code>${escapeHtml(comparison.before.commit?.slice(0, 12) ?? 'n/a')}</code> ${escapeHtml(comparison.before.createdAt)}</span><span>After: <code>${escapeHtml(comparison.after.commit?.slice(0, 12) ?? 'n/a')}</code> ${escapeHtml(comparison.after.createdAt)}</span><span>Generated ${escapeHtml(comparison.generatedAt)}</span></div>`
	)
	parts.push(
		`<p>${escapeHtml(comparison.aggregation)} Changes inside the noise band of a metric count as unchanged.</p>`
	)
	for (const warning of comparison.warnings)
		parts.push(`<div class="note">${escapeHtml(warning)}</div>`)

	for (const device of comparison.devices) {
		const overall = comparison.overall[device]
		parts.push(
			`<h2>Overall, ${escapeHtml(device)}</h2><p>${escapeHtml(overall.aggregation)}</p>`
		)
		const rows = METRICS.map(metric => {
			const entry = overall.metrics[metric.key]
			return `<tr>${cell(escapeHtml(metric.label))}${cell(escapeHtml(formatMetric(metric, entry.before)))}${changeCell(metric, entry)}${cell(escapeHtml(formatDelta(metric, entry.medianRouteDelta)))}</tr>`
		})
		parts.push(
			table(
				[
					'Metric',
					'Before (median)',
					'After (median)',
					'Median of route deltas'
				],
				rows
			)
		)
	}

	const highlightTable = (title, entries) => {
		if (entries.length === 0)
			return `<h3>${escapeHtml(title)}</h3><p>None.</p>`
		const rows = entries.map(
			entry =>
				`<tr>${cell(escapeHtml(entry.path), 'left')}${cell(escapeHtml(entry.device))}${changeCell(METRICS_BY_KEY.get('performance'), entry.performance)}${changeCell(METRICS_BY_KEY.get('lcp'), entry.lcp)}${changeCell(METRICS_BY_KEY.get('tbt'), entry.tbt)}${changeCell(METRICS_BY_KEY.get('cls'), entry.cls)}</tr>`
		)
		return `<h3>${escapeHtml(title)}</h3>${table(['Route', 'Device', 'Performance', 'LCP', 'TBT', 'CLS'], rows)}`
	}
	parts.push('<h2>Highlights</h2>')
	parts.push(
		highlightTable(
			'Five biggest performance improvements',
			comparison.highlights.improvements
		)
	)
	parts.push(
		highlightTable(
			'Five biggest performance regressions',
			comparison.highlights.regressions
		)
	)

	const rankedTable = (title, key, ranked) => {
		const metric = METRICS_BY_KEY.get(key)
		const sections = Object.entries(ranked).map(([device, entries]) => {
			const rows = entries.map(
				entry =>
					`<tr>${cell(escapeHtml(entry.path), 'left')}${cell(escapeHtml(device))}${cell(escapeHtml(formatMetric(metric, entry.after)))}${cell(escapeHtml(formatMetric(metric, entry.before)))}</tr>`
			)
			return rows.join('')
		})
		return `<h3>${escapeHtml(title)}</h3>${table(['Route', 'Device', 'After', 'Before'], sections)}`
	}
	parts.push(
		rankedTable(
			'Slowest routes by LCP (after)',
			'lcp',
			comparison.highlights.slowestRoutes
		)
	)
	parts.push(
		rankedTable(
			'Largest JavaScript transfer (after)',
			'jsBytes',
			comparison.highlights.largestJsPayloads
		)
	)
	parts.push(
		rankedTable('Worst CLS (after)', 'cls', comparison.highlights.worstCls)
	)

	if (comparison.highlights.failedRoutes.length > 0) {
		const rows = comparison.highlights.failedRoutes.map(
			entry =>
				`<tr>${cell(escapeHtml(entry.path), 'left')}${cell(escapeHtml(entry.baseline))}${cell(escapeHtml(entry.device))}${cell(escapeHtml(entry.status), `status-${entry.status}`)}${cell(escapeHtml(entry.error ?? ''), 'left')}</tr>`
		)
		parts.push(
			`<h3>Failed, skipped or incomplete routes</h3>${table(['Route', 'Baseline', 'Device', 'Status', 'Error'], rows)}`
		)
	}
	if (comparison.newRoutes.length > 0) {
		parts.push(
			`<h3>New routes (only in ${escapeHtml(comparison.after.name)})</h3><ul>${comparison.newRoutes.map(item => `<li><code>${escapeHtml(item)}</code></li>`).join('')}</ul>`
		)
	}
	if (comparison.removedRoutes.length > 0) {
		parts.push(
			`<h3>Removed routes (only in ${escapeHtml(comparison.before.name)})</h3><ul>${comparison.removedRoutes.map(item => `<li><code>${escapeHtml(item)}</code></li>`).join('')}</ul>`
		)
	}

	for (const device of comparison.devices) {
		parts.push(`<h2>Per route, ${escapeHtml(device)}</h2>`)
		const rows = comparison.routes.map(route => {
			const entry = route.devices[device]
			const status =
				route.presence !== 'both'
					? route.presence
					: entry.comparable
						? ''
						: `${entry.beforeStatus} / ${entry.afterStatus}`
			const cells = HEADLINE_KEYS.map(key =>
				changeCell(METRICS_BY_KEY.get(key), entry.metrics[key])
			)
			const newlyFailing = Object.values(
				entry.failedAudits.newlyFailing
			).flat()
			return `<tr>${cell(escapeHtml(route.path), 'left')}${cell(escapeHtml(status), status ? 'unavailable' : '')}${cells.join('')}${cell(escapeHtml(newlyFailing.join(', ')), 'left small')}</tr>`
		})
		parts.push(
			table(
				[
					'Route',
					'Note',
					...HEADLINE_KEYS.map(key => METRICS_BY_KEY.get(key).label),
					'Newly failing audits'
				],
				rows
			)
		)
	}
	return htmlShell(
		`${comparison.before.name} vs ${comparison.after.name}`,
		parts.join('\n')
	)
}

/**
 * @name renderComparisonCsv
 * @description Renders comparison.csv with one row per route and device and
 * before, after, delta, percent and classification columns per metric.
 *
 * @example
 * await writeFile('comparison.csv', renderComparisonCsv(comparison))
 */
export function renderComparisonCsv(comparison) {
	const header = [
		'path',
		'presence',
		'device',
		'before_status',
		'after_status'
	]
	for (const metric of METRICS) {
		header.push(
			`${metric.key}_before`,
			`${metric.key}_after`,
			`${metric.key}_delta`,
			`${metric.key}_pct`,
			`${metric.key}_change`
		)
	}
	const rows = [header]
	for (const route of comparison.routes) {
		for (const [device, entry] of Object.entries(route.devices)) {
			const row = [
				route.path,
				route.presence,
				device,
				entry.beforeStatus,
				entry.afterStatus
			]
			for (const metric of METRICS) {
				const value = entry.metrics[metric.key]
				row.push(
					value.before,
					value.after,
					value.delta,
					isNumber(value.percent)
						? Number(value.percent.toFixed(2))
						: null,
					value.change
				)
			}
			rows.push(row)
		}
	}
	return toCsv(rows)
}

function mdCell(metric, comparison) {
	if (comparison.change === 'unavailable') return 'unavailable'
	const percent = isNumber(comparison.percent)
		? `, ${formatPercent(comparison.percent)}`
		: ''
	return `${formatMetric(metric, comparison.after)} (${formatDelta(metric, comparison.delta)}${percent}) ${comparison.change}`
}

function mdTable(headers, rows) {
	const escape = text => String(text).replaceAll('|', '\\|')
	return [
		`| ${headers.map(escape).join(' | ')} |`,
		`| ${headers.map(() => '---').join(' | ')} |`,
		...rows.map(row => `| ${row.map(escape).join(' | ')} |`)
	].join('\n')
}

/**
 * @name renderComparisonMarkdown
 * @description Renders comparison.md for pull requests and notes.
 *
 * @example
 * await writeFile('comparison.md', renderComparisonMarkdown(comparison))
 */
export function renderComparisonMarkdown(comparison) {
	const lines = []
	lines.push(`# ${comparison.before.name} vs ${comparison.after.name}`, '')
	lines.push(
		`- Before: \`${comparison.before.commit?.slice(0, 12) ?? 'n/a'}\` on ${comparison.before.branch ?? 'n/a'}, ${comparison.before.createdAt} (${comparison.before.status})`
	)
	lines.push(
		`- After: \`${comparison.after.commit?.slice(0, 12) ?? 'n/a'}\` on ${comparison.after.branch ?? 'n/a'}, ${comparison.after.createdAt} (${comparison.after.status})`
	)
	lines.push(
		`- ${comparison.aggregation}`,
		'- All values are lab measurements.',
		''
	)
	for (const warning of comparison.warnings)
		lines.push(`> Warning: ${warning}`)
	if (comparison.warnings.length > 0) lines.push('')

	for (const device of comparison.devices) {
		const overall = comparison.overall[device]
		lines.push(`## Overall, ${device}`, '', `${overall.aggregation}.`, '')
		lines.push(
			mdTable(
				['Metric', 'Before', 'After', 'Change'],
				METRICS.map(metric => {
					const entry = overall.metrics[metric.key]
					return [
						metric.label,
						formatMetric(metric, entry.before),
						formatMetric(metric, entry.after),
						entry.change === 'unavailable'
							? 'unavailable'
							: `${formatDelta(metric, entry.delta)} (${formatPercent(entry.percent)}) ${entry.change}`
					]
				})
			),
			''
		)
	}

	const highlight = (title, entries) => {
		lines.push(`## ${title}`, '')
		if (entries.length === 0) {
			lines.push('None.', '')
			return
		}
		lines.push(
			mdTable(
				['Route', 'Device', 'Performance', 'LCP', 'TBT', 'CLS'],
				entries.map(entry => [
					entry.path,
					entry.device,
					mdCell(
						METRICS_BY_KEY.get('performance'),
						entry.performance
					),
					mdCell(METRICS_BY_KEY.get('lcp'), entry.lcp),
					mdCell(METRICS_BY_KEY.get('tbt'), entry.tbt),
					mdCell(METRICS_BY_KEY.get('cls'), entry.cls)
				])
			),
			''
		)
	}
	highlight(
		'Five biggest performance improvements',
		comparison.highlights.improvements
	)
	highlight(
		'Five biggest performance regressions',
		comparison.highlights.regressions
	)

	const ranked = (title, key, data) => {
		const metric = METRICS_BY_KEY.get(key)
		lines.push(`## ${title}`, '')
		const rows = Object.entries(data).flatMap(([device, entries]) =>
			entries.map(entry => [
				entry.path,
				device,
				formatMetric(metric, entry.after),
				formatMetric(metric, entry.before)
			])
		)
		lines.push(
			rows.length > 0
				? mdTable(['Route', 'Device', 'After', 'Before'], rows)
				: 'None.',
			''
		)
	}
	ranked('Slowest routes by LCP', 'lcp', comparison.highlights.slowestRoutes)
	ranked(
		'Largest JavaScript transfer',
		'jsBytes',
		comparison.highlights.largestJsPayloads
	)
	ranked('Worst CLS', 'cls', comparison.highlights.worstCls)

	lines.push('## Failed, skipped or incomplete routes', '')
	lines.push(
		comparison.highlights.failedRoutes.length > 0
			? mdTable(
					['Route', 'Baseline', 'Device', 'Status', 'Error'],
					comparison.highlights.failedRoutes.map(entry => [
						entry.path,
						entry.baseline,
						entry.device,
						entry.status,
						entry.error ?? ''
					])
				)
			: 'None.',
		''
	)
	lines.push(
		'## New routes',
		'',
		comparison.newRoutes.length > 0
			? comparison.newRoutes.map(item => `- \`${item}\``).join('\n')
			: 'None.',
		''
	)
	lines.push(
		'## Removed routes',
		'',
		comparison.removedRoutes.length > 0
			? comparison.removedRoutes.map(item => `- \`${item}\``).join('\n')
			: 'None.',
		''
	)

	for (const device of comparison.devices) {
		lines.push(`## Per route, ${device}`, '')
		lines.push(
			mdTable(
				[
					'Route',
					...HEADLINE_KEYS.map(key => METRICS_BY_KEY.get(key).label)
				],
				comparison.routes.map(route => [
					route.presence === 'both'
						? route.path
						: `${route.path} (${route.presence})`,
					...HEADLINE_KEYS.map(key =>
						mdCell(
							METRICS_BY_KEY.get(key),
							route.devices[device].metrics[key]
						)
					)
				])
			),
			''
		)
	}
	return `${lines.join('\n')}\n`
}

function pad(text, width, alignRight) {
	const visible = stripAnsi(text).length
	const padding = ' '.repeat(Math.max(0, width - visible))
	return alignRight ? padding + text : text + padding
}

function printTable(headers, rows) {
	const widths = headers.map((header, index) =>
		Math.max(
			stripAnsi(header).length,
			...rows.map(row => stripAnsi(row[index] ?? '').length)
		)
	)
	log.plain(
		`  ${headers.map((header, index) => paint('bold', pad(header, widths[index], index > 0))).join('  ')}`
	)
	for (const row of rows) {
		log.plain(
			`  ${row.map((value, index) => pad(value ?? '', widths[index], index > 0)).join('  ')}`
		)
	}
}

function coloredChange(metric, comparison) {
	if (comparison.change === 'unavailable') return paint('yellow', 'n/a')
	const percent = isNumber(comparison.percent)
		? ` ${formatPercent(comparison.percent)}`
		: ''
	return paint(
		CHANGE_COLORS[comparison.change],
		`${formatMetric(metric, comparison.after)} (${formatDelta(metric, comparison.delta)}${percent})`
	)
}

/**
 * @name printComparison
 * @description Prints the comparison to the terminal with improvements in
 * green, regressions in red, unchanged values in grey and missing values as
 * n/a.
 *
 * @example
 * printComparison(comparison)
 */
export function printComparison(comparison) {
	for (const warning of comparison.warnings) log.warn(warning)
	for (const device of comparison.devices) {
		const overall = comparison.overall[device]
		log.step(`Overall ${device}, ${overall.aggregation}`)
		printTable(
			['Metric', 'Before', 'After'],
			METRICS.map(metric => {
				const entry = overall.metrics[metric.key]
				return [
					metric.label,
					formatMetric(metric, entry.before),
					coloredChange(metric, entry)
				]
			})
		)
	}
	const list = (title, entries) => {
		log.step(title)
		if (entries.length === 0) {
			log.detail('none')
			return
		}
		printTable(
			['Route', 'Device', 'Performance', 'LCP', 'TBT'],
			entries.map(entry => [
				entry.path,
				entry.device,
				coloredChange(
					METRICS_BY_KEY.get('performance'),
					entry.performance
				),
				coloredChange(METRICS_BY_KEY.get('lcp'), entry.lcp),
				coloredChange(METRICS_BY_KEY.get('tbt'), entry.tbt)
			])
		)
	}
	list('Biggest improvements', comparison.highlights.improvements)
	list('Biggest regressions', comparison.highlights.regressions)

	const tally = comparison.tally.performance
	log.step('Performance score per route and device')
	log.plain(
		`  ${paint('green', `${tally.improved} improved`)}  ${paint('red', `${tally.regressed} regressed`)}  ${paint('grey', `${tally.unchanged} unchanged`)}  ${paint('yellow', `${tally.unavailable} unavailable`)}`
	)
	if (comparison.newRoutes.length > 0)
		log.info(`New routes: ${comparison.newRoutes.join(', ')}`)
	if (comparison.removedRoutes.length > 0)
		log.info(`Removed routes: ${comparison.removedRoutes.join(', ')}`)
	if (comparison.highlights.failedRoutes.length > 0) {
		log.warn(
			`${comparison.highlights.failedRoutes.length} failed, skipped or incomplete route measurements; see the report.`
		)
	}
}

/**
 * @name printSummary
 * @description Prints a compact per-device table of the baseline.
 *
 * @example
 * printSummary(summary)
 */
export function printSummary(summary) {
	for (const device of summary.settings.devices) {
		log.step(`${device}, medians of ${summary.settings.repeat} runs`)
		const keys = [
			'performance',
			'lcp',
			'tbt',
			'cls',
			'jsBytes',
			'totalBytes'
		]
		printTable(
			[
				'Route',
				'Status',
				...keys.map(key => METRICS_BY_KEY.get(key).label)
			],
			summary.routes.map(route => {
				const entry = route.devices[device]
				const statusColor =
					entry.status === 'complete'
						? 'green'
						: entry.status === 'partial'
							? 'yellow'
							: 'red'
				return [
					route.path,
					paint(statusColor, entry.status),
					...keys.map(key =>
						formatMetric(
							METRICS_BY_KEY.get(key),
							entry.metrics?.[key]
						)
					)
				]
			})
		)
		const overall = summary.overall[device]
		log.detail(
			`Median across ${overall.routesMeasured} routes: performance ${formatMetric(METRICS_BY_KEY.get('performance'), overall.medians.performance)}, LCP ${formatMetric(METRICS_BY_KEY.get('lcp'), overall.medians.lcp)}, TBT ${formatMetric(METRICS_BY_KEY.get('tbt'), overall.medians.tbt)}`
		)
	}
}
