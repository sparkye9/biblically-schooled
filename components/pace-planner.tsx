'use client'

import Link from 'next/link'
import {useState} from 'react'
import {useRouter} from 'next/navigation'
import {cleanSchoolDays, discoverResume, finishAt, PAPER_DAYS, paceToday, upcomingBlocks} from '@/lib/plan/pace'
import {parseISO, positionOf, WEEKDAY_LABELS} from '@/lib/plan/schedule'
import {useStore} from '@/lib/store'
import {Card} from './primitives'

const label = (index:number) => {const p=positionOf(index);return `Week ${p.week}, Day ${p.day+1}`}
const pretty = (date:string|null) => date ? parseISO(date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}) : 'Not enough school days'

export function PacePlanner(){
  const store=useStore()
  if(!store.hydrated)return <Card>Reading saved progress on this device…</Card>
  return <PaceForm key={store.pace?.extraDays.join(',')+'|'+store.pace?.paperDays.join(',')} />
}

function PaceForm(){
  const store=useStore()
  const router=useRouter()
  const found=discoverResume(store)
  const [recover,setRecover]=useState(!!found && !store.pace?.recovered)
  const [extras,setExtras]=useState<number[]>(store.pace?.extraDays ?? cleanSchoolDays([2],store.schedule))
  const [paper,setPaper]=useState<number[]>(store.pace?.paperDays ?? cleanSchoolDays(PAPER_DAYS,store.schedule))
  const school=cleanSchoolDays([1,2,3,4,5,6],store.schedule)
  const target=recover&&found ? found.next : store.pointer
  const used=recover?0:paceToday(store,store.todayIso)?.done??0
  const weeks=store.schedule.filter(d=>d.kind==='school').length
  const chosen=cleanSchoolDays(extras,store.schedule)
  const normal=finishAt(target,store.todayIso,store.schedule,store.breaks,[],used)
  const finish=finishAt(target,store.todayIso,store.schedule,store.breaks,chosen,used)
  const dateList=upcomingBlocks(target,store.todayIso,store.schedule,store.breaks,chosen,used)
  const toggle=(list:number[],day:number,limit:number)=> list.includes(day)?list.filter(d=>d!==day):list.length<limit?[...list,day]:list
  return <Card className="space-y-4 border-primary/40">
    <div id="resume-progress" className="scroll-mt-24">
      <h2 className="font-serif text-xl font-semibold">Resume from recorded progress</h2>
      <p className="text-sm text-muted-foreground">Read actual lesson checkmarks saved in this browser, not just the calendar.</p>
      {found ? (
        <div className="mt-3 space-y-2 rounded-xl bg-sage-soft/50 p-3 text-sm">
          <p>Last recorded instruction: <b>{label(found.last)}</b> · {pretty(found.date)}.</p>
          {found.rows.map(row=><p key={row.id}><b>{row.name}:</b> {row.done.length?row.done.join(', '):'no core checkmarks'}{row.missing.length? ` · still to check: ${row.missing.join(', ')}`:' · required work recorded'}</p>)}
          <p>{found.allCore?'Required work was checked. Continue with the next lesson.':'Finish the unchecked work in this block first.'} {found.atEnd?'The final core block is recorded.':''}</p>
          <label className="flex items-start gap-2 font-semibold"><input type="checkbox" className="mt-1 size-5 accent-[var(--primary)]" checked={recover} onChange={e=>setRecover(e.target.checked)} /> Move from {label(store.pointer)} to {label(found.next)} using these records</label>
        </div>
      ):<p className="mt-2 rounded-xl bg-muted p-3 text-sm">No academic lesson checkmarks were found on this device. No week will be guessed or moved. If another browser has your records, open this page there or restore a backup in Settings.</p>}
      {store.pace?.recovered && <button type="button" onClick={()=>{store.undoRecovery();router.push('/')}} className="mt-2 text-sm font-semibold text-primary underline">Undo recovered position (keep all work)</button>}
    </div>
    <div className="border-t border-border pt-3">
      <h3 className="font-bold">Choose your heavier days</h3>
      <p className="text-sm text-muted-foreground">One extra core lesson block after a break, only when the first is finished. Pick a day when an adult is available. No missed lessons are marked done, and you can stop after one.</p>
      <div className="mt-2 flex flex-wrap gap-2">{school.map(d=><button type="button" key={d} aria-pressed={extras.includes(d)} onClick={()=>setExtras(toggle(extras,d,2))} className={`rounded-lg border px-3 py-2 text-sm font-bold ${extras.includes(d)?'bg-primary text-primary-foreground':'border-border'}`}>{WEEKDAY_LABELS[d]}</button>)}</div>
      <p className="mt-2 text-sm"><b>{weeks+chosen.length} lesson blocks per week</b> at this pace (normally {weeks}). Estimated finish: <b>{pretty(finish)}</b>; without extra blocks: {pretty(normal)}. Dates assume the saved breaks and every scheduled block is completed.</p>
    </div>
    <div className="border-t border-border pt-3">
      <h3 className="font-bold">Dad’s paper days (up to three)</h3>
      <p className="text-sm text-muted-foreground">Choose the days you work. On those school days, Today offers a print-and-go packet and the matching videos. New skills still need a quick grown-up demonstration.</p>
      <div className="mt-2 flex flex-wrap gap-2">{school.map(d=><button type="button" key={d} aria-pressed={paper.includes(d)} onClick={()=>setPaper(toggle(paper,d,3))} className={`rounded-lg border px-3 py-2 text-sm font-bold ${paper.includes(d)?'bg-primary text-primary-foreground':'border-border'}`}>Paper {WEEKDAY_LABELS[d]}</button>)}</div>
    </div>
    <details className="rounded-xl border border-border p-3 text-sm">
      <summary className="cursor-pointer font-bold">Preview the next 7 calendar days</summary>
      {dateList.length? dateList.map(d=><div key={d.date} className="mt-2 border-t border-border pt-2"><b>{parseISO(d.date).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})}</b>{paper.includes(parseISO(d.date).getDay())?' · Paper day':''}<p>{d.positions.map(p=>label(p.index)).join(' + ')}</p></div>):<p>No scheduled lesson blocks in the next seven days.</p>}
    </details>
    <button type="button" onClick={()=>{store.setPace(extras,paper,recover&&!!found);router.push('/')}} className="w-full rounded-xl bg-primary px-4 py-3 font-bold text-primary-foreground">{recover&&found?'Resume here & apply schedule':'Apply schedule without moving progress'}</button>
    <p className="text-xs text-muted-foreground">Your checkmarks, notes and skill ratings stay intact. Revisit this page anytime to lighten or change the schedule.</p>
    <Link href="/settings" className="text-xs font-semibold text-primary underline">Backup / restore</Link>
  </Card>
}
