import type {DailyLesson} from '../curriculum/lessons'
import {contentHash,paperPractice} from './index'
import {validateWorksheet} from './validate'
import type {WorksheetSpec} from './types'

/** Convert supervised cut/paste tasks into pencil sorting on paper days. */
function pencilOnly(spec: WorksheetSpec):WorksheetSpec {
  if(!spec.cutAndPaste)return spec
  return {...spec,cutAndPaste:false,activity:'Pencil sorting',
    instructions:'Say each picture. Draw a line to the correct group. Ask a grown-up to show the first one if needed.',
    blocks:spec.blocks.map(b=>b.type==='sort'?{...b,cut:false}:b)}
}

/** If a generated sheet is not usable, a response sheet keeps the actual
 * current lesson objective, practice and parent check instead of printing
 * a broken worksheet or unrelated work. */
export function worksheetForPaper(lesson:DailyLesson, seen = new Set<string>()):WorksheetSpec|null {
  if(lesson.subject!=='literacy'&&lesson.subject!=='math'&&lesson.subject!=='handwriting')return null
  for(let attempt=0;attempt<8;attempt++){
    const raw=paperPractice(lesson,attempt)
    if(!raw)break
    const spec=pencilOnly(raw)
    if(validateWorksheet(spec).some(i=>i.level==='error')||seen.has(contentHash(spec)))continue
    seen.add(contentHash(spec));return spec
  }
  return {
    id:`paper-response-${lesson.id}`,week:lesson.week,day:lesson.day,grade:lesson.grade,subject:lesson.subject,title:lesson.title,skill:lesson.title,objective:lesson.guide.objective,
    instructions:'After the grown-up demonstrates: '+(lesson.guide.practice[0]??lesson.guide.minimum),
    blocks:[{type:'draw',label:'Show your work with a drawing, numbers, or words.',height:'md'},{type:'lines',count:3,label:'Write or dictate what you learned.'}],
    answerKey:[lesson.guide.check],activity:'Show what you know',
  }
}
