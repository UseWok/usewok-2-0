import { describe, expect, test } from 'bun:test';
import { mentionMetrics, mentionScale, positionMetrics, trackedPrompts } from './visibility-metrics';
describe('measured visibility', () => {
  test('empty measurements retain unknown percentages and positions, not fabricated zeros', () => {
    expect(mentionMetrics([], [{id:'chatgpt'}])[0]).toMatchObject({checked:0,named:0,rate:null,share:null});
    expect(positionMetrics([])).toMatchObject({checked:0,average:null,first:null,percentages:[null,null,null,null]});
  });
  test('a measured engine with no mentions is genuinely zero percent', () => {
    expect(mentionMetrics([{engine:'chatgpt',brand_named:false}], [{id:'chatgpt'}])[0].rate).toBe(0);
    expect(positionMetrics([{brand_named:true,position:2}]).first).toBe(0);
  });
  test('engine mention shares use all mentions, rates use only checked answers', () => {
    const rows = [{ engine:'chatgpt',brand_named:true },{ engine:'chatgpt',brand_named:true },{ engine:'chatgpt',brand_named:false },{ engine:'gemini',brand_named:true }];
    expect(mentionMetrics(rows,[{id:'chatgpt'},{id:'gemini'},{id:'claude'}])).toEqual([
      {engine:{id:'chatgpt'},checked:3,named:2,rate:67,share:67},
      {engine:{id:'gemini'},checked:1,named:1,rate:100,share:33},
      {engine:{id:'claude'},checked:0,named:0,rate:null,share:0}]);
  });
  test('unknown ranks never become later or absent; average is measured only', () => {
    const stats=positionMetrics([{brand_named:true,position:1},{brand_named:true,position:2},{brand_named:true,position:3},{brand_named:true,position:null},{brand_named:false,position:null}]);
    expect(stats.checked).toBe(3);expect(stats.unknown).toBe(1);expect(stats.average).toBe(2);expect(stats.first).toBe(33);expect(stats.counts).toEqual([1,1,1,0]);
    expect(positionMetrics([]).average).toBe(null);
  });
  test('tracked prompts retain differently timed answers and newest engine record', () => {
    const rows=[{prompt:'A',engine:'chatgpt',measured_at:'2026-11-06T10:00:00Z',answer:'new'},{prompt:'B',engine:'gemini',measured_at:'2026-11-06T09:59:00Z'}, {prompt:'A',engine:'chatgpt',measured_at:'2026-10-30T10:00:00Z',answer:'old'}];
    expect(trackedPrompts(rows)).toHaveLength(2);expect(trackedPrompts(rows)[0].by.chatgpt.answer).toBe('new');
  });
});
describe('mention chart scale', () => {
  test('top line is the next multiple of 25 above the best engine, between 25 and 100', () => {
    expect(mentionScale([11, 4, null])).toBe(25);
    expect(mentionScale([26])).toBe(50);
    expect(mentionScale([75])).toBe(75);
    expect(mentionScale([100])).toBe(100);
    expect(mentionScale([])).toBe(25);
  });
});

import { visibilitySummary } from './visibility-metrics';
describe('AI Visibility card figures', () => {
  const E = [{ id: 'chatgpt' }, { id: 'gemini' }, { id: 'claude' }];
  const rows = [
    { engine: 'chatgpt', brand_named: true, position: 1 },
    { engine: 'chatgpt', brand_named: true, position: 2 },
    { engine: 'gemini', brand_named: false, position: null },
  ];
  test('mention and position are means with one decimal; first citation is an integer share of all answers', () => {
    const s = visibilitySummary(rows, E);
    expect(s.mention).toBe(66.7);
    expect(s.position).toBe(1.5);
    expect(s.citation).toBe(33);
    expect(s.citedFirst).toBe(33);
  });
  test('an engine without answers stays listed at 0% with no position', () => {
    const claude = visibilitySummary(rows, E).engines.find((e) => e.id === 'claude');
    expect(claude).toMatchObject({ checked: 0, mention: 0, position: null });
  });
  test('no answers in the range gives no figures', () => {
    expect(visibilitySummary([], E)).toMatchObject({ mention: null, position: null, citation: null });
  });
});
