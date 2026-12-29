import { literacyLesson, mathLesson } from '../curriculum/lessons'
import { SKILLS } from '../curriculum/skills'
import { positionOf } from './schedule'
import { learnerOf, skillStatusOf } from '../state/logic'
import type { FamilyState, StoredChild } from '../state/types'
import type { Grade } from '../curriculum/types'

/** One foundational gap per subject, using the actual subject grade and pace.
 * Unrecorded work is not proof of a gap: check understanding first. Never
 * advance the lesson pointer or automatically mark mastery. */
export function recoveryTargets(state: FamilyState, child: StoredChild) {
  const learner = learnerOf(child, state)
  const familyWeek = positionOf(state.pointer).week
  return (['literacy', 'math'] as const).map((track) => {
    const grade: Grade = track === 'literacy' ? learner.adjust?.literacyGrade ?? learner.grade : learner.adjust?.mathGrade ?? learner.grade
    const offset = track === 'literacy' ? learner.adjust?.literacyOffset ?? 0 : learner.adjust?.mathOffset ?? 0
    const currentWeek = Math.max(1, Math.min(36, familyWeek + offset))
    const candidates = SKILLS.filter((s) => s.grade === grade && s.track === track && s.week <= currentWeek && s.id === `${grade}-${track === 'literacy' ? 'lit' : 'math'}-w${s.week}`)
      .filter((s) => skillStatusOf(state, child.id, s.id) !== 'independent')
    // Work from foundations, including review-marked work, without assuming that
    // missing digital records mean a child never learned a skill.
    const skill = candidates[0]
    if (!skill) return null
    const lesson = track === 'literacy' ? literacyLesson(skill.week, 0, grade) : mathLesson(skill.week, 0, grade)
    return { skill, status: skillStatusOf(state, child.id, skill.id), lesson }
  }).filter((x): x is NonNullable<typeof x> => x !== null)
}
