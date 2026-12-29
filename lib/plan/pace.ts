import {lessonsFor,pathwayFor} from './day-plan'
import { addDays, dayKindOn, isoDate, parseISO, positionOf, TOTAL_LESSON_DAYS, type Break, type WeeklySchedule } from './schedule'
import type { FamilyState, StoredChild } from '../state/types'

export const CORE = ['bible', 'literacy', 'math'] as const
export const PAPER_DAYS = [2, 4, 5] // Default suggestion only, not a saved schedule.

/** The curriculum position is shared, but use only active learners in the
 * currently selected household/view. Never infer progress from inactive data. */
export function visibleLearners(state: FamilyState): StoredChild[] {
  const households = state.households.filter(h => h.active !== false)
  const view = state.currentView === 'shared' || households.some(h => h.id === state.currentView) ? state.currentView : 'shared'
  return state.children.filter(c => c.active !== false && households.some(h => h.id === c.householdId) && (view === 'shared' || c.householdId === view))
}

function validRecord(key: string) {
  const parts = key.split('|')
  const index = Number(parts[0])
  if (parts.length !== 3 || !/^\d+$/.test(parts[0]) || !Number.isInteger(index) || index < 0 || index >= TOTAL_LESSON_DAYS) return null
  return { index, id: parts[1], subject: parts[2] }
}

export function discoverResume(state: FamilyState) {
  const children = visibleLearners(state)
  const ids = new Set(children.map(c => c.id))
  const records = Object.entries(state.completions).flatMap(([key, value]) => {
    const r = validRecord(key)
    return r && value?.date && ids.has(r.id) && ['bible','literacy','math','handwriting','language'].includes(r.subject) ? [{...r,date:value.date}] : []
  })
  if (!records.length) return null
  const last = Math.max(...records.map(r => r.index))
  const pos = positionOf(last)
  const entries = Object.entries(state.completions).filter(([key,c])=>validRecord(key)?.index===last && c?.date)
  // Respect short-day records; otherwise keep profile-required handwriting and
  // language in the prior block rather than silently stepping past them.
  const mode = state.dayLog[last]?.mode ?? entries.find(([key])=>ids.has(validRecord(key)?.id??''))?.[1].mode ?? 'standard'
  const rows = children.map(child => {
    const required = lessonsFor({id:child.id,name:child.name,color:child.color,grade:pathwayFor(child.gradeBand),adjust:child.adjust,profile:child.profile},pos.week,pos.day)
      .filter(l=>l.minutes[mode]>0).map(l=>l.subject)
    return {name:child.name,id:child.id,done:required.filter(subject=>!!state.completions[`${last}|${child.id}|${subject}`]),missing:required.filter(subject=>!state.completions[`${last}|${child.id}|${subject}`])}
  })
  const allCore = rows.length > 0 && rows.every(row => !row.missing.length)
  const date = records.filter(r => r.index === last).map(r => r.date).sort().at(-1)!
  return { last, date, rows, allCore, next: Math.min(TOTAL_LESSON_DAYS - 1,last + (allCore ? 1 : 0)), atEnd: last === TOTAL_LESSON_DAYS - 1 && allCore }
}

export function cleanSchoolDays(days: number[], schedule: WeeklySchedule) {
  return [...new Set(days)].filter(d => Number.isInteger(d) && d >= 1 && d <= 6 && schedule[d]?.kind === 'school').sort((a,b) => a-b)
}

export function sessionLimit(date: string, schedule: WeeklySchedule, breaks: Break[], extraDays: number[]) {
  const d = parseISO(date)
  return dayKindOn(d,schedule,breaks) === 'school' ? 1 + Number(d.getDay() !== 0 && extraDays.includes(d.getDay())) : 0
}

export function paceToday(state: FamilyState, date: string) {
  if (!state.pace) return null
  const planned = sessionLimit(date,state.schedule,state.breaks,state.pace.extraDays)
  const anyway = state.todayChoice?.date === date && state.todayChoice.anyway
  const limit = planned || (anyway ? 1 : 0)
  const done = state.pace.day?.date === date ? state.pace.day.done : 0
  return {limit, done, ended: state.pace.yearDone || (limit > 0 && done >= limit), extraBlock: done === 1 && limit === 2}
}

/** No credit is assigned for a day merely because it is on a calendar. */
export function applyPace(state: FamilyState, date: string, extra: number[], paper: number[], recover: boolean): FamilyState {
  const found = discoverResume(state)
  if (recover && !found) return state
  const pointer = recover ? found!.next : state.pointer
  return {...state,pointer,welcomeBackPending:false,
    todayChoice:{date,mode:'standard',easy:false,anyway:state.todayChoice?.date===date ? state.todayChoice.anyway : undefined},
    pace:{
      extraDays: cleanSchoolDays(extra,state.schedule).slice(0,2), paperDays:cleanSchoolDays(paper,state.schedule).slice(0,3),
      // Preserve the original recovery point on pace-only edits.
      recovered: recover ? {date,from:state.pointer,to:pointer} : state.pace?.recovered,
      day: !recover ? state.pace?.day : undefined,
      yearDone: recover ? found!.atEnd : state.pace?.yearDone,
    }}
}

/** Only positions and preferences move; original evidence stays intact. */
export function undoRecovery(state: FamilyState): FamilyState {
  if (!state.pace?.recovered) return state
  return {...state,pointer:state.pace.recovered.from,welcomeBackPending:false,pace:{...state.pace,recovered:undefined,yearDone:false,day:undefined}}
}

export function paperToday(state: FamilyState, date: string) {
  return !!state.pace?.paperDays.includes(parseISO(date).getDay()) && dayKindOn(parseISO(date),state.schedule,state.breaks) === 'school'
}

export function finishAt(index:number, date:string, schedule:WeeklySchedule, breaks:Break[], extras:number[], usedToday=0) {
  if (!schedule.some(d => d.kind==='school')) return null
  let remaining = TOTAL_LESSON_DAYS - index
  let d = parseISO(date)
  for(let i=0;i<1200;i++){
    const iso = isoDate(d)
    remaining -= Math.max(0,sessionLimit(iso,schedule,breaks,extras)-(i===0?usedToday:0))
    if(remaining<=0)return iso
    d = addDays(d,1)
  }
  return null
}

export function upcomingBlocks(index:number,date:string,schedule:WeeklySchedule,breaks:Break[],extras:number[],usedToday=0,days=7){
  const list:{date:string,positions:ReturnType<typeof positionOf>[]}[]=[]
  let next=index
  for(let i=0;i<days&&next<TOTAL_LESSON_DAYS;i++){
    const iso=isoDate(addDays(parseISO(date),i))
    const count=Math.max(0,sessionLimit(iso,schedule,breaks,extras)-(i===0?usedToday:0))
    const positions=[]
    for(let j=0;j<count&&next<TOTAL_LESSON_DAYS;j++)positions.push(positionOf(next++))
    if(positions.length)list.push({date:iso,positions})
  }
  return list
}
