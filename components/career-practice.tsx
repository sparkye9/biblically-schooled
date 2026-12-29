'use client'

import Link from 'next/link'
import { CAREER_LABELS, careerKey, careerProject, isCareerTrack } from '@/lib/curriculum/careers'
import { pathwayFor } from '@/lib/plan/day-plan'
import type { StoredChild } from '@/lib/state/types'
import { useStore } from '@/lib/store'
import { Card, DoneBox } from './primitives'

export function CareerPractice({ child, week }: { child: StoredChild; week: number }) {
  const store = useStore()
  const track = child.careerTrack
  if (!isCareerTrack(track)) return null
  const project = careerProject(track, pathwayFor(child.gradeBand), week)
  const key = careerKey(child.id, track, week)
  return (
    <Card className="space-y-2">
      <div className="flex items-start gap-3">
        <DoneBox done={!!store.careerDone?.[key]} onToggle={() => store.toggleCareer(key)} label={`Career practice done for ${child.name}`} color={child.color} />
        <div>
          <p className="text-xs font-bold text-primary">{child.name} · {CAREER_LABELS[track]} · 5–10 min</p>
          <h3 className="font-bold">{project.title}</h3>
          <p className="text-sm">{project.task}</p>
        </div>
      </div>
      {project.revisit && <p className="text-sm">{project.revisit}</p>}
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-primary">Goal, check and extra challenge</summary>
        <p className="mt-2"><b>Goal:</b> {project.goal}</p>
        <p><b>Look for:</b> {project.evidence}</p>
        <p><b>Stretch:</b> {project.stretch}</p>
        {child.profile?.accessSupports && <p className="mt-1"><b>Support:</b> Break the task into one instruction at a time. Rehearse with a grown-up; use pictures, pointing, sentence starters or notes before independent sharing.</p>}
        {child.gradeBand === 'pre-k' && <p className="mt-1"><b>For a confident reader:</b> Read one relevant nonfiction page with a grown-up and explain one fact. Practice writing one short word or label separately; a grown-up can write longer ideas.</p>}
        <p className="mt-1 text-xs text-muted-foreground">Use family materials and pretend patients. No real health advice, online posting or recording required.</p>
      </details>
    </Card>
  )
}

export function CareerPracticeGroup({ children, week }: { children: StoredChild[]; week: number }) {
  const selected = children.filter((child) => isCareerTrack(child.careerTrack))
  return (
    <details className="rounded-2xl border border-border bg-card p-4">
      <summary className="cursor-pointer font-bold">Career skills · one project per child each week</summary>
      <p className="mt-2 text-sm text-muted-foreground">Optional after core work, or as the week's enrichment. Build real observation, communication and reasoning skills.</p>
      {!selected.length && <p className="mt-2 text-sm">Choose Doctor, Public speaker or Journalist for each learner in <Link href="/students" className="font-bold text-primary underline">Students</Link>.</p>}
      <div className="mt-3 space-y-3">{selected.map(child => <CareerPractice key={child.id} child={child} week={week} />)}</div>
    </details>
  )
}
