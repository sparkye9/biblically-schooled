import {describe,it,expect} from 'vitest'
import {nameMode,learnerInitial,traceWeeksFor} from '@/lib/worksheets/name-writing'
import {hasGlyph} from '@/lib/curriculum/handwriting-glyphs'
describe('Name practice',()=>{
  it('uses the requested inclusive curriculum-week cutoffs',()=>{
    expect(nameMode('pre-k',1)).toBe('trace')
    expect(nameMode('pre-k',20)).toBe('trace')
    expect(nameMode('pre-k',21)).toBe('write')
    expect(nameMode('k',5)).toBe('trace')
    expect(nameMode('k',6)).toBe('write')
    expect(nameMode('1st',1)).toBe('write')
    expect(nameMode('1st',36)).toBe('write')
    expect(traceWeeksFor('pre-k')).toBe(20)
    expect(nameMode('1st',4,5)).toBe('trace')
  })
  it('labels the worksheets and supports each full name in the glyph set',()=>{
    for(const name of ['Alijah','Seraiah','Olori-Joy']){
      expect([...name].every(hasGlyph)).toBe(true)
      expect(learnerInitial(name)).toBe(name[0])
    }
  })
})
