'use client'

import { recoveryTargets } from '@/lib/plan/recovery'
import { useStore } from '@/lib/store'
import { Card } from './primitives'

export function RecoveryPanel({ expanded = false }: { expanded?: boolean }) {
  const store = useStore()
  const children = store.childrenInView
  return (
    <details open={expanded || undefined} className="rounded-2xl border border-border bg-card p-4">
      <summary className="cursor-pointer font-bold">Catch up without rushing · reading and math</summary>
      <p className="mt-2 text-sm">Use 5 minutes per child to check one foundational skill before moving ahead. Choose reading or math today, then the other next time. An unrecorded skill may already be known; check first.</p>
      <p className="mt-1 text-xs text-muted-foreground">This is practice alongside the current lesson, not a jump in the calendar. Mark independent only after your child shows the skill on more than one occasion without help.</p>
      <div className="mt-3 space-y-3">
        {children.map(child => {
          const targets = recoveryTargets(store, child)
          return (
            <Card key={child.id} className="space-y-3">
              <h3 className="font-bold">{child.name}</h3>
              {!targets.length && <p className="text-sm">Recorded foundations are independent up through the current subject week. Continue with today’s lesson.</p>}
              {targets.map(({skill, status, lesson}) => (
                <div key={skill.id} className="border-t border-border pt-3 text-sm">
                  <p className="text-xs font-bold uppercase text-primary">{skill.track} · Week {skill.week} · {status === 'not-introduced' ? 'Not yet recorded' : status.replaceAll('-', ' ')}</p>
                  <p className="font-semibold">{skill.name}</p>
                  <p className="mt-1"><b>Check:</b> {lesson.guide.check}</p>
                  <p className="mt-1"><b>Practice:</b> {lesson.guide.minimum}</p>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-primary font-semibold">Teach or stretch</summary>
                    <p className="mt-1">{lesson.guide.teach[0]}</p>
                    <p className="mt-1">{lesson.guide.ifStruggling}</p>
                    <p className="mt-1"><b>Ready for more?</b> {lesson.guide.ifMastered}</p>
                  </details>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" aria-label={`${child.name}: ${skill.name} needs practice`} onClick={() => store.setSkill(child.id, skill.id, 'needs-review')} className="rounded-lg border border-border px-3 py-2 font-semibold">Needs practice</button>
                    <button type="button" aria-label={`${child.name}: ${skill.name} practicing`} onClick={() => store.setSkill(child.id, skill.id, 'practicing')} className="rounded-lg border border-border px-3 py-2 font-semibold">Practicing</button>
                    <button type="button" aria-label={`${child.name}: ${skill.name} independent`} onClick={() => store.setSkill(child.id, skill.id, 'independent')} className="rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground">Independent twice</button>
                  </div>
                </div>
              ))}
            </Card>
          )
        })}
      </div>
    </details>
  )
}
