import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
	median,
	percentChange,
	pickRepresentativeRun,
	round
} from '../../src/shared/stats.mjs'

describe('median', () => {
	test('odd, even, unsorted and filtered input', () => {
		assert.equal(median([3, 1, 2]), 2)
		assert.equal(median([4, 1, 3, 2]), 2.5)
		assert.equal(median([1, null, undefined, Number.NaN, 4]), 2.5)
		assert.equal(median([]), null)
		assert.equal(median([null]), null)
		assert.equal(median([0, 0, 5]), 0)
	})
})

describe('percentChange', () => {
	test('regular changes', () => {
		assert.equal(percentChange(200, 150), -25)
		assert.equal(percentChange(100, 150), 50)
	})

	test('zero baselines', () => {
		assert.equal(percentChange(0, 0), 0)
		assert.equal(percentChange(0, 12), null)
	})

	test('negative baselines use the absolute value', () => {
		assert.equal(percentChange(-10, -5), 50)
	})

	test('missing values', () => {
		assert.equal(percentChange(null, 5), null)
		assert.equal(percentChange(5, undefined), null)
	})
})

describe('round', () => {
	test('rounds and keeps null', () => {
		assert.equal(round(1.23456, 2), 1.23)
		assert.equal(round(null, 2), null)
	})
})

describe('pickRepresentativeRun', () => {
	test('picks the run closest to the medians and skips failed runs', () => {
		const runs = [
			{ performance: 60, lcp: 4000, tbt: 600 },
			null,
			{ performance: 80, lcp: 2500, tbt: 300 },
			{ performance: 95, lcp: 1200, tbt: 50 }
		]
		assert.equal(pickRepresentativeRun(runs), 2)
		assert.equal(pickRepresentativeRun([null, null]), -1)
	})
})
