import { describe, expect, it } from 'vitest'
import { CAREER_LABELS, careerKey, careerProject, isCareerTrack, type CareerTrack } from '@/lib/curriculum/careers'
import { lessonsFor } from '@/lib/plan/day-plan'
import { recoveryTargets } from '@/lib/plan/recovery'
import { initialState } from '@/lib/state/defaults'
import { learnerOf, setSkill } from '@/lib/state/logic'
import { normalize } from '@/lib/state/migrate'
import type { Grade } from '@/lib/curriculum/types'

describe('Focused learning and career exploration', () => {
  it('every week has an age-specific goal, task, evidence and stretch for each career', () => {
    for (const track of Object.keys(CAREER_LABELS) as CareerTrack[]) for (let w = 1; w <= 36; w++) {
      const projects = (['pre-k', 'k', '1st'] as Grade[]).map(g => careerProject(track, g, w))
      expect(new Set(projects.map(p => p.task)).size).toBe(3)
      expect(projects.every(p => p.goal && p.evidence && p.stretch)).toBe(true)
      expect(Boolean(projects[0].revisit)).toBe(w > 8)
    }
    expect(isCareerTrack('constructor')).toBe(false)
    expect(isCareerTrack('doctor')).toBe(true)
    expect(careerKey('child', 'doctor', 1)).not.toBe(careerKey('child', 'speaker', 1))
    expect(careerKey('child', 'doctor', 1)).not.toBe(careerKey('child', 'doctor', 2))
  })
  it('keeps career choices and project progress when an existing backup is loaded', () => {
    const base = initialState()
    const key = careerKey(base.children[0].id, 'speaker', 1)
    const children = base.children.map((c,i) => i === 0 ? {...c, careerTrack: 'speaker' as const} : c)
    const saved = normalize({...base, children, careerDone: {[key]: '2026-12-29'}})
    expect(saved.children[0].careerTrack).toBe('speaker')
    expect(saved.careerDone?.[key]).toBe('2026-12-29')
    expect(saved.completions).toEqual(base.completions)
    expect(saved.pointer).toBe(base.pointer)
  })
  it('keeps handwriting age appropriate while reading above grade', () => {
    const base = initialState()
    const child = base.children.find(c => c.gradeBand === 'pre-k')!
    const learner = learnerOf({...child, adjust: {literacyGrade: '1st', literacyOffset: 2}})
    const lessons = lessonsFor(learner, 5, 1)
    expect(lessons.find(l => l.subject === 'literacy')).toMatchObject({grade: '1st', week: 7})
    expect(lessons.find(l => l.subject === 'handwriting')).toMatchObject({grade: 'pre-k', week: 5})
  })
  it('targets one foundational skill per subject and respects grade and pace', () => {
    const base = {...initialState(), pointer: 24}
    const child = {...base.children[0], adjust: {literacyGrade: 'k' as const, mathOffset: -2}}
    const targets = recoveryTargets(base, child)
    expect(targets).toHaveLength(2)
    expect(targets[0].skill.grade).toBe('k')
    expect(targets[1].skill.grade).toBe('1st')
    expect(targets[1].skill.week).toBeLessThanOrEqual(5)
    const next = setSkill(base, child.id, targets[0].skill.id, 'independent')
    expect(recoveryTargets(next, child)[0].skill.id).not.toBe(targets[0].skill.id)
    expect(next.pointer).toBe(base.pointer)
    expect(next.completions).toEqual(base.completions)
  })
})
