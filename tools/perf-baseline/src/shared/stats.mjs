/**
 * @name median
 * @description Returns the median of the finite numbers in a list, or null
 * when none are finite. Even-length lists average the two middle values.
 *
 * @example
 * median([3, 1, 2]) === 2
 * median([1, null, 4]) === 2.5
 */
export function median(values) {
	const finite = values
		.filter(value => typeof value === 'number' && Number.isFinite(value))
		.sort((left, right) => left - right)
	if (finite.length === 0) return null
	const middle = Math.floor(finite.length / 2)
	if (finite.length % 2 === 1) return finite[middle]
	return (finite[middle - 1] + finite[middle]) / 2
}

/**
 * @name percentChange
 * @description Computes the relative change from before to after. A zero
 * baseline returns 0 when both values are zero and null otherwise, because a
 * change from zero has no defined percentage.
 *
 * @example
 * percentChange(200, 150) === -25
 * percentChange(0, 0) === 0
 * percentChange(0, 12) === null
 */
export function percentChange(before, after) {
	if (!isNumber(before) || !isNumber(after)) return null
	if (before === 0) return after === 0 ? 0 : null
	return ((after - before) / Math.abs(before)) * 100
}

/**
 * @name isNumber
 * @description True for finite numbers only.
 *
 * @example
 * isNumber(NaN) === false
 */
export function isNumber(value) {
	return typeof value === 'number' && Number.isFinite(value)
}

/**
 * @name round
 * @description Rounds to a fixed number of decimals and keeps null as null.
 *
 * @example
 * round(1.23456, 2) === 1.23
 */
export function round(value, decimals = 0) {
	if (!isNumber(value)) return null
	const factor = 10 ** decimals
	return Math.round(value * factor) / factor
}

/**
 * @name pickRepresentativeRun
 * @description Picks the index of the run closest to the median of
 * performance score, LCP and TBT, so a saved report matches the medians.
 *
 * @example
 * pickRepresentativeRun([{ performance: 90, lcp: 1200, tbt: 30 }, ...])
 */
export function pickRepresentativeRun(runs) {
	const keys = ['performance', 'lcp', 'tbt']
	const medians = Object.fromEntries(
		keys.map(key => [key, median(runs.map(run => run?.[key]))])
	)
	let bestIndex = -1
	let bestDistance = Infinity
	runs.forEach((run, index) => {
		if (!run) return
		let distance = 0
		for (const key of keys) {
			const center = medians[key]
			const value = run[key]
			if (!isNumber(center) || !isNumber(value)) continue
			const scale = Math.abs(center) > 0 ? Math.abs(center) : 1
			distance += ((value - center) / scale) ** 2
		}
		if (distance < bestDistance) {
			bestDistance = distance
			bestIndex = index
		}
	})
	return bestIndex
}
