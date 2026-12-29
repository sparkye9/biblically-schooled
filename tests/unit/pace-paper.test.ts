import {describe,expect,it} from 'vitest'
import {applyPace,discoverResume,finishAt,paceToday,sessionLimit,undoRecovery,upcomingBlocks} from '@/lib/plan/pace'
import {initialState} from '@/lib/state/defaults'
import {finishDay,keyOf,learnerOf,rollover,toggleCompletion} from '@/lib/state/logic'
import {lessonsFor} from '@/lib/plan/day-plan'
import {positionOf} from '@/lib/plan/schedule'
import {paperPractice} from '@/lib/worksheets'
import {worksheetForPaper} from '@/lib/worksheets/paper'
import {validateWorksheet} from '@/lib/worksheets/validate'
import type {Grade,LessonDay} from '@/lib/curriculum/types'

const date='2026-12-29'
const base=()=>({...initialState(new Date(date+'T12:00:00')),pointer:72})
function withCore(s:ReturnType<typeof base>,index:number,subject:string='literacy'){
  for(const child of s.children.filter(c=>c.active!==false))s=toggleCompletion(s,keyOf(index,child.id,subject),'2026-10-22')
  return s
}

describe('Saved recovery and adjustable pace',()=>{
  it('never guesses from a calendar or an empty day log',()=>{
    const s=base()
    expect(discoverResume(s)).toBeNull()
    expect(discoverResume({...s,dayLog:{44:{date:'2026-11-23',mode:'standard',easy:false,finished:true}}})).toBeNull()
    expect(applyPace(s,date,[2],[2,4,5],true)).toBe(s)
  })
  it('returns to the furthest real partial block, ignoring review, enrichment and deactivated learners',()=>{
    let s=withCore(base(),30)
    s=toggleCompletion(s,'99|c-amelia|math','2026-11-01')
    s=toggleCompletion(s,'88|c-alijah|wb-math','2026-11-01')
    s=toggleCompletion(s,'77|c-alijah|enrichment','2026-11-01')
    const found=discoverResume(s)!
    expect(found.next).toBe(30)
    expect(found.rows).toHaveLength(3)
    expect(found.rows.every(r=>r.missing.includes('math'))).toBe(true)
    const next=applyPace(s,date,[2],[2,4,5],true)
    expect(next.pointer).toBe(30)
    expect(next.completions).toBe(s.completions)
    expect(rollover(next,'2026-12-30').pointer).toBe(30)
    expect(undoRecovery(next).pointer).toBe(72)
  })
  it('advances one position only when all active learners have recorded required work',()=>{
    let s=base()
    for(const sub of ['bible','literacy','math'])s=withCore(s,43,sub)
    expect(discoverResume(s)?.next).toBe(43) // profile handwriting/language still unchecked
    expect(discoverResume(s)?.allCore).toBe(false)
    const minimum={...s,dayLog:{...s.dayLog,43:{date:'2026-10-22',mode:'minimum' as const,easy:false}}}
    expect(discoverResume(minimum)?.next).toBe(44)
    expect(discoverResume(minimum)?.allCore).toBe(true)
  })
  it('never advances an unfinished block; closes the day after planned blocks or skipping the extra',()=>{
    let s=applyPace(base(),date,[2,4],[2,4,5],false)
    expect(paceToday(s,date)?.limit).toBe(2)
    expect(finishDay(s,date)).toBe(s)
    const complete=(state:typeof s)=>{
      const pos=positionOf(state.pointer)
      for(const child of state.children.filter(c=>c.active!==false))for(const l of lessonsFor(learnerOf(child,state),pos.week,pos.day))if(!state.completions[keyOf(state.pointer,child.id,l.subject)])state=toggleCompletion(state,keyOf(state.pointer,child.id,l.subject),date)
      return state
    }
    s=complete(s)
    const next=finishDay(s,date)
    expect(next.pointer).toBe(73)
    expect(paceToday(next,date)?.extraBlock).toBe(true)
    expect(paceToday(finishDay(s,date,true),date)?.ended).toBe(true)
    s=finishDay(complete(next),date)
    expect(s.pointer).toBe(74)
    expect(paceToday(s,date)?.ended).toBe(true)
    expect(finishDay(s,date)).toBe(s)
    expect(paceToday(s,'2026-12-31')?.done).toBe(0)
  })
  it('projects actual shifted days, excludes breaks/co-op/Sunday, and ends earlier with extra blocks',()=>{
    const s=base(), breaks=[{startDate:'2026-12-31',endDate:'2026-12-31'}]
    expect(sessionLimit('2026-12-30',s.schedule,breaks,[2,3,4])).toBe(0)
    expect(sessionLimit('2026-12-31',s.schedule,breaks,[2,4])).toBe(0)
    expect(sessionLimit('2027-01-03',s.schedule,breaks,[0,2])).toBe(0)
    const normal=finishAt(72,date,s.schedule,breaks,[])!
    const fast=finishAt(72,date,s.schedule,breaks,[2,4])!
    expect(fast<normal).toBe(true)
    const preview=upcomingBlocks(72,date,s.schedule,breaks,[2,4])
    expect(preview[0].positions.map(p=>p.index)).toEqual([72,73])
    expect(preview.some(d=>d.date==='2026-12-31')).toBe(false)
  })
})

describe('Paper practice',()=>{
  it('uses distinct worksheet IDs for different generated variants so each answer key stays accurate',()=>{
    const l=lessonsFor({id:'test',name:'Learner',grade:'1st',color:'child-alijah'},5,0).find(l=>l.subject==='math')!
    expect(paperPractice(l,0)?.id).not.toBe(paperPractice(l,1)?.id)
  })
  it('generates validated reading/math and age-appropriate handwriting for all 144 blocks and levels',()=>{
    const errors:string[]=[]
    for(const grade of ['pre-k','k','1st'] as Grade[])for(let week=1;week<=36;week++)for(const day of [0,1,2,3] as LessonDay[]){
      const seen=new Set<string>()
      for(const lesson of lessonsFor({id:'test',name:'Learner',grade,color:'child-alijah'},week,day).filter(l=>['literacy','math','handwriting'].includes(l.subject))){
        const sheet=worksheetForPaper(lesson,seen)
        if(!sheet||sheet.grade!==grade||sheet.week!==week||sheet.cutAndPaste||validateWorksheet(sheet).some(x=>x.level==='error'))errors.push(lesson.id)
      }
    }
    expect(errors).toEqual([])
  })
})
