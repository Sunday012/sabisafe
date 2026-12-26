import { expect, test } from 'vitest'
import { runEvaluation } from './nigerian-scam-eval'

test('meets precision, recall, and false-positive targets on Nigerian scam benchmark', () => {
  const summary = runEvaluation(35)
  expect(summary.failures).toEqual([])
  expect(summary.precision).toBeGreaterThanOrEqual(0.95)
  expect(summary.recall).toBeGreaterThanOrEqual(0.95)
  expect(summary.falsePositiveRate).toBeLessThanOrEqual(0.05)
})
