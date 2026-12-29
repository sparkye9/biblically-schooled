'use client'

import Link from 'next/link'
import {Suspense} from 'react'
import {useSearchParams} from 'next/navigation'
import {Printer,ArrowLeft} from 'lucide-react'
import {getBibleWeek,seasonFor} from '@/lib/curriculum/bible'
import {careerProject,isCareerTrack} from '@/lib/curriculum/careers'
import {lessonsFor} from '@/lib/plan/day-plan'
import {positionOf,TOTAL_LESSON_DAYS,parseISO} from '@/lib/plan/schedule'
import {paceToday,upcomingBlocks} from '@/lib/plan/pace'
import * as logic from '@/lib/state/logic'
import {worksheetForPaper} from '@/lib/worksheets/paper'
import {useStore} from '@/lib/store'
import {AnswerKeyPage,WorksheetPage} from '@/components/worksheets/worksheet-page'
import {VideoDay} from '@/components/video-day'

export default function DadPage(){
  return <Suspense fallback={<p className="p-8">Preparing paper packets…</p>}><DadPacket/></Suspense>
}
function DadPacket(){
  const store=useStore(),q=useSearchParams()
  if(!store.hydrated)return <p className="p-8">Reading saved lesson position…</p>
  const raw=q.get('index')
  const index=raw!==null&&Number.isInteger(Number(raw))?Math.max(0,Math.min(TOTAL_LESSON_DAYS-1,Number(raw))):store.pointer
  const batch=q.get('upcoming')==='1'
  const blocks=batch&&store.pace&&!store.pace.yearDone ? upcomingBlocks(store.pointer,store.todayIso,store.schedule,store.breaks,store.pace.extraDays,paceToday(store,store.todayIso)?.done??0,21)
    .filter(d=>store.pace!.paperDays.includes(parseISO(d.date).getDay())).slice(0,3).flatMap(d=>d.positions.map(p=>({index:p.index,date:d.date}))) : batch?[]:[{index,date:store.todayIso}]
  if(!blocks.length)return <div className="mx-auto max-w-xl p-6"><h1 className="text-xl font-bold">No upcoming paper days</h1><p>Set paper weekdays in the recovery planner first.</p><Link href="/restart#resume-progress" className="text-primary underline">Choose paper days</Link></div>
  const seenByChild=new Map(store.childrenInView.map(c=>[c.id,new Set<string>()]))
  const packets=blocks.map(({index,date})=>{
    const pos=positionOf(index)
    const b=getBibleWeek(pos.week)
    const season=store.preferSeasonal?seasonFor(parseISO(date)):null
    const kids=store.childrenInView.map(child=>{
    const learner=logic.learnerOf(child,store)
    const lessons=lessonsFor(learner,pos.week,pos.day).filter(l=>l.subject!=='bible')
    const seen=seenByChild.get(child.id)!
    const sheets=lessons.flatMap(l=>{const spec=worksheetForPaper(l,seen);return spec?[spec]:[]})
    return {child,learner,lessons,sheets}
  })
    const specs=[...new Map(kids.flatMap(k=>k.sheets).map(s=>[s.id,s])).values()]
    return {index,date,pos,b,season,kids,specs}
  })
  const pageStyle={width:'8.5in',minHeight:'11in',padding:'0.5in'}
  return <div className="bg-neutral-200 py-6 print:bg-white print:py-0">
    <div className="no-print mx-auto mb-4 max-w-[8.5in] space-y-2 rounded-2xl bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft className="size-4"/> Today</Link>
        <b className="flex-1">{batch?`Next paper days · ${packets.length} blocks`:`Dad’s paper packets · Week ${packets[0].pos.week}, Day ${packets[0].pos.day+1}`}</b>
        <button type="button" onClick={()=>window.print()} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 font-bold text-primary-foreground"><Printer className="size-4"/> Print / Save PDF</button>
      </div>
      <p className="text-sm">Each learner has a named instruction sheet, level-matched pencil work and an answer key. New material and nonreaders need a short grown-up demonstration. Work marked on paper is not automatically recorded online.</p>
      {batch&&<p className="text-sm font-semibold">These dates are a forecast. If learning takes longer, follow Today’s actual block instead of handing out a later one. Only teach a second block after the first is done.</p>}
      <details className="rounded-xl border p-3"><summary className="cursor-pointer font-bold">Matching videos (not printed)</summary>{[...new Set(packets.map(p=>p.pos.week))].map(w=><VideoDay key={w} week={w}/>)}</details>
    </div>
    {packets.map(({index,date,pos,b,season,kids,specs})=><div key={index}>
    <section className="ws-page mx-auto bg-white text-black" style={pageStyle}>
      <h1 className="border-b-2 border-black pb-2 text-[24px] font-bold">Dad’s quick start · Week {pos.week}, Day {pos.day+1}</h1>
      <p className="mt-2 text-[13px]">Planned date: {parseISO(date).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}. Set out pencils, crayons, a few counters and the named packets. No cutting or special prep. Check work at breaks rather than leaving a young child unsupervised.</p>
      <h2 className="mt-3 text-[16px] font-bold">1. Bible together (5–10 min)</h2>
      <p className="text-[13px]">Read {season?.shortReading??b.shortReading}. Ask: {season?.questions[0]??b.questions[0]} Say the memory verse: {season?season.verse.short:b.verse.short} ({season?season.verse.ref:b.verse.ref}).</p>
      <h2 className="mt-3 text-[16px] font-bold">2. Teach the next skill, then give the pages</h2>
      <p className="text-[13px]">Rotate: spend a few minutes with one learner, model their first problem and read directions aloud. Others read, draw or use quiet audio. Have them try the remaining problems independently when ready.</p>
      {kids.map(({child,lessons})=><div key={child.id} className="mt-3 border border-black p-2 text-[12px]">
        <p className="font-bold">{child.name}</p>
        {lessons.filter(l=>l.subject==='literacy'||l.subject==='math').map(l=><p key={l.id}><b>{l.subject}:</b> {l.guide.teach.slice(0,2).join(" ")}{l.guide.example? ` Example: ${l.guide.example}` : ""}</p>)}
      </div>)}
      <h2 className="mt-3 text-[16px] font-bold">3. Check and record (5–10 min)</h2>
      <p className="text-[13px]">Use the answer key. Ask each learner to explain one answer. Correct one mistake together; if a new skill is confusing, stop and reteach rather than guessing. Check work in Today only when it is actually done. Optional videos can support, not replace, new instruction.</p>
      <p className="mt-3 text-[12px]">Print one curriculum block at a time. On a heavier day finish and confirm this block first, then print the next.</p>
    </section>
    {kids.map(({child,learner,lessons,sheets})=><div key={child.id}>
      <section className="ws-page mx-auto bg-white text-black" style={pageStyle}>
        <h1 className="border-b-2 border-black pb-2 text-[24px] font-bold">{child.name}’s paper work</h1>
        <p className="mt-2 text-[13px]">Week {pos.week}, Day {pos.day+1}. Date: __________________</p>
        <p className="mt-2 text-[13px]">Do one task at a time. Ask a grown-up to read or show the first example. Check each box when finished.</p>
        <div className="mt-4 space-y-3 text-[14px]">
          <p>□ Bible: Draw or tell one thing you learned from the story.</p>
          {lessons.map(l=><div key={l.id}><p className="font-bold">□ {l.subject.charAt(0).toUpperCase()+l.subject.slice(1)}: {l.title}</p><p className="text-[12px]">{l.subject==='language'?'At Dad’s next check-in: '+l.guide.minimum:`Complete your ${l.subject} practice page after the demonstration.`}</p></div>)}
        </div>
        <div className="mt-4 rounded border border-black p-3 text-[13px]"><p className="font-bold">Challenge if you are ready</p>{lessons.filter(l=>l.subject==='literacy'||l.subject==='math').map(l=><p key={l.id}>{l.guide.ifMastered}</p>)}</div>
        {isCareerTrack(child.careerTrack)&&<p className="mt-3 text-[12px]"><b>Optional career activity:</b> {careerProject(child.careerTrack,learner.grade,pos.week).task}</p>}
        <div className="mt-4 h-[2in] rounded border border-black p-2 text-[12px]">Draw or write something you learned.</div>
      </section>
      {sheets.map(spec=><WorksheetPage key={spec.id} spec={spec} studentName={child.name} studentGrade={learner.grade} practiceWeek={pos.week} traceWeeks={child.nameTraceWeeks}/>)}
    </div>)}
    {specs.length>0&&<AnswerKeyPage title={`Dad’s paper work · Week ${pos.week}, Day ${pos.day+1}`} specs={specs}/>}
    </div>)}
  </div>
}
