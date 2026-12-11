import { createInterface } from 'node:readline/promises'

const CODES = {
	reset: '\x1b[0m',
	bold: '\x1b[1m',
	dim: '\x1b[2m',
	red: '\x1b[38;5;203m',
	green: '\x1b[38;5;114m',
	yellow: '\x1b[38;5;179m',
	blue: '\x1b[38;5;110m',
	magenta: '\x1b[38;5;176m',
	cyan: '\x1b[38;5;116m',
	grey: '\x1b[38;5;245m'
}

const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']
const ANSI_PATTERN = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g')

const state = {
	color: detectColor(),
	verbose: false,
	logSink: null,
	spinner: null
}

function detectColor() {
	if (process.env.NO_COLOR) return false
	if (process.env.FORCE_COLOR && process.env.FORCE_COLOR !== '0') return true
	return Boolean(process.stdout.isTTY)
}

/**
 * @name configureUi
 * @description Sets colour, verbosity and the plain-text log file sink used
 * by every terminal helper.
 *
 * @example
 * configureUi({ color: false, verbose: true })
 */
export function configureUi(options) {
	if (options.color === false) state.color = false
	if (options.verbose !== undefined) state.verbose = options.verbose
	if (options.logSink !== undefined) state.logSink = options.logSink
}

/**
 * @name paint
 * @description Wraps text in one or more ANSI styles when colour is enabled.
 *
 * @example
 * console.log(paint('green', 'improved'))
 */
export function paint(styles, text) {
	const value = String(text)
	if (!state.color) return value
	const list = Array.isArray(styles) ? styles : [styles]
	return list.map(style => CODES[style] ?? '').join('') + value + CODES.reset
}

/**
 * @name stripAnsi
 * @description Removes ANSI escape sequences from a string.
 *
 * @example
 * stripAnsi(paint('red', 'x')) === 'x'
 */
export function stripAnsi(text) {
	return String(text).replace(ANSI_PATTERN, '')
}

function writeLog(level, message) {
	if (!state.logSink) return
	state.logSink(
		`${new Date().toISOString()} ${level.padEnd(5)} ${stripAnsi(message)}\n`
	)
}

function emit(stream, line) {
	const spinner = state.spinner
	if (spinner) spinner.clear()
	stream.write(`${line}\n`)
	if (spinner) spinner.render()
}

export const log = {
	info(message) {
		writeLog('info', message)
		emit(process.stdout, `${paint('blue', '•')} ${message}`)
	},
	success(message) {
		writeLog('ok', message)
		emit(process.stdout, `${paint('green', '✓')} ${message}`)
	},
	warn(message) {
		writeLog('warn', message)
		emit(
			process.stderr,
			`${paint('yellow', '!')} ${paint('yellow', message)}`
		)
	},
	error(message) {
		writeLog('error', message)
		emit(process.stderr, `${paint('red', '✕')} ${paint('red', message)}`)
	},
	step(message) {
		writeLog('step', message)
		emit(
			process.stdout,
			`\n${paint(['bold', 'magenta'], '▸')} ${paint('bold', message)}`
		)
	},
	detail(message) {
		writeLog('info', message)
		emit(process.stdout, `  ${paint('grey', message)}`)
	},
	debug(message) {
		writeLog('debug', message)
		if (state.verbose) emit(process.stdout, paint('dim', `  ${message}`))
	},
	plain(message = '') {
		writeLog('info', message)
		emit(process.stdout, message)
	}
}

/**
 * @name createProgress
 * @description Creates a progress line with a spinner, a bar and an ETA. Falls
 * back to plain log lines when stdout is not a terminal.
 *
 * @example
 * const progress = createProgress(12)
 * progress.update('/pricing mobile run 1/3')
 * progress.tick()
 * progress.stop()
 */
export function createProgress(total) {
	const interactive = Boolean(process.stdout.isTTY)
	const startedAt = Date.now()
	let done = 0
	let label = ''
	let frame = 0
	let timer = null

	function line() {
		const width = 24
		const ratio = total === 0 ? 1 : done / total
		const filled = Math.round(ratio * width)
		const bar =
			paint('green', '█'.repeat(filled)) +
			paint('grey', '░'.repeat(width - filled))
		const elapsed = Date.now() - startedAt
		const eta =
			done > 0 ? formatDuration((elapsed / done) * (total - done)) : '…'
		const spinnerFrame = paint(
			'cyan',
			SPINNER_FRAMES[frame % SPINNER_FRAMES.length]
		)
		const columns = process.stdout.columns ?? 100
		const head = `${spinnerFrame} ${bar} ${done}/${total} ${paint('grey', `eta ${eta}`)} `
		const room = Math.max(10, columns - stripAnsi(head).length - 1)
		const trimmed =
			label.length > room ? `${label.slice(0, room - 1)}…` : label
		return head + trimmed
	}

	const spinner = {
		clear() {
			if (interactive) process.stdout.write('\x1b[2K\r')
		},
		render() {
			if (interactive) process.stdout.write(line())
		}
	}

	if (interactive) {
		state.spinner = spinner
		timer = setInterval(() => {
			frame += 1
			spinner.clear()
			spinner.render()
		}, 100)
		timer.unref()
	}

	return {
		update(nextLabel) {
			label = nextLabel
			if (interactive) {
				spinner.clear()
				spinner.render()
			} else {
				log.detail(`[${done}/${total}] ${nextLabel}`)
			}
		},
		tick() {
			done = Math.min(total, done + 1)
		},
		stop() {
			if (timer) clearInterval(timer)
			if (state.spinner === spinner) {
				spinner.clear()
				state.spinner = null
			}
		}
	}
}

/**
 * @name formatDuration
 * @description Formats milliseconds as a short human duration.
 *
 * @example
 * formatDuration(83000) === '1m 23s'
 */
export function formatDuration(milliseconds) {
	if (!Number.isFinite(milliseconds)) return '…'
	const totalSeconds = Math.round(milliseconds / 1000)
	const hours = Math.floor(totalSeconds / 3600)
	const minutes = Math.floor((totalSeconds % 3600) / 60)
	const seconds = totalSeconds % 60
	if (hours > 0) return `${hours}h ${minutes}m`
	if (minutes > 0) return `${minutes}m ${seconds}s`
	return `${seconds}s`
}

/**
 * @name confirm
 * @description Asks a yes/no question on the terminal. Returns false without
 * asking when stdin is not interactive.
 *
 * @example
 * if (await confirm('Archive the existing baseline?')) archive()
 */
export async function confirm(question) {
	if (!process.stdin.isTTY) return false
	const readline = createInterface({
		input: process.stdin,
		output: process.stdout
	})
	try {
		const answer = await readline.question(
			`${paint('yellow', '?')} ${question} ${paint('grey', '[y/N]')} `
		)
		return /^y(es)?$/i.test(answer.trim())
	} finally {
		readline.close()
	}
}

/**
 * @name banner
 * @description Prints the tool header line.
 *
 * @example
 * banner('1.0.0', 'baseline "before"')
 */
export function banner(version, subtitle) {
	log.plain(
		`${paint(['bold', 'cyan'], 'perf-baseline')} ${paint('grey', `v${version}`)}${subtitle ? paint('grey', `  ·  ${subtitle}`) : ''}`
	)
}
