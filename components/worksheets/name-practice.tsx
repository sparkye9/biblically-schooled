import type {Grade} from '@/lib/curriculum/types'
import {learnerInitial,nameMode} from '@/lib/worksheets/name-writing'
import {HandwritingLine} from './handwriting-row'

/** The initial identifies the packet. Only trace-stage pages contain a
 * dotted name; independent pages have genuinely empty writing lines. */
export function NamePractice({name,grade,week,traceWeeks,date}:{name:string;grade:Grade;week:number;traceWeeks?:number;date?:string}){
  const mode=nameMode(grade,week,traceWeeks)
  return (
    <div data-name-practice={mode} data-name-week={week} data-student-initial={learnerInitial(name)} className="w-[248px] shrink-0">
      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold leading-tight">
        <span className="flex items-center gap-1.5">
          <span className="inline-flex size-[18px] items-center justify-center rounded border border-black text-[12px] font-extrabold" aria-label={`Learner ${learnerInitial(name)}`}>{learnerInitial(name)}</span>
          {mode==='trace'?'Trace your name':'Write your name'}
        </span>
        <span className="text-[10px] font-normal">Date: {date??'__________'}</span>
      </div>
      {mode==='trace' ? <HandwritingLine row={{mode,text:name,size:'md'}} width={248} compact/> : (
        <svg viewBox="0 0 248 30" width="100%" height="30" role="img" aria-label="Empty name-writing lines">
          <line x1="0" x2="248" y1="2" y2="2" stroke="#777" strokeWidth="1" />
          <line x1="0" x2="248" y1="15" y2="15" stroke="#999" strokeDasharray="6 5" />
          <line x1="0" x2="248" y1="28" y2="28" stroke="#000" strokeWidth="1.5" />
        </svg>
      )}
    </div>
  )
}
