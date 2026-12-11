import { readFileSync } from 'node:fs'
import path from 'node:path'
import { HELP_TEXT, parseCliArgs } from './args.mjs'
import { runBaseline } from './audit/run-baseline.mjs'
import { UsageError } from './shared/errors.mjs'
import { runCompare } from './report/run-compare.mjs'
import { installSignalHandlers, runCleanups } from './shared/process.mjs'
import { banner, configureUi, log, paint } from './shared/ui.mjs'

function readVersion() {
	const manifest = JSON.parse(
		readFileSync(
			path.resolve(import.meta.dirname, '..', 'package.json'),
			'utf8'
		)
	)
	return manifest.version
}

/**
 * @name main
 * @description CLI entry point. Parses arguments, dispatches to baseline or
 * comparison mode and returns the process exit code.
 *
 * @example
 * process.exitCode = await main(process.argv.slice(2))
 */
export async function main(argv) {
	const args = parseCliArgs(argv)
	if (args.error) {
		log.error(args.error)
		process.stderr.write(
			`Run ${paint('bold', 'perf-baseline --help')} for usage.\n`
		)
		return 2
	}
	const version = readVersion()
	if (args.command === 'version') {
		process.stdout.write(`${version}\n`)
		return 0
	}
	if (args.command === 'help') {
		banner(version, 'Next.js performance baselines and comparisons')
		process.stdout.write(HELP_TEXT)
		return 0
	}

	configureUi({ color: args.color, verbose: args.verbose })
	installSignalHandlers(signal => {
		log.warn(
			`Received ${signal}. Finishing the current step, saving partial results and stopping browsers. Press Ctrl+C again to exit immediately.`
		)
	})

	try {
		if (args.command === 'compare') {
			banner(version, `compare ${args.before} → ${args.after}`)
			return await runCompare(args)
		}
		banner(
			version,
			`baseline "${args.name}"${args.dryRun ? ' (dry run)' : ''}`
		)
		return await runBaseline(args)
	} catch (error) {
		log.error(error.message)
		if (args.verbose && !(error instanceof UsageError))
			log.debug(error.stack ?? '')
		return error instanceof UsageError ? 2 : 1
	} finally {
		await runCleanups()
	}
}
