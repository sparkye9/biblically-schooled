import type {Grade} from '../curriculum/types'

/** Name practice follows the learner's own pathway, not the grade or offset
 * of an advanced subject worksheet. Weeks are the family's curriculum weeks. */
export function traceWeeksFor(grade: Grade): number {
  return grade === 'pre-k' ? 20 : grade === 'k' ? 5 : 0
}

export function nameMode(grade: Grade, week: number, customWeeks?: number): 'trace'|'write' {
  const cutoff = typeof customWeeks==='number' && Number.isFinite(customWeeks) ? Math.max(0,Math.min(36,Math.floor(customWeeks))) : traceWeeksFor(grade)
  return Math.max(1,Math.floor(week)||1)<=cutoff ? 'trace' : 'write'
}

export function learnerInitial(name: string): string {
  return name.trim().slice(0,1).toUpperCase()
}
